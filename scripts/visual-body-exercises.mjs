import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
const server=spawn('python3',['-m','http.server','4173','--bind','127.0.0.1','--directory','packaged-web'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:4173')).ok)break}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce',permissions:['geolocation'],geolocation:{latitude:17.4,longitude:78.4,accuracy:8}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await mkdir('visual-evidence',{recursive:true});await page.goto('http://127.0.0.1:4173');
 // Verify the shipped authentication gate before using isolated test fixtures.
 await page.getByRole('button',{name:'Continue with Google'}).waitFor();
 assert.equal(await page.locator('.precision-onboarding').count(),0,'Unauthenticated onboarding must be locked');
 await page.screenshot({path:'visual-evidence/00-sign-in.png',fullPage:true});
 // Test-only browser storage and HTTP interception; production code has no bypass.
 const uid='00000000-0000-4000-8000-000000000116';
 const user={id:uid,aud:'authenticated',role:'authenticated',email:'athlete@example.invalid',app_metadata:{provider:'google',providers:['google']},user_metadata:{name:'Visual test athlete'},created_at:new Date().toISOString()};
 const exp=Math.floor(Date.now()/1000)+3600;
 const token=Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({sub:uid,exp,aud:'authenticated',role:'authenticated'})).toString('base64url')+'.test';
 await page.route('**/auth/v1/user',route=>route.fulfill({json:user}));
 await page.route('**/rest/v1/rpc/rep_app_checkin',route=>route.fulfill({json:null}));
 await page.route('**/rest/v1/rep_app_activity*',route=>route.fulfill({status:201,body:''}));
 await page.evaluate(({user,token,exp})=>localStorage.setItem('rep-account-v1',JSON.stringify({access_token:token,refresh_token:'visual-test-refresh',token_type:'bearer',expires_at:exp,expires_in:3600,user})),{user,token,exp});
 await page.reload();
 await page.locator('.precision-onboard-form').waitFor();
 assert.equal(await page.evaluate(uid=>localStorage.getItem('rep-registered-v2:'+uid),uid),'yes','Registration acknowledgement required');

 assert.equal(await page.locator('.precision-onboarding').count(),1);
 assert.equal(await page.locator('.cinematic-onboard-art img').evaluate(i=>i.complete&&i.naturalWidth>0),true,'Athlete artwork missing');
 const accent=await page.locator('.precision-onboard-form h1 em').evaluate(e=>getComputedStyle(e).color);
 assert.equal(await page.locator('html').getAttribute('data-finish'),'pearl');assert.ok(accent);assert.match(await page.locator('.rc-build-label').innerText(),/PRECISION/);
 assert.equal(await page.locator('.rep-control-announcement:visible').count(),0,'Notification must not obstruct onboarding');
 await page.screenshot({path:'visual-evidence/01-onboarding.png',fullPage:true});
 await page.getByPlaceholder('Enter your name').fill('Visual test athlete');
 await page.locator('.precision-continue').click();
 await page.getByRole('heading',{name:/Select your Date of Birth/}).waitFor();
 await page.getByLabel('Year',{exact:true}).selectOption(String(new Date().getFullYear()-24));await page.locator('.days button').nth(6).click();
 await page.screenshot({path:'visual-evidence/01b-date-of-birth.png',fullPage:true});
 await page.locator('.precision-continue').click();
 await page.getByPlaceholder('170',{exact:true}).fill('175');await page.getByPlaceholder('55',{exact:true}).fill('70');await page.getByPlaceholder('60',{exact:true}).fill('75');
 await page.screenshot({path:'visual-evidence/02-body-metrics.png',fullPage:true});
 await page.locator('.precision-continue').click();await page.screenshot({path:'visual-evidence/02b-goals.png',fullPage:true});await page.locator('.precision-continue').click();await page.screenshot({path:'visual-evidence/02c-lifestyle.png',fullPage:true});await page.locator('.precision-continue').click();
 await page.locator('.cinematic-shell').waitFor();await page.locator('.cinematic-mission').waitFor();
 await page.locator('.reference-daily-hero').waitFor();
 const dock=page.getByRole('tablist',{name:'REP CULTURE navigation'});
 assert.equal(await dock.getByRole('tab').count(),5);
 // Body Lab must render the actual bundled sculpture, not the SVG fallback.
 await page.getByRole('button',{name:'Open menu',exact:true}).click();
 await page.getByRole('button',{name:'Body Lab',exact:true}).click();
 const lab=page.locator('.reference-body');
 const figure=lab.locator('canvas[data-engine="bundled-sculpt"]');
 await figure.waitFor({state:'visible',timeout:20000});
 await lab.getByRole('heading',{name:'Your body.'}).waitFor();
 assert.equal(await lab.locator('.rep-body-svg').count(),0,'2D fallback is not accepted for visual evidence');
 assert.equal(await lab.locator('.rep-body-selected').innerText(),'SELECTED: Chest');
 const full=lab.getByRole('button',{name:'Full body',exact:true});
 assert.ok(await full.evaluate(e=>{const s=getComputedStyle(e);return parseFloat(s.paddingLeft)>=8&&parseFloat(s.paddingRight)>=8&&parseFloat(s.borderRadius)>=12&&e.scrollWidth<=e.clientWidth+1}),'Body scope pill clipped');
 await page.screenshot({path:'visual-evidence/Body-Chest.png'});
 await figure.screenshot({path:'visual-evidence/Body-Chest-render.png'});
 await lab.getByRole('button',{name:'Lower body',exact:true}).click();
 await lab.getByRole('button',{name:'back',exact:true}).click();
 await lab.getByRole('button',{name:'Hamstrings',exact:true}).click();
 await lab.getByRole('heading',{name:'Hamstrings',exact:true}).waitFor();
 await figure.screenshot({path:'visual-evidence/Body-Hamstrings-render.png'});
 await lab.getByRole('button',{name:'Measurements',exact:true}).click();
 await figure.waitFor({state:'detached'});
 // Exercise scenes and cards: one image per named exercise, not a shared image sheet.
 await dock.getByRole('tab',{name:'Train',exact:true}).click();
 await page.emulateMedia({reducedMotion:'no-preference'});
 const library=page.getByRole('button',{name:/^Exercise library/});
 await library.click();
 const search=page.getByPlaceholder('Exercise, muscle or equipment');
 const thumbs=new Set();
 for(const [name,id,file] of [['Incline Dumbbell Press','incline_db_press','incline-dumbbell-press'],['Flat Barbell Bench Press','flat_bb_bench','flat-barbell-bench-press'],['Flat Dumbbell Press','flat_db_press','flat-dumbbell-press']]){
  await search.fill(name);
  const thumb=page.locator('[data-exercise-thumb="'+id+'"]');
  await thumb.scrollIntoViewIfNeeded();
  await page.waitForFunction(id=>document.querySelector('[data-exercise-thumb="'+id+'"]')?.dataset.thumbnailReady==='true',id,{timeout:30000});
  const image=await thumb.evaluate(e=>getComputedStyle(e).backgroundImage);
  assert.ok(image.includes('data:image/'),'Missing rendered thumbnail: '+name);
  assert.ok(!thumbs.has(image),'Duplicate thumbnail: '+name);thumbs.add(image);
  const row=thumb.locator('xpath=ancestor::div[contains(@class,"rc-entry")]');
  const entry=row.getByRole('button').first();
  await entry.click();
  const canvas=page.locator('.rc-form canvas[data-rep-exercise-renderer]');
  await canvas.waitFor({state:'visible',timeout:20000});
  await canvas.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({path:'visual-evidence/Exercise-'+file+'.png'});
  await canvas.screenshot({path:'visual-evidence/Exercise-'+file+'-render.png'});
  const pause=page.getByRole('button',{name:'Pause',exact:true});await pause.click();
  await page.getByRole('button',{name:'Play',exact:true}).waitFor();
  await page.getByRole('button',{name:'1× speed',exact:true}).click();
  await page.getByRole('button',{name:'0.5× speed',exact:true}).waitFor();
  await entry.click();await canvas.waitFor({state:'detached'});
 }
 assert.equal(thumbs.size,3);
 assert.deepEqual(errors,[],'Uncaught page errors');
 console.log('Body Lab and three exercise screenshot captures passed. Anatomical approval and full catalog motion review are separate requirements.');
}finally{await browser?.close();server.kill()}
