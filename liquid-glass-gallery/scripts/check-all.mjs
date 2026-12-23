import { chromium,expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
await mkdir('screenshots',{recursive:true})
const browser=await chromium.launch({args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true})
  const errors=[];page.on('pageerror',e=>errors.push(String(e)))
  await page.goto('http://127.0.0.1:4173/?view=all&theme='+theme)
  const ids=['tabs','badge','slide','slider','switch','checkbox','select','group','dropdown','popover','menu','input','accordion','toast','date','sweep']
  for(const id of ids){
   const section=page.getByTestId(id+'-demo')
   await section.scrollIntoViewIfNeeded()
   await section.waitFor({state:'visible'})
   await page.waitForTimeout(300)
   await section.screenshot({path:'screenshots/'+theme+'-'+id+'.png'})
  }
  await page.getByRole('button',{name:'Add water',exact:true}).click()
  await expect(page.getByTestId('water-value')).toHaveText('750 ml')
  await page.getByRole('button',{name:'Remove water',exact:true}).click()
  await expect(page.getByTestId('water-value')).toHaveText('500 ml')
  await page.getByPlaceholder('Workout name',{exact:true}).fill('Upper body')
  await expect(page.getByTestId('input-value')).toHaveText('Upper body')
  await page.getByText('Workout reminders',{exact:true}).click()
  await expect(page.getByTestId('switch-value')).toHaveText('Off')
  await page.getByText('Set 1 completed',{exact:true}).click()
  await expect(page.getByTestId('checkbox-value')).toHaveText('Completed')
  const accordion=page.getByTestId('accordion-demo')
  await accordion.getByRole('button',{name:'Chest and back',exact:false}).click()
  await accordion.getByText('Bench press · 3 sets. Lat pulldown · 3 sets.',{exact:true}).waitFor()
  await page.waitForTimeout(750)
  await accordion.screenshot({path:'screenshots/'+theme+'-accordion-open.png'})
  await accordion.getByRole('button',{name:'Close history'}).click()
  const popover=page.getByTestId('popover-demo')
  await popover.getByRole('button',{name:'Readiness details'}).click()
  await page.getByText('Sample recovery information based on rest and training load.',{exact:true}).waitFor()
  await page.waitForTimeout(750)
  await page.screenshot({path:'screenshots/'+theme+'-popover-open.png'})
  await page.getByRole('button',{name:'Close details'}).click()
  if(errors.length)throw new Error(errors.join('\n'))
  await page.close()
 }
}finally{await browser.close()}
