const test=require('node:test'),assert=require('node:assert/strict'),{calculate:c}=require('./local-calculator-engine.js');
test('exact cents and precedence',()=>{assert.equal(c('0.10+0.20').value,'0.3');assert.equal(c('2+3×4').value,'14');assert.equal(c('(2+3)×4').value,'20')});
test('percent, signed values, and non-ASCII digits',()=>{assert.equal(c('80×15%').value,'12');assert.equal(c('−7÷2').value,'-3.5');assert.equal(c('١٠٫٥ + २').value,'12.5')});
test('division reports when rounded and keeps negative values correct',()=>{assert.deepEqual(c('1/3'),{value:'0.3333333333',rounded:true});assert.deepEqual(c('-2/3'),{value:'-0.6666666667',rounded:true});assert.deepEqual(c('1/8'),{value:'0.125',rounded:false})});
test('invalid, huge, and executable text rejected',()=>{for(const s of ['2/0','2+','2e3','alert(1)','1 2','(2+2','2(2)','2%%','999999999999999+1','1'.repeat(97)]) assert.throws(()=>c(s),null,s)});
