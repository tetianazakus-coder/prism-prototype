/* The marquee, one routine for every moving row on the site. Home's financing types had it inline in index.html since
   12 Nov; it moved here unchanged on 7 Dec, when the Borrowers trust strip took the same motion (Tony, Figma, 4 Dec:
   "Trust Strip, scrolling like Home page"). Loaded with defer by Home and Borrowers.

   Markup: a root with [data-marquee]; inside it one [data-marquee-rail] (the clipping box), whose only child is the
   track, which holds one <ul>. The root gets .moving once the row runs and .held while it is dragged; each page styles
   those two states itself (home.css for .facts, borrowers/operators.css for .trust-run).

   How it runs: repeat the items until one copy is wider than the rail, clone that copy once (hidden from screen
   readers) and slide the pair by half its width, so the loop never shows a seam. The speed comes from the copy's
   width, 32px a second at every screen size (was 45; Tanya, 12 Nov: "make animation smother"). Driven by the Web
   Animations API on a composited layer, so hover can ease the playback rate to 0 and back over about half a second
   instead of stopping dead. Drag (Tanya, 12 Nov: "add drag and drop"): the row follows the pointer or finger
   sideways, then glides on and slows with the release speed, and resumes when the pointer leaves; vertical swipes
   still scroll the page (touch-action: pan-y, set in the page's CSS). Run after the fonts load, since they set the
   widths. An item with class "more" (Home's "and much more") closes the still row and is not repeated.

   Reduced motion: nothing here runs, so the row stands still and wraps. */
(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const start=f=>{const rail=f.querySelector('[data-marquee-rail]'),t=rail&&rail.firstElementChild,u=t&&t.querySelector('ul');if(!u)return;
    const hide=el=>{el.setAttribute('aria-hidden','true');el.removeAttribute('aria-label');return el;};
    f.classList.add('moving');
    const base=[...u.children].filter(li=>!li.classList.contains('more'));
    for(let n=0;n<4&&u.scrollWidth<rail.clientWidth+200;n++)base.forEach(li=>u.append(hide(li.cloneNode(true))));
    t.append(hide(u.cloneNode(true)));
    const a=t.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(-50%,0,0)'}],{duration:u.scrollWidth/32*1000,iterations:Infinity});
    // hover or focus inside eases the rate toward 0, leaving eases it back to 1
    let goal=1,raf=0;const ease=()=>{const r=a.playbackRate+(goal-a.playbackRate)*.12;a.playbackRate=Math.abs(goal-r)<.01?goal:r;raf=a.playbackRate===goal?0:requestAnimationFrame(ease);};
    const to=g=>{goal=g;raf||(raf=requestAnimationFrame(ease));};
    f.addEventListener('pointerenter',()=>to(0));f.addEventListener('pointerleave',()=>{if(!drag)to(1);});
    f.addEventListener('focusin',()=>to(0));f.addEventListener('focusout',()=>to(1));
    // drag: currentTime is the row's position, 1000/32 ms per px; wrap it into one loop so it never runs out
    const D=a.effect.getTiming().duration,K=1000/32,wrap=ms=>((ms%D)+D)%D;let drag=null,vel=0,glide=0;
    rail.addEventListener('pointerdown',e=>{if(e.button!==0)return;cancelAnimationFrame(glide);
      drag={x:e.clientX,t:a.currentTime,lx:e.clientX,lt:performance.now()};vel=0;f.classList.add('held');rail.setPointerCapture(e.pointerId);to(0);});
    rail.addEventListener('pointermove',e=>{if(!drag)return;a.currentTime=wrap(drag.t-(e.clientX-drag.x)*K);
      const now=performance.now();vel=(e.clientX-drag.lx)/Math.max(1,now-drag.lt);drag.lx=e.clientX;drag.lt=now;});
    const drop=e=>{if(!drag)return;drag=null;f.classList.remove('held');
      let last=performance.now();const step=now=>{const dt=now-last;last=now;vel*=Math.pow(.94,dt/16);
        a.currentTime=wrap(a.currentTime-vel*dt*K);
        if(Math.abs(vel)>.02)glide=requestAnimationFrame(step);else if(e.pointerType!=='mouse'||!f.matches(':hover'))to(1);};
      glide=requestAnimationFrame(step);};
    rail.addEventListener('pointerup',drop);rail.addEventListener('pointercancel',drop);};
  const run=()=>document.querySelectorAll('[data-marquee]').forEach(start);
  document.fonts?document.fonts.ready.then(run):run();})();
