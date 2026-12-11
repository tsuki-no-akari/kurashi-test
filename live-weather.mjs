export const SOURCE='https://www.jma.go.jp/bosai/forecast/data/forecast/110000.json';
export function parseForecast(raw, now=Date.now(), code='110010') {
 const f=raw?.[0], issued=Date.parse(f?.reportDatetime);
 if(!Number.isFinite(issued)||issued>now+300000||now-issued>24*3600000||!Array.isArray(f.timeSeries))throw Error('発表時刻または予報形式を確認できません');
 function rows(field,code){const s=f.timeSeries.find(s=>Array.isArray(s.areas)&&s.areas.some(a=>a.area?.code===code&&Array.isArray(a[field])));const a=s?.areas.find(a=>a.area?.code===code&&Array.isArray(a[field]));if(!a||!Array.isArray(s.timeDefines)||s.timeDefines.length!==a[field].length)return [];return s.timeDefines.map((time,i)=>({time,value:a[field][i]})).filter(r=>Number.isFinite(Date.parse(r.time))&&typeof r.value==='string'&&r.value.trim()!=='');}
 const weather=rows('weathers',code), rain=rows('pops',code).filter(r=>/^\d{1,3}$/.test(r.value)&&Number(r.value)<=100&&Date.parse(r.time)+6*3600000>now);
 if(!weather.length)throw Error('選択地域の予報がありません');
 return {issued:f.reportDatetime,fetched:new Date(now).toISOString(),weather,rain};
}
export async function fetchForecast(office,code){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);try{const r=await fetch(forecastURL(office),{signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('通信エラー');return parseForecast(await r.json(),Date.now(),code);}finally{clearTimeout(timer);}}

export function forecastURL(office){if(!/^\d{6}$/.test(office))throw Error('地域未選択');return `https://www.jma.go.jp/bosai/forecast/data/forecast/${office}.json`;}
export function parseAreas(raw){return Object.entries(raw?.class10s||{}).filter(([code,a])=>/^\d{6}$/.test(code)&&/^\d{6}$/.test(a.parent)&&typeof a.name==='string'&&typeof raw.offices?.[a.parent]?.name==='string').map(([code,a])=>({code,office:a.parent,name:raw.offices[a.parent].name+' / '+a.name})).sort((a,b)=>a.code.localeCompare(b.code));}
export async function fetchAreas(){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch('https://www.jma.go.jp/bosai/common/const/area.json',{signal:c.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('通信エラー');const a=parseAreas(await r.json());if(!a.length)throw Error('地域一覧なし');return a;}finally{clearTimeout(t);}}

// Icons summarize explicit forecast text, never probability or observed conditions.
export function weatherKinds(text){return [...new Set((String(text).match(/晴|曇|くもり|雨|雪/g)||[]).map(x=>({'晴':'sun','曇':'cloud','くもり':'cloud','雨':'rain','雪':'snow'})[x]))];}
export function todayForecast(live,status,now=Date.now()){
 if(status!=='取得成功'||!live||!(now-Date.parse(live.fetched)>=0&&now-Date.parse(live.fetched)<1800000&&now-Date.parse(live.issued)>=-300000&&now-Date.parse(live.issued)<86400000))return null;
 const day=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(t);
 return (live.weather||[]).filter(r=>Number.isFinite(Date.parse(r.time))&&Date.parse(r.time)<=now&&day(Date.parse(r.time))===day(now)).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))[0]||null;
}
