import {evaluate} from './rules.mjs';
export const states=['未設定','読込中','取得成功','通信失敗','期限切れ','警報未取得','警報あり','欠測'];
import {articles,words} from './content.mjs';
export {articles,words};
export function search(q='',group='',category=''){const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));q=norm(q.trim());return articles.filter(a=>(!group||a.group===group)&&(!category||a.category===category)&&[a.title,a.kana,a.category,a.keywords,a.summary].some(s=>norm(s).includes(q)));}
export function fixture(state){let d={mode:'fixture',rulesEnabled:true,state:'fresh',region:{municipalityId:'fixture',forecastAreaId:'fixture-area'},issuedAt:'2026-12-04T05:00:00+09:00',fetchedAt:'2026-12-04T08:00:00+09:00',expiresAt:'2026-12-04T12:00:00+09:00',alerts:{state:'fresh',items:[]},forecast:[6,12].map(h=>({start:`2026-12-04T${String(h).padStart(2,'0')}:00:00+09:00`,end:`2026-12-04T${String(h+6).padStart(2,'0')}:00:00+09:00`,precipProbabilityPct:10,humidityPct:50,temperatureC:15,windSpeedMps:2,precipitationMm:0}))};if(state==='期限切れ')d.expiresAt=d.fetchedAt;if(state==='警報未取得')d.alerts.state='unavailable';if(state==='警報あり')d.alerts.items=['架空の警報'];if(state==='欠測')d.forecast[0].precipProbabilityPct=null;if(!['取得成功','警報未取得','警報あり','欠測','期限切れ'].includes(state))d.state='unavailable';return d;}
export function judgement(state,kind){return evaluate(fixture(state),state==='未設定'?null:'fixture','2026-12-04T09:00:00+09:00','2026-12-04T15:00:00+09:00',kind,'2026-12-04T08:00:00+09:00');}

export function eligibleWordsForMonth(month){return words.filter(w=>w.status==="reviewed-draft"&&(w.condition==="all-season"||(w.condition==="month"&&w.months?.includes(month)))&&(!w.article||articles.some(a=>a.id===w.article&&a.status==="reviewed-draft")));}
