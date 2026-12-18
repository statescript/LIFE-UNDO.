(function(root){
'use strict';
const copy={
 en:['Check a purchase in chat','What is the total price, including tax and fees? Enter USD without a currency symbol. Nothing is saved.',
 'How much cash is available after pending charges? Enter USD, not a credit limit or expected paycheck.',
 'How much of that cash needs to cover upcoming bills and essentials? Enter USD; use 0 only if you’ve checked.',
 'How much extra do you want to keep as a cushion? Enter USD.',
 'After bills, your cushion and this purchase, the estimate leaves {amount}.',
 'The price is {amount} above what is left after bills and your cushion.',
 'Bills and the cushion already exceed the available cash by {amount}, before the purchase.',
 'This uses only your entries, not a live balance. No money was moved.'],
 es:['Consultar una compra en el chat','¿Cuál es el precio final con impuestos y cargos? Escribe el importe en USD sin símbolo. No se guarda nada.',
 '¿Cuánto dinero tienes disponible después de los cargos pendientes? Indícalo en USD. No uses el límite de crédito ni ingresos futuros.',
 '¿Cuánto hace falta para las próximas facturas y gastos esenciales? Indícalo en USD. Usa 0 solo si ya lo comprobaste.',
 '¿Cuánto quieres conservar como reserva adicional? Indícalo en USD.',
 'Después de facturas, reserva y compra, quedarían {amount} según la estimación.',
 'El precio supera en {amount} lo que queda después de las facturas y la reserva.',
 'Antes de la compra, las facturas y la reserva ya superan el dinero disponible en {amount}.',
 'Se usan solo los datos que introdujiste, no un saldo real. No se movió dinero.'],
 fr:['Vérifier un achat dans le chat','Quel est le prix total, taxes et frais compris ? Saisis un montant en USD sans symbole. Rien n’est enregistré.',
 'De combien d’argent disposes-tu après les débits en attente ? Saisis le montant en USD, sans compter de crédit ni de revenu futur.',
 'Combien dois-tu garder pour les prochaines factures et les dépenses essentielles ? Saisis le montant en USD. Indique 0 seulement après avoir vérifié.',
 'Combien veux-tu garder en plus comme marge de sécurité ? Saisis le montant en USD.',
 'Après les factures, la marge et cet achat, il te resterait {amount} d’après l’estimation.',
 'Le prix dépasse de {amount} ce qui reste après les factures et la marge.',
 'Avant même l’achat, les factures et la marge dépassent déjà les fonds disponibles de {amount}.',
 'Le calcul utilise uniquement tes saisies, pas un solde bancaire en temps réel. Aucun transfert.'],
 pt:['Simular uma compra no chat','Qual é o preço final, com impostos e taxas? Digite em USD sem símbolo. Nada será salvo.',
 'Quanto dinheiro está disponível após as cobranças pendentes? Digite em USD, sem contar limite de crédito ou renda futura.',
 'Quanto precisa ficar reservado para as próximas contas e despesas essenciais? Digite em USD. Use 0 só se já conferiu.',
 'Quanto a mais você quer reservar para imprevistos? Digite em USD.',
 'Depois das contas, da reserva e da compra, a estimativa deixa {amount}.',
 'O preço excede em {amount} o que sobra depois das contas e da reserva.',
 'Antes da compra, as contas e a reserva já excedem em {amount} o dinheiro disponível.',
 'O cálculo usa só os valores que você digitou, não um saldo em tempo real. Nenhum dinheiro foi movimentado.'],
 de:['Kauf im Chat prüfen','Wie hoch ist der Gesamtpreis samt Steuern und Gebühren? Gib den Betrag in USD ohne Währungszeichen ein. Nichts wird gespeichert.',
 'Wie viel Geld ist nach ausstehenden Abbuchungen verfügbar? Gib den Betrag in USD ein, ohne Kreditrahmen oder erwartetes Einkommen.',
 'Wie viel muss für kommende Rechnungen und notwendige Ausgaben zurückgelegt werden? Gib den Betrag in USD ein. Gib 0 nur ein, wenn du das geprüft hast.',
 'Wie viel möchtest du zusätzlich als Puffer behalten? Gib den Betrag in USD ein.',
 'Nach Rechnungen, Puffer und Kauf bleiben laut Schätzung {amount}.',
 'Der Preis liegt {amount} über dem Betrag, der nach Rechnungen und Puffer bleibt.',
 'Schon vor dem Kauf übersteigen Rechnungen und Puffer den verfügbaren Betrag um {amount}.',
 'Die Rechnung nutzt nur deine Eingaben, keinen aktuellen Kontostand. Kein Geld wurde bewegt.'],
 ar:['تحقّق من عملية شراء في الدردشة','ما السعر الإجمالي بعد الضرائب والرسوم؟ أدخل المبلغ بالدولار الأمريكي دون رمز العملة. لن يُحفظ شيء.',
 'كم من المال متاح بعد الخصومات المعلّقة؟ أدخل المبلغ بالدولار الأمريكي، ولا تحتسب حد الائتمان أو الدخل المتوقع.',
 'كم تحتاج للفواتير القادمة والنفقات الأساسية؟ أدخل المبلغ بالدولار الأمريكي. لا تدخل صفرًا إلا بعد التحقق.',
 'كم تريد أن تحتفظ به احتياطيًا؟ أدخل المبلغ بالدولار الأمريكي.',
 'بعد الفواتير والاحتياطي والشراء، يتبقّى نحو {amount} وفقًا للتقدير.',
 'يزيد السعر بمقدار {amount} على ما يتبقّى بعد الفواتير والاحتياطي.',
 'تتجاوز الفواتير والاحتياطي المبلغ المتاح بمقدار {amount} قبل الشراء.',
 'يستند التقدير إلى مدخلاتك فقط، وليس إلى رصيد مباشر. لم تُحوّل أي أموال.'],
 'zh-Hans':['在聊天中估算能否购买','含税费的总价是多少？请输入不带货币符号的美元金额。不会保存数据。',
 '扣除待处理款项后，还有多少现金可用？请输入美元金额，不要把信用额度或预计收入算进去。',
 '接下来的账单和必要开支需要预留多少？请输入美元金额。核实后才能填 0。',
 '还想额外预留多少应急资金？请输入美元金额。',
 '扣除账单、预留款和这笔购买后，预计还剩 {amount}。',
 '扣除账单和预留款后的余额比价格少 {amount}。',
 '购买之前，账单和预留款已超过可用现金 {amount}。',
 '仅按你输入的金额估算，不是实时余额。没有转账。'],
 hi:['चैट में खरीद की जाँच करें','कर और शुल्क सहित कुल कीमत कितनी है? अमेरिकी डॉलर में बिना मुद्रा चिह्न के लिखें। कुछ भी सहेजा नहीं जाएगा।',
 'लंबित कटौतियों के बाद कितने पैसे उपलब्ध हैं? अमेरिकी डॉलर में लिखें। क्रेडिट सीमा या आने वाली तनख़्वाह न जोड़ें।',
 'आने वाले बिलों और ज़रूरी खर्चों के लिए कितने पैसे रखने हैं? अमेरिकी डॉलर में लिखें। जाँचने के बाद ही 0 लिखें।',
 'अचानक आने वाले खर्चों के लिए कितने पैसे और अलग रखना चाहते हैं? अमेरिकी डॉलर में लिखें।',
 'बिलों, सुरक्षित रखी रकम और खरीद के बाद अनुमानित शेष {amount} है।',
 'कीमत बिलों और सुरक्षित रखी रकम के बाद बची राशि से {amount} ज़्यादा है।',
 'खरीद से पहले ही बिल और सुरक्षित रखी रकम उपलब्ध राशि से {amount} ज़्यादा हैं।',
 'यह सिर्फ आपके दर्ज किए गए आँकड़ों पर आधारित है, वास्तविक बैंक बैलेंस पर नहीं। कोई पैसा नहीं भेजा गया।'],
 it:['Verifica un acquisto in chat','Qual è il prezzo totale, comprese imposte e spese? Inserisci l’importo in USD senza simboli. Non verrà salvato nulla.',
 'Quanto denaro è disponibile dopo gli addebiti in sospeso? Indicalo in USD, senza contare il limite di credito o le entrate previste.',
 'Quanto devi tenere per le prossime bollette e le spese essenziali? Indicalo in USD. Scrivi 0 solo dopo aver verificato.',
 'Quanto vuoi tenere in più per gli imprevisti? Indicalo in USD.',
 'Tolti bollette, riserva e acquisto, la stima lascia {amount}.',
 'Il prezzo supera di {amount} la somma rimasta dopo bollette e riserva.',
 'Bollette e riserva superano già di {amount} il denaro disponibile, prima dell’acquisto.',
 'La stima usa solo gli importi inseriti, non un saldo in tempo reale. Nessun trasferimento di denaro.']
};
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
function label(lang){return (own(copy,lang)?copy[lang]:copy.en)[0];}
function step(lang,input,state,action,engine){
 if(!own(copy,lang)||!engine)return null;
 const p=copy[lang],q=String(input).normalize('NFKC').trim().replace(/[?？!！。.!।]+$/u,'').toLocaleLowerCase(lang);
 const r=(i,state=null)=>({state,text:p[i]});
 if(action==='purchase'||(!state&&q===label(lang).toLocaleLowerCase(lang)))return r(1,{kind:'purchase',lang,stage:'price'});
 if(state?.kind!=='purchase'||state.lang!==lang)return null;
 const hint=engine.inputHint(lang,input,action);
 if(hint.cancel)return {state:null,text:hint.text};
 const n=engine.cents(input,lang);
 if(n===null)return {state,text:hint.text};
 if(state.stage==='price')return r(2,{...state,stage:'cash',price:n});
 if(state.stage==='cash')return r(3,{...state,stage:'bills',cash:n});
 if(state.stage==='bills')return r(4,{...state,stage:'cushion',bills:n});
 if(state.stage!=='cushion')return null;
 const margin=state.cash-state.bills-n,after=margin-state.price,delta=margin<0?margin:after;
 const amount=new Intl.NumberFormat(lang,{style:'currency',currency:'USD',currencyDisplay:'code'}).format(Math.abs(delta)/100);
 return {state:null,text:p[margin<0?7:after<0?6:5].replace('{amount}',amount)+' '+p[8]};
}
root.PR88Purchase=Object.freeze({label,step});
if(typeof module==='object'&&module.exports)module.exports=root.PR88Purchase;
})(globalThis);
