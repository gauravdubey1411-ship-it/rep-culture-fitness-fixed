// Offline approximate nutrition reference. Values are per stated serving, not laboratory measurements.
const foods=[
  ['egg',['eggs','egg'],50,'g',72,6.3,.4,4.8,2],
  ['banana',['bananas','banana'],118,'g',105,1.3,27,.4,1],
  ['oats',['oats'],50,'g',190,7,33,3.5,1],
  ['whey',['whey','protein shake','scoop'],30,'g',120,24,3,1.5,1],
  ['milk',['milk'],250,'ml',150,8,12,8,1],
  ['cooked rice',['cooked rice','rice'],185,'g',240,4.5,53,.5,1],
  ['dal',['dal','lentils','lentil','sambar'],200,'g',180,10,28,3,1],
  ['cooked chicken',['chicken'],120,'g',220,36,0,7,1],
  ['paneer',['paneer'],100,'g',265,18,4,20,1],
  ['peanut butter',['peanut butter','pb'],32,'g',190,7,7,16,1],
  ['curd',['curd','yogurt'],150,'g',110,7,8,5,1],
  ['toast',['toast','bread'],40,'g',110,3.5,21,1.5,2],
  ['roti',['rotis','roti','chapatis','chapati'],40,'g',110,3.5,21,1.5,2],
  ['sattu',['sattu'],40,'g',160,8.5,25,2.5,1]
];
export function estimateMealMacrosFromText(text){
 const sums=[0,0,0,0], matched=[], review=[];
 const clauses=String(text||'').toLowerCase().split(/[,;\n+]|\band\b/).map(x=>x.trim()).filter(Boolean);
 for(const clause of clauses){
  if(/^(?:no|without|skip|zero)\b/.test(clause)){review.push('Excluded: '+clause);continue}
  const candidates=[];
  for(const food of foods){
   for(const alias of food[1]){
    const pattern=new RegExp('\\b'+alias.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')+'\\b','g');
    for(const m of clause.matchAll(pattern))candidates.push({food,alias,index:m.index,end:m.index+m[0].length});
   }
  }
  candidates.sort((a,b)=>a.index-b.index||b.alias.length-a.alias.length);
  let cursor=0, found=0;
  for(const item of candidates){
   if(item.index<cursor)continue;
   const [name,,base,baseUnit,c,p,cb,f,defaultCount]=item.food;
   const before=clause.slice(cursor,item.index).trim();
   if(/\b(?:no|without|skip|zero)\b/.test(before)){review.push('Excluded: '+name);cursor=item.end;continue}
   const amount=before.match(/(?:^|\s)(\d+(?:\.\d+)?)\s*(kg|grams?|g|millilit(?:er|re)s?|ml|lit(?:er|re)s?|l|scoops?|pieces?|whole|x)?\s*$/);
   let factor=defaultCount, portion='assumed '+defaultCount+' serving(s)';
   if(amount){
    const n=Number(amount[1]), unit=amount[2]||'';
    if(!Number.isFinite(n)||n<0){review.push('Check amount: '+clause);cursor=item.end;continue}
    if(/^(kg|g|grams?)$/.test(unit)){
     if(baseUnit!=='g'){review.push('Confirm grams versus ml: '+name);cursor=item.end;continue}
     factor=n*(unit==='kg'?1000:1)/base;portion=n+' '+unit;
    }else if(/^(ml|l|millilit(?:er|re)s?|lit(?:er|re)s?)$/.test(unit)){
     if(baseUnit!=='ml'){review.push('Confirm liquid portion: '+name);cursor=item.end;continue}
     factor=n*(unit==='l'||unit.startsWith('lit')?1000:1)/base;portion=n+' '+unit;
    }else{factor=n;portion=n+' serving(s)'}
   }
   if(factor>100){review.push('Check unusually large portion: '+name);cursor=item.end;continue}
   [c,p,cb,f].forEach((v,i)=>sums[i]+=v*factor);
   matched.push(name+' ('+portion+')');found++;cursor=item.end;
  }
  if(!found)review.push('Not estimated: '+clause);
  else if(clause.slice(cursor).trim())review.push('Check remaining words: '+clause.slice(cursor).trim());
 }
 const note=(matched.length?'Estimated: '+matched.join(', ')+'. ':'No recognized food. ')+(review.length?'Review: '+review.join('; ')+'. ':'')+'Approximate reference portions; confirm all ingredients, oil and quantities.';
 if(!matched.length)return {calories:'',protein:'',carbs:'',fat:'',note};
 const [calories,protein,carbs,fat]=sums.map(Math.round);
 return {calories,protein,carbs,fat,note};
}
