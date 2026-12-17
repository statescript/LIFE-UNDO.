(function(root){
'use strict';
const bounded=(n,d)=>{if(!d)throw Error('Cannot divide by zero.');if(d<0n){n=-n;d=-d}let x=n<0n?-n:n,y=d;while(y){const t=x%y;x=y;y=t}n/=x;d/=x;if(n.toString().length>128||d.toString().length>128)throw Error('Calculation is too large.');return [n,d]};
const normalize=s=>s.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[०-९]/g,c=>String(c.charCodeAt(0)-2406)).replace(/[×✕]/g,'*').replace('−','-').replace(/−/g,'-').replace(/÷/g,'/').replace(/٫/g,'.');
function calculate(input){
 if(typeof input!=='string'||input.length>96)throw Error('Keep the calculation under 97 characters.');
 const s=normalize(input),tokens=s.match(/\d+(?:\.\d*)?|\.\d+|[()+*/%-]|\s+|./gu)?.filter(x=>!/^[\s]+$/u.test(x))||[];
 if(!tokens.length)throw Error('Enter a calculation.');
 let i=0;
 function value(){
  const token=tokens[i++];let part;
  if(token==='('){part=sum();if(tokens[i++]!==')')throw Error('Close the parentheses.');}
  else if(typeof token==='string'&&/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)){
   const [whole,fraction='']=token.split('.');
   if(whole.length>15||fraction.length>12)throw Error('Use up to 15 whole digits and 12 decimal places per number.');
   part=bounded(BigInt((whole||'0')+fraction),10n**BigInt(fraction.length));
  }else throw Error('Use numbers and calculator symbols only.');
  if(tokens[i]==='%'){i++;part=bounded(part[0],part[1]*100n)}
  return part;
 }
 function signed(){if(tokens[i]==='+'||tokens[i]==='-'){const neg=tokens[i++]==='-',p=signed();return neg?[-p[0],p[1]]:p;}return value()}
 function product(){let p=signed();while(tokens[i]==='*'||tokens[i]==='/'){const op=tokens[i++],q=signed();p=op==='*'?bounded(p[0]*q[0],p[1]*q[1]):bounded(p[0]*q[1],p[1]*q[0]);}return p}
 function sum(){let p=product();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],q=product();p=bounded(p[0]*q[1]+(op==='+'?q[0]:-q[0])*p[1],p[1]*q[1]);}return p}
 let [n,d]=sum();if(i!==tokens.length)throw Error('Check the operators or parentheses.');
 const negative=n<0n;if(negative)n=-n;
 const scale=10000000000n,scaled=n*scale,q=(scaled/d)+(scaled%d*2n>=d?1n:0n),whole=q/scale;
 if(whole.toString().length>15)throw Error('Result exceeds 15 whole digits.');
 const fraction=(q%scale).toString().padStart(10,'0').replace(/0+$/,'');
 return {value:(negative&&q!==0n?'-':'')+whole.toString()+(fraction?'.'+fraction:''),rounded:scaled%d!==0n};
}
const api=Object.freeze({calculate});if(typeof module==='object'&&module.exports)module.exports=api;else root.PRCalcEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
