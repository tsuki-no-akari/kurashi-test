import {evaluate} from './rules.mjs';
export const states=['未設定','読込中','取得成功','通信失敗','期限切れ','警報未取得','警報あり','欠測'];
import {articles,words} from './content.mjs';
export {articles,words};
export function search(q='',group='',category=''){const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));const terms=norm(q.trim()).split(/\s+/).filter(Boolean);return articles.filter(a=>(!group||a.group===group)&&(!category||a.category===category)&&terms.every(t=>[a.title,a.kana,a.category,a.keywords,a.summary,a.body,a.steps].some(s=>norm(s).includes(t))));}
export function fixture(state){let d={mode:'fixture',rulesEnabled:true,state:'fresh',region:{municipalityId:'fixture',forecastAreaId:'fixture-area'},issuedAt:'2026-12-04T05:00:00+09:00',fetchedAt:'2026-12-04T08:00:00+09:00',expiresAt:'2026-12-04T12:00:00+09:00',alerts:{state:'fresh',items:[]},forecast:[6,12].map(h=>({start:`2026-12-04T${String(h).padStart(2,'0')}:00:00+09:00`,end:`2026-12-04T${String(h+6).padStart(2,'0')}:00:00+09:00`,precipProbabilityPct:10,humidityPct:50,temperatureC:15,windSpeedMps:2,precipitationMm:0}))};if(state==='期限切れ')d.expiresAt=d.fetchedAt;if(state==='警報未取得')d.alerts.state='unavailable';if(state==='警報あり')d.alerts.items=['架空の警報'];if(state==='欠測')d.forecast[0].precipProbabilityPct=null;if(!['取得成功','警報未取得','警報あり','欠測','期限切れ'].includes(state))d.state='unavailable';return d;}
export function judgement(state,kind){return evaluate(fixture(state),state==='未設定'?null:'fixture','2026-12-04T09:00:00+09:00','2026-12-04T15:00:00+09:00',kind,'2026-12-04T08:00:00+09:00');}

export function eligibleWordsForMonth(month){return words.filter(w=>w.status==="reviewed-draft"&&(w.condition==="all-season"||(w.condition==="month"&&w.months?.includes(month)))&&(!w.article||articles.some(a=>a.id===w.article&&a.status==="reviewed-draft")));}

// Stable daily rotation in Japan calendar time; seasonal messages get a regular turn.
export function dailyWords(date){
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date); if(!m)throw Error('日付形式が不正です');
 const day=Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3])/86400000);
 const all=eligibleWordsForMonth(+m[2]); const seasonal=all.filter(w=>w.condition==='month'); const regular=all.filter(w=>w.condition==='all-season');
 const pool=seasonal.length&&day%3===0?seasonal:regular.length?regular:all;
 if(!pool.length)return []; const i=((day%pool.length)+pool.length)%pool.length; const first=pool[i];
 return [first,...all.filter(w=>w.id!==first.id)];
}
