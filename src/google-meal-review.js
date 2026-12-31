// Local preview workflow. No provider calls, cloud sync or account linking.
const SOURCE='user-imported-ai-estimate';
const NUTRIENTS=['calories','protein','carbs','fat'];
function validID(id){return typeof id==='string'&&/^[a-zA-Z0-9_-]{8,128}$/.test(id)}
function adult(age){return Number.isFinite(Number(age))&&Number(age)>=18}
export function beginMealReview(draft,id,age){
 if(!adult(age))throw Error('Google meal import is available for adults only.');
 if(!validID(id)||draft?.source!==SOURCE||draft.requiresConfirmation!==true||!Array.isArray(draft.items)||draft.items.length<1||draft.items.length>20)throw Error('Invalid meal draft.');
 return {...draft,reviewId:id,items:draft.items.map(i=>({...i}))};
}
export function reviewedMealRecord(draft,{age,date,time}){
 if(!adult(age)||draft?.source!==SOURCE||draft.requiresConfirmation!==true||!validID(draft.reviewId))throw Error('Import a valid meal draft before confirming.');
 if(typeof draft.name!=='string'||!draft.name.trim()||draft.name.length>120)throw Error('Enter a meal name (up to 120 characters).');
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||typeof time!=='string'||!/^\d{2}:\d{2}$/.test(time))throw Error('Invalid meal date or time.');
 const values={};
 for(const k of NUTRIENTS){const raw=draft[k];if((typeof raw!=='number'&&typeof raw!=='string')||String(raw).trim()===''||!Number.isFinite(Number(raw))||Number(raw)<0||Number(raw)>10000)throw Error('Enter all four valid nutrition values.');values[k]=Number(raw);}
 if(!Array.isArray(draft.items)||draft.items.length<1||draft.items.length>20||draft.items.some(i=>!i||typeof i.name!=='string'||!i.name.trim()||i.name.length>120||typeof i.portion!=='string'||!i.portion.trim()||i.portion.length>120))throw Error('Review the food items and portions.');
 return {id:'ai-meal-'+draft.reviewId,date,time,name:draft.name.trim(),...values,source:SOURCE};
}
export function applyReviewedMeal(state,record){
 if(!adult(state.profile?.age)||record?.source!==SOURCE||!Array.isArray(state.meals))return state;
 if(state.meals.some(m=>m.id===record.id))return state;
 return {...state,xp:state.xp+15,meals:[record,...state.meals]};
}
