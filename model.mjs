import {evaluate} from './rules.mjs?v=100rc39b109';
export const states=['未設定','読込中','取得成功','通信失敗','期限切れ','警報未取得','警報あり','欠測'];
import {articles,words} from './content.mjs?v=100rc39b109';
export {articles,words};
// Prefer article titles and reading/keywords over incidental mentions in the body.
export function search(q='',group='',category=''){
 const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 const query=norm(q.trim());const terms=query.split(/\s+/).filter(Boolean);
 const fields=a=>[a.title,a.kana,a.category,a.keywords,a.summary,a.body,a.steps].map(norm);
 const hits=articles.filter(a=>(!group||a.group===group)&&(!category||a.category===category)&&terms.every(t=>fields(a).some(s=>s.includes(t))));
 const score=a=>{const f=fields(a);return (f[0]===query||f[1]===query?1000:0)+terms.reduce((n,t)=>n+Math.max(...f.map((s,i)=>s.includes(t)?[100,85,40,65,20,10,10][i]:0)),0);};
 return hits.sort((a,b)=>(terms.length?score(b)-score(a):0)||a.kana.localeCompare(b.kana,'ja'));
}

export function fixture(state){let d={mode:'fixture',rulesEnabled:true,state:'fresh',region:{municipalityId:'fixture',forecastAreaId:'fixture-area'},issuedAt:'2026-12-04T05:00:00+09:00',fetchedAt:'2026-12-04T08:00:00+09:00',expiresAt:'2026-12-04T12:00:00+09:00',alerts:{state:'fresh',items:[]},forecast:[6,12].map(h=>({start:`2026-12-04T${String(h).padStart(2,'0')}:00:00+09:00`,end:`2026-12-04T${String(h+6).padStart(2,'0')}:00:00+09:00`,precipProbabilityPct:10,humidityPct:50,temperatureC:15,windSpeedMps:2,precipitationMm:0}))};if(state==='期限切れ')d.expiresAt=d.fetchedAt;if(state==='警報未取得')d.alerts.state='unavailable';if(state==='警報あり')d.alerts.items=['架空の警報'];if(state==='欠測')d.forecast[0].precipProbabilityPct=null;if(!['取得成功','警報未取得','警報あり','欠測','期限切れ'].includes(state))d.state='unavailable';return d;}
export function judgement(state,kind){return evaluate(fixture(state),state==='未設定'?null:'fixture','2026-12-04T09:00:00+09:00','2026-12-04T15:00:00+09:00',kind,'2026-12-04T08:00:00+09:00');}

export function eligibleWordsForMonth(month){return words.filter(w=>w.status==="reviewed-draft"&&(w.condition==="all-season"||(w.condition==="month"&&w.months?.includes(month)))&&(!w.article||articles.some(a=>a.id===w.article&&a.status==="reviewed-draft")));}

// Deterministic daily rotation; interleave heart and knowledge in the browsing queue.
function dateParts(date){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date);if(!m)throw Error('日付形式が不正です');return {day:Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3])/86400000),month:+m[2]};}
function rotate(items,n){if(!items.length)return [];const i=((n%items.length)+items.length)%items.length;return [...items.slice(i),...items.slice(0,i)];}
export function dailyHeartWords(date){const {day,month}=dateParts(date);const all=eligibleWordsForMonth(month).filter(w=>w.kind==='心の言葉');return [...rotate(all.filter(w=>w.condition==='all-season'),day),...rotate(all.filter(w=>w.condition==='month'),day)];}
export function dailyWords(date){
 const {day,month}=dateParts(date);const all=eligibleWordsForMonth(month);const seasonal=all.filter(w=>w.condition==='month');const regular=all.filter(w=>w.condition==='all-season');
 const pool=seasonal.length&&day%3===0?seasonal:regular.length?regular:all;
 const first=rotate(pool,pool===seasonal?Math.floor(day/3):day-Math.floor(day/3))[0];if(!first)return [];
 const rest=all.filter(w=>w.id!==first.id);const heart=rotate(rest.filter(w=>w.kind==='心の言葉'),day);const knowledge=rotate(rest.filter(w=>w.kind!=='心の言葉'),day);
 // Spread heart words through the whole queue rather than exhausting them early.
 const categoryById=new Map(articles.map(a=>[a.id,a.category]));
 const result=[first];let h=0;const total=heart.length+knowledge.length;
 let lastCategory=first.kind==='心の言葉'?null:categoryById.get(first.article);
 for(let i=0;i<total;i++){
  const target=Math.floor((i+1)*heart.length/total);
  if(h<target||!knowledge.length){result.push(heart[h++]);lastCategory=null;continue;}
  let j=knowledge.findIndex(w=>categoryById.get(w.article)!==lastCategory);
  if(j<0)j=0;
  const [next]=knowledge.splice(j,1);result.push(next);lastCategory=categoryById.get(next.article);
 }
 return result;
}
