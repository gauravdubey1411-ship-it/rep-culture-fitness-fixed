const ROUTES=new Set(['home','workout','run','fuel','progress','body','coach','calendar']);
export const SECTIONS={feature:'New features',improvement:'Improvements',fix:'Fixes',performance:'Performance'};
export function buildNumber(stamp){const m=String(stamp||'').match(/^\d+\.\d+\.\d+-(\d+)-[a-f0-9]{7,40}$/i);return m?m[1]:null}
export function normalizeNotes(row,build){if(!row||String(row.build_number)!==String(build)||row.approved!==true||!Array.isArray(row.items))return null;const items=row.items.slice(0,30).filter(n=>n&&Object.hasOwn(SECTIONS,n.kind)&&typeof n.title==='string'&&n.title.trim()&&typeof n.description==='string'&&n.description.trim()).map(n=>({kind:n.kind,title:n.title.trim().slice(0,120),description:n.description.trim().slice(0,800),route:n.kind==='feature'&&ROUTES.has(n.route)?n.route:null}));return items.length?{build_number:String(build),approved:true,items}:null}
export const seenKey=build=>'rep.whats-new.seen.v1:'+build;
export const cacheKey=build=>'rep.whats-new.cache.v1:'+build;
export function shouldShow({build,existing,storage}){if(!build||!existing)return false;try{return storage.getItem(seenKey(build))!=='yes'}catch{return true}}
export function markSeen(storage,build){if(!build)return false;try{storage.setItem(seenKey(build),'yes');return true}catch{return false}}
