(() => {
 'use strict';
 // A small on-device response set, not diagnosis, monitoring, or a general crisis classifier.
 const rows={
  en:[/\b(?:i (?:am|m) (?:really )?(?:freaking out|panicking|overwhelmed|falling apart|scared)|(?:i (?:am|m) (?:having|in)|having) a panic attack|i (?:feel|am feeling) (?:really )?(?:overwhelmed|panicky|terrified)|i (?:can t|cannot|cant) calm down)\b/,
      /\b(?:(?:i (?:want|need|plan|am going) to|i (?:m|am) (?:about|going) to|i might|i will) (?:kill myself|end my life|hurt myself|harm myself|die|hurt someone)|(?:i (?:am|m|feel) suicidal|i don t want to (?:live|be alive)|i (?:am|m) (?:in (?:immediate )?danger|not safe)|i (?:can t|cannot|cant) breathe|i (?:took|have taken) an overdose))\b/,
      'That sounds overwhelming. You don’t have to figure it all out at once. If it feels okay, put both feet on the floor and take one slow breath. What feels most urgent right now?',
      'I’m glad you said something. If you’re in immediate danger, having a medical emergency, or might hurt yourself or someone else, call your local emergency service now. If you can, tell someone nearby you trust. You can also open Get help now for ways to reach human support.',
      'Get help now'],
  es:[/\b(?:estoy (?:muy )?(?:entrando en panico|abrumad[oa]|asustad[oa])|tengo un ataque de panico)\b/,/\b(?:quiero (?:matarme|morir)|voy a (?:matarme|hacerme dano)|no estoy a salvo|no puedo respirar)\b/,
     'Suena abrumador. No tienes que resolver todo de golpe. Si te ayuda, apoya los pies en el suelo y respira despacio. ¿Qué es lo más urgente ahora?',
     'Gracias por decirlo. Si hay peligro inmediato, una emergencia médica o riesgo de que tú u otra persona sufran daño, llama ahora al servicio de emergencias local. Si puedes, avisa a alguien de confianza que esté cerca.', 'Obtener ayuda ahora'],
  fr:[/\b(?:je panique|je suis (?:tres )?(?:angoisse[es]?|depasse[es]?|terrifi[eé]e?)|je fais une crise de panique)\b/,/\b(?:je veux (?:me tuer|mourir)|je vais me faire du mal|je ne suis pas en securite|je ne peux pas respirer)\b/,
     'Ça a l’air difficile. Tu n’as pas à tout résoudre d’un coup. Si ça te convient, pose les pieds au sol et respire lentement. Qu’est-ce qui te paraît le plus urgent ?',
     'Merci de l’avoir dit. En cas de danger immédiat, d’urgence médicale ou de risque de te faire du mal ou d’en faire à quelqu’un, appelle les secours locaux maintenant. Si tu peux, préviens une personne de confiance à proximité.', 'Obtenir de l’aide'],
  it:[/\b(?:sto andando nel panico|sono nel panico|ho un attacco di panico|mi sento sopraffatt[oa])\b/,/\b(?:voglio (?:uccidermi|morire)|sto per farmi del male|non sono al sicuro|non riesco a respirare)\b/,
     'Dev’essere davvero difficile. Non devi risolvere tutto subito. Se te la senti, appoggia i piedi a terra e fai un respiro lento. Che cosa ti sembra più urgente?',
     'Grazie per averlo detto. Se sei in pericolo immediato, c’è un’emergenza medica o potresti fare del male a te o a qualcun altro, chiama subito i servizi di emergenza locali. Se puoi, avvisa una persona fidata che sia vicina.', 'Trova aiuto subito']
 };
 function classify(text,locale){
  if(typeof text!=='string'||text.length>240)return null;
  const q=text.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const order=Object.hasOwn(rows,locale)&&locale!=='en'?[locale,'en']:['en'];
  for(const i of [1,0])for(const lang of order){const row=rows[lang];if(row[i].test(q))return {kind:i?'urgent':'distress',lang,text:row[i?3:2],help:row[4]};}
  return null;
 }
 window.PRBuddySupport=Object.freeze({classify});
})();
