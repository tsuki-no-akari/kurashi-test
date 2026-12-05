// Informational context only: never infer safe outdoor conditions.
export function guidance(live, alerts, now=Date.now()) {
 const age=t=>now-Date.parse(t);
 const fresh=live&&age(live.fetched)>=0&&age(live.fetched)<1800000&&age(live.issued)>=-300000&&age(live.issued)<86400000;
 const alert=alerts&&Number.isFinite(alerts.fetched)&&now-alerts.fetched>=0&&now-alerts.fetched<600000&&alerts.active>0;
 const rows=fresh&&Array.isArray(live.rain)?live.rain.filter(r=>{const t=Date.parse(r.time);return t<=now&&now<t+21600000&&/^\d{1,3}$/.test(r.value)&&Number(r.value)<=100;}):[];
 const p=rows.length===1?Number(rows[0].value):null;
 const hint=alert?'警報等の発表情報を検出。公式情報を優先してください。':p!==null?`現在の予報時間帯の降水確率は${p}%。雨の強さや安全性を示す数字ではありません。`:'現在の時間帯の降水確率を確認できません。';
 return {hint, alert:!!alert, p, cards:[['洗濯',alert?'外干しの判断より安全確認を優先':p!==null&&p>=40?'室内干しも選択肢に':'雨・風と衣類の表示を確認','K-LAUNDRY-001'],['布団',alert?'外干しより安全確認を優先':'天気と寝具の取扱表示を確認','K-BEDDING-001'],['傘',alert?'外出前に公式情報を確認':p!==null&&p>=40?'傘の準備も検討してみて':p!==null&&p>=20?'折りたたみ傘も選択肢に':'外出時間帯の最新予報を確認','K-UMBRELLA-001'],['換気',alert?'安全確認を優先':'外の状況を確認してから',null]],word:alert||p===null?null:p>=40?'雨の予報が気になる日は、室内干しという選択肢もあります。無理なく、今日の暮らしを整えてみよう。':'降水確率は雨の強さを示す数字ではありません。外出や洗濯の前に、時間帯の予報を確認してみよう。'};
}
