(function () {
  const APPS = window.APPS || [];
  // 小 App 那段（不架伺服器）的數字和漂浮 icon 不算主力作品
  const SMALL = APPS.filter((a) => !a.flagship);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const storeUrl = (id) => `https://apps.apple.com/tw/app/id${id}`;
  const KIND = { play: '動手玩', cards: '牌桌', life: '生活', tool: '工具' };
  // 上架三週內的掛 NEW
  const NEW_DAYS = 21;

  /* ── 淺色／深色：沒手動切過就跟系統，切過就記住 ── */
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  let chosen = null;
  try { chosen = localStorage.getItem('theme'); } catch (e) {}
  function applyTheme(theme) {
    root.dataset.theme = theme;
    themeMeta.content = theme === 'dark' ? '#11141b' : '#f3eee3';
  }
  applyTheme(chosen || (systemDark.matches ? 'dark' : 'light'));
  systemDark.addEventListener('change', (e) => { if (!chosen) applyTheme(e.matches ? 'dark' : 'light'); });
  document.getElementById('theme').addEventListener('click', () => {
    chosen = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(chosen);
    try { localStorage.setItem('theme', chosen); } catch (e) {}
  });

  /* ── 主視覺：數字、輪播動詞、漂浮 icon ── */
  document.querySelectorAll('[data-count-static="total"]').forEach((el) => { el.textContent = APPS.length; });
  const first = SMALL.map((a) => a.date).sort()[0];
  if (first) document.querySelector('[data-first]').textContent = first.slice(0, 7).replace('-', '.');

  const total = document.querySelector('[data-count="total"]');
  if (reduced) total.textContent = SMALL.length;
  else {
    const start = performance.now();
    const tick = (now) => {
      const k = clamp((now - start) / 1100);
      total.textContent = Math.round(SMALL.length * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const verbs = ['拜一下', '揮一下', '走一下', '蓋個章', '算一下', '倒著說', '擲個筊'];
  const verb = document.getElementById('verb');
  let verbIndex = 0;
  setInterval(() => {
    verbIndex = (verbIndex + 1) % verbs.length;
    verb.textContent = verbs[verbIndex];
    if (reduced) return;
    verb.classList.remove('slam');
    void verb.offsetWidth;
    verb.classList.add('slam');
  }, 1900);

  // 位置：x、y（%）、大小（vw）、捲動速度。前三個大格給最新的三款
  // 窄螢幕文字佔滿整寬，icon 只排在上下兩條
  const narrow = innerWidth < 820;
  const slots = narrow ? [
    [62, 11, 15, 0.3], [80, 14, 12, 0.5], [44, 13, 10, 0.6], [92, 8, 9, 0.4],
    [8, 12, 9, 0.7], [26, 10, 8, 0.45], [70, 88, 13, 0.35], [88, 84, 10, 0.55],
    [52, 91, 9, 0.65],
  ] : [
    [70, 30, 9, 0.18], [60, 12, 7, 0.38], [66, 66, 7.5, 0.3],
    [84, 8, 5, 0.6], [90, 26, 6, 0.26], [84, 46, 6, 0.5], [55, 50, 5, 0.7],
    [92, 64, 4.5, 0.42], [80, 82, 5.5, 0.56], [50, 82, 4.5, 0.8], [4, 9, 4, 0.46],
    [30, 90, 4, 0.66], [44, 11, 4, 0.52], [96, 90, 4, 0.34],
  ];
  const heroIcons = document.getElementById('hero-icons');
  const floaters = SMALL.slice(0, slots.length).map((app, i) => {
    const [x, y, s, speed] = slots[i];
    const el = document.createElement('div');
    el.className = 'hero-icon';
    el.style.cssText = `--x:${x}%;--y:${y}%;--s:clamp(40px,${s}vw,${Math.round(s * 16)}px);--t:${6 + (i % 4)}s;--delay:${-i * 0.7}s;--r:${(i % 2 ? 1 : -1) * (3 + (i % 3) * 2)}deg`;
    el.innerHTML = `<img src="icons/${app.icon}.jpg" alt="" loading="${i < 6 ? 'eager' : 'lazy'}" />`;
    heroIcons.appendChild(el);
    return { el, speed };
  });
  let mx = 0, my = 0;
  if (finePointer && !reduced) {
    addEventListener('pointermove', (e) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
      schedule();
    }, { passive: true });
  }

  /* ── 音效：木魚、擊球、落桌、蓋章、擲筊（都是 App 裡的原音） ── */
  const sound = (() => {
    const names = ['woodfish', 'paddle', 'bounce', 'stamp', 'moonblocks'];
    const btn = document.getElementById('sound');
    const label = btn.querySelector('span');
    let ctx = null, on = false, loading = null;
    const buffers = {};
    // 優先用 Web Audio（延遲低、可以疊音）；讀不到檔（例如直接開 file://）就退回 <audio>
    function load() {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      return Promise.all(names.map((n) => fetch(`sounds/${n}.mp3`)
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then((b) => new Promise((ok, fail) => ctx.decodeAudioData(b, ok, fail)))
        .then((buf) => { buffers[n] = buf; })
        .catch(() => { buffers[n] = new Audio(`sounds/${n}.mp3`); buffers[n].load(); })));
    }
    btn.addEventListener('click', () => {
      on = !on;
      // iPhone 切到靜音時 Web Audio 會被一起靜掉；playback 類型照樣出聲（iOS 17+）
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
      if (on && !loading) loading = load();
      if (on && ctx.state !== 'running') ctx.resume();
      btn.setAttribute('aria-pressed', on);
      label.textContent = on ? '聲音開著' : '開聲音';
      // 載完再敲一聲，讓人知道聲音開了
      if (on) loading.then(() => play('woodfish', 0.6));
    });
    function play(name, volume = 1) {
      const buf = buffers[name];
      if (!on || !buf) return;
      if (buf instanceof HTMLAudioElement) {
        const a = buf.cloneNode();
        a.volume = volume;
        a.play().catch(() => {});
        return;
      }
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = volume;
      src.buffer = buf;
      src.connect(gain).connect(ctx.destination);
      src.start();
    }
    return { play };
  })();

  /* ── 新作捲動故事 ── */
  const story = document.getElementById('new');
  const stage = document.getElementById('stage');
  const phone = document.getElementById('phone');
  const turn = phone.querySelector('.phone-turn');
  const scenes = [...stage.querySelectorAll('.scene')];
  const dots = [...stage.querySelectorAll('[data-go]')];
  const stamps = [...stage.querySelectorAll('.stamp')];
  const N = scenes.length;
  // 每一幕佔的捲動距離（視窗高的倍數）
  const SEG = 1.2;
  const RATIO = 2.17;
  let storyTop = 0;

  function measure() {
    storyTop = story.getBoundingClientRect().top + scrollY;
    story.style.height = `${N * SEG * innerHeight + innerHeight}px`;
  }

  // 手機在每一幕的位置：寬螢幕左右交替（文字在另一側），窄螢幕固定在上方中間
  function layout(vw, vh) {
    const wide = vw >= 860 && vw / vh >= 1;
    stage.classList.toggle('tall', !wide);
    stage.classList.toggle('short', !wide && vh < 700);
    if (wide) {
      const h = Math.min(vh * 0.72, 700);
      return { w: h / RATIO, h, cy: vh * 0.53, cx: [vw * 0.66, vw * 0.34, vw * 0.66], ball: Math.min(vw * 0.34, 460) };
    }
    const h = Math.min(vh * 0.44, 420, vw * 0.5 * RATIO);
    const top = 76;
    stage.style.setProperty('--text-top', `${top + h + 26}px`);
    return { w: h / RATIO, h, cy: top + h / 2, cx: [vw / 2, vw / 2, vw / 2], ball: Math.min(vw * 0.3, 150) };
  }

  function renderStory(y, vw, vh) {
    const p = (y - storyTop) / (SEG * vh);
    if (p < -1.2 || p > N + 1.2) return;
    const t = clamp(p - 0.5, 0, N - 1);
    const ws = [];
    for (let i = 0; i < N; i++) {
      const d = t - i;
      // 文字：離開 0.22 後淡出、0.45 全隱；兩幕文字中間留空檔，不會疊在一起
      const v = 1 - smooth(0.22, 0.45, Math.abs(d));
      ws[i] = clamp(1 - (Math.abs(d) - 0.2) / 0.6);
      stage.style.setProperty(`--v${i}`, v.toFixed(3));
      stage.style.setProperty(`--w${i}`, ws[i].toFixed(3));
      stage.style.setProperty(`--d${i}`, clamp(d, -1, 1).toFixed(3));
      scenes[i].toggleAttribute('inert', v < 0.5);
      dots[i].classList.toggle('on', Math.round(t) === i);
    }
    // 畫面：下層在換幕途中維持不透明，上層照權重淡入
    for (let i = 0; i < N; i++) stage.style.setProperty(`--l${i}`, Math.min(1, ws[i] + (ws[i + 1] || 0)).toFixed(3));

    const scene = Math.round(t);
    stage.dataset.scene = scene;
    stage.classList.toggle('settled', Math.abs(t - scene) < 0.12);
    stage.classList.toggle('light', t > 1.5);

    const L = layout(vw, vh);
    const i0 = Math.min(Math.floor(t), N - 2);
    const f = smooth(0.25, 0.75, t - i0);
    const cx = L.cx[i0] + (L.cx[i0 + 1] - L.cx[i0]) * f;
    const dir = Math.sign(L.cx[i0 + 1] - L.cx[i0]) || 1;
    phone.style.width = `${L.w}px`;
    phone.style.height = `${L.h}px`;
    phone.style.transform = `translate3d(${(cx - L.w / 2).toFixed(1)}px, ${(L.cy - L.h / 2).toFixed(1)}px, 0)`;
    // 換幕時手機邊走邊轉身
    const arc = Math.sin(f * Math.PI);
    turn.style.transform = reduced ? '' : `rotateY(${(arc * dir * 32).toFixed(2)}deg) rotateZ(${(arc * dir * -6).toFixed(2)}deg) scale(${(1 - arc * 0.08).toFixed(3)})`;
    // 球往文字那一側飛
    const ballDir = L.cx[1] < vw / 2 ? 1 : -1;
    phone.style.setProperty('--ball-x', `${(ballDir * L.ball).toFixed(0)}px`);

    // 最後一幕不夾住進度，捲越多蓋越多章
    const u = p - 0.5 - (N - 1);
    stamps.forEach((s) => {
      const on = u > parseFloat(s.dataset.at);
      // 往下捲蓋上去才「咚」，往回捲收起來不出聲
      if (on && !s.classList.contains('in')) sound.play('stamp');
      s.classList.toggle('in', on);
    });
  }

  // 動作的每一輪開始時，排好這一輪「叩」「啪」「扣」的時間點（跟 CSS 動畫的百分比對齊）
  const beats = [
    { el: '.pop-knock', scene: '0', at: [[0.45, 'woodfish', 1]] },
    { el: '.pop-pa', scene: '1', at: [[0.36, 'paddle', 1], [0.66, 'bounce', 0.9], [0.74, 'bounce', 0.5]] },
  ];
  beats.forEach(({ el, scene, at }) => {
    const node = stage.querySelector(el);
    const queue = () => {
      const dur = parseFloat(getComputedStyle(node).animationDuration) * 1000;
      at.forEach(([k, name, vol]) => setTimeout(() => {
        if (stage.dataset.scene === scene && stage.classList.contains('settled')) sound.play(name, vol);
      }, k * dur));
    };
    node.addEventListener('animationstart', queue);
    node.addEventListener('animationiteration', queue);
  });

  dots.forEach((b) => b.addEventListener('click', () => {
    scrollTo({ top: storyTop + (Number(b.dataset.go) + 0.5) * SEG * innerHeight, behavior: reduced ? 'auto' : 'smooth' });
  }));

  /* ── 跑馬燈 ── */
  const marquee = document.querySelector('.marquee');
  const rows = [...marquee.querySelectorAll('.marquee-row')];
  function renderMarquee(vw, vh) {
    const r = marquee.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const k = (vh - r.top) / (vh + r.height);
    rows.forEach((row) => {
      const d = Number(row.dataset.dir);
      row.style.transform = `translate3d(${(-vw * 0.3 + d * (k - 0.5) * vw * 0.5).toFixed(1)}px,0,0)`;
    });
  }

  /* ── 每個畫格最多算一次 ── */
  let frame = 0;
  function schedule() { if (!frame) frame = requestAnimationFrame(render); }
  function render() {
    frame = 0;
    const y = scrollY, vw = innerWidth, vh = innerHeight;
    // 小 App 那段不在最上面了：從它進到畫面開始算捲動距離
    const hy = y - heroIcons.parentElement.offsetTop + vh;
    if (!reduced && hy > -vh * 0.2 && hy < vh * 2.4) {
      floaters.forEach(({ el, speed }) => {
        el.style.transform = `translate3d(${(mx * speed * -40).toFixed(1)}px, ${(-Math.max(0, hy - vh) * speed + my * speed * -40).toFixed(1)}px, 0)`;
      });
    }
    renderStory(y, vw, vh);
    if (!reduced) renderMarquee(vw, vh);
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', () => { measure(); schedule(); }, { passive: true });
  addEventListener('load', () => { measure(); schedule(); });

  /* ── 全部作品：依月份分組 ── */
  const ledger = document.getElementById('ledger');
  const now = Date.now();
  const months = new Map();
  [...APPS].sort((a, b) => b.date.localeCompare(a.date)).forEach((app) => {
    const key = app.date.slice(0, 7);
    if (!months.has(key)) months.set(key, []);
    months.get(key).push(app);
  });
  months.forEach((apps, key) => {
    const [yyyy, mm] = key.split('-');
    const month = document.createElement('div');
    month.className = 'month';
    month.innerHTML = `<div class="month-label"><b>${Number(mm)}月</b><span>${yyyy} · ${apps.length} 款</span></div><div class="cards"></div>`;
    const grid = month.querySelector('.cards');
    apps.forEach((app, i) => {
      const [, m, d] = app.date.split('-');
      const fresh = (now - new Date(app.date + 'T00:00:00+08:00')) / 864e5 < NEW_DAYS;
      const card = document.createElement('a');
      card.className = 'card';
      card.href = storeUrl(app.id);
      card.target = '_blank';
      card.rel = 'noopener';
      card.dataset.kind = app.kind;
      card.dataset.id = app.id;
      card.style.setProperty('--accent', app.color);
      card.style.setProperty('--delay', `${(i % 3) * 0.08}s`);
      card.innerHTML = `
        ${fresh ? '<span class="new-badge">NEW</span>' : ''}
        <div class="card-top">
          <img class="card-icon" src="icons/${app.icon}.jpg" alt="" loading="lazy" />
          <span class="card-date"><small>${yyyy}</small><b>${m}.${d}</b></span>
        </div>
        <h3>${app.name}</h3>
        <p class="sub">${app.sub}</p>
        <p class="desc">${app.desc}</p>
        <div class="card-foot"><span class="kind">${KIND[app.kind]}</span><span class="go">App Store →</span></div>`;
      grid.appendChild(card);
    });
    ledger.appendChild(month);
  });

  // 進入畫面才浮上來
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('seen');
      seen.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.card, .rule').forEach((el, i) => {
    if (el.classList.contains('rule')) el.style.setProperty('--delay', `${(i % 3) * 0.1}s`);
    seen.observe(el);
  });

  // 滑鼠移到卡片上微微傾斜
  if (finePointer && !reduced) {
    ledger.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 6}deg`);
      card.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -6}deg`);
    });
    ledger.addEventListener('pointerout', (e) => {
      const card = e.target.closest('.card');
      if (card && !card.contains(e.relatedTarget)) {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      }
    });
  }

  // 篩選
  const chips = [...document.querySelectorAll('.chip')];
  function filter(kind) {
    chips.forEach((c) => c.classList.toggle('on', c.dataset.kind === kind));
    ledger.querySelectorAll('.month').forEach((month) => {
      let any = false;
      month.querySelectorAll('.card').forEach((card) => {
        const show = kind === 'all' || card.dataset.kind === kind;
        card.hidden = !show;
        if (show) { any = true; card.classList.add('seen'); }
      });
      month.hidden = !any;
    });
    schedule();
  }
  chips.forEach((c) => c.addEventListener('click', () => filter(c.dataset.kind)));

  // 擲筊選一款：聖筊才算數
  const poe = document.getElementById('poe');
  const result = document.getElementById('poe-result');
  let lastPick = null;
  poe.addEventListener('click', () => {
    if (poe.classList.contains('throwing')) return;
    poe.classList.add('throwing');
    sound.play('moonblocks');
    result.textContent = '';
    setTimeout(() => {
      poe.classList.remove('throwing');
      const r = Math.random();
      if (r >= 0.5) {
        result.textContent = r < 0.75 ? '笑筊，神明笑而不答。再擲一次。' : '陰筊，神明說不要。再擲一次。';
        return;
      }
      filter('all');
      const pool = APPS.filter((a) => a.id !== lastPick);
      const app = pool[Math.floor(Math.random() * pool.length)];
      lastPick = app.id;
      ledger.querySelectorAll('.card.picked').forEach((c) => c.classList.remove('picked'));
      const card = ledger.querySelector(`.card[data-id="${app.id}"]`);
      card.classList.add('seen', 'picked');
      card.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
      result.textContent = `聖筊！神明說：裝「${app.name}」。`;
    }, reduced ? 0 : 720);
  });

  measure();
  render();
})();
