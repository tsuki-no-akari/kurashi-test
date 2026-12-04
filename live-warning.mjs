export function warningURL(office){if(!/^\d{6}$/.test(office))throw Error('地域未選択');return `https://www.jma.go.jp/bosai/warning/data/r8/${office}.json`;}
// Experimental positive-only detection: never asserts absence or safety.
export function parseWarnings(raw,code,now=Date.now()){
 if(!Array.isArray(raw)||!raw.length||!/^\d{6}$/.test(code))throw Error('形式不明');
 let matched=0, active=0, unknown=0;
 for(const report of raw){const time=Date.parse(report?.reportDatetime);if(!Number.isFinite(time)||time>now+300000||!Array.isArray(report?.warning?.class10Items)){unknown++;continue;}
 for(const item of report.warning.class10Items){if(item.areaCode!==code)continue;matched++;if(!Array.isArray(item.kinds)||!item.kinds.length){unknown++;continue;}for(const kind of item.kinds){const s=kind?.status;if(s==='解除'||s==='発表警報・注意報はなし')continue;if(typeof s==='string'&&s.length&&typeof kind.code==='string')active++;else unknown++;}}}
 if(!matched)throw Error('対象地域なし');return {active,unknown,fetched:now};
}
export async function fetchWarnings(office,code){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(warningURL(office),{signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('通信エラー');return parseWarnings(await r.json(),code);}finally{clearTimeout(t);}}
