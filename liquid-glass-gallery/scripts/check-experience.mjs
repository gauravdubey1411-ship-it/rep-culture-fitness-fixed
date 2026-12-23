import {chromium,expect} from '@playwright/test'
const browser=await chromium.launch({args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true})
  const errors=[];page.on('pageerror',e=>errors.push(String(e)))
  await page.goto('http://127.0.0.1:4173/?view=experience&theme='+theme)
  await page.getByRole('button',{name:'Log set',exact:true}).click()
  await expect(page.getByText('1 sets',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Add water',exact:true}).click()
  await expect(page.getByText('750 ml',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Bring surfaces together'}).click()
  await expect(page.getByRole('button',{name:'Separate surfaces'})).toBeVisible()
  await page.waitForTimeout(700)
  await page.screenshot({path:'screenshots/'+theme+'-prism-experience.png',fullPage:true})
  if(errors.length)throw new Error(errors.join('\n'))
  await page.close()
 }
}finally{await browser.close()}
