import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:844},isMobile:width===390,hasTouch:width===390});
  await context.addInitScript(()=>{
   if(!sessionStorage.getItem('smoke-initialized')){
    localStorage.setItem('roshan_products_cache',JSON.stringify({timestamp:Date.now(),data:[null,{id:'test-cache',name:42,category:{bad:true},price:'100'}]}));
    localStorage.setItem('roshan_wishlist',JSON.stringify({invalid:true}));
    document.cookie='roshan_gdpr_consent=declined; path=/';
    sessionStorage.setItem('smoke-initialized','1');
   }
  });
  const page=await context.newPage();
  const runtimeErrors=[];
  page.on('pageerror',error=>runtimeErrors.push(error.message));
  page.on('console',message=>{if(message.type()==='error'&&message.text().includes('Uncaught component render error:'))runtimeErrors.push(message.text());});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:/Everyday essentials/i}).waitFor({timeout:20000});
  const search=page.getByRole('searchbox',{name:'Search all products'});
  await search.fill('mustard oil');
  assert.equal(await search.inputValue(),'mustard oil');
  if(width===390){
   await page.getByRole('navigation',{name:'Mobile Bottom Navigation'}).getByRole('link',{name:'Menu'}).click();
   await page.waitForURL('**/menu');
  }else await page.goto('http://127.0.0.1:4173/menu',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Menu',exact:true}).waitFor({timeout:20000});
  assert.equal(await page.locator('.glass-navbar__mobile-panel').count(),0);
  await page.getByRole('link',{name:'Browse all products'}).click();
  await page.waitForURL('**/categories');
  await page.getByRole('searchbox',{name:'Search catalogue'}).waitFor({timeout:20000});
  await page.getByRole('searchbox',{name:'Search catalogue'}).fill('tea');
  assert.equal(await page.getByRole('searchbox',{name:'Search catalogue'}).inputValue(),'tea');
  assert.equal(await page.getByRole('heading',{name:'Something went wrong'}).count(),0);
  assert.deepEqual(runtimeErrors,[], 'Unexpected runtime errors at '+width+'px');
  console.log('Storefront smoke passed at '+width+'px');
  await context.close();
 }
}finally{await browser.close();}
