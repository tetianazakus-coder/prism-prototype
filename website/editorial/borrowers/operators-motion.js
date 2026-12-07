/* Motion for the Borrowers-for-operators prototype only (Tanya, 3 Dec: "what animation you recommend to add to this
   page, espassialy to this sections", then "go"). Three beats, all already on the site, so nothing here is new motion:
   the screening grid reveals cell by cell (the site's Reveal: 22px, 0.9s expo.out) with "A track record." rising out
   of its mask as section titles do; the loan-size scale draws as Economics' bars do ("Drafted": 0.45s power3.out,
   0.07s apart), its ticks landing as the bar passes them and its labels rising after; the finance lists draw their
   coloured top rule from the left as Join's and the Pricing ledger's do (0.6s power3.out), then the heading and rows
   rise in reading order (14px, 0.7s, 0.04s apart, so ten rows land in about 0.6s; the ledger's 0.35s would read as
   loading over 30 rows). It runs after shared/motion.js and needs what it needs: the .motion class (off under reduced
   motion), GSAP, ScrollTrigger and SplitText. Without them nothing moves and the page stays as drawn. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('motion') || !window.gsap || !window.ScrollTrigger || !window.SplitText) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const ease = 'expo.out';
  const rise = {opacity: 0, y: 14};
  const risen = {opacity: 1, y: 0, duration: .7, ease, clearProps: 'opacity,transform'};

  document.fonts.ready.then(() => {
    // 1 · Screening grid. The first cell's title rises line by line, padded as motion.js pads titles (Bodoni's
    // descenders and italic overhang); its eyebrow and line, and the four other cells, reveal 0.1s apart.
    const grid = document.querySelector('.ops-grid');
    if (grid) {
      const [lead, ...cells] = grid.children;
      const title = lead.querySelector('h3');
      const art = lead.querySelector('.ops-key');
      const trigger = {trigger: grid, start: 'top 88%', once: true};
      // The title's siblings reveal, not the cell's children: since 7 Dec the title and its line sit in one wrapper
      // under the key drawing, and revealing the wrapper moved the title twice (with its own line-by-line rise).
      const text = title ? [...title.parentElement.children].filter(part => part !== title)
        : [...lead.children].filter(part => part !== art);
      gsap.fromTo(text, {opacity: 0, y: 22},
        {opacity: 1, y: 0, duration: .9, ease, stagger: .1, clearProps: 'opacity,transform', scrollTrigger: trigger});
      // The key rises out of its own frame as the title rises out of its mask (Tanya, 8 Dec: "make animation simpler,
      // maybe animate same way as 'A track record.' text"; it replaces the 7 Dec pen-drawing of ring, building and key).
      // The drawing's group moves, not the <svg>: an inline <svg> clips its contents, so the svg box is the mask. It
      // starts just below that box (its top at the box's foot) and rises with the title's 1.05s expo.out.
      const drawing = art && art.querySelector('g');
      if (drawing) gsap.fromTo(drawing, {y: () => art.viewBox.baseVal.height - drawing.getBBox().y, opacity: 0},
        {y: 0, opacity: 1, duration: 1.05, ease, clearProps: 'opacity,transform', scrollTrigger: trigger});
      if (title) SplitText.create(title, {type: 'lines', mask: 'lines', aria: 'none', autoSplit: true, onSplit(split) {
        split.masks.forEach(mask => Object.assign(mask.style, {padding: '0 .22em .14em', margin: '0 -.22em -.14em'}));
        return gsap.fromTo(split.lines, {yPercent: 110, opacity: 0}, {yPercent: 0, opacity: 1, duration: 1.05, ease,
          stagger: .06, delay: .05, scrollTrigger: trigger});
      }});
      // The cells' contents rise, not the cells: each cell draws part of the grid's rules, so moving a cell broke the
      // frame mid-way. The frame stands still, as Pricing's plan cards do.
      cells.forEach((cell, n) => gsap.fromTo(cell.children, {opacity: 0, y: 22}, {opacity: 1, y: 0, duration: .9, ease,
        stagger: .06, delay: .15 + n * .1, clearProps: 'opacity,transform', scrollTrigger: trigger}));
    }

    // 2 · Loan-size scale: one sweep (Tanya, 3 Dec: "I don't like how this animation looks", then "go" on the sweep).
    // The first version grew each segment from its own left edge, 0.07s apart, so four bars grew at once with gaps
    // between them, scaleX stretched the hatching and the tan borders, and every label rose at 0.35s wherever the bar
    // was. Now one edge crosses the whole scale (1.2s, power3.out) and clips the segments as it goes, so nothing is
    // stretched; a tick fades in and a label rises the moment the edge passes it. When the sweep lands, "What we
    // finance" under the navy band darkens to ink for a beat and settles back (0.3s in, 0.6s out). Under 600px the
    // scale is four rows: each row's short bar sweeps in turn, 0.12s apart, its label rising as it lands.
    const scale = document.querySelector('.size');
    if (scale) {
      const list = scale.querySelector('.size-bar');
      const rows = [...list.children];
      const bars = rows.map(row => row.querySelector('.bar'));
      const ticks = rows.map(row => row.querySelector('.tick'));
      const labels = rows.map(row => [...row.querySelectorAll('b, span:not(.bar)')]);
      const answer = list.querySelector('.yes span:not(.bar)');
      const accent = () => answer && gsap.timeline()
        .to(answer, {color: getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#0e1c35', duration: .3, ease: 'power2.out'})
        .to(answer, {color: getComputedStyle(answer).color, duration: .6, ease: 'power2.inOut', clearProps: 'color'});
      const shown = (els, at) => gsap.fromTo(els, rise, {...risen, duration: .6, stagger: .05, delay: at || 0});
      gsap.set(bars, {clipPath: 'inset(0 100% 0 0)'});
      gsap.set(ticks.filter(Boolean), {opacity: 0});
      gsap.set(labels.flat(), {opacity: 0, y: 14});
      const inRow = bars.every(bar => Math.abs(bar.offsetTop - bars[0].offsetTop) < 2);
      ScrollTrigger.create({trigger: scale, start: 'top 90%', once: true, onEnter: () => {
        if (!inRow) {
          rows.forEach((row, n) => {
            gsap.to(bars[n], {clipPath: 'inset(0 0% 0 0)', duration: .5, ease: 'power3.out', delay: n * .12, clearProps: 'clipPath'});
            shown(labels[n], n * .12 + .15);
          });
          gsap.delayedCall(rows.length * .12 + .5, accent);
          return;
        }
        const origin = list.getBoundingClientRect().left;
        const spans = bars.map(bar => { const r = bar.getBoundingClientRect(); return {left: r.left - origin, right: r.right - origin}; });
        const width = spans[spans.length - 1].right;
        const passed = new Set();
        const edge = {x: 0};
        gsap.to(edge, {x: width, duration: 1.2, ease: 'power3.out', onUpdate: () => {
          spans.forEach((span, n) => {
            const hidden = Math.max(0, Math.min(span.right - span.left, span.right - edge.x));
            bars[n].style.clipPath = `inset(0 ${hidden}px 0 0)`;
            if (!passed.has(n) && edge.x >= span.left) { passed.add(n); shown(labels[n]); }
            if (ticks[n] && !passed.has('t' + n) && edge.x >= span.right) {
              passed.add('t' + n);
              gsap.to(ticks[n], {opacity: 1, duration: .25, ease: 'power2.out', clearProps: 'opacity'});
            }
          });
        }, onComplete: () => { gsap.set(bars, {clearProps: 'clipPath'}); accent(); }});
      }});
    }

    // 3 · Finance lists. Each column's top rule moves off its border onto a span the script adds (operators.css,
    // .rules-drawn), so without motion the border stands. The rule draws, the heading rises 0.25s in, then the rows.
    // Side by side, What we don't finance starts 0.15s after What we finance; stacked (phone), each starts on its own.
    const fin = document.querySelector('.fin');
    if (fin) {
      fin.classList.add('rules-drawn');
      const blocks = [...fin.querySelectorAll('.fin-col')];
      const yes = fin.querySelector('.fin-col.yes');
      blocks.forEach(block => {
        const rule = document.createElement('span');
        rule.className = 'fin-rule';
        rule.setAttribute('aria-hidden', 'true');
        block.prepend(rule);
        const besideYes = block.matches('.fin-col.no') && yes && Math.abs(block.offsetTop - yes.offsetTop) < 2;
        const play = gsap.timeline({delay: besideYes ? .15 : 0, scrollTrigger: {trigger: block, start: 'top 85%', once: true}});
        play.fromTo(rule, {scaleX: 0}, {scaleX: 1, duration: .6, ease: 'power3.out'}, 0);
        play.fromTo(block.querySelector('h3'), rise, risen, .25);
        play.fromTo(block.querySelectorAll('li'), rise, {...risen, stagger: .04}, .4);
      });
    }
  });
})();
