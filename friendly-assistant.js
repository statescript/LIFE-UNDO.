(function(root){
'use strict';
function reply(input,locale='en',context=''){
 const q=String(input).trim().toLowerCase().replace(/[’]/g,"'");
 if(locale!=='en')return null;
 const r=(text,next='')=>({text,next});
 if(/\b(?:credit check|credit score|credit report|credit monitoring|credit inquiry|credit utilization)\b/.test(q))return r("I can help you understand credit. Open Money Center → Credit Center to review official report options and calculate utilization. Live credit pulls and monitoring aren't connected in this preview.");
 if(/\b(?:human|customer service|customer support|talk to (?:a |an )?(?:person|agent)|contact support)\b/.test(q))return r("I’m happy to help you figure this out. I’m an automated preview, not a human agent, and there’s no staffed support connection yet. Is this about access, a missing record, or using a tool?",'support');
 if(/\b(?:can't|cannot|unable to|trouble|problem|issue|help)\b.*\b(?:log ?in|sign ?in|password|pin|account access)\b/.test(q)||context==='support'&&/^(?:access|login|sign in|account)[.!]?$/.test(q))return r("Sorry you’re having trouble getting in. Check the Account screen and use its official recovery options if available. A device PIN is separate from your account sign-in. Never share credentials here.",'support');
 if(/\b(?:missing|lost|not showing|disappeared)\b.*\b(?:record|data|transaction|budget)\b/.test(q)||context==='support'&&/^missing (?:record|data)[.!]?$/.test(q))return r("That sounds frustrating. Check which workspace and month you’re viewing, and whether you’re on the same device. Don’t clear storage or delete anything while investigating. Settings → Device checks can help identify issues.",'support');
 if(/\b(?:how do i|where (?:is|can i find)|how to|help me use)\b.*\b(?:calculator|bell|notification|receipt|bill planner|budget|settings)\b/.test(q)){
 const guide=/calculator/.test(q)?'The Calculator is available in Money Center and from the budget screen.':/bell|notification/.test(q)?'Tap the bell in the top bar to see local reminders. Clearing notices does not delete the financial records behind them.':/receipt/.test(q)?'From Money Center, choose Scan a receipt. Review extracted details before saving.':/bill planner/.test(q)?'From Money Center, open Bill Planner and review obligations before saving.':/settings/.test(q)?'Tap Settings in the navigation menu.':'From Money Center, open Monthly Budget and choose Draft a budget.';
 return r("Of course! "+guide+" Anything else I can help with?",'support');
 }
 if(/^(?:hi|hey|hello|good morning|good afternoon|good evening)(?: there| assistant)?[!. ]*$/.test(q))return r("Hey there! 😊 I'm glad you stopped by. How’s your day going?",'checkin');
 if(/^(?:how are you|how's it going|what's up|how are you doing)[?.! ]*$/.test(q))return r("I’m ready to help! Thanks for asking. How are you doing today?",'checkin');
 if(/^(?:thank(?:s| you)(?: so much)?|appreciate it|awesome|perfect)[!. ]*$/.test(q))return r("You’re very welcome! I'm here whenever you need a hand.");
 if(/^(?:bye|goodbye|see you|see you later)[!. ]*$/.test(q))return r("See you soon! Take care. 💜");
 if(/^(?:who are you|what are you|are you real)[?.! ]*$/.test(q))return r("I’m your Pocket Resolve assistant, an automated local preview. I can chat a little, guide you through the app and help with budgeting tools. I’m not a person or a live financial adviser.");
 if(/^(?:i'm |i am |it's been |today was )?(?:good|great|fine|pretty good|doing well|happy|amazing|not bad)(?: today)?[!. ]*$/.test(q))return r("That’s nice to hear! Want to keep chatting, or is there something I can help you with?");
 if(/^(?:i'm |i am |i feel |feeling |my day is )?(?:stressed|sad|tired|overwhelmed|not good|not great|having a bad day|bad)(?: today)?[!. ]*$/.test(q))return r("I’m sorry it’s been a tough day. You don’t have to solve everything at once. Want to take a little breather or tackle one small task together?",'checkin');
 if(context==='checkin'&&/^(?:yes|sure|okay|ok|let's chat)[!. ]*$/.test(q))return r("Of course. What’s something you’d like to talk about or work on today?",'checkin');
 if(/^(?:tell me a joke|make me laugh)[!.? ]*$/.test(q))return r("Why did the piggy bank get a promotion? It made a lot of cents! 😄");
 return null;
}
function voiceRank(v,locale=''){const desc=String(v.name||'')+' '+String(v.voiceURI||'');let score=(/premium|enhanced|natural|neural|high quality/i.test(desc)?20:0)+(v.default?2:0);if(locale&&String(v.lang||'').toLowerCase()===locale.toLowerCase())score+=3;if(/compact|novelty|robot|zarvox|bells|whisper/i.test(desc))score-=15;return score}
function speechText(value){return String(value).replace(/[*_`#]+/g,'').replace(/\p{Extended_Pictographic}(?:\uFE0F|\u200D)?/gu,'').replace(/^[ \t]*[-•][ \t]*/gm,'').replace(/([.!?。！？])\s*\n+\s*/g,'$1 ').replace(/\s*\n+\s*/g,'. ').replace(/\.{2,}/g,'.').replace(/\s{2,}/g,' ').trim()}
function speechRate(rate){return !rate||rate===1?.94:rate}
const api={reply,voiceRank,speechText,speechRate};if(typeof module==='object'&&module.exports)module.exports=api;else root.PRFriendly=Object.freeze(api);
})(typeof window==='object'?window:globalThis);
