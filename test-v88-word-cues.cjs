const assert=require('node:assert/strict'),m=require(process.argv[2]);
for(const [text,index,length,shape,contact] of [['moon',0,4,'round',true],['easy',0,4,'wide',false],['apple',0,5,'open',false],['Più soldi',0,3,'wide',true],['mi cuenta',3,6,'round',false],['中文 停顿',0,2,'open',false],['जी',0,2,'open',false],['صوت',0,3,'open',false]])assert.deepEqual(m.wordCue(text,index,length),{shape,contact},text);
for(const [s,i] of [['',0],['word',-1],['word',4],['word',null],[' hi',0],['?hi',0],['🫶',0]])assert.equal(m.wordCue(s,i,0),null);
console.log('PASS bounded word cues, accents, non-Latin fallback and invalid index guards.');
