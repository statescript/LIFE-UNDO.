(function(root){
'use strict';
// Guided estimate, not generative AI. No I/O; caller supplies in-memory state.
const packs={
 en:[
 'Plan a savings goal','Cancel estimate',/^plan a savings goal$/u,/^(cancel|stop|start over)$/u,
 'How much do you want to save in total? Enter an amount in USD without a currency symbol or thousands separator. Nothing is saved.',
 'How much have you already set aside for this goal, in USD? Enter 0 if you haven’t started.',
 'How much can you set aside each month, in USD?',
 'Enter only an amount in USD, from 0 to 10 million, without a currency symbol or thousands separator. Example: {example}. To stop, choose Cancel estimate.',
 'Enter a savings target greater than zero.',
 'Your entered savings already cover the goal. Nothing was moved or saved.',
 'With a monthly contribution of zero, there’s no timeline to estimate. Enter a positive monthly amount or cancel.',
 'Estimated months to reach your goal: {months}. This assumes the same contribution every month and no interest or fees. No money was moved.',
 'Estimate cancelled. Nothing was saved.'
 ],
 es:[
 'Planificar una meta de ahorro','Cancelar estimación',/^(?:planificar una meta de ahorro|quiero ahorrar|meta de ahorro)$/u,/^(?:cancelar|parar|empezar de nuevo)$/u,
 '¿Cuánto quieres ahorrar en total? Introduce un importe en USD sin símbolo ni separadores de miles. No se guardará nada.',
 '¿Cuánto has apartado ya para esta meta, en USD? Escribe 0 si aún no has empezado.',
 '¿Cuánto puedes apartar cada mes, en USD?',
 'Introduce solo un importe en USD, entre 0 y 10 millones, sin símbolo ni separadores de miles. Ejemplo: {example}. Para salir, elige Cancelar estimación.',
 'Introduce una meta de ahorro mayor que cero.',
 'El ahorro indicado ya cubre tu meta. No se ha movido dinero ni guardado datos.',
 'Con un aporte mensual de cero no se puede estimar el plazo. Introduce un aporte mensual positivo o cancela.',
 'Meses estimados para alcanzar tu meta: {months}. Se supone el mismo aporte mensual, sin intereses ni comisiones. No se ha movido dinero.',
 'Estimación cancelada. No se ha guardado nada.'
 ],
 fr:[
 'Planifier un objectif d’épargne','Annuler l’estimation',/^(?:planifier un objectif d'epargne|je veux economiser|objectif d'epargne)$/u,/^(?:annuler|arreter|recommencer)$/u,
 'Combien veux-tu épargner au total ? Saisis un montant en USD sans symbole ni séparateur de milliers. Rien ne sera enregistré.',
 'Combien as-tu déjà mis de côté pour cet objectif, en USD ? Saisis 0 si tu n’as pas encore commencé.',
 'Combien peux-tu mettre de côté chaque mois, en USD ?',
 'Saisis seulement un montant en USD, entre 0 et 10 millions, sans symbole ni séparateur de milliers. Exemple : {example}. Pour quitter, choisis Annuler l’estimation.',
 'Saisis un objectif d’épargne supérieur à zéro.',
 'L’épargne indiquée couvre déjà ton objectif. Aucun transfert ni enregistrement.',
 'Avec un versement mensuel de zéro, on ne peut pas estimer le délai. Saisis un versement mensuel positif ou annule.',
 'Nombre de mois estimé pour atteindre ton objectif : {months}. Le calcul suppose le même versement mensuel, sans intérêts ni frais. Aucun transfert d’argent.',
 'Estimation annulée. Rien n’a été enregistré.'
 ],
 pt:[
 'Planejar uma meta de poupança','Cancelar estimativa',/^(?:planejar uma meta de poupanca|quero economizar|meta de poupanca|meta de economia)$/u,/^(?:cancelar|parar|recomecar)$/u,
 'Quanto você quer economizar no total? Digite um valor em USD sem símbolo nem separadores de milhares. Nada será salvo.',
 'Quanto você já guardou para essa meta, em USD? Digite 0 se ainda não começou.',
 'Quanto você pode guardar por mês, em USD?',
 'Digite somente um valor em USD, de 0 a 10 milhões, sem símbolo nem separadores de milhares. Exemplo: {example}. Para sair, escolha Cancelar estimativa.',
 'Digite uma meta de poupança maior que zero.',
 'O valor guardado já cobre sua meta. Nenhum dinheiro foi movimentado e nada foi salvo.',
 'Com contribuição mensal de zero, não dá para estimar o prazo. Digite um valor mensal positivo ou cancele.',
 'Meses estimados para atingir sua meta: {months}. O cálculo considera o mesmo valor mensal, sem juros nem tarifas. Nenhum dinheiro foi movimentado.',
 'Estimativa cancelada. Nada foi salvo.'
 ],
 de:[
 'Ein Sparziel planen','Schätzung abbrechen',/^(?:ein sparziel planen|ich mochte sparen|ich will sparen|sparziel)$/u,/^(?:abbrechen|stopp|neu anfangen)$/u,
 'Wie viel möchtest du insgesamt sparen? Gib einen Betrag in USD ohne Währungszeichen oder Tausendertrennzeichen ein. Nichts wird gespeichert.',
 'Wie viel hast du für dieses Ziel schon zurückgelegt, in USD? Gib 0 ein, wenn du noch nicht angefangen hast.',
 'Wie viel kannst du jeden Monat zurücklegen, in USD?',
 'Gib nur einen Betrag in USD von 0 bis 10 Millionen ein, ohne Währungszeichen und Tausendertrennzeichen. Beispiel: {example}. Wähle zum Beenden Schätzung abbrechen.',
 'Gib ein Sparziel über null ein.',
 'Deine angegebenen Ersparnisse decken das Ziel bereits. Es wurde kein Geld bewegt und nichts gespeichert.',
 'Mit einem monatlichen Sparbetrag von null lässt sich kein Zeitraum schätzen. Gib einen positiven Monatsbetrag ein oder brich ab.',
 'Geschätzte Monate bis zum Sparziel: {months}. Die Rechnung setzt jeden Monat den gleichen Sparbetrag voraus, ohne Zinsen oder Gebühren. Es wurde kein Geld bewegt.',
 'Schätzung abgebrochen. Nichts wurde gespeichert.'
 ],
 ar:[
 'تخطيط هدف ادخار','إلغاء التقدير',/^(?:تخطيط هدف ادخار|هدف ادخار|اريد الادخار|أريد الادخار)$/u,/^(?:الغاء|إلغاء|توقف|ابدأ من جديد)$/u,
 'كم تريد أن تدخر إجمالًا؟ أدخل المبلغ بالدولار الأمريكي دون رمز عملة أو فاصل آلاف. لن يُحفظ شيء.',
 'كم ادخرت لهذا الهدف حتى الآن بالدولار الأمريكي؟ أدخل ٠ إذا لم تبدأ بعد.',
 'كم يمكنك ادّخاره شهريًا بالدولار الأمريكي؟',
 'أدخل مبلغًا فقط بالدولار الأمريكي من صفر إلى ١٠ ملايين، دون رمز عملة أو فاصل آلاف. مثال: {example}. للخروج اختر إلغاء التقدير.',
 'أدخل هدف ادخار أكبر من صفر.',
 'المبلغ المدخر الذي أدخلته يكفي لتحقيق الهدف. لم يتم تحويل أموال أو حفظ بيانات.',
 'لا يمكن تقدير المدة إذا كان الادخار الشهري صفرًا. أدخل مبلغًا شهريًا أكبر من صفر أو ألغِ العملية.',
 'عدد الأشهر المقدّر لتحقيق هدفك: {months}. يفترض الحساب مبلغًا شهريًا ثابتًا دون فوائد أو رسوم. لم يتم تحويل أي أموال.',
 'أُلغي التقدير. لم يُحفظ أي شيء.'
 ],
 'zh-Hans':[
 '制定储蓄目标','取消估算',/^(?:制定储蓄目标|我想存钱|我想攒钱|储蓄目标)$/u,/^(?:取消|停止|重新开始)$/u,
 '你总共想存多少钱？请输入美元金额，不要加货币符号或千位分隔符。不会保存任何数据。',
 '你已经为这个目标存了多少美元？如果还没开始，请输入 0。',
 '你每月能存多少美元？',
 '仅输入 0 到 1000 万之间的美元金额，不要加货币符号或千位分隔符。示例：{example}。要退出，请选择“取消估算”。',
 '请输入大于零的储蓄目标。',
 '你输入的已存金额已达到目标。没有转账，也没有保存数据。',
 '如果每月存款为零，就无法估算所需时间。请输入大于零的每月金额，或取消。',
 '预计达到目标需要的月数：{months}。假设每月存入相同金额，且不计利息和费用。没有转账。',
 '已取消估算。未保存任何数据。'
 ],
 hi:[
 'बचत का लक्ष्य तय करें','अनुमान रद्द करें',/^(?:बचत का लक्ष्य तय करें|बचत का लक्ष्य|मुझे पैसे बचाने हैं|मैं बचत करना चाहता हूँ|मैं बचत करना चाहती हूँ)$/u,/^(?:रद्द करें|रद्द|रुको|फिर से शुरू करें)$/u,
 'आप कुल कितनी बचत करना चाहते हैं? राशि अमेरिकी डॉलर में लिखें, मुद्रा चिह्न या हज़ार के विभाजक के बिना। कुछ भी सहेजा नहीं जाएगा।',
 'इस लक्ष्य के लिए अब तक कितने अमेरिकी डॉलर बचाए हैं? शुरुआत नहीं की है तो 0 लिखें।',
 'आप हर महीने कितने अमेरिकी डॉलर अलग रख सकते हैं?',
 '0 से 1 करोड़ के बीच केवल अमेरिकी डॉलर की राशि लिखें। मुद्रा चिह्न या हज़ार के विभाजक न लगाएँ। उदाहरण: {example}। बाहर निकलने के लिए “अनुमान रद्द करें” चुनें।',
 'बचत का लक्ष्य शून्य से अधिक होना चाहिए।',
 'आपने जितनी बचत दर्ज की है, उससे लक्ष्य पूरा हो चुका है। न पैसे भेजे गए, न डेटा सहेजा गया।',
 'हर महीने की बचत शून्य हो तो समय का अनुमान नहीं लगाया जा सकता। शून्य से अधिक राशि लिखें या रद्द करें।',
 'लक्ष्य पूरा करने में लगने वाले अनुमानित महीने: {months}। इसमें हर महीने समान बचत मानी गई है और कोई ब्याज या शुल्क नहीं जोड़ा गया है। कोई पैसा नहीं भेजा गया।',
 'अनुमान रद्द कर दिया गया। कुछ भी सहेजा नहीं गया।'
 ],
 it:[
 'Pianifica un obiettivo di risparmio','Annulla la stima',/^(?:pianifica un obiettivo di risparmio|voglio risparmiare|obiettivo di risparmio)$/u,/^(?:annulla|stop|ricomincia)$/u,
 'Quanto vuoi risparmiare in totale? Inserisci un importo in USD senza simboli di valuta o separatori delle migliaia. Non verrà salvato nulla.',
 'Quanto hai già accantonato per questo obiettivo, in USD? Scrivi 0 se non hai ancora iniziato.',
 'Quanto puoi accantonare ogni mese, in USD?',
 'Inserisci solo un importo in USD da 0 a 10 milioni, senza simboli di valuta o separatori delle migliaia. Esempio: {example}. Per uscire, scegli Annulla la stima.',
 'Inserisci un obiettivo di risparmio maggiore di zero.',
 'Il risparmio inserito copre già l’obiettivo. Nessun trasferimento o salvataggio.',
 'Con un contributo mensile di zero non posso stimare i tempi. Inserisci una somma mensile maggiore di zero oppure annulla.',
 'Mesi stimati per raggiungere l’obiettivo: {months}. La stima presume lo stesso contributo ogni mese, senza interessi né spese. Nessun trasferimento di denaro.',
 'Stima annullata. Non è stato salvato nulla.'
 ]
};
const followups={
 en:['Change monthly contribution',/^(?:change (?:the |my )?monthly (?:contribution|amount)|what if i save more|what if i save less)$/u,null],
 es:['Cambiar el aporte mensual',/^(?:cambiar el aporte mensual|y si ahorro mas|y si ahorro menos)$/u,/^(?:quiero ahorrar(?: para .{1,65})?|me gustaria ahorrar para .{1,65})$/u],
 fr:['Modifier le versement mensuel',/^(?:modifier le versement mensuel|et si j'epargne plus|et si j'epargne moins)$/u,/^(?:je veux economiser(?: pour .{1,65})?|je voudrais economiser pour .{1,65})$/u],
 pt:['Alterar o valor mensal',/^(?:alterar o valor mensal|e se eu economizar mais|e se eu economizar menos)$/u,/^(?:quero economizar(?: pra .{1,65}| para .{1,65})?|quero juntar dinheiro para .{1,65})$/u],
 de:['Monatlichen Sparbetrag ändern',/^(?:monatlichen sparbetrag andern|was wenn ich mehr spare|was wenn ich weniger spare)$/u,/^ich (?:mochte|will) fur .{1,65} sparen$/u],
 ar:['تغيير مبلغ الادخار الشهري',/^(?:تغيير مبلغ الادخار الشهري|ماذا لو ادخرت أكثر|ماذا لو ادخرت أقل)$/u,/^(?:أريد|اريد) (?:الادخار ل.{1,65}|أن أدخر ل.{1,65})$/u],
 'zh-Hans':['更改每月储蓄金额',/^(?:更改每月储蓄金额|如果我每月多存一点|如果我每月少存一点)$/u,/^(?:我想存钱买|我想攒钱买).{1,40}$/u],
 hi:['मासिक बचत की राशि बदलें',/^(?:मासिक बचत की राशि बदलें|अगर मैं ज़्यादा बचत करूँ|अगर मैं कम बचत करूँ)$/u,/^मुझे .{1,65} के लिए पैसे बचाने हैं$/u],
 it:['Cambia il contributo mensile',/^(?:cambia il contributo mensile|e se risparmio di piu|e se risparmio di meno)$/u,/^(?:voglio risparmiare(?: per .{1,65})?|vorrei risparmiare per .{1,65})$/u]
};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function terms(input,lang){
 let q=String(input).trim().normalize('NFKC').toLowerCase().replace(/’/gu,"'").replace(/[?!！?？.。।…]+$/u,'').trim().replace(/\s+/gu,' ');
 if(['es','fr','pt','de','it'].includes(lang))q=q.normalize('NFD').replace(/\p{M}/gu,'');
 return q;
}
function decimal(lang){
 return new Intl.NumberFormat(lang).formatToParts(1.5).find(x=>x.type==='decimal').value;
}
function cents(input,lang){
 let s=String(input).trim().normalize('NFKC').replace(/[٠-٩۰-۹०-९]/gu,c=>String(c.charCodeAt(0)-(c>="०"?0x966:c>="۰"?0x6f0:0x660)));
 const sep=decimal(lang);
 // Keep numbers ungrouped; honor the current UI decimal separator only.
 if(lang==='ar'){s=s.replace('٫','.');}
 else if(sep!=='.'){
  if(s.includes('.'))return null;
  s=s.replace(sep,'.');
 }
 if(!/^\d{1,8}(?:\.\d{1,2})?$/u.test(s))return null;
 const [whole,fraction='']=s.split('.');
 const v=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 return v<=1000000000?v:null;
}
function label(lang,cancel=false){return (own(packs,lang)?packs[lang]:packs.en)[cancel?1:0];}
function reviseLabel(lang){return (own(followups,lang)?followups[lang]:followups.en)[0];}
function step(lang,input,state,action){
 if(!own(packs,lang))return null;
 const p=packs[lang],q=terms(input,lang);
 const r=(index,state=null,vars={})=>({state,text:p[index].replace(/\{(\w+)\}/gu,(_,k)=>vars[k])});
 const f=followups[lang];
 if(action==='start'||((!state||state.stage==='complete')&&(p[2].test(q)||f[2]?.test(q))))return r(4,{stage:'target',lang});
 if(!state||state.lang!==lang)return null;
 if(action==='cancel'||p[3].test(q))return r(12);
 if(state.stage==='complete'){
  if(action==='revise'||f[1].test(q))return r(6,{stage:'monthly',lang,remaining:state.remaining});
  return null;
 }
 const n=cents(input,lang);
 if(n===null)return r(7,state,{example:new Intl.NumberFormat(lang,{useGrouping:false,minimumFractionDigits:2}).format(50.25)});
 if(state.stage==='target')return n===0?r(8,state):r(5,{stage:'saved',lang,target:n});
 if(state.stage==='saved')return n>=state.target?r(9):r(6,{stage:'monthly',lang,remaining:state.target-n});
 if(state.stage==='monthly')return n===0?r(10,state):{...r(11,null,{months:new Intl.NumberFormat(lang).format(Math.ceil(state.remaining/n))}),last:{stage:'complete',lang,remaining:state.remaining}};
 return null;
}
function inputHint(lang,input,action){
 const p=(own(packs,lang)?packs[lang]:packs.en),cancel=action==='cancel'||p[3].test(terms(input,lang));
 const example=new Intl.NumberFormat(lang,{useGrouping:false,minimumFractionDigits:2}).format(50.25);
 return {cancel,text:cancel?p[12]:p[7].replace('{example}',example)};
}
const api=Object.freeze({step,cents,label,reviseLabel,inputHint});
if(typeof module==='object'&&module.exports)module.exports=api;else root.PR88Savings=api;
})(typeof globalThis==='object'?globalThis:this);
