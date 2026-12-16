const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const ctx={self:{addEventListener(){},registration:{scope:'https://test.invalid/'}},Response,console,URL};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8'),ctx);
function source(){return new Response(new Uint8Array([0,1,2,3,4,5,6,7,8,9]),{headers:{'Content-Type':'video/mp4'}})}
(async()=>{
 for(const [range,want,contentRange] of [['bytes=0-3',[0,1,2,3],'bytes 0-3/10'],['bytes=7-',[7,8,9],'bytes 7-9/10'],['bytes=-2',[8,9],'bytes 8-9/10'],['bytes=8-100',[8,9],'bytes 8-9/10']]){
  ctx.res=source();ctx.range=range;const res=await vm.runInContext('cachedRange(res,range)',ctx);assert.equal(res.status,206);assert.equal(res.headers.get('Content-Range'),contentRange);assert.deepEqual([...new Uint8Array(await res.arrayBuffer())],want);
 }
 for(const range of ['bytes=10-','bytes=-0','bytes=5-1','bytes=0-1,3-4','bytes=-']){ctx.res=source();ctx.range=range;const res=await vm.runInContext('cachedRange(res,range)',ctx);assert.equal(res.status,416)}
 console.log('PASS: cached-video HTTP byte ranges, suffixes, bounds and malformed-range rejection');
})().catch(e=>{console.error(e);process.exit(1)});
