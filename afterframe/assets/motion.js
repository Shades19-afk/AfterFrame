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
    const frames = mobile ? 34 : 64;
    const corners = new Float32Array(frames * 8);
    const events = new AbortController();
    const watch = (target, event, fn) => target.addEventListener(event, fn, {signal:events.signal, passive:true});
    let title, raf, start, poster;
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
    watch(document, 'click', finish);
    watch(window, 'touchmove', finish);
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

    // The gates travel down a curved optical axis. Their four projected
    // edges also supply the starting positions of the letter particles.
    function draw(t) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0b0e0e';
      ctx.fillRect(-w/2, -h/2, w, h);
      const settle = smooth((t - 360) / 650);
      const height = Math.min(w * .31, h * .34);
      const phase = 3.5 * out(t / 1180);
      const spread = span * (.85 + .36 * out(t / 690) - .21 * settle);
      if (t < 1180) {
        for (let i = 0; i < frames; i++) {
          const u = i / (frames - 1), a = u * Math.PI;
          const wave = Math.sin(a);
          const depth = .5 + .5 * Math.cos(2*a - phase);
          const angle = (a * 1.35 - phase) * (1 - settle);
          const size = height * (.18 + .64 * wave) * (.38 + .62 * depth) * (1 - settle);
          const x = (u - .5) * spread;
          const y = height * Math.sin(2.5*a - phase) * .48 * wave * (1 - settle);
          const cos = Math.cos(angle), sin = Math.sin(angle);
          ctx.beginPath();
          for (let j = 0; j < 4; j++) {
            const dx = (j === 0 || j === 3 ? -1 : 1) * size * .74;
            const dy = (j < 2 ? -1 : 1) * size;
            const k = i * 8 + j * 2;
            const lens = 1 / (1 + .32 * dx / height);
            corners[k] = x + (dx * cos - dy * sin) * lens;
            corners[k+1] = y + (dx * sin + dy * cos) * lens;
            ctx.lineTo(corners[k], corners[k+1]);
          }
          ctx.closePath();
          const hot = Math.abs(u - (.04 + .92 * smooth(t / 970))) < .056;
          ctx.strokeStyle = hot ? coral : ivory;
          ctx.globalAlpha = (.35 + .65 * out(t/175)) * (1-settle) * (.2 + .68 * depth ** 2) * Math.min(1, wave * 5);
          ctx.lineWidth = hot ? 1.7 : .9;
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
      if (t < 1250) {
        const dot = mobile ? 4.8 : 3.1;
        ctx.globalAlpha = smooth((t - 220) / 360) * (1 - smooth((t - 980) / 270));
        for (let i = 0; i < points.length; i++) {
          const [x,y,red] = points[i];
          const join = smooth((t - 355 - x / width * 225 - y * .48) / 405);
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
        const amount = out((t - 770 - i * 29) / 365);
        if (!amount) continue;
        const x = cuts[i-1], length = cuts[i] - x;
        const lift = smooth((t - 1320 - i * 11) / 225);
        // Keep the red frame until its aperture takes over below.
        if (i === 1 && t >= 1380) continue;
        const y = Math.round(139 * (1-amount) - 139 * lift);
        const top = Math.max(25, 25-y);
        const bottom = Math.min(175, 175-y);
        if (bottom > top) ctx.drawImage(plate, x, top, length, bottom-top,
          x, top+y, length, bottom-top);
      }
      ctx.restore();
      if (t >= 1380) aperture(t - 1380, unit);
    }

    // Punch through the exact counter of the brand symbol. The open gate
    // registers on the real lead print, then runs out to the viewport edges.
    function aperture(t, unit) {
      if (!poster) {
        const rect = one('.edition')?.getBoundingClientRect();
        poster = rect?.height && rect.top < h ? rect : {
          left:w*.06, top:h*.23, width:w*.88, height:h*.6
        };
        entrance(true);
        stage.classList.add('projecting');
      }
      const lock = smooth(t / 580), expand = smooth((t - 470) / 420);
      const mark = 3.8 * unit;
      const edge = (start, mid, end) =>
        (start + (mid - start) * lock) * (1-expand) + end * expand;
      const x = edge(-span/2 + 17*mark, poster.left-w/2, -w/2-3);
      const y = edge(-69*unit + 7*mark, poster.top-h/2, -h/2-3);
      const width = edge(16*mark, poster.width, w+6);
      const height = edge(12*mark, poster.height, h+6);
      const rail = 1 + (7*mark-1) * (1-out(t/500));
      ctx.globalAlpha = 1;
      ctx.clearRect(x,y,width,height);
      ctx.strokeStyle = coral;
      ctx.lineWidth = rail;
      ctx.strokeRect(x-rail/2,y-rail/2,width+rail,height+rail);
      const distance = 10*mark + 22*lock;
      ctx.beginPath();
      ctx.moveTo(x-distance-rail/2,y+2*mark);
      ctx.lineTo(x-distance-rail/2,y+height+distance+rail/2);
      ctx.lineTo(x+width-2*mark,y+height+distance+rail/2);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = ivory;
      for (let i=1; i<=5; i++) {
        const pad = distance + rail + i*i*(1+lock*3);
        ctx.globalAlpha = Math.sin(lock*Math.PI) * (.52-i*.08);
        ctx.strokeRect(x-pad,y-pad,width+2*pad,height+2*pad);
      }
    }

    function frame(now) {
      start ??= now;
      const t = (now - start) * (mobile ? 1.23 : 1);
      try {
        if (t >= 2270) return finish();
        draw(t);
        raf = requestAnimationFrame(frame);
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
  // Keep the original line breaks, kerning and accessible text. A temporary
  // layer of clipped copies uses the browser's own character boundaries.
  function words(node, delay) {
    if (!node || !enabled()) return;
    const parts = [...node.querySelectorAll('.title-word')];
    if (!parts.length || parts.length > 9) return type(node, delay);
    const split = !compact.matches && node.textContent.length <= 32 &&
      !matchMedia('(forced-colors: active)').matches;
    const range = document.createRange();
    const lines = parts.map(word => {
      const text = word.textContent;
      const box = word.getBoundingClientRect();
      const rects = [];
      if (split && /^[a-z0-9]+$/i.test(text) && word.childNodes.length === 1 &&
          box.height < parseFloat(getComputedStyle(word).lineHeight)*1.4) {
        for (let i=1; i<text.length; i++) {
          range.setStart(word.firstChild,0);
          range.setEnd(word.firstChild,i);
          rects.push(range.getBoundingClientRect().right - box.left);
        }
      }
      return {word, rects, color:getComputedStyle(word).color, top:box.top};
    });
    let line = 0;
    lines.forEach(({word, rects, color, top}, i) => {
      if (i && top > lines[i-1].top + 2) line++;
      const cue = delay + line * 65 + i * 32;
      if (!rects.length) return type(word, cue);
      const layer = document.createElement('span');
      layer.className = 'type-layer';
      layer.ariaHidden = 'true';
      layer.style.color = color;
      const text = word.textContent;
      word.classList.add('typesetting');
      word.append(layer);
      let last;
      for (let j=0; j<text.length; j++) {
        const slice = document.createElement('span');
        slice.dataset.text = text;
        const left = j ? rects[j-1]+'px' : '-.12em';
        const right = j < rects.length ? 'calc(100% - '+rects[j]+'px)' : '-.12em';
        slice.style.clipPath = 'inset(-.12em '+right+' -.12em '+left+')';
        layer.append(slice);
        last = play(slice, {transform:['translateY(114%)','none']}, 490, cue+j*14);
      }
      const restore = () => {
        layer.remove();
        word.classList.remove('typesetting');
      };
      last.finished.then(restore, restore);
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
    if (plane && !plane.isConnected) resetDepth();
    observer?.disconnect();
    if(!enabled()||!window.IntersectionObserver)return;
    observer??=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting||!target.isConnected)continue;
        observer.unobserve(target);
        if(target.matches(':focus-within'))continue;
        if (target.getBoundingClientRect().top < innerHeight-160) continue;
        const print = target.querySelector('.work-print');
        play(print, {clipPath:['inset(0 0 65% 0)','inset(0 0 0% 0)']}, 670);
        type(target.querySelector('.work-name'), 105);
      }
    }, {rootMargin:'0px 0px -64px'});
    // Preserve the strip already peeking above the fold. Live filtering
    // never hides artwork that's in the reader's field of view.
    for (const el of all('.work:not(.edition)')) {
      observer.observe(el);
    }
  }
  // The spindle moves between the control rail and the player. Keep the
  // native dialog in charge of focus, Escape, and returning to the desk.
  function spindle(from, target) {
    if (!from || !target || !enabled()) return;
    const to = target.getBoundingClientRect();
    if (!visible(from) || !visible(to)) return;
    const disc = document.createElement('i');
    disc.className = 'micro-vinyl spindle';
    disc.setAttribute('aria-hidden','true');
    (target.closest('dialog') || document.body).append(disc);
    const pose = r => 'translate('+(r.left+r.width/2)+'px,'+(r.top+r.height/2)+'px) scale('+r.width/240+')';
    const flight = play(disc, {transform:[pose(from),pose(to)],opacity:[1,1,0],offset:[0,.74,1]}, 580, 0, travel);
    const remove = () => disc.remove();
    flight.finished.then(remove,remove);
  }
  function listening(trackChange = false, from, disc) {
    if (!enabled()) return;
    resetDepth();
    if (!trackChange) {
      spindle(disc, one('.vinyl'));
      play(one('.room-fill'), {clipPath:['circle(0% at var(--origin))','circle(146% at var(--origin))']}, 570, 0, travel);
      rise(one('.station-head'), 125);
      rise(one('.station-queue'), 285);
      play(one('.transport'), {opacity:[0,1]}, 260, 180);
      play(one('.record'), {opacity:[0,1]}, 260, 155);
      rise(one('.transport-row'), 245);
      carry(from, one('.sleeve img'), 650);
    }
    mask(one('.sleeve'), trackChange ? 20 : 160);
    words(one('.transport h3'), trackChange ? 55 : 195);
    play(one('.record .scale-marks'),{transform:['rotate(-70deg)','none'],opacity:[0,1]},900,85);
    play(one('.vinyl'), {transform:['translateX(-42%)','none']}, 685, trackChange ? 85 : 235);
    play(one('.spectrum'), {transform:['scale(.8)','none']}, 640, 260);
  }
  function minimize(room, button, destination) {
    if (!enabled()) return room.close();
    resetDepth();
    const from = artwork(one('.sleeve img'));
    const disc = one('.vinyl').getBoundingClientRect();
    room.close();
    spindle(disc, button?.closest('.radio-mini')?.querySelector('.micro-vinyl'));
    carry(from, destination, 580);
    play(one('.drawer') || one('#app'), {opacity:[.55,1]}, 380);
  }
  function entrance(first = false) {
    if (!enabled()) return;
    const cue = first ? (compact.matches ? 625 : 545) : 0;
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
    if (first) {
      const lead = one('.edition');
      play(lead?.querySelector('.work-print'), {transform:['scale(1.17)','none']}, 970);
      play(lead?.querySelector('.scale-marks'), {transform:['rotate(-54deg)','none']}, 960);
      words(lead?.querySelector('.work-name'), 118);
    } else prints(155);
    mask(one('.guide'), 105);
  }

  const visible = rect => rect?.width && rect.height && rect.bottom > 0 && rect.top < innerHeight;
  function artwork(node) {
    if (!node || !enabled()) return;
    const frame = node.closest('.work-print,.hero-visual,.sleeve');
    const rect = (frame || node).getBoundingClientRect();
    if (visible(rect) && node.complete && node.naturalWidth) {
      const style = getComputedStyle(node);
      return {node, rect, src:node.currentSrc, ratio:node.naturalWidth / node.naturalHeight,
        lead:!!node.closest('.edition'), transform:style.transform,
        scale:style.scale, translate:style.translate};
    }
  }
  function deskArt(id, control) {
    const image = control?.querySelector('[data-art]');
    return (image?.isConnected && image.dataset.art === id && image) ||
      all('#app [data-art]').find(el => el.dataset.art === id && visible(el.getBoundingClientRect()));
  }
  function detailArt(approved = false) {
    return one(approved ? '.expected img,.approved-art' : '.overview-art,.detected img,.approved-art,.teaser-canvas');
  }

  // The outer frame changes its crop, while the photograph inside it unwinds
  // any pointer tilt or scroll parallax. No bitmap stretches between mounts.
  function carry(from, target, duration = 510) {
    if (!from || !target || !enabled() || from.ratio > 6 || from.ratio < .17) return;
    const dest = artwork(target);
    const to = dest?.rect || target.getBoundingClientRect();
    if (!visible(to) || (target.src && target.src !== from.src)) return;
    const frame = document.createElement('div');
    frame.className = 'art-transfer';
    frame.ariaHidden = 'true';
    const image = new Image();
    image.src = from.src;
    image.alt = '';
    frame.append(image);
    const width = Math.max(to.width, from.rect.width, to.height * from.ratio, from.rect.height * from.ratio);
    const height = width / from.ratio;
    frame.style.width = width + 'px';
    frame.style.height = height + 'px';
    const pose = rect => {
      const s = Math.max(rect.width / width, rect.height / height);
      const dx = (width * s - rect.width) / 2, dy = (height * s - rect.height) / 2;
      return {
        transform:'translate(' + (rect.left-dx) + 'px,' + (rect.top-dy) + 'px) scale(' + s + ')',
        clipPath:'inset(' + dy/s + 'px ' + dx/s + 'px)'
      };
    };
    const a = pose(from.rect), b = pose(to);
    if (from.lead || dest?.lead) {
      const vertical = innerWidth <= 690;
      const rect = from.lead ? from.rect : to;
      const crop = Math.max(rect.width/width, rect.height/height);
      const extent = (vertical ? rect.height : rect.width) / crop;
      const pad = ((vertical ? height : width) - extent) / 2;
      const axis = vertical ? 'to top' : 'to right';
      frame.style.maskImage = 'linear-gradient('+axis+', transparent '+pad+'px, black '+(pad+extent*.32)+'px)';
      frame.style.maskSize = vertical ? '100% 200%' : '200% 100%';
      const edge = vertical ? '0% 100%' : '0% 0%';
      const solid = vertical ? '0% 0%' : '100% 0%';
      a.maskPosition = from.lead ? edge : solid;
      b.maskPosition = dest?.lead ? edge : solid;
    }
    (target.closest('dialog[open]') || document.body).append(frame);
    const flight = play(frame, [a,b], duration, 0, travel);
    const remove = () => frame.remove();
    flight.finished.then(remove, remove);
    const inner = {};
    for (const prop of ['transform','scale','translate']) {
      const start = from[prop], end = dest?.[prop] || 'none';
      if (start !== end) inner[prop] = [start, end];
    }
    if (Object.keys(inner).length) play(image, inner, duration, 0, travel);
    if (from.node.isConnected && from.node !== target) {
      play(from.node, {opacity:[0,0]}, duration);
    }
    play(target, {opacity:[0,0,1], offset:[0,.91,1]}, duration, 0, 'linear');
    if (!target.src) play(frame, {opacity:[1,1,0], offset:[0,.72,1]}, duration, 0, 'linear');
    return true;
  }

  function detail(from, changed, approved) {
    if (!enabled()) return;
    const target = detailArt();
    const opening = from?.node.closest('.work') && target?.matches('.overview-art');
    if (changed) {
      if (opening) {
        play(one('.drawer'), {opacity:[0,1]}, 390, 0, 'ease-in-out');
      } else mask(one('.drawer-scroll > .wrap'), 0, 440);
      words(one('.detail-title h2'), opening ? 175 : 35);
      type(one('.cover-panel h3,.teaser-controls h3'), 80);
      rise(one('.overview-layout section,.summary-pane,.teaser-controls'), opening ? 245 : 105);
    }
    if (changed || (approved && !compact.matches)) carry(from, target, opening ? 680 : 510);
    resetDepth();
  }
  function back(from, id, control) {
    if (!enabled()) return;
    const target = deskArt(id, control);
    if (target?.closest('.work') && carry(from, target, 620)) {
      const work = target.closest('.work');
      play(one('main'), {opacity:[.18,1]}, 460);
      words(work.querySelector('.edition-copy .work-name'), 100);
      play(work.querySelector('.orbits'), {opacity:[0,1],transform:['rotate(-16deg)','none']}, 480, 235);
    } else {
      mask(one('main'), 0, 405);
      carry(from, target, 425);
    }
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

  function theme(rect, change, id) {
    if (!enabled() || !document.startViewTransition) return change();
    const x = rect.left + rect.width/2, y = rect.top + rect.height/2;
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y)))+1;
    const origin = x+'px '+y+'px';
    const circle = r => 'circle('+r+'px at '+origin+')';
    // A cold compositor can hold the old snapshot for over a second. Give
    // the selection priority. A skipped transition still invokes its callback.
    let applied = false;
    const apply = () => {
      if (applied) return;
      applied = true;
      clearTimeout(deadline);
      change();
    };
    const deadline = setTimeout(() => {
      transition.skipTransition();
      apply();
    }, 160);
    const transition = themeChange = document.startViewTransition(() => {
      if (applied) return;
      root.classList.add('changing-theme');
      apply();
    });
    transition.ready.then(() => {
      if (!enabled() || themeChange!==transition) return;
      const frames = {clipPath:[circle(10),circle(radius)]};
      if (id==='opal') {
        const ellipse = (a,b) => 'ellipse('+a+'px '+b+'px at '+origin+')';
        frames.clipPath=[ellipse(10,10),ellipse(radius*.4,radius*.66),ellipse(radius,radius)];
      } else if (id==='aurora') {
        frames.clipPath=['polygon(100% 0,100% 0,100% 100%,100% 100%,100% 65%,100% 25%)',
          'polygon(29% 0,100% 0,100% 100%,61% 100%,38% 65%,44% 25%)',
          'polygon(0% 0,100% 0,100% 100%,0% 100%,0% 65%,0% 25%)'];
      } else if (id==='porcelain' || id==='holographic' || id==='cherry') {
        const stops = id==='porcelain'?'transparent 39%,#000 60%':
          id==='cherry'?'transparent 31%,#000 69%':
          'transparent 41%,#0008 44%,#0003 46%,#000b 49%,#0006 51%,#000 54%';
        delete frames.clipPath;
        frames.maskImage = ['linear-gradient(110deg,'+stops+')','linear-gradient(110deg,'+stops+')'];
        frames.maskSize = ['410% 410%','410% 410%'];
        frames.maskPosition = ['0% 0%','100% 100%'];
      }
      try {
        root.animate(frames, {pseudoElement:'::view-transition-new(root)',
          duration:compact.matches ? 505 : id==='cherry' ? 755 : 665, easing:'cubic-bezier(.48,.06,.16,1)'});
      } catch { transition.skipTransition(); }
    }, () => {});
    const done = () => {
      if (themeChange !== transition) return;
      root.classList.remove('changing-theme');
      themeChange = null;
    };
    transition.finished.then(done, done);
  }

  // Follow a stationary crop, so the moving pixels never feed back into
  // pointer coordinates. Exponential damping is independent of refresh rate.
  const fine = matchMedia('(hover:hover) and (pointer:fine) and (min-width: 691px)');
  let area, plane, pointerFrame, lastTime, aimX, aimY, x, y, lift, hovering;
  let clientX, clientY, samplePointer;
  function resetDepth() {
    cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    plane?.style.removeProperty('transform');
    if (area) {
      area.classList.remove('tracking');
      for (const name of ['--drift','--light','--shine']) area.style.removeProperty(name);
    }
    area = plane = null;
    lastTime = x = y = lift = 0;
  }
  function track(now) {
    pointerFrame = 0;
    if (!plane?.isConnected || !enabled() || plane.closest('[inert]')) return resetDepth();
    if (samplePointer && hovering) {
      samplePointer = false;
      const box = area.getBoundingClientRect();
      if (!box.width || !box.height) return resetDepth();
      aimX = clamp((clientX-box.left)/box.width)*2-1;
      aimY = clamp((clientY-box.top)/box.height)*2-1;
    }
    const dt = lastTime ? Math.min(48, now-lastTime) : 16;
    lastTime = now;
    const ease = 1-Math.exp(-dt / (hovering ? 85 : 118));
    x += (aimX-x)*ease;
    y += (aimY-y)*ease;
    lift += (Number(hovering)-lift)*ease;
    const moving = Math.abs(x-aimX)+Math.abs(y-aimY)+Math.abs(lift-Number(hovering)) > .003;
    if (!moving && !hovering) return resetDepth();
    plane.style.transform = 'perspective(1450px) scale('+(1+.073*lift)+') rotateX('+(-y*3.6)+
      'deg) rotateY('+(x*4.5)+'deg) translate('+(-x*1.15)+'%,'+(-y*1.15)+'%)';
    area.style.setProperty('--drift','translate('+x*14+'px,'+y*11+'px) rotate('+x*6+'deg)');
    area.style.setProperty('--light','translate('+x*46+'%,'+y*46+'%)');
    area.style.setProperty('--shine',(.14*lift).toFixed(3));
    if (moving) pointerFrame = requestAnimationFrame(track);
  }
  function releaseDepth() {
    if (!area || !hovering) return;
    hovering = false;
    aimX = aimY = 0;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(track);
  }
  document.addEventListener('pointermove', event => {
    if (!fine.matches || !enabled() || event.pointerType === 'touch') return;
    const next = event.target.closest('.hero-visual,.work-print,.sleeve');
    if (!next || next.closest('[inert]') || one('.art-transfer')) return releaseDepth();
    if (area !== next) {
      resetDepth();
      plane = next.querySelector('img');
      if (!plane) return;
      area = next;
      area.classList.add('tracking');
    }
    clientX = event.clientX;
    clientY = event.clientY;
    samplePointer = true;
    hovering = true;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(track);
  });
  document.addEventListener('pointerleave', releaseDepth);
  document.addEventListener('pointercancel', resetDepth);
  document.addEventListener('scroll', () => {
    releaseDepth();
    if (one('.art-transfer')) settle();
  }, {capture:true, passive:true});
  document.addEventListener('click', settle, true);
  document.addEventListener('keydown', settle, true);
  function stopMotion() { resetDepth(); settle(); }
  document.addEventListener('visibilitychange', stopMotion);
  window.addEventListener('blur', resetDepth);
  fine.addEventListener('change', resetDepth);
  reduced.addEventListener('change', () => { stopMotion(); observePrints(); });
  window.addEventListener('resize', stopMotion);
  try { opening(); } catch {
    delete root.dataset.opening;
    one('#opening')?.remove();
  }
  return {entrance, artwork, deskArt, detailArt, detail, back, catalog, theme, listening, minimize, orbits, observePrints};
})();
