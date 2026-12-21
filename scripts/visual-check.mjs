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
 assert.equal(accent,'rgb(75, 115, 128)');assert.match(await page.locator('.rc-build-label').innerText(),/PRECISION/);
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
 const dock=page.locator('.reference-floating-dock');
 assert.equal(await dock.getByRole('button').count(),6,'All six routes must remain in the floating dock');
 const dockBox=await dock.boundingBox();
 assert.ok(dockBox&&dockBox.width<=328.5&&dockBox.height>=54&&dockBox.height<=57,'Compact floating capsule dimensions');
 for(const name of ['Today','Train','Run','Fuel','REP AI','Progress'])assert.equal(await dock.getByRole('button',{name,exact:true}).count(),1,'Missing dock destination '+name);
 await page.screenshot({path:'visual-evidence/03a-floating-dock.png',fullPage:false});

 assert.equal(await page.locator('.reference-daily-hero .reference-dial').count(),1,'Missing readiness ring');
 await page.getByRole('button',{name:'Check in today'}).click();
 await page.getByRole('button',{name:'Sleep quality 4 of 5',exact:true}).click();
 await page.getByRole('button',{name:'Energy 4 of 5',exact:true}).click();
 await page.getByRole('button',{name:'Muscle soreness 2 of 5',exact:true}).click();
 await page.getByRole('button',{name:'Save check-in',exact:true}).click();
 await page.getByRole('button',{name:'Update check-in'}).waitFor();
 assert.equal(await page.locator('.rep-steps-panel').count(),1,'Missing step dashboard');
 await page.screenshot({path:'visual-evidence/03-dashboard.png',fullPage:true});
 // Calendar layout and state regression: no shrinking or horizontal clipping.
 await page.getByRole('button',{name:'Open menu',exact:true}).click();
 await page.getByRole('button',{name:'Calendar',exact:true}).click();
 const calendar=page.locator('.reference-calendar-sheet');
 await calendar.waitFor();
 const calendarBox=await calendar.boundingBox();
 assert.ok(calendarBox&&calendarBox.width>=350,'Calendar should use available app width');
 const monthLabel=calendar.locator('.reference-calendar-month strong');
 const currentMonth=await monthLabel.innerText();
 await calendar.getByRole('button',{name:'Next month',exact:true}).click();
 assert.notEqual(await monthLabel.innerText(),currentMonth);
 await calendar.getByRole('button',{name:'Previous month',exact:true}).click();
 assert.equal(await monthLabel.innerText(),currentMonth);
 const schedule=calendar.locator('.reference-calendar-field select');
 const original=await schedule.inputValue();
 await schedule.selectOption('rest');
 await calendar.locator('.reference-calendar-status').filter({hasText:'Rest'}).waitFor();
 await page.screenshot({path:'visual-evidence/03b-calendar.png',fullPage:false});
 await calendar.getByRole('button',{name:'Close modal',exact:true}).click();
 await page.getByRole('button',{name:'Open menu',exact:true}).click();
 await page.getByRole('button',{name:'Calendar',exact:true}).click();
 assert.equal(await schedule.inputValue(),'rest','Calendar selection must persist');
 await schedule.selectOption(original);
 await calendar.getByRole('button',{name:'Close modal',exact:true}).click();

 // Exercise the actual WebGL renderer and its accessible muscle controls.
 await page.getByRole('button',{name:'Open menu',exact:true}).click();
 await page.getByRole('button',{name:'Body Lab',exact:true}).click();
 const lab=page.locator('.reference-body');
 const figure=lab.locator('canvas');
 await figure.waitFor({state:'visible'});
 await lab.getByRole('button',{name:'side',exact:true}).click();
 await page.screenshot({path:'visual-evidence/03c-body-side.png',fullPage:true});
 await lab.getByRole('button',{name:'Hamstrings',exact:true}).click();
 await lab.getByRole('heading',{name:'Hamstrings',exact:true}).waitFor();
 await lab.getByRole('button',{name:'Recovery',exact:true}).click();
 await lab.getByText(/Time since training only/).waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'Body Lab overflow');
 await page.screenshot({path:'visual-evidence/03d-body-recovery.png',fullPage:true});
 await lab.getByRole('button',{name:'Measurements',exact:true}).click();
 assert.equal(await figure.count(),0,'Release the 3D canvas on exit');
 const weight=lab.locator('form input').first();
 await weight.fill('62.5');
 await lab.getByRole('button',{name:'Save measurements',exact:true}).click();
 await lab.getByRole('button',{name:'Edit',exact:true}).click();
 await weight.fill('63.5');
 await lab.getByRole('button',{name:/^Update /}).click();
 await lab.getByRole('button',{name:'Edit',exact:true}).waitFor();
 await lab.getByText(/weight: 63\.5 kg/).waitFor();
 await dock.getByRole('button',{name:'Fuel',exact:true}).click();
 await page.locator('.reference-water-actions').getByRole('button',{name:/Glass/}).click();
 await page.getByText('+250 ml',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Remove 250 ml',exact:true}).click();
 await page.getByText('-250 ml',{exact:true}).waitFor();
 await page.screenshot({path:'visual-evidence/03e-hydration.png',fullPage:true});
 await page.locator('nav').getByRole('button',{name:'Run',exact:true}).click();
 await page.getByRole('heading',{name:'Run. Track. Improve.'}).waitFor();
 // Test-only device position; the map style and tiles are real network resources.
 await page.getByRole('button',{name:'Enable GPS',exact:true}).click();
 await page.getByRole('button',{name:/GPS ±/}).waitFor({timeout:30000});
 await page.locator('[data-map-ready="true"] canvas.maplibregl-canvas').waitFor({timeout:60000});
 await page.getByRole('button',{name:'Recenter map'}).click();
 await page.getByRole('button',{name:'Tilt map'}).click();
 await page.getByRole('button',{name:'Expand map'}).click();
 await page.getByRole('button',{name:'Shrink map'}).click();
 await page.screenshot({path:'visual-evidence/06-real-map.png',fullPage:true});
 // Regression: a zero-distance recovered run must be discardable without deleting saved history.
 await page.getByRole('button',{name:'Start without sliding',exact:true}).click();
 await page.getByRole('button',{name:'Pause',exact:true}).waitFor();
 await page.waitForTimeout(7200);
 await page.reload();
 await page.locator('nav').getByRole('button',{name:'Run',exact:true}).click();
 await page.getByRole('button',{name:'Resume',exact:true}).waitFor();
 await page.getByRole('button',{name:'Finish & save',exact:true}).click();
 await page.getByRole('alert').filter({hasText:'No usable GPS distance recorded'}).waitFor();
 await page.screenshot({path:'visual-evidence/06a-recovered-run-error.png',fullPage:true});
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Discard unfinished activity',exact:true}).click();
 await page.getByRole('button',{name:'Start without sliding',exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Resume',exact:true}).count(),0);
 assert.equal(await page.getByRole('button',{name:'Discard unfinished activity',exact:true}).count(),0);
 await page.screenshot({path:'visual-evidence/06a-recovered-run-reset.png',fullPage:true});
 await page.getByRole('button',{name:'Cycle',exact:true}).click();
 assert.equal(await page.getByRole('button',{name:'Cycle',exact:true}).getAttribute('aria-pressed'),'true');
 await page.getByRole('button',{name:'Treadmill',exact:true}).click();
 await page.getByRole('button',{name:'Start without sliding',exact:true}).click();
 await page.waitForTimeout(5500);
 await page.getByRole('button',{name:'Finish & save'}).click();
 await page.getByRole('heading',{name:'Run Complete!'}).waitFor();
 await page.screenshot({path:'visual-evidence/06b-run-completed.png',fullPage:true});
 await page.getByRole('button',{name:'Create social card',exact:true}).waitFor();
 await page.getByRole('button',{name:'Done',exact:true}).click();
 await page.getByRole('heading',{name:'Run Complete!'}).waitFor({state:'hidden'});
 await page.locator('nav').getByRole('button',{name:'Run',exact:true}).click();
 await page.getByRole('button',{name:'Treadmill',exact:true}).waitFor();
 await page.locator('section').filter({has:page.getByRole('heading',{name:'Run. Track. Improve.'})}).getByRole('button',{name:'Close',exact:true}).click();
 for(const [tab,file] of [['Train','04-workout'],['REP AI','05-coach'],['Run','06-run'],['Fuel','06c-fuel'],['Progress','07-progress']]){
   await page.locator('nav').getByRole('button',{name:tab,exact:true}).click();
   await page.waitForTimeout(250);await page.screenshot({path:'visual-evidence/'+file+'.png',fullPage:true});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'Horizontal overflow '+tab)
 }
 for(const [width,height] of [[320,640],[360,800],[430,932]]){await page.setViewportSize({width,height});for(const tab of ['Run','Train','Fuel','Progress']){await page.locator('nav').getByRole('button',{name:tab,exact:true}).click();await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,`Horizontal overflow ${width} ${tab}`);await page.screenshot({path:`visual-evidence/${width}-${tab}.png`,fullPage:true});}}
 await page.getByRole('button',{name:'Edit athlete profile'}).click();await page.locator('.rep-profile-hero').waitFor();await page.locator('.rep-live-settings').waitFor();await page.screenshot({path:'visual-evidence/08-settings.png',fullPage:true});
 assert.deepEqual(errors,[],'Uncaught errors');
 console.log('Packaged web UI smoke test passed: onboarding completed and all primary routes rendered. Screenshots attached separately.');
}finally{await browser?.close();server.kill()}
