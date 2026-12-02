import { test, expect } from '@playwright/test';
import { gotoClean, assertNoHorizontalOverflow } from '../helpers/common.js';
const guides=[
 ['/why-does-us-dollar-rise-or-fall.html','Why Does the U.S. Dollar Rise or Fall?'],
 ['/why-mortgage-rates-can-rise-after-rate-cuts.html','Why Can Mortgage Rates Stay High After Interest Rate Cuts?'],
 ['/why-oil-prices-rise-or-fall.html','Why Do Oil Prices Rise or Fall?']
];
test.describe('Learn Market Causes Dec 2026',()=>{
 test('[AUTO] three independent, indexed explainers display complete editorial content',async({page})=>{
  for(const [url,title] of guides){
   await gotoClean(page,url);
   await expect(page.locator('h1')).toHaveText(title);
   await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href',`https://carrowmont.com${url}`);
   await expect(page.getByText('30-second answer',{exact:true})).toBeVisible();
   await expect(page.getByText('Sources and how this guide was prepared',{exact:true})).toBeVisible();
   await expect(page.getByText('Educational information only.',{exact:true})).toBeVisible();
   await expect(page.locator('.guide-action-first a')).toHaveCount(1);
   await expect(page.locator('.guide-table').first()).toBeVisible();
  }
 });
 test('[AUTO] Learn Hub lists three new topics and search returns focused cause questions',async({page})=>{
  await gotoClean(page,'/learn.html');
  await expect(page.locator('body')).toHaveClass(/learn-hub2-ready/);
  await expect(page.locator('a.category-topic[href="/why-does-us-dollar-rise-or-fall.html"]')).toHaveCount(1);
  await expect(page.locator('a.category-topic[href="/why-mortgage-rates-can-rise-after-rate-cuts.html"]')).toHaveCount(1);
  await expect(page.locator('a.category-topic[href="/why-oil-prices-rise-or-fall.html"]')).toHaveCount(1);
  for(const [query,href] of [
   ['why does the dollar rise or fall?','/why-does-us-dollar-rise-or-fall.html'],
   ['why do mortgage rates stay high after rate cuts?','/why-mortgage-rates-can-rise-after-rate-cuts.html'],
   ['why do oil prices rise or fall?','/why-oil-prices-rise-or-fall.html']
  ]){
   await page.locator('#learn2SearchInput').fill(query);
   await page.locator('#learn2SearchForm button[type="submit"]').click();
   await expect(page.locator(`#learn2Results a[href="${href}"]`)).toBeVisible();
  }
 });
 test('[AUTO] related source guides link to their new cause explanations',async({page})=>{
  for(const [from,to] of [
   ['/what-happens-when-dollar-strengthens.html','/why-does-us-dollar-rise-or-fall.html'],
   ['/what-happens-when-fed-cuts-interest-rates.html','/why-mortgage-rates-can-rise-after-rate-cuts.html'],
   ['/how-oil-prices-affect-inflation.html','/why-oil-prices-rise-or-fall.html']
  ]){
   await gotoClean(page,from);await expect(page.locator(`.guide-index a[href="${to}"]`)).toHaveCount(1);
  }
 });
 test('[AUTO] new articles stay mobile-safe at 390 and 360 pixels',async({page})=>{
  for(const width of [390,360]){
   await page.setViewportSize({width,height:844});
   for(const [url] of guides){await gotoClean(page,url);await assertNoHorizontalOverflow(page);}
  }
 });
});
