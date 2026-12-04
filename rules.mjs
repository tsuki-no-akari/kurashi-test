// Design prototype only. No live weather or production output.
export function evaluate(d, region, start, end, kind, now, material=false) {
 const result=(state,reason)=>({state,reason});
 const t=x=>typeof x==='string'?Date.parse(x):NaN;
 const a=t(start),b=t(end),n=t(now);
 if(d.mode!=='fixture'||d.rulesEnabled!==true||d.state!=='fresh'||!region||d.region?.municipalityId!==region||![a,b,n,t(d.issuedAt),t(d.fetchedAt),t(d.expiresAt)].every(Number.isFinite)||a>=b||a<n||t(d.issuedAt)>t(d.fetchedAt)||t(d.fetchedAt)>n||n>=t(d.expiresAt)||!Array.isArray(d.forecast)||!['laundry','bedding','umbrella'].includes(kind))return result('unknown','gate');
 if(d.alerts?.state!=='fresh'||!Array.isArray(d.alerts.items))return result('unknown','alerts');
 if(d.alerts.items.length)return result('safety','official_alert');
 const rows=d.forecast.filter(r=>t(r.start)<b&&t(r.end)>a).sort((x,y)=>t(x.start)-t(y.start));
 let cursor=a;
 for(const r of rows){if(!Number.isFinite(t(r.start))||!Number.isFinite(t(r.end))||t(r.start)>=t(r.end)||t(r.start)>cursor||t(r.end)<=cursor)return result('unknown','coverage');cursor=t(r.end);}
 if(cursor<b)return result('unknown','coverage');
 const valid=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
 if(!rows.every(r=>valid(r.precipProbabilityPct,0,100)))return result('unknown','rain_missing');
 const p=Math.max(...rows.map(r=>r.precipProbabilityPct));
 if(kind==='umbrella')return result(p>=40?'caution':p>=20?'caution':'favorable',p>=40?'carry':p>=20?'folding':'check_latest');
 if(rows.some(r=>valid(r.windSpeedMps,0,200)&&r.windSpeedMps>=10))return result('alternative','wind');
 if(p>=40||rows.some(r=>valid(r.precipitationMm,0,10000)&&r.precipitationMm>0))return result('alternative','rain');
 if(p>=20)return result('caution','rain');
 if(!rows.every(r=>valid(r.windSpeedMps,0,200)&&valid(r.humidityPct,0,100)&&valid(r.temperatureC,-90,60)&&valid(r.precipitationMm,0,10000)))return result('unknown','outdoor_data_missing');
 if(kind==='bedding'&&!material)return result('unknown','care_label');
 return result('caution','low_rain_not_drying_assessment');
}
