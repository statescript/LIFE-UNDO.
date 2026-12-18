/* Pure intro choreography helpers. No profile, storage, network or financial data. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PR82IntroEngine=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 const TIMING=Object.freeze({reveal:3050,sweep:700,total:3750,reduced:900});
 const finite=n=>typeof n==='number'&&Number.isFinite(n);
 const rect=r=>r&&['left','top','width','height'].every(k=>finite(r[k]))&&r.width>0&&r.height>0;
 const intersect=(a,b)=>{const l=Math.max(a.left,b.left),t=Math.max(a.top,b.top),rr=Math.min(a.left+a.width,b.left+b.width),bb=Math.min(a.top+a.height,b.top+b.height);return {left:l,top:t,width:rr-l,height:bb-t};};
 const clamp=n=>Math.max(0,Math.min(100,n));
 function contain(box,nw,nh){
  if(!rect(box)||!finite(nw)||!finite(nh)||nw<=0||nh<=0)return null;
  const scale=Math.min(box.width/nw,box.height/nh),w=nw*scale,h=nh*scale;
  return {left:box.left+(box.width-w)/2,top:box.top+(box.height-h)/2,width:w,height:h};
 }
 function landing(source,target,card,view){
  if(![source,target,card,view].every(rect))return null;
  const visible=intersect(intersect(target,card),view);
  // If the dashboard mascot card is below the fold or largely offscreen, the sweep is sufficient.
  if(visible.width<24||visible.height<35||visible.width*visible.height<Math.min(1200,target.width*target.height*.12))return null;
  const x=target.left-source.left,y=target.top-source.top,sx=target.width/source.width,sy=target.height/source.height;
  const clip=[(visible.top-target.top)/target.height*100,(target.left+target.width-visible.left-visible.width)/target.width*100,(target.top+target.height-visible.top-visible.height)/target.height*100,(visible.left-target.left)/target.width*100].map(clamp);
  if(![x,y,sx,sy,...clip].every(finite)||sx<=0||sy<=0)return null;
  return Object.freeze({translateX:x,translateY:y,scaleX:sx,scaleY:sy,clipPath:'inset('+clip.map(n=>n.toFixed(3)+'%').join(' ')+')'});
 }
 return Object.freeze({TIMING,landing,contain});
});
