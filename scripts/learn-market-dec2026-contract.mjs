import fs from 'node:fs';
import path from 'node:path';

export function runLearnMarketDec2026Contract(root){
  const checks=[];
  const add=(name,ok,detail='')=>checks.push({name,ok:Boolean(ok),detail});
  const site=path.join(root,'draw004.github.io');
  const read=(relative)=>fs.readFileSync(path.join(site,relative),'utf8');
  const slugs=['why-does-us-dollar-rise-or-fall','why-mortgage-rates-can-rise-after-rate-cuts','why-oil-prices-rise-or-fall'];
  const files=slugs.map(x=>`${x}.html`);
  const htmls=files.map(x=>read(x));
  const learned=read('learn.html');
  const sitemap=read('sitemap.xml');
  const searchPages=JSON.parse(read('data/carrowmont-search-pages.json'));
  const searchIndex=JSON.parse(read('data/carrowmont-search-index.json'));
  const report=fs.readFileSync(path.join(root,'carrowmont-qa/docs/CARROWMONT_LEARN_MARKET_DEMAND_REVIEW_2026-12-02.md'),'utf8');
  add('Three unique cause-and-effect explainers ship; the older effects pages remain untouched as canonical URLs',
      files.every(x=>fs.existsSync(path.join(site,x))) && ['what-happens-when-dollar-strengthens.html','what-happens-when-fed-cuts-interest-rates.html','how-oil-prices-affect-inflation.html'].every(x=>fs.existsSync(path.join(site,x))));
  add('Each article has an indexable canonical, accessible title and 110-170 character description',htmls.every((html,i)=>{
    const canon=`https://carrowmont.com/${files[i]}`;
    const desc=html.match(/<meta name="description" content="([^"]+)"/)?.[1]||'';
    return html.includes(`href="${canon}"`) && html.includes('name="robots" content="index,follow"') && /<h1>[^<]+<\/h1>/.test(html) && desc.length>=110 && desc.length<=170;
  }));
  add('Every article preserves the existing globally navigable macro article header and has the correct topic context',htmls.every((x,i)=>x.includes('class="site-header"') && x.includes('class="desktop-nav"') && x.includes('class="learn-fixed-context"') && x.includes('name="viewport"') && x.includes(`<strong>${['U.S. Dollar','Mortgage Rates','Oil Markets'][i]}</strong>`)));
  add('Every article explains before suggesting an action and has structured practical examples',htmls.every(x=>x.includes('<strong>30-second answer</strong>') && x.includes('data-cm-rich="1"') && x.includes('data-cm-depth="1"') && x.includes('class="guide-table"') && x.includes('class="guide-action-first"')));
  add('Each article has educational limitations and at least three independent official-source hyperlinks',htmls.every(x=>x.includes('<strong>Educational information only.</strong>') && x.includes('Sources and how this guide was prepared') && (x.match(/<li><a href="https:\/\//g)||[]).length>=3));
  add('Three fresh Article + BreadcrumbList JSON-LD graphs contain expected URLs and publication date',htmls.every((x,i)=>{
    const s=x.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1]; if(!s)return false;
    const graph=JSON.parse(s)['@graph'];return graph.find(a=>a['@type']==='Article' && a.mainEntityOfPage===`https://carrowmont.com/${files[i]}` && a.datePublished==='2026-12-02' && a.dateModified==='2026-12-02') && graph.find(a=>a['@type']==='BreadcrumbList');
  }));
  const topicUrls=[...learned.matchAll(/<a class="category-topic" href="([^"]+)"/g)].map(m=>m[1]);
  add('Learn Hub contains 111 unique crawlable guide links, retaining eleven planning categories', new Set(topicUrls).size===111 && (learned.match(/class="category-box/g)||[]).length===11 && slugs.every(s=>topicUrls.includes(`/${s}.html`)));
  add('Three new guides appear once each in Search source and generated index', searchPages.entries.length===154 && searchIndex.entries.length===154 && slugs.every(s=>{
    const url=`/${s}.html`;
    return searchPages.entries.filter(x=>x.url===url).length===1 && searchIndex.entries.filter(x=>x.url===url).length===1 && searchIndex.entries.find(x=>x.url===url)?.semantic_topics?.length>0;
  }));
  add('Sitemap contains exactly 154 unique public URLs and all three newly dated locs', (sitemap.match(/<loc>/g)||[]).length===154 && slugs.every(s=>sitemap.includes(`<loc>https://carrowmont.com/${s}.html</loc><lastmod>2026-12-02</lastmod>`)));
  add('New explainers have inbound contextual links from existing distinct-intent guides',
    read('what-happens-when-dollar-strengthens.html').includes('/why-does-us-dollar-rise-or-fall.html') &&
    read('what-makes-a-global-reserve-currency.html').includes('/why-does-us-dollar-rise-or-fall.html') &&
    read('what-happens-when-fed-cuts-interest-rates.html').includes('/why-mortgage-rates-can-rise-after-rate-cuts.html') &&
    read('what-happens-when-bond-yields-rise.html').includes('/why-mortgage-rates-can-rise-after-rate-cuts.html') &&
    read('how-oil-prices-affect-inflation.html').includes('/why-oil-prices-rise-or-fall.html'));
  add('New articles link back to relevant established material without new calculators or backend calls',
    htmls.every(x=>x.includes('/learn.html') && !x.includes('<script src="https://') && !/\bfetch\s*\(/.test(x)) &&
    htmls[0].includes('/what-happens-when-dollar-strengthens.html') && htmls[1].includes('/mortgage-payoff-calculator/') && htmls[2].includes('/how-oil-prices-affect-inflation.html'));
  add('Search-demand research states provenance, limitations, duplication audit and reviewed authoritative sources',
    report.includes('Search Console') && report.includes('Payney') && report.includes('not Google search volumes') && report.includes('no live search-volume guarantee') && report.includes('Federal Reserve') && report.includes('Energy Information Administration') && report.includes('not duplicate'));
  add('Browser QA explicitly covers article content, discovery and 390/360 mobile overflow',fs.existsSync(path.join(root,'carrowmont-qa/tests/118-learn-market-dec2026.spec.js')) && fs.readFileSync(path.join(root,'carrowmont-qa/tests/118-learn-market-dec2026.spec.js'),'utf8').includes('assertNoHorizontalOverflow'));
  return checks;
}
