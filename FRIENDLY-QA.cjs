const f=require('./friendly-assistant.js'),assert=require('node:assert/strict');
const checks=[
 ['greeting',()=>assert.equal(f.reply('Hello').next,'checkin')],
 ['normal follow up',()=>assert.match(f.reply("I'm good").text,/nice to hear/)],
 ['empathy',()=>assert.match(f.reply('I feel stressed').text,/sorry/)],
 ['context',()=>assert.match(f.reply('missing record','en','support').text,/workspace/)],
 ['credit guidance',()=>assert.match(f.reply('credit score').text,/aren't connected/)],
 ['support scope',()=>assert.match(f.reply('customer support').text,/no staffed support/)],
 ['financial tool fallback',()=>assert.equal(f.reply('Can I afford $200?'),null)],
 ['language fallback',()=>assert.equal(f.reply('hello','es'),null)],
 ['voice rank',()=>assert.ok(f.voiceRank({name:'Enhanced',default:false})>f.voiceRank({name:'Standard',default:true}))]
];for(const [name,run] of checks){run();console.log('PASS',name)}
