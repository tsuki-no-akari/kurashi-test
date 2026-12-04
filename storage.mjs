export const KEY='kurashi:test:v010', HISTORY='kurashi:test:history:v1', APP='kurashi:test';
export const defaults={region:false,cat:true,large:false,favs:[],reminder:false};
export function validate(p){if(!p||!Array.isArray(p.favs)||p.favs.length>10000||!p.favs.every(x=>typeof x==='string'&&x.length<=100))throw Error('設定形式が不正です');let out={...defaults};for(const k of ['region','cat','large','reminder'])if(typeof p[k]==='boolean')out[k]=p[k];out.favs=[...new Set(p.favs)];return out;}
export function historyValid(h){if(!Array.isArray(h)||h.length>365||!h.every(x=>x&&typeof x.id==='string'&&x.id.length<=100&&/^\d{4}-\d{2}-\d{2}$/.test(x.day)))throw Error('履歴形式が不正です');return h.map(({id,day})=>({id,day}));}
export function backup(p,h){return {app:APP,format:1,prefs:validate(p),history:historyValid(h)};}
export function restore(b,p,h){if(b?.app!==APP||b.format!==1)throw Error('別のアプリまたは未対応の形式です');let n=validate(b.prefs),r=historyValid(b.history);return {prefs:{...n,favs:[...new Set([...p.favs,...n.favs])]},history:[...new Map([...h,...r].map(x=>[x.day+':'+x.id,x])).values()].sort((a,b)=>a.day.localeCompare(b.day)).slice(-365)};}
