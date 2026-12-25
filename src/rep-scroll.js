// Keep route resets and active-tab taps on the actual scroll viewport.
export function scrollRepPage(options={top:0,left:0,behavior:'auto'}){
 const page=document.querySelector('.rep-page-scroll');
 if(page){try{return page.scrollTo(options)}catch{page.scrollTop=options.top??0;return}}
 return window.scrollTo(options);
}
