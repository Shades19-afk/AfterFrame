// Movement is progressively enhanced. Rendering, focus and playback stay synchronous.
window.afterframeMotion = (() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 690px), (pointer: coarse)');
  const root = document.documentElement;
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const enabled = () => !reduced.matches && !!Element.prototype.animate && !document.hidden;
  const arrive = 'cubic-bezier(.16,.84,.22,1)';
  const travel = 'cubic-bezier(.64,0,.19,1)';
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const out = x => 1 - (1 - clamp(x)) ** 4;
  const ivory = '#f3f0e7', coral = '#ff624e';

  // Typeset once. The letter masks and the destinations of the moving points
  // come from the same pixels, including the frame symbol and full stop.
  function typeset(mobile) {
    const plate = document.createElement('canvas');
    plate.width = 1500;
    plate.height = 200;
    const c = plate.getContext('2d', {willReadFrequently:true});
    c.font = '800 170px Manrope,Arial,sans-serif';
    c.fillStyle = coral;
    c.save();
    c.translate(0, 31);
    c.scale(3.8, 3.8);
    c.fill(new Path2D('M0 9h7v20h24v7H0zm10-9h30v26H10zm7 7v12h16V7z'), 'evenodd');
    c.restore();
    const cuts = [0, 175];
    let x = 183;
    c.fillStyle = ivory;
    for (const char of 'AFTERFRAME') {
      c.fillText(char, x, 162);
      x += c.measureText(char).width - 10;
      cuts.push(Math.round(x + 5));
    }
    c.fillStyle = coral;
    c.fillRect(x + 14, 140, 22, 22);
    cuts.push(Math.ceil(x + 36));
    const width = cuts.at(-1);
    const pixels = c.getImageData(0, 0, width, 200).data;
    const points = [];
    const step = mobile ? 7 : 5;
    for (let i = 1; i < width; i += step) {
      for (let j = 2; j < 190; j += step) {
        const p = 4 * (j * width + i);
        if (pixels[p + 3] > 110) points.push([i, j, pixels[p + 1] < 160]);
      }
    }
    return {plate, cuts, width, points};
  }

  function opening() {
    const stage = one('#opening');
    if (!root.hasAttribute('data-opening') || !enabled()) {
      delete root.dataset.opening;
      stage.remove();
      return;
    }
    const mobile = compact.matches;
    const canvas = stage.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const w = innerWidth, h = innerHeight;
    const scale = Math.min(devicePixelRatio, mobile ? 1.5 : 2, 1920 / w, 1440 / h);
    const span = Math.min(w * (mobile ? .86 : .68), h * 1.55, 1190);
    const frames = mobile ? 46 : 88;
    const corners = new Float32Array(frames * 8);
    const events = new AbortController();
    const watch = (target, event, fn) => target.addEventListener(event, fn, {signal:events.signal});
    let title, raf, start;
    function finish() {
      cancelAnimationFrame(raf);
      events.abort();
      stage.remove();
      delete root.dataset.opening;
    }
    if (!ctx) return finish();
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.setTransform(scale, 0, 0, scale, w * scale / 2, h * scale / 2);
    stage.hidden = false;
    delete root.dataset.opening;
    watch(stage, 'click', finish);
    watch(window, 'wheel', finish);
    watch(window, 'resize', () => {
      if (innerWidth !== w || Math.abs(innerHeight - h) > h * .2) finish();
    });
    watch(document, 'visibilitychange', finish);
    watch(reduced, 'change', finish);
    watch(document, 'focusin', e => { if (!stage.contains(e.target)) finish(); });
    watch(document, 'keydown', e => {
      if (e.key === 'Escape' || e.ctrlKey || e.metaKey || e.key === ' ') finish();
    });
    document.fonts.load('800 170px Manrope').catch(() => {});

    // Project a stack of film gates along a travelling sine, then tension
    // the four rails into one band as the sampled type comes into register.
    function draw(t) {
      ctx.clearRect(-w/2, -h/2, w, h);
      const settle = smooth((t - 490) / 660);
      const height = Math.min(w * .285, h * .29);
      const phase = 4.2 * (1 - (1 - clamp(t / 1350)) ** 2.5) - 1.1;
      const spread = span * (.45 + .84 * out(t / 740) - .29 * settle);
      const ink = out(t / 220);
      const fade = 1 - smooth((t - 650) / 470);
      if (fade > 0) {
        for (let i = 0; i < frames; i++) {
          const u = i / (frames - 1), a = u * Math.PI;
          const wave = Math.sin(a);
          const angle = a * 1.42 - phase;
          const depth = .65 + .35 * Math.cos(angle * 2);
          const size = height * (.14 + .68 * wave) * depth * (1 - settle);
          const x = (u - .5) * spread;
          const y = height * Math.sin(2.5 * a - phase) * .48 * wave * (1 - settle);
          const cos = Math.cos(angle), sin = Math.sin(angle);
          ctx.beginPath();
          for (let j = 0; j < 4; j++) {
            const dx = (j === 0 || j === 3 ? -1 : 1) * size * .67;
            const dy = (j < 2 ? -1 : 1) * size;
            const k = i * 8 + j * 2;
            corners[k] = x + dx * cos - dy * sin;
            corners[k+1] = y + dx * sin + dy * cos;
            ctx.lineTo(corners[k], corners[k+1]);
          }
          ctx.closePath();
          const hot = Math.abs(u - (.12 + .82 * smooth(t / 1080))) < .042;
          ctx.strokeStyle = hot ? coral : ivory;
          ctx.globalAlpha = ink * fade * (.16 + .64 * depth ** 3) * Math.min(1, wave * 5);
          ctx.lineWidth = hot ? 1.45 : .8;
          ctx.stroke();
        }
      }
      if (t < 220) return;
      title ??= typeset(mobile);
      const {plate, cuts, width, points} = title;
      const unit = span / width;
      ctx.save();
      ctx.translate(-span / 2, -100 * unit);
      ctx.scale(unit, unit);
      if (t < 1460) {
        const dot = mobile ? 4.8 : 3.1;
        ctx.globalAlpha = smooth((t - 220) / 360) * (1 - smooth((t - 1130) / 330));
        for (let i = 0; i < points.length; i++) {
          const [x,y,red] = points[i];
          const join = smooth((t - 480 - x / width * 245 - y * .52) / 455);
          const k = Math.floor(x / width * frames) * 8;
          const edge = (i * .618034 % 1) * 4;
          const j = Math.floor(edge), part = edge - j;
          const p = k + j * 2, q = k + ((j + 1) % 4) * 2;
          const px = (corners[p] * (1-part) + corners[q] * part) / unit + width/2;
          const py = (corners[p+1] * (1-part) + corners[q+1] * part) / unit + 100;
          ctx.fillStyle = red ? coral : ivory;
          ctx.fillRect(px + (x-px) * join, py + (y-py) * join, dot, dot);
        }
      }
      ctx.globalAlpha = 1;
      for (let i = 1; i < cuts.length; i++) {
        const amount = out((t - 936 - i * 32) / 350);
        if (!amount) continue;
        const x = cuts[i-1], length = cuts[i] - x;
        const y = 158 * (1-amount);
        ctx.drawImage(plate, x, y, length, 200-y, x, y * 1.14, length, 200-y);
      }
      ctx.restore();
    }
    function frame(now) {
      start ??= now;
      const t = now - start;
      try {
        if (t < 1720) {
          draw(t);
          raf = requestAnimationFrame(frame);
        } else {
          const duration = mobile ? 465 : 595;
          stage.animate({clipPath:['inset(0 0 0 0)','inset(100% 0 0 0)']},
            {duration, easing:travel, fill:'forwards'}).finished.then(finish, finish);
          canvas.animate({transform:['none','translateY(12%)']}, {duration, easing:travel, fill:'forwards'});
          entrance(true);
        }
      } catch { finish(); }
    }
    raf = requestAnimationFrame(frame);
  }


  const running = new Set();
  let themeChange;
  function settle() {
    for (const anim of running) anim.cancel();
    running.clear();
    themeChange?.skipTransition();
  }
  function play(node, frames, duration, delay = 0, easing = arrive) {
    if (!node || !enabled()) return;
    const animation = node.animate(frames, {
      duration: duration * (compact.matches ? .72 : 1),
      delay: delay * (compact.matches ? .72 : 1), easing, fill:'backwards'
    });
    running.add(animation);
    const remove = () => running.delete(animation);
    animation.finished.then(remove, remove);
    return animation;
  }
  const mask = (node, delay = 0, duration = 480) =>
    play(node, {clipPath:['inset(0 0 100% 0)','inset(0 0 0% 0)']}, duration, delay);
  const rise = (node, delay = 0) => play(node, {
    opacity:[0,1], transform:['translateY(13px)','none']
  }, 420, delay);
  function type(node, delay = 0) {
    play(node, {
      clipPath:['inset(0 0 100% 0)','inset(0 0 0% 0)'],
      transform:['translateY(55%)','none']
    }, 560, delay);
  }
  function rows(delay = 0) {
    all('#release-rows .release-row').slice(0, 6).forEach((el,i) => rise(el, delay + 48*i));
  }
  // Project one circular scale onto the cover, then open the same drawing
  // out around the turntable. The gaps leave the centre of the art clear.
  function orbits(){
    const marks=[];
    for(let i=0;i<120;i++){
      if(i%30>20)continue;
      const height=i%10===0?13:i%5===0?8:3;
      marks.push('<path transform="rotate('+i*3+')" d="M0 -218v'+height+'"/>');
    }
    return `<svg class="orbits" aria-hidden="true" viewBox="-320 -250 640 500" fill="none">
      <g class="scale-marks" stroke="currentColor" stroke-width="1.35">${marks.join('')}</g>
      <g class="grooves" stroke="currentColor">
        ${Array.from({length:7},(_,i)=>`<ellipse rx="${292-i*7}" ry="${93+i*13}" transform="rotate(${-19+i*2})"/>`).join('')}
      </g>
      <g class="stylus" fill="#ff8066"><circle cx="0" cy="-218" r="5"/><circle cy="218" r="3"/></g>
    </svg>`;
  }
  function words(node, delay){
    if(!node)return;
    const parts=node.querySelectorAll('.title-word');
    if(!parts.length||parts.length>9)return type(node,delay);
    parts.forEach((word,i)=>{
      const frames={transform:['translateY(35%) skewY(3deg)','none'],
        clipPath:['inset(0 0 98% 0)','inset(-6% -3% -8% -3%)'],opacity:[.15,1]};
      if(!compact.matches)frames.filter=['blur(5px)','blur(0)'];
      play(word,frames,590,delay+i*63);
    });
  }
  function prints(delay = 0) {
    const lead=one('.edition');
    if(!lead)return;
    mask(lead,delay,570);
    play(lead.querySelector('.work-print'),{transform:['scale(1.12)','none']},880,delay);
    rise(lead.querySelector('.edition-index'),delay+65);
    words(lead.querySelector('.work-name'),delay+98);
    rise(lead.querySelector('.edition-credit'),delay+165);
    rise(lead.querySelector('.edition-info'),delay+200);
    rise(lead.querySelector('.edition-tools'),delay+240);
    play(lead.querySelector('.scale-marks'),{transform:['rotate(-48deg)','none'],opacity:[0,1]},850,delay+90);
  }
  // Leave the actual buttons in normal flow. Offscreen prints get a single
  // reveal when they enter the viewport, including after filtering.
  let observer;
  function observePrints(){
    observer?.disconnect();
    if(!enabled()||!window.IntersectionObserver)return;
    observer??=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting||!target.isConnected)continue;
        observer.unobserve(target);
        if(target.matches(':focus-within'))continue;
        mask(target.querySelector('.work-print'),0,610);
        type(target.querySelector('.work-name'),80);
      }
    });
    for(const el of all('.work:not(.edition)'))observer.observe(el);
  }
  function listening(trackChange = false, from) {
    if (!enabled()) return;
    if (!trackChange) {
      mask(one('.turntable'), 0, 515);
      rise(one('.station-queue'), 130);
      carry(from, one('.sleeve img'), 560);
    }
    mask(one('.sleeve'), 20);
    words(one('.transport h3'), 55);
    play(one('.record .scale-marks'),{transform:['rotate(-70deg)','none'],opacity:[0,1]},900,85);
    play(one('.vinyl'), {transform:['translateX(-42%)','none']}, 790, 105);
  }
  function entrance(first = false) {
    if (!enabled()) return;
    const cue = first ? 140 : 0;
    if (first) rise(one('.topbar .wrap'), cue);
    rise(one('.intro .mono'), cue + 20);
    type(one('.intro h1'), cue + 55);
    rise(one('.intro .actions'), cue + 95);
    mask(one('.hero'), cue + 112, 610);
    play(one('.hero-art'), {transform:['scale(1.16)','scale(1)']}, 900, cue + 112);
    type(one('.hero-copy h2'), cue + 195);
    rise(one('.countdown strong'), cue + 240);
    rise(one('.filters'), cue + (one('.edition') ? 130 : 275));
    rows(cue + 310);
    prints(cue + 155);
    mask(one('.guide'), 105);
  }

  const visible = rect => rect?.width && rect.height && rect.bottom > 0 && rect.top < innerHeight;
  function artwork(node) {
    if (!node || !enabled()) return;
    const rect = node.getBoundingClientRect();
    if (visible(rect) && node.complete && node.naturalWidth)
      return {rect, src:node.currentSrc, ratio:node.naturalWidth / node.naturalHeight};
  }
  function deskArt(id, control) {
    return control?.querySelector('[data-art]') ||
      all('#app [data-art]').find(el => el.dataset.art === id && visible(el.getBoundingClientRect()));
  }
  function detailArt(approved = false) {
    return one(approved ? '.expected img,.approved-art' : '.overview-art,.detected img,.approved-art,.teaser-canvas');
  }

  // One non-interactive image travels between mounts. Matching object-fit:cover
  // with a moving crop keeps the cover's aspect ratio intact even on list rows.
  function carry(from, target, duration = 510) {
    if (!from || !target || !enabled() || from.ratio > 6 || from.ratio < .17) return;
    const to = target.getBoundingClientRect();
    if (!visible(to) || (target.src && target.src !== from.src)) return;
    const image = new Image();
    image.src = from.src;
    image.alt = '';
    image.className = 'art-transfer';
    const width = Math.max(to.width, from.rect.width, to.height * from.ratio, from.rect.height * from.ratio);
    const height = width / from.ratio;
    image.style.width = width + 'px';
    image.style.height = height + 'px';
    const pose = rect => {
      const s = Math.max(rect.width / width, rect.height / height);
      const dx = (width * s - rect.width) / 2, dy = (height * s - rect.height) / 2;
      return {
        transform:'translate(' + (rect.left-dx) + 'px,' + (rect.top-dy) + 'px) scale(' + s + ')',
        clipPath:'inset(' + dy/s + 'px ' + dx/s + 'px round 3px)'
      };
    };
    (target.closest('dialog[open]')||document.body).append(image);
    const flight = play(image, [pose(from.rect), pose(to)], duration, 0, travel);
    const remove = () => image.remove();
    flight.finished.then(remove, remove);
    play(target, {opacity:[0,0,1], offset:[0,.88,1]}, duration, 0, 'linear');
    if (!target.src) play(image, {opacity:[1,1,0], offset:[0,.72,1]}, duration, 0, 'linear');
  }
  function detail(from, changed, approved) {
    if (!enabled()) return;
    if (changed) {
      mask(one('.drawer-scroll > .wrap'), 0, 440);
      words(one('.detail-title h2'), 35);
      type(one('.cover-panel h3,.teaser-controls h3'), 80);
      rise(one('.overview-layout section,.summary-pane,.teaser-controls'), 105);
    }
    if (changed || (approved && !compact.matches)) carry(from, detailArt());
  }
  function back(from, id, control) {
    if (!enabled()) return;
    mask(one('main'), 0, 405);
    carry(from, deskArt(id, control), 425);
  }

  function catalog(change, layout) {
    if (!enabled()) return change();
    const section = one('#release-section');
    const top = section.getBoundingClientRect().top;
    const hero = one('.hero');
    const box = hero?.getBoundingClientRect();
    const before = new Map();
    if (layout && !compact.matches) {
      for (const img of all('#release-rows [data-art]').slice(0, 12)) {
        const from = artwork(img);
        if (from) before.set(img.dataset.art, from);
      }
    }
    change();
    const dy = top - section.getBoundingClientRect().top;
    for (const img of all('#release-rows [data-art]').slice(0, 12)) {
      if (before.has(img.dataset.art)) carry(before.get(img.dataset.art), img, 410);
    }
    if (dy && layout) {
      // The moving seam is shared by the sleeve and the entire catalog.
      const open = 'inset(0 0 0 0)', shut = 'inset(0 0 100% 0)';
      play(section, {transform:['translateY(' + dy + 'px)','none']}, 415, 0, travel);
      if (box?.height && !hero.offsetHeight) {
        const sleeve = hero.cloneNode(true);
        sleeve.inert = true;
        Object.assign(sleeve.style, {position:'absolute', margin:'0', left:box.left+'px',
          top:box.top+scrollY+'px', width:box.width+'px', height:box.height+'px'});
        document.body.append(sleeve);
        const remove = () => sleeve.remove();
        play(sleeve, {clipPath:[open,shut]}, 415, 0, travel).finished.then(remove, remove);
      } else play(hero, {clipPath:[shut,open]}, 415, 0, travel);
    }
    if (!one('.edition')) mask(one('.release-table'), layout ? 125 : 0, 475);
    type(one('.month-bar h2'), 110);
    if (!before.size) rows(75);
    prints(80);
  }

  function theme(button, change) {
    if (!enabled() || !document.startViewTransition) return change();
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width/2, y = rect.top + rect.height/2;
    const radius = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y));
    const origin = 'px at ' + x + 'px ' + y + 'px)';
    const transition = themeChange = document.startViewTransition(change);
    transition.ready.then(() => {
      if (enabled()) root.animate(
        {clipPath:['circle(0' + origin, 'circle(' + radius + origin]},
        {pseudoElement:'::view-transition-new(root)', duration:compact.matches ? 335 : 595,
         easing:'cubic-bezier(.5,.04,.16,1)'}
      );
    }, () => {});
    transition.finished.finally(() => { if (themeChange === transition) themeChange = null; });
  }

  // Keep the artwork plane under the registration marks and clear of its edges.
  const fine = matchMedia('(hover:hover) and (pointer:fine) and (min-width: 691px)');
  let plane, pointerFrame;
  function resetDepth() {
    cancelAnimationFrame(pointerFrame);
    plane?.style.removeProperty('transform');
    plane?.parentElement?.style.removeProperty('--drift');
    plane = null;
  }
  document.addEventListener('pointermove', event => {
    if (!fine.matches || !enabled() || event.pointerType === 'touch') return;
    const area = event.target.closest('.hero-visual,.work-print,.sleeve');
    if (!area) return plane && resetDepth();
    if (plane && !area.contains(plane)) resetDepth();
    plane = area.querySelector('img');
    if (!plane) return;
    cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      const box = area.getBoundingClientRect();
      const x = (event.clientX-box.left)/box.width - .5;
      const y = (event.clientY-box.top)/box.height - .5;
      if(area.closest('.edition'))area.style.setProperty('--drift','translate(' + x*17 + 'px,' + y*13 + 'px) rotate('+x*9+'deg)');
      plane.style.transform = 'perspective(900px) scale(1.068) rotateX(' + -y*5 +
        'deg) rotateY(' + x*5 + 'deg) translate(' + -x*14 + 'px,' + -y*10 + 'px)';
    });
  });
  document.addEventListener('pointerleave', resetDepth);
  document.addEventListener('click', settle, true);
  document.addEventListener('keydown', settle, true);
  reduced.addEventListener('change', () => { resetDepth(); settle(); });
  window.addEventListener('resize', settle);
  try { opening(); } catch {
    delete root.dataset.opening;
    one('#opening')?.remove();
  }
  return {entrance, artwork, deskArt, detailArt, detail, back, catalog, theme, listening, orbits, observePrints};
})();
