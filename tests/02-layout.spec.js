import { test, expect } from '@playwright/test';
import { tools } from '../qa.config.js';
import { gotoClean, assertNoHorizontalOverflow, assertInsideParent, saveReferenceScreenshot } from '../helpers/common.js';
import { prepareToolForQa } from '../helpers/fixtures.js';

test.describe('Layout and responsive guardrails', () => {
  test('[AUTO] Core tool headers align with the SIP header standard', async ({ page }) => {
    const metric = async path => {
      await gotoClean(page, path);
      return page.locator('.site-header > .container.header-inner').evaluate(el => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, width: r.width };
      });
    };
    const sip = await metric('/sip-calculator/');
    const retirement = await metric('/retirement-calculator/planner.html');
    const inflation = await metric('/inflation-calculator/');
    const compound = await metric('/compound-interest-calculator/');
    const loan = await metric('/loan-calculator/');
    for (const [name, current] of [['Retirement', retirement], ['Inflation', inflation], ['Compound Interest', compound], ['Loan / EMI', loan]]) {
      expect(Math.abs(current.left - sip.left), `${name} header left edge`).toBeLessThan(2);
      expect(Math.abs(current.right - sip.right), `${name} header right edge`).toBeLessThan(2);
      expect(Math.abs(current.width - sip.width), `${name} header width`).toBeLessThan(2);
    }
  });

  test('[AUTO] Unchanged core tools retain shared header and locale geometry', async ({ page }, testInfo) => {
    const metric = async path => {
      await gotoClean(page, path);
      return page.evaluate(() => {
        const header = document.querySelector('.site-header > .container.header-inner');
        const summary = document.querySelector('#localeSummary');
        const popover = document.querySelector('.locale-popover');
        const brand = document.querySelector('.site-header .brand');
        const r = header.getBoundingClientRect();
        const sr = summary.getBoundingClientRect();
        const ss = getComputedStyle(summary);
        const bs = getComputedStyle(brand);
        const ps = getComputedStyle(popover);
        return {
          left:r.left,right:r.right,width:r.width,
          summaryHeight:sr.height,summaryRadius:ss.borderRadius,summaryBoxSizing:ss.boxSizing,
          brandSize:bs.fontSize,brandColor:bs.color,
          popoverWidth:parseFloat(ps.width),popoverPadding:ps.padding,popoverRadius:ps.borderRadius
        };
      });
    };
    const paths = {
      SIP:'/sip-calculator/', Goal:'/goal-planner/', FI:'/financial-independence/', Inflation:'/inflation-calculator/',
      Retirement:'/retirement-calculator/planner.html', Budget:'/budget-cash-flow-planner/',
      Compound:'/compound-interest-calculator/', Loan:'/loan-calculator/'
    };
    const values = {};
    for (const [name,path] of Object.entries(paths)) values[name] = await metric(path);
    const expectedHeight = testInfo.project.name.includes('mobile') ? 38 : 44;
    for (const [name,current] of Object.entries(values)) {
      expect(Math.abs(current.summaryHeight - expectedHeight), `${name} locale pill height (${current.summaryHeight}px; expected ${expectedHeight}px)`).toBeLessThan(1);
      expect(current.summaryRadius, `${name} locale control should be a pill`).toBe('999px');
      expect(current.summaryBoxSizing, `${name} locale pill should use border-box sizing`).toBe('border-box');
    }
    const sip = values.SIP;
    for (const name of ['Budget','Compound','Loan']) {
      const current = values[name];
      expect(Math.abs(current.left - sip.left), `${name} header left edge`).toBeLessThan(2);
      expect(Math.abs(current.right - sip.right), `${name} header right edge`).toBeLessThan(2);
      expect(Math.abs(current.width - sip.width), `${name} header width`).toBeLessThan(2);
      expect(current.brandSize, `${name} shared wordmark size`).toBe(sip.brandSize);
      expect(current.brandColor, `${name} shared wordmark color`).toBe(sip.brandColor);
      if (testInfo.project.name.includes('desktop')) {
        expect(Math.abs(current.popoverWidth - sip.popoverWidth), `${name} locale popover width`).toBeLessThan(2);
        expect(current.popoverPadding, `${name} locale popover padding`).toBe(sip.popoverPadding);
        expect(current.popoverRadius, `${name} locale popover radius`).toBe(sip.popoverRadius);
      }
    }
  });

  test('[AUTO] Mortgage uses the canonical site-wide navigation with a separate calculator section bar', async ({ page }, testInfo) => {
    await gotoClean(page, '/mortgage-payoff-calculator/');
    const header = page.locator('header.site-header.cm-global-header[data-cm-global-header="tools"]');
    await expect(header).toBeVisible();
    await expect(header.locator('.cm-global-wordmark')).toHaveText('CARROWMONT');
    await expect(header.locator('.cm-global-nav a')).toHaveText([
      'Home', 'My Carrowmont', 'Tools', 'Ask', 'Learn', 'Research', 'Search'
    ]);
    await expect(header.locator('.cm-global-nav a[aria-current="page"]')).toHaveText('Tools');
    await expect(page.locator('.tool-local-bar .tool-local-links a')).toHaveText(['Calculator', 'How it works', 'Methodology']);
    await expect(page.locator('.tool-local-bar #productLabel')).toHaveAttribute('href', '#planner');
    await expect(header.locator('#localeSummary')).toBeVisible();
    await expect(header.locator('#localeSummary')).toHaveAttribute('aria-label', 'Choose country and currency');
    const geometry = await page.evaluate(() => {
      const content = document.querySelector('.cm-global-header .cm-global-inner').getBoundingClientRect();
      const locale = document.querySelector('.cm-global-header #localeSummary').getBoundingClientRect();
      return {
        left: content.left,
        rightGap: window.innerWidth - content.right,
        width: content.width,
        localeHeight: locale.height,
        localeRight: locale.right,
        viewportWidth: window.innerWidth
      };
    });
    expect(geometry.width, 'Global header content must have positive width').toBeGreaterThan(0);
    expect(Math.abs(geometry.left - geometry.rightGap), 'Global header must have balanced outer margins').toBeLessThan(2);
    expect(geometry.localeRight, 'Locale control must stay within the viewport').toBeLessThanOrEqual(geometry.viewportWidth + 1);
    expect(geometry.localeHeight, 'Global shell locale pill height').toBeCloseTo(testInfo.project.name.includes('mobile') ? 40 : 50, 0);
    if (testInfo.project.name.includes('mobile')) {
      await expect(page.locator('.cm-global-bottom-nav')).toBeVisible();
      await expect(page.locator('.cm-global-bottom-nav a[aria-current="page"]')).toHaveText('Tools');
    } else {
      await expect(header.locator('.cm-global-nav')).toBeVisible();
    }
    await assertNoHorizontalOverflow(page, 'Mortgage canonical global header');
  });



  for (const tool of tools) {
    test(`[AUTO] ${tool.name}: no page-level horizontal overflow`, async ({ page }) => {
      await gotoClean(page, tool.path);
      await assertNoHorizontalOverflow(page, tool.name);
    });

    test(`[AUTO] ${tool.name}: report button stays inside its action container`, async ({ page }) => {
      await gotoClean(page, tool.path);
      await expect(page.locator(tool.reportButton)).toBeVisible();
      await assertInsideParent(page, tool.reportButton, tool.layoutParent);
    });

    test(`[VISUAL] ${tool.name}: capture full-page reference screenshot`, async ({ page }, testInfo) => {
      await gotoClean(page, tool.path);
      await prepareToolForQa(page, tool.key);
      await saveReferenceScreenshot(page, testInfo.project.name, tool.key, testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop');
      expect(true).toBeTruthy();
    });
  }
});
