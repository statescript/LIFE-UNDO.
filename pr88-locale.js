(function(root){
'use strict';
function reply(input,locale,context){
 if(locale!=='it')return null;
 const q=String(input).normalize('NFKC').trim().toLowerCase().replace(/[.!?…]+$/u,'');
 const r=(text,next='')=>({text,next});
 if(/^(?:ciao|ciaoo|ehi|salve|buongiorno|buonasera|come stai|come va)$/.test(q))return r('Ciao! Come va oggi? Se vuoi, possiamo parlare del tuo budget o delle prossime spese.','it-checkin');
 if(/^(?:grazie|grazie mille|ti ringrazio)$/.test(q))return r('Di nulla! Se ti serve, possiamo esaminare un’altra spesa o il budget.');
 if(/^(?:arrivederci|a presto|buonanotte)$/.test(q))return r('A presto!');
 if(context==='it-checkin'&&/^(?:bene|tutto bene|abbastanza bene|va bene|benissimo|così così)$/.test(q))return r('Grazie per avermelo detto. Vuoi controllare il budget o capire se una spesa ci rientra?','it-tools');
 if(/^(?:chi sei|che cosa fai|cosa sai fare|cosa puoi fare)$/.test(q))return r('Sono l’assistente automatico di PocketResolve. In questa anteprima uso regole sul dispositivo: posso aiutarti a stimare le spese e a consultare il budget, ma non sono una persona né un consulente finanziario.','it-tools');
 if(context==='it-tools'&&/^(?:il )?budget$/.test(q))return null; // Built-in consent flow.
 if(/^(?:come annullo un abbonamento|come disdico un abbonamento|voglio disdire un abbonamento)$/.test(q))return r('Apri il Centro finanze e cerca lo strumento per gli abbonamenti. Segui la procedura ufficiale del fornitore e registra la conferma dopo che l’hai ricevuta. Non annullo alcun abbonamento per te.');
 return null;
}
const api=Object.freeze({reply});
if(typeof module==='object'&&module.exports)module.exports=api;else root.PR88Locale=api;
})(typeof window==='object'?window:globalThis);
