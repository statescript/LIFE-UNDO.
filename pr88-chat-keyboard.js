(() => {
 'use strict';
 const root=document.documentElement, viewport=window.visualViewport;
 const input=document.getElementById('pockoraQuestion'), page=document.getElementById('screen-pockora');
 const scroller=document.getElementById('screenContent'), dock=document.getElementById('pr88ChatComposerDock');
 if (!viewport || !input || !page || !scroller || !dock) return;
 let frame=0, active=false, lastHeight=0;
 function clear(){
  if(!active)return;
  active=false;lastHeight=0;
  root.removeAttribute('data-pr88-chat-keyboard');
  root.style.removeProperty('--pr88-keyboard-height');
  root.style.removeProperty('--pr88-keyboard-top');
 }
 function measure(){
  frame=0;
  // Don't confuse pinch zoom or ordinary Safari toolbar movement with a keyboard.
  const focused=document.activeElement===input, height=Math.floor(viewport.height);
  const otherField=document.activeElement?.matches('input,textarea,select,[contenteditable="true"]')&&!focused;
  if(page.hidden||otherField||(!focused&&!active)||Math.abs(viewport.scale-1)>.02||
      !Number.isFinite(height)||height<=0||window.innerHeight-height<100) {clear();return;}
  const first=!active, heightChanged=lastHeight!==height;
  active=true;lastHeight=height;
  root.setAttribute('data-pr88-chat-keyboard','');
  root.style.setProperty('--pr88-keyboard-height',height+'px');
  root.style.setProperty('--pr88-keyboard-top',Math.max(0,Math.round(viewport.offsetTop||0))+'px');
  // Move only the app's outer scroller; preserve positions within the chat transcript.
  if(focused&&(first||heightChanged)){
   const shell=scroller.getBoundingClientRect(), composer=input.form.getBoundingClientRect();
   if(composer.bottom>shell.bottom-8) scroller.scrollTop+=Math.ceil(composer.bottom-shell.bottom+8);
   else if(composer.top<shell.top) scroller.scrollTop-=Math.ceil(shell.top-composer.top+4);
  }
 }
 function queue(){if(!frame)frame=requestAnimationFrame(measure);}
 viewport.addEventListener('resize',queue);
 viewport.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',queue);
 document.addEventListener('focusin',queue);
 document.addEventListener('focusout',queue);
 new MutationObserver(queue).observe(page,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=0;clear();});
})();
