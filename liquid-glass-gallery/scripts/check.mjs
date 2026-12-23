import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
await mkdir('screenshots',{recursive:true})
const browser=await chromium.launch({args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try {
 for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true})
  const errors=[];page.on('pageerror',e=>errors.push(String(e)))
  await page.goto('http://127.0.0.1:4173/?theme='+theme)
  await page.getByRole('button',{name:'Start workout'}).waitFor()
  const webgl=await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'))
  console.log(theme,'WebGL2 context available:',webgl)
  if(!webgl)throw new Error('WebGL2 unavailable')
  await page.waitForTimeout(800)
  await page.screenshot({path:'screenshots/'+theme+'-idle.png',fullPage:true})
  await page.getByRole('button',{name:'Play',exact:true}).click()
  await page.getByRole('button',{name:'Pause',exact:true}).waitFor()
  await page.getByRole('button',{name:'Stop',exact:true}).click()
  await page.getByRole('button',{name:'Play',exact:true}).waitFor()
  await page.getByRole('button',{name:'Deploy',exact:true}).click()
  await page.getByText('Deploying…',{exact:true}).filter({visible:true}).first().waitFor({timeout:3500})
  await page.screenshot({path:'screenshots/'+theme+'-deploying.png',fullPage:true})
  await page.getByText('Deployed',{exact:true}).filter({visible:true}).first().waitFor({timeout:15000})
  await page.waitForTimeout(650)
  await page.screenshot({path:'screenshots/'+theme+'-deployed.png',fullPage:true})
  await page.getByRole('button',{name:'Start over'}).click()
  await page.getByRole('button',{name:'Deploy',exact:true}).waitFor({timeout:15000})
  const tabs=page.getByRole('tablist',{name:'REP CULTURE navigation'})
  await tabs.scrollIntoViewIfNeeded()
  for(const label of ['Train','Run','Fuel','Progress','Home']){
   const tab=tabs.getByRole('tab',{name:label,exact:true})
   await tab.click()
   await page.waitForFunction(l=>[...document.querySelectorAll('[role=tab]')].some(e=>e.getAttribute('aria-selected')==='true'&&e.textContent.trim()===l),label)
   await page.waitForTimeout(500)
   if(label==='Run'||label==='Progress')await page.screenshot({path:'screenshots/'+theme+'-nav-'+label.toLowerCase()+'.png',fullPage:true})
  }
  if(errors.length)throw new Error(errors.join('\n'))
  await page.close()
 }
}finally{await browser.close()}
