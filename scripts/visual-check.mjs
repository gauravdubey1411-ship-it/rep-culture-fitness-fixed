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
 const openCoach=async()=>{await page.getByRole('button',{name:'Open menu',exact:true}).click();const drawer=page.getByRole('dialog',{name:'Navigation'});assert.equal(await drawer.locator('button').count(),15);await page.screenshot({path:'visual-evidence/Drawer.png'});await drawer.getByRole('button',{name:'REP AI',exact:true}).click();await drawer.waitFor({state:'hidden'})};
 const dock=page.getByRole('tablist',{name:'REP CULTURE navigation'});
 assert.equal(await dock.getByRole('tab').count(),5,'Five core routes in the dock');
 const dockBox=await dock.boundingBox();
 assert.ok(dockBox&&dockBox.width>=350&&dockBox.width<=356&&dockBox.height>=60&&dockBox.height<=66,'Compact floating capsule dimensions');
 for(const name of ['Home','Train','Run','Fuel','Progress'])assert.equal(await dock.getByRole('tab',{name,exact:true}).count(),1,'Missing dock destination '+name);
 await page.screenshot({path:'visual-evidence/03a-floating-dock.png',fullPage:false});
 console.log('Targeted smoke passed: auth, onboarding and five destinations. Testing exercise library before full regression.');
 await dock.getByRole('tab',{name:'Train',exact:true}).click();
 await page.emulateMedia({reducedMotion:'no-preference'});
 const library=page.getByRole('button',{name:'Exercise library',exact:true});
 await library.click();
 await page.locator('.rc-studio').filter({has:library}).getByRole('button',{name:'3D',exact:true}).click();
 await page.locator('.rc-entry button').first().click();
 await page.locator('.rc-form canvas[data-rep-exercise-renderer]').waitFor({timeout:9000});
 await page.locator('.rc-form canvas[data-rep-exercise-renderer]').scrollIntoViewIfNeeded();
 assert.ok(await page.locator('.rc-form canvas[data-rep-exercise-renderer]').evaluate(c=>c.getBoundingClientRect().right<=innerWidth&&c.clientWidth>180));
 await page.waitForTimeout(800);await page.screenshot({path:'visual-evidence/Exercise.png'});
 await library.click();

 await page.emulateMedia({reducedMotion:'reduce'});
 await dock.getByRole('tab',{name:'Home',exact:true}).click();
 console.log('Targeted exercise 3D interaction passed. Starting full feature regression.');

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
 const figure=lab.locator('canvas[data-engine]');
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
 await dock.getByRole('tab',{name:'Fuel',exact:true}).click();
 await page.locator('.reference-water-actions').getByRole('button',{name:/Glass/}).click();
 await page.getByText('+250 ml',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Remove 250 ml',exact:true}).click();
 await page.getByText('-250 ml',{exact:true}).waitFor();
 await page.getByLabel('Daily goal (ml)',{exact:true}).fill('2250');
 await page.getByRole('button',{name:'Save goal',exact:true}).click();
 await page.getByText('Daily goal saved.',{exact:true}).waitFor();
 await page.screenshot({path:'visual-evidence/03e-hydration.png',fullPage:true});
 await dock.getByRole('tab',{name:'Run',exact:true}).click();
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
 await dock.getByRole('tab',{name:'Run',exact:true}).click();
 await page.getByRole('button',{name:'Resume',exact:true}).waitFor();
 page.once('dialog',d=>d.dismiss());
 await page.getByRole('button',{name:'Finish & save',exact:true}).click();
 await page.getByRole('button',{name:'Resume',exact:true}).waitFor();
 assert.equal(await page.locator('.run-warning').count(),0);
 page.once('dialog',d=>d.accept());
 await page.getByRole('button',{name:'Finish & save',exact:true}).click();
 await page.getByRole('button',{name:'Start without sliding',exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Resume',exact:true}).count(),0);
 assert.equal(await page.getByRole('button',{name:'Discard unfinished activity',exact:true}).count(),0);
 await page.screenshot({path:'visual-evidence/06a-recovered-run-reset.png',fullPage:true});
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.waitForTimeout(400);
 await page.evaluate(()=>{
    window.scrollTo(0,0);
    Object.defineProperty(navigator.geolocation,'watchPosition',{configurable:true,value:cb=>{
      let i=0;
      const send=()=>{cb({timestamp:Date.now(),coords:{latitude:17.4+0.000046*i,longitude:78.4+0.00012*Math.sin(i*.45),accuracy:4,altitude:500+i,altitudeAccuracy:4}});i++};
      send();window.trackFixture=setInterval(send,1050);return 99999;
    }});
 });
 await page.waitForTimeout(1100);
 await page.screenshot({path:'visual-evidence/Run.png'});
 await page.getByRole('button',{name:'Start without sliding',exact:true}).click();
 await page.getByRole('button',{name:'Pause',exact:true}).waitFor();
 await page.waitForTimeout(13900);
 await page.evaluate(()=>{clearInterval(window.trackFixture);delete navigator.geolocation.watchPosition});
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:'visual-evidence/Live.png'});
 await page.getByRole('button',{name:'Finish & save',exact:true}).click();
 await page.locator('.rc-result').waitFor({timeout:8000});
 assert.equal(await page.locator('.rc-result>div').count(),6);
 await page.waitForTimeout(1800);
 await page.screenshot({path:'visual-evidence/Summary.png'});
 await page.getByText('Replay route',{exact:true}).click({timeout:8000});
 await page.getByRole('button',{name:'Play route'}).click({timeout:8000});
 await page.waitForTimeout(1800);
 await page.getByRole('button',{name:'Pause replay'}).click({timeout:8000});
 assert.ok(Number(await page.getByLabel('Route position').inputValue())>0);
 await page.screenshot({path:'visual-evidence/Replay.png'});
 await page.getByRole('button',{name:'Create social card',exact:true}).click();
 const studio=page.locator('.rep-modal-backdrop .rc-studio');
 await studio.locator('canvas[aria-label="Card preview"]').waitFor({timeout:8000});
 for(const [name,h] of [['Story',1920],['Square',1080],['Portrait',1350]]){
  await studio.getByRole('button',{name,exact:true}).click();
  assert.equal(await studio.locator('canvas[aria-label="Card preview"]').evaluate(c=>c.height),h);
 }
 assert.equal(await studio.locator('input[type=checkbox]:checked').count(),0);
 const routeToggle=studio.getByRole('checkbox',{name:'Show route map'});
 await routeToggle.check();
 await studio.getByRole('button',{name:'Cutout',exact:true}).click();
 assert.equal(await studio.locator('canvas[aria-label="Card preview"]').evaluate(c=>c.getContext('2d').getImageData(500,300,1,1).data[3]),0,'Cutout must retain transparent pixels');
 await studio.getByRole('button',{name:'Pearl',exact:true}).click();
 await studio.getByRole('button',{name:'Top left',exact:true}).click();
 assert.equal(await studio.getByRole('button',{name:'Top left',exact:true}).getAttribute('aria-pressed'),'true');
 await page.screenshot({path:'visual-evidence/Social.png'});
 const replacePhoto=studio.getByRole('button',{name:'Add background photo'});
 await replacePhoto.scrollIntoViewIfNeeded();
 assert.ok(await replacePhoto.isVisible(),'Photo replacement control must be reachable by scrolling');
 await studio.getByRole('button',{name:'Bottom right',exact:true}).click();
 const [download]=await Promise.all([page.waitForEvent('download',{timeout:60000}),studio.getByRole('button',{name:'Save PNG'}).click({timeout:60000})]);
 assert.equal(download.suggestedFilename(),'REP-CULTURE.png');
 assert.equal(await download.failure(),null,'PNG export must succeed');
 await download.saveAs('visual-evidence/CardExport.png');
 await page.locator('.rep-modal-backdrop').getByRole('button',{name:'Close modal',exact:true}).click();
 await dock.getByRole('tab',{name:'Run',exact:true}).click();
 const activityPhoto=page.locator('.rc-preflight .rc-photo');
 await page.getByRole('button',{name:'Run',exact:true}).and(page.locator('.run-activity-switch button')).click();
 assert.equal(await activityPhoto.getAttribute('data-activity-art'),'run');
 const runPosition=await activityPhoto.evaluate(el=>getComputedStyle(el).backgroundPosition);
 await page.getByRole('button',{name:'Walk',exact:true}).click();
 assert.equal(await activityPhoto.getAttribute('data-activity-art'),'walk');
 assert.equal(await activityPhoto.locator('.rc-walk-art').count(),1);
 await page.screenshot({path:'visual-evidence/Walk-mode.png'});
 await page.getByRole('button',{name:'Cycle',exact:true}).click();
 assert.equal(await page.getByRole('button',{name:'Cycle',exact:true}).getAttribute('aria-pressed'),'true');
 assert.equal(await activityPhoto.getAttribute('data-activity-art'),'cycle');
 assert.notEqual(await activityPhoto.evaluate(el=>getComputedStyle(el).backgroundPosition),runPosition);
 await page.screenshot({path:'visual-evidence/Cycle-mode.png'});
 await page.getByRole('button',{name:'Treadmill',exact:true}).click();
 await page.getByRole('button',{name:'Start without sliding',exact:true}).click();
 await page.waitForTimeout(5500);
 await page.getByRole('button',{name:'Finish & save'}).click();
 await page.getByRole('heading',{name:'Run Complete!'}).waitFor();
 await page.screenshot({path:'visual-evidence/06b-run-completed.png',fullPage:true});
 await page.getByRole('button',{name:'Create social card',exact:true}).waitFor();
 await page.getByRole('button',{name:'Done',exact:true}).click();
 await page.getByRole('heading',{name:'Run Complete!'}).waitFor({state:'hidden'});
 await dock.getByRole('tab',{name:'Run',exact:true}).click();
 await page.getByRole('button',{name:'Treadmill',exact:true}).waitFor();
 await page.locator('section').filter({has:page.getByRole('heading',{name:'Run. Track. Improve.'})}).getByRole('button',{name:'Close',exact:true}).click();
 for(const [tab,file] of [['Train','04-workout'],['REP AI','05-coach'],['Run','06-run'],['Fuel','06c-fuel'],['Progress','07-progress']]){
   if(tab==='REP AI')await openCoach();else await dock.getByRole('tab',{name:tab,exact:true}).click();
   await page.waitForTimeout(250);await page.screenshot({path:'visual-evidence/'+file+'.png',fullPage:true});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'Horizontal overflow '+tab)
 }
 await page.locator('.rep-range').getByRole('button',{name:'Year'}).click();
 assert.equal(await page.locator('.rep-histogram>div').count(),12);
 await page.locator('.rep-range').getByRole('button',{name:'Month'}).click();
 assert.equal(await page.locator('.rep-histogram>div').count(),6);
 await page.locator('.hd-column button').last().click({timeout:8000});
 await page.locator('.hd-insight').waitFor({timeout:6000});
 const emptyBar=page.locator('.hd-column button[aria-pressed=false]:has(i[hidden])').first();
 assert.equal(await emptyBar.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
 const activeIcon=await dock.locator('[role=tab][aria-selected=true]').boundingBox();
 const highlight=await dock.locator('[data-glass-highlight]').boundingBox();
 assert.ok(Math.abs(activeIcon.x+activeIcon.width/2-highlight.x-highlight.width/2)<2,'Dock lens must align with progress');
 await page.screenshot({path:'visual-evidence/Period.png'});
 for(const [width,height] of [[320,640],[360,800],[430,932]]){await page.setViewportSize({width,height});for(const tab of ['Run','Train','Fuel','Progress']){await dock.getByRole('tab',{name:tab,exact:true}).click();await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,`Horizontal overflow ${width} ${tab}`);await page.screenshot({path:`visual-evidence/${width}-${tab}.png`,fullPage:true});}}
 await openCoach();
 await page.getByRole('button',{name:'Build My Split'}).click();
 await page.locator('[data-template]').first().waitFor();
 await page.locator('[data-template]').first().scrollIntoViewIfNeeded();
 await page.screenshot({path:'visual-evidence/07b-templates.png'});
 await page.getByRole('button',{name:'Exercise Pool',exact:true}).click();
 await page.getByLabel('Search exercises').fill('press');
 await page.getByRole('button',{name:'Training Structure',exact:true}).click({timeout:60000});
 await page.locator('[data-template="arnold3"]').click();
 await page.getByRole('button',{name:'Edit Split',exact:true}).click();
 await page.locator('.prism-studio').waitFor();
 await page.getByRole('button',{name:'Close modal',exact:true}).click();
 await page.getByRole('button',{name:'Edit athlete profile'}).click();await page.locator('.rep-profile-hero').waitFor();await page.locator('.rep-live-settings').waitFor();assert.equal(await page.locator('.rc-athlete').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(16, 20, 22)');await page.screenshot({path:'visual-evidence/08-settings.png',fullPage:true});
 await page.getByRole('button',{name:'OLED',exact:true}).click();
 assert.equal(await page.locator('html').getAttribute('data-finish'),'oled');
 await page.screenshot({path:'visual-evidence/09-oled.png',fullPage:true});
 await page.getByRole('button',{name:'Pearl',exact:true}).click();
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.getByRole('button',{name:'Open menu',exact:true}).click();
 await page.getByRole('button',{name:'Close menu',exact:true}).click();
 await page.locator('.prism-menu-overlay').waitFor({state:'hidden'});
 await dock.getByRole('tab',{name:'Train',exact:true}).click();
 for(const i of [1,4,0,2,3,1])await dock.locator('[role=tab]').nth(i).evaluate(b=>b.click());
 assert.equal(await dock.getByRole('tab',{name:'Train',exact:true}).getAttribute('aria-selected'),'true');
 const toggle=page.getByRole('switch',{name:'OLED dark theme'});
 const previous=await toggle.getAttribute('aria-checked');
 await toggle.click();assert.notEqual(await toggle.getAttribute('aria-checked'),previous);await toggle.click();
 await page.getByRole('button',{name:'Start Timer',exact:true}).click({timeout:8000});
 await page.waitForTimeout(1100);
 await page.screenshot({path:'visual-evidence/Training.png'});
 page.once('dialog',d=>d.accept());
 await page.getByRole('button',{name:'Discard workout',exact:true}).click({timeout:8000});
 await page.getByRole('button',{name:'Start Timer',exact:true}).waitFor({timeout:8000});
 await dock.getByRole('tab',{name:'Home',exact:true}).click();
 await page.locator('.approved-dashboard').waitFor();
 // Exercise a WebView whose scrollTo returns a Promise, including effect cleanup.
 await page.evaluate(()=>{
   const scroll=window.scrollTo.bind(window);
   window.scrollTo=(...args)=>Promise.resolve(scroll(...args));
 });
 for(const name of ['Train','Fuel','Progress','Run','Home','Train','Home']){
   const target=dock.getByRole('tab',{name,exact:true});
   await target.tap({timeout:5000});
   await page.waitForTimeout(300);
   assert.equal(await target.getAttribute('aria-selected',{timeout:3000}),'true',name);
   assert.equal(await dock.isVisible(),true);
   assert.equal(await page.getByText('This screen couldn’t open').count(),0);
   assert.ok(await page.locator('main:visible').evaluateAll(nodes=>nodes.some(el=>el.innerText.trim().length>15&&el.getBoundingClientRect().height>90)),name+' blank');
 }
 // Regression: verify every actual icon and highlight in both themes at compact widths.
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const theme of ['pearl','oled']){
   await page.getByRole('button',{name:'Edit athlete profile'}).click();
   await page.getByRole('button',{name:theme==='oled'?'OLED':'Pearl',exact:true}).click();
   for(const width of [320,360,390,430]){
     await page.setViewportSize({width,height:844});
     for(const name of ['Home','Train','Run','Fuel','Progress']){
       const button=dock.getByRole('tab',{name,exact:true});
       await button.click();await page.waitForTimeout(100);
       const checks=await dock.evaluate(el=>{
         const active=el.querySelector('[role=tab][aria-selected=true]'),lens=el.querySelector('[data-glass-highlight]');
         const rect=active.getBoundingClientRect(),h=lens.getBoundingClientRect();
         return {delta:Math.abs(rect.left+rect.width/2-h.left-h.width/2),icons:[...el.querySelectorAll('[role=tab] svg')].map(svg=>({color:getComputedStyle(svg).color,opacity:getComputedStyle(svg).opacity,w:svg.getBoundingClientRect().width})),bubble:h.width,slot:rect.width,height:el.getBoundingClientRect().height};
       });
       assert.ok(checks.delta<2,'Misaligned dock '+theme+' '+width+' '+name);
       assert.ok(checks.bubble<=checks.slot+9,'Oversized dock lens');
       assert.equal(checks.icons.length,5);assert.ok(checks.icons.every(i=>i.opacity==='1'&&i.w>=22));
       assert.ok(Math.abs(checks.height-62)<2,'Dock height changed');
       assert.ok(checks.icons.every(i=>i.color!=='rgba(0, 0, 0, 0)'),'Invisible dock icon');
       if(name==='Run'){
         const switcher=page.locator('.rc-preflight .run-activity-switch-inline');
         await switcher.waitFor({state:'visible'});
         for(const [label,art] of [['Run','run'],['Walk','walk'],['Cycle','cycle']]){
           const target=switcher.getByRole('button',{name:label,exact:true});
           await target.scrollIntoViewIfNeeded();await target.click();
           assert.equal(await target.getAttribute('aria-pressed'),'true');
           assert.equal(await page.locator('.rc-photo').getAttribute('data-activity-art'),art);
           const layout=await switcher.evaluate(el=>{
             const box=el.getBoundingClientRect();const card=el.closest('.rc-preflight');
             const ready=card.querySelector('.rc-ready').getBoundingClientRect(),photo=card.querySelector('.rc-photo').getBoundingClientRect(),plan=card.querySelector('.rc-plan').getBoundingClientRect();
             return {position:getComputedStyle(el).position,below:box.top>=Math.max(ready.bottom,photo.bottom)-1,above:box.bottom<=plan.top+1,buttons:[...el.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect(),s=getComputedStyle(b);return {inside:r.left>=box.left&&r.right<=box.right&&r.top>=box.top&&r.bottom<=box.bottom,height:r.height,width:r.width,fg:s.color,bg:s.backgroundColor,scroll:b.scrollWidth,client:b.clientWidth}})};
           });
           assert.notEqual(layout.position,'fixed');assert.ok(layout.below&&layout.above,'Activity selector overlaps photo/greeting/plan '+theme+' '+width);
           assert.equal(layout.buttons.length,3);assert.ok(layout.buttons.every(b=>b.inside&&b.height>=44&&b.width>44&&b.scroll<=b.client+1&&b.fg!=='rgba(0, 0, 0, 0)'),'Activity controls clipped '+theme+' '+width);
         }
         await page.screenshot({path:'visual-evidence/Activity-selector-'+theme+'-'+width+'.png'});
         await switcher.getByRole('button',{name:'Run',exact:true}).click();
       }
     }
     await page.screenshot({path:'visual-evidence/Dock-'+theme+'-'+width+'.png'});
   }
 }
 await page.screenshot({path:'visual-evidence/AfterTouchNavigation.png'});
 assert.deepEqual(errors,[],'Uncaught errors');
 console.log('Packaged web UI smoke test passed: onboarding completed and all primary routes rendered. Screenshots attached separately.');
}finally{await browser?.close();server.kill()}

