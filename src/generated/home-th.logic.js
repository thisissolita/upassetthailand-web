/* generated from MobileTH.dc.html — do not edit by hand */
import { DCLogic } from '../dc/base';

class Component extends DCLogic {
  constructor(p) {
    super(p);
    this.state = { city: 'bkk', p: 0, t: 0 };
    this.cur = 0; this.target = 0; this.t0 = null; this.chEls = [];
    var self = this;
    this.storyRef = function (el) { self.storyEl = el; };
    this.chRefs = [0,1,2,3,4,5,6].map(function (i) { return function (el) { self.chEls[i] = el; }; });
    this.geo = { bkk: this.makeBkk(), hkt: this.makeHkt() };
  }
  componentDidMount() {
    var self = this;
    this.onScroll = function () {
      var el = self.storyEl; if (!el) return;
      var r = el.getBoundingClientRect(), vh = window.innerHeight || 900, span = r.height - 760;
      self.target = (vh >= r.height || span <= 0) ? 1 : Math.max(0, Math.min(1, -r.top / span));
    };
    this.onUser = function () { self.onScroll(); };
    document.addEventListener('scroll', this.onUser, true);
    window.addEventListener('resize', this.onUser);
    this.onScroll();
    var loop = function (ts) {
      if (self.t0 === null) self.t0 = ts;
      var t = Math.min(1, (ts - self.t0) / 2200);
      self.cur += (self.target - self.cur) * 0.07;
      var p = Math.round(self.cur * 500) / 500;
      if (p !== self.state.p || t !== self.state.t) self.setState({ p: p, t: t });
      self.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  componentWillUnmount() {
    cancelAnimationFrame(this.raf);
    document.removeEventListener('scroll', this.onUser, true);
    window.removeEventListener('resize', this.onUser);
  }
  go(k) {
    this.target = k / 6;
    var el = this.chEls[k];
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
  }
  rng(seed) { var s = seed; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  makeBkk() {
    var G = 780, rnd = this.rng(5);
    var T = [[70,110,300,0],[196,80,420,0],[292,140,250,0],[452,96,520,1],[566,150,330,0],[740,176,610,1],[936,104,390,0],[1058,136,470,0],[1214,92,300,1],[1324,120,360,0]];
    var towers = [], wins = [], floors = [];
    T.forEach(function (a, i) {
      var x = a[0], w = a[1], top = G - a[2], arch = a[3], d;
      d = arch ? ('M' + x + ' ' + G + 'V' + (top + w / 2) + 'A' + (w / 2) + ' ' + (w / 2) + ' 0 0 1 ' + (x + w) + ' ' + (top + w / 2) + 'V' + G)
               : ('M' + x + ' ' + G + 'V' + top + 'H' + (x + w) + 'V' + G);
      towers.push({ d: d, i: i });
      var startY = arch ? top + w / 2 + 14 : top + 18;
      for (var y = startY; y < G - 26; y += 26) {
        if (i === 5) floors.push({ d: 'M' + (x + 8) + ' ' + y + 'H' + (x + w - 8), thr: 0.3 + 0.22 * (1 - (y - top) / (G - top)) });
        for (var cx = x + 12; cx < x + w - 14; cx += 20) {
          if (rnd() < 0.55) wins.push({ x: cx, y: y + 6, w: 8, h: 12, rx: 1, thr: 0.62 + rnd() * 0.36, fill: rnd() < 0.12 ? '#C7425F' : '#F4F1EC' });
        }
      }
    });
    return { towers: towers, wins: wins, floors: floors, door: 'M810 780V752A18 18 0 0 1 846 752V780Z',
      call: { a1x: 916, a1y: 300, l1: 'M916 300H970L1000 268', t1x: 1016, t1y: 230, v1y: 254,
              a2x: 916, a2y: 470, l2: 'M916 470H1000', t2x: 1016, t2y: 470, v2y: 494,
              a3x: 828, a3y: 640, l3: 'M828 640L880 672H1000', t3x: 1016, t3y: 650, v3y: 674 },
      orb: { cx: 1180, cy: 150, r: 34 }, hero: { x: 740, w: 176, y: 170, b: 780 }, heroIdx: 5 };
  }
  makeHkt() {
    var rnd = this.rng(13);
    var Y = function (x) { var b = (x > 260 && x < 1420) ? 210 * Math.sin(Math.PI * (x - 260) / 1160) : 0; return Math.round(668 - b - 10 * Math.sin(x / 64)); };
    var hill = 'M0 ' + Y(0); for (var hx = 20; hx <= 1440; hx += 20) hill += 'L' + hx + ' ' + Y(hx);
    var V = [[420,110,48],[580,130,56],[748,150,64],[915,210,120],[1152,124,52],[1306,100,44]];
    var villas = [], wins = [], hero = null;
    V.forEach(function (a, i) {
      var x = a[0], w = a[1], h = a[2], b = Math.max(Y(x), Y(x + w)) + 4, y = b - h;
      if (i === 3) {
        var m = Math.round(b - h * 0.5), ux = Math.round(x + w * 0.2), y3 = y - 56, tx = ux + 30, tw = 148;
        villas.push({ d: 'M' + x + ' ' + b + 'V' + m + 'H' + (x + w) + 'V' + b + 'M' + ux + ' ' + m + 'V' + y + 'H' + (x + w + 26) + 'V' + m + 'H' + x + 'M' + (ux - 20) + ' ' + y + 'H' + (x + w + 46) + 'M' + (x + w + 20) + ' ' + m + 'V' + b + 'M' + (x - 34) + ' ' + b + 'H' + x + 'M' + tx + ' ' + y + 'V' + y3 + 'H' + (tx + tw) + 'V' + y + 'M' + (tx - 14) + ' ' + y3 + 'H' + (tx + tw + 14), i: i });
        for (var lx = x + 12; lx < x + w - 20; lx += 30) wins.push({ x: lx, y: m + 10, w: 22, h: b - m - 16, rx: 2, thr: 0.62 + rnd() * 0.34, fill: lx === x + 12 ? '#C7425F' : '#F4F1EC' });
        var uw = []; for (var ix = ux + 12; ix <= x + w - 10; ix += 34) uw.push(ix);
         uw.forEach(function (px, k) { wins.push({ x: px, y: y + 12, w: 26, h: m - y - 22, rx: 2, thr: 0.62 + rnd() * 0.34, fill: k === uw.length - 2 ? '#C7425F' : '#F4F1EC' }); });
         for (var k3 = 0; k3 < 4; k3++) wins.push({ x: tx + 12 + k3 * 34, y: y3 + 10, w: 24, h: 38, rx: 2, thr: 0.62 + rnd() * 0.34, fill: k3 >= 1 ? '#C7425F' : '#F4F1EC' });
         y = y3;
      } else {
        villas.push({ d: 'M' + (x - 14) + ' ' + y + 'H' + (x + w + 14) + 'M' + x + ' ' + y + 'V' + b + 'H' + (x + w) + 'V' + y, i: i });
        for (var cx = x + 14; cx < x + w - 18; cx += 26) wins.push({ x: cx, y: y + 12, w: 14, h: h - 22, rx: 7, thr: 0.62 + rnd() * 0.34, fill: '#F4F1EC' });
      }
      if (i === 3) hero = { x: x, w: w, y: y, b: b };
    });
    wins.push({ x: hero.x - 10, y: hero.b + 12, w: hero.w + 20, h: 8, rx: 4, thr: 0.8, fill: '#B9B7B2' });
    var palm = function (x) {
      var g = Y(x), top = g - 120, d = 'M' + x + ' ' + g + 'Q' + (x - 14) + ' ' + (g - 60) + ' ' + (x + 6) + ' ' + top;
      [[-58, 18], [-40, -16], [0, -30], [42, -14], [60, 20]].forEach(function (f) { d += 'M' + (x + 6) + ' ' + top + 'Q' + (x + 6 + f[0] * 0.5) + ' ' + (top + f[1] - 18) + ' ' + (x + 6 + f[0]) + ' ' + (top + f[1] + 10); });
      return d;
    };
    var cx = hero.x + hero.w / 2;
    var palm2 = function (x, g, h, lean) {
      var s = h / 120, tx = x + lean, top = g - h, d = 'M' + x + ' ' + g + 'Q' + (x - 10 * s + lean * 0.2) + ' ' + (g - h * 0.55) + ' ' + tx + ' ' + top;
      [[-58, 18], [-40, -16], [0, -30], [42, -14], [60, 20], [-24, 30]].forEach(function (f) { d += 'M' + tx + ' ' + top + 'Q' + (tx + f[0] * 0.5 * s) + ' ' + (top + (f[1] - 18) * s) + ' ' + (tx + f[0] * s) + ' ' + (top + (f[1] + 10) * s); });
      return d;
    };
    var shore = '';
    [[40,96,-10],[150,124,14],[262,84,-8],[520,112,12],[636,76,-6],[760,98,8],[1188,118,-14],[1300,92,10],[1400,126,-12]].forEach(function (a) { shore += palm2(a[0], 704, a[1], a[2]); });
    var wave = function (y, a, len) { var d = 'M-120 ' + y + 'q' + (len / 4) + ' ' + (-a) + ' ' + (len / 2) + ' 0'; for (var x = -120 + len / 2; x < 1700; x += len / 2) d += 't' + (len / 2) + ' 0'; return d; };
    var W = [[724,2,40,.35,1,9],[742,3,40,.4,1,11],[764,4,60,.45,1.1,8],[790,5,60,.5,1.2,13],[818,6,120,.55,1.3,10],[848,8,120,.6,1.4,15]];
    var waves = W.map(function (r, i) { return { d: wave(r[0], r[1], r[2]), op: r[3], sw: r[4], css: { animationDuration: r[5] + 's', animationDirection: i % 2 ? 'reverse' : 'normal' }, bob: { animationDelay: (-i * 0.7) + 's' } }; });
    var glints = [];
    for (var gi = 0; gi < 9; gi++) { var gw = 14 + gi * 6; glints.push({ x: 640 - gw / 2 + (gi % 2 ? 6 : -6), y: 722 + gi * 13, w: gw, css: { animationDelay: (-gi * 0.37) + 's' } }); }
    var sHull = 'M0 0H124L112 14H12Z', sTop = 'M34 0V-8H74L82 0ZM58 -2V-92M56 -88L56 -8L16 -8ZM60 -84L114 -4H60Z';
    var mHull = 'M0 -2H156L172 -8L156 16H14Z', mTop = 'M24 -2V-18H122L138 -2ZM44 -18V-32H106L116 -18ZM64 -32V-42H94L98 -32ZM78 -42V-54M32 -10H130';
    var yachts = [
      { tf: 'translate(860 794) scale(1.15)', hull: mHull, top: mTop, bob: { animationDelay: '-1.2s' }, css: { animationDuration: '24s' } },
      { tf: 'translate(210 820) scale(.85)', hull: sHull, top: sTop, bob: { animationDelay: '-2.6s' }, css: { animationDuration: '17s', animationDelay: '-5s' } },
      { tf: 'translate(1250 758) scale(.5)', hull: sHull, top: sTop, bob: { animationDelay: '-.4s' }, css: { animationDuration: '13s', animationDelay: '-3s' } }
    ];
    return { yachts: yachts, towers: villas, wins: wins, floors: [], hill: hill + 'L1440 700L0 700Z', palms: palm(360) + palm(1240), shore: shore, waves: waves, foam: wave(713, 1.5, 24), glints: glints,
      door: 'M' + (cx - 10) + ' ' + hero.b + 'V' + (hero.b - 20) + 'A10 10 0 0 1 ' + (cx + 10) + ' ' + (hero.b - 20) + 'V' + hero.b + 'Z',
      call: { a1x: hero.x + 30, a1y: hero.y + 20, l1: 'M' + (hero.x + 30) + ' ' + (hero.y + 20) + 'V' + (hero.y - 112), t1x: hero.x - 44, t1y: hero.y - 150, v1y: hero.y - 126,
              a2x: hero.x + hero.w - 10, a2y: hero.y + 30, l2: 'M' + (hero.x + hero.w - 10) + ' ' + (hero.y + 30) + 'L' + (hero.x + hero.w + 60) + ' ' + (hero.y - 40) + 'V' + (hero.y - 92), t2x: hero.x + hero.w + 40, t2y: hero.y - 130, v2y: hero.y - 106,
              a3x: hero.x + hero.w / 2 - 40, a3y: hero.b + 16, l3: 'M' + (hero.x + hero.w / 2 - 40) + ' ' + (hero.b + 16) + 'L' + (hero.x - 80) + ' ' + (hero.b + 68), t3x: hero.x - 220, t3y: hero.b + 90, v3y: hero.b + 114 },
      orb: { cx: 640, cy: 170, r: 58 }, hero: hero, heroIdx: 3 };
  }
  renderVals() {
    var hkt = this.state.city === 'hkt', P = this.state.p, t = this.state.t, self = this, MODE = 'A';
    var c = function (v) { return Math.max(0, Math.min(1, v)); };
    var ease = function (v) { return 1 - Math.pow(1 - v, 3); };
    var g = this.geo[hkt ? 'hkt' : 'bkk'], H = g.hero, ch = P * 6;
    var intro = ease(t);
    var near = function (k) { return c(1 - Math.abs(ch - k) * 1.6); };
    var after = function (k) { return c((ch - k + 0.5) * 1.5); };
    var others = g.towers.filter(function (tw, i) { return i !== g.heroIdx; });
    var towers = others.map(function (tw, i) { var v = c(intro * 1.6 - i * 0.07); return { d: tw.d, css: { strokeDasharray: 1, strokeDashoffset: 1 - v, fillOpacity: v * 0.7, strokeOpacity: 0.55 } }; });
    var rise = ease(after(3));
    var riseY = H.b - (H.b - H.y + 40) * rise;
    var light = after(6) * 0.6 + after(5) * 0.4;
    var floors = g.floors.map(function (f) { return { d: f.d, css: { opacity: rise > 0.98 ? 1 : 0 } }; });
    var wins = g.wins.map(function (w) {
      var inHero = w.x >= H.x - 12 && w.x <= H.x + H.w + 12;
      var on = light >= (w.thr - 0.62) / 0.36;
      var vis = inHero ? (w.y >= riseY ? 1 : 0) : 1;
      return { x: w.x, y: w.y, w: w.w, h: w.h, rx: w.rx, fill: w.fill, css: { opacity: vis * (on ? 0.92 : 0.06) } };
    });
    var dash = function (v) { return { strokeDasharray: 1, strokeDashoffset: 1 - v }; };
    var cx = H.x + H.w / 2;
    var pinOn = after(1), pinY = H.b - 60 + 50 * (1 - ease(c((ch - 0.5) * 2)));
    var ringR = 60 + 240 * ease(c((ch - 0.6) * 1.5));
    var plotOn = after(2);
    var CX = Math.min(H.x + H.w + 70, 1120);
    var pops = [];
    var add = function (k, x, y, w, ax, ay, label, value, opt) {
      opt = opt || {}; var on = opt.stay ? after(k) : near(k), h = opt.h || 62;
      var noA = ax === null; if (noA) { ax = -200; ay = -200; }
      var lx = ax < x ? x : x + w;
      pops.push({ x: x, y: y, w: w, h: h, ax: ax, ay: ay, tx: x + 16, ly: y + 22, vy: y + 22 + (opt.vs || 20) + 6, label: label, value: value, vs: opt.vs || 20,
        bg: opt.bg || '#F4F1EC', bd: opt.bd || '#F4F1EC', lc: opt.lc || '#55534E', vc: opt.vc || '#0A0A0B',
        line: noA ? '' : 'M' + ax + ' ' + ay + 'L' + lx + ' ' + (y + h / 2),
        css: { opacity: on, transform: 'translateX(' + (1 - on) * 24 + 'px)' } });
    };
    add(0, CX + 150, 210, 230, null, null, hkt ? 'PHUKET · COMING SOON' : 'BANGKOK · EXCLUSIVE', (hkt ? 'Exclusive project · soon' : Math.round(216 * intro) + ' units at XIM'), { vs: 22, bg: '#111113', bd: '#55555B', lc: '#B9B7B2', vc: '#F4F1EC' });
    add(1, CX, H.b - 220, 220, cx + ringR * 0.7, H.b - 4, hkt ? 'BEACH' : 'PURPLE LINE (2030)', hkt ? '[x] min walk' : '150 m');
    add(1, CX + 40, H.b - 140, 220, cx + ringR, H.b + 10, hkt ? 'AIRPORT' : 'ICONSIAM', hkt ? '[xx] min drive' : '20 min drive');
    add(2, CX, H.b - 170, 270, H.x + H.w + 30, H.b + 4, 'OWNERSHIP', hkt ? '[To confirm]' : 'Freehold · quota TBC', { h: 84 });
    pops[pops.length - 1].value2 = '';
    add(3, CX, Math.max(140, H.y + 30), 250, H.x + H.w - 6, H.y + 60, 'DEVELOPER', hkt ? '[Developer]' : 'W&W Property');
    add(3, CX + 30, Math.max(230, H.y + 120), 220, H.x + H.w - 6, H.y + 150, 'COMPLETION', hkt ? '[Year] · [xx] floors' : 'Jan 2025 · 38 floors');
    add(4, Math.min(CX + 230, 1180), 140, 220, H.x + H.w - 4, H.y + 40, hkt ? 'NEARBY ASKING (AVG)' : 'FROM, PER SQM', hkt ? '฿[xxx,xxx]/sqm' : '฿7x,xxx/sqm', { vs: 20, h: 62 });
    add(5, CX, Math.max(150, H.y + 20), 250, H.x + H.w - 30, H.y + Math.min(92, (H.b - H.y) / 2 - 17) + 17, 'THE VIEW', hkt ? 'Andaman sea · west' : 'Chao Phraya · Bang Krachao');
    add(5, CX + 30, Math.max(240, H.y + 110), 240, H.x + H.w - 30, H.y + Math.min(92, (H.b - H.y) / 2 - 17) + 17, 'RENTAL DEMAND', hkt ? '[High] · [x] wks to let' : '1-bed ฿10–13k / month');
    add(5, CX + 60, Math.max(330, H.y + 200), 230, null, null, 'AMENITIES', hkt ? 'Pool · Gym · Co-work' : 'Sky pool · Gym · Co-work');
    add(6, CX, H.b - 200, 270, cx, H.b - 14, 'PRIVATE VIEWING', 'Book a viewing  →', { bg: '#8C1730', bd: '#8C1730', lc: '#F1D9DF', vc: '#FFFFFF', stay: true, vs: 22, h: 72 });
    var data = near(4);
    var scale = 1 + 0.05 * P;
    var orbY = hkt ? g.orb.cy + 170 * c((P - 0.4) / 0.55) : g.orb.cy - 40 * P;
    var labels = ['เริ่มต้น', 'ทำเล', 'กรรมสิทธิ์', 'อาคาร', 'ตัวเลข', 'ชีวิต', 'กุญแจ'];
    var steps = labels.map(function (l, k) {
      var a = Math.round(ch) === k;
      return { num: '0' + (k + 1), label: 'บทที่ ' + (k + 1) + ': ' + l, go: function () { self.go(k); },
        bar: { display: 'block', height: a ? '3px' : '1px', width: '100%', margin: 'auto 0', background: a ? '#F4F1EC' : (k < Math.round(ch) ? '#B9B7B2' : '#55555B'), transition: 'background .4s, width .4s' },
        css: { display: 'flex', flex: '1 1 0', background: 'transparent', border: 0, padding: 0, height: '24px', cursor: 'pointer' } };
    });
    var base = { border: 0, borderRadius: 0, height: '40px', padding: '0 18px', font: 'inherit', fontSize: '14px', letterSpacing: '0', fontWeight: 500, cursor: 'pointer', transition: 'background .4s, color .4s' };
    var on = Object.assign({}, base, { background: '#F4F1EC', color: '#0A0A0B' });
    var off = Object.assign({}, base, { background: 'transparent', color: '#B9B7B2' });
    var photo = MODE === 'C' ? c((ch - 5.3) * 1.6) : 0;

    var M = function (k, label, value, opt) { opt = opt || {}; var on = opt.stay ? after(k) : near(k); return { on: on, label: label, value: value, lc: { color: opt.wine ? '#F1D9DF' : '#B9B7B2' }, css: { opacity: on, transform: 'translateY(' + (1 - on) * 10 + 'px)', padding: '10px 14px', marginBottom: '8px', borderRadius: '10px', background: opt.wine ? '#8C1730' : 'rgba(17,17,19,.88)', border: '1px solid ' + (opt.wine ? '#8C1730' : '#55555B'), backdropFilter: 'blur(8px)' } }; };
    var mp = hkt ? [
      M(0, 'ภูเก็ต · เร็ว ๆ นี้', 'โครงการ Exclusive'), M(1, 'ชายหาด', '[x] นาที'), M(1, 'สนามบิน', '[xx] นาที'), M(2, 'กรรมสิทธิ์', '[รอยืนยัน]'),
      M(3, 'ผู้พัฒนา', '[ชื่อผู้พัฒนา]'), M(4, 'ราคาเสนอขายรอบข้าง', '฿[xxx,xxx]/ตร.ม.'), M(5, 'วิว', 'ทะเลอันดามัน'), M(6, 'นัดชมโครงการ', 'ลงทะเบียน →', { stay: true, wine: true })
    ] : [
      M(0, 'กรุงเทพฯ · EXCLUSIVE', Math.round(216 * intro) + ' ยูนิตที่ XIM'), M(1, 'สายสีม่วง (2573)', '150 ม.'), M(1, 'ICONSIAM', 'ขับรถ 20 นาที'),
      M(2, 'กรรมสิทธิ์', 'ฟรีโฮลด์ · รอยืนยันโควตา'), M(3, 'ผู้พัฒนา', 'W&W Property'), M(3, 'สร้างเสร็จ', 'ม.ค. 2568 · 38 ชั้น'),
      M(4, 'ราคาเริ่ม/ตร.ม.', '฿7x,xxx'), M(4, 'เทียบค่าเฉลี่ยพระประแดง', '+24%'), M(4, 'ผลตอบแทนโดยประมาณ', '5.4–6.5%'),
      M(5, 'วิว', 'เจ้าพระยา · บางกะเจ้า'), M(5, 'ค่าเช่า 1 ห้องนอน', '฿10–13k/เดือน'), M(5, 'ส่วนกลาง', 'สระลอยฟ้า · ฟิตเนส'),
      M(6, 'นัดชมห้อง', 'จองเวลา →', { stay: true, wine: true })
    ];
    var mpops = mp.filter(function (q) { return q.on > 0.03; });
    var hcx = H.x + H.w / 2;
    var R = {
      storyRef: this.storyRef, c0: this.chRefs[0], c1: this.chRefs[1], c2: this.chRefs[2], c3: this.chRefs[3], c4: this.chRefs[4], c5: this.chRefs[5], c6: this.chRefs[6],
      isBkk: !hkt, isHkt: hkt,
      cam: { transform: 'translate(' + (720 - 720 * scale) + 'px,' + (860 - 860 * scale) + 'px) scale(' + scale + ')' },
      towers: towers, villas: towers, floors: floors, wins: wins,
      heroD: g.towers[g.heroIdx].d, riseY: riseY,
      heroLine: { strokeDasharray: 1, strokeDashoffset: 1 - after(2), opacity: 0.85 },
      goldCss: { opacity: after(3) },
      glintCss: { opacity: after(3), filter: 'drop-shadow(0 0 3px rgba(232,200,119,.9))' },
      plot: 'M' + (H.x - 30) + ' ' + (H.b + 2) + 'H' + (H.x + H.w + 30) + 'L' + (H.x + H.w + 64) + ' ' + (H.b + 30) + 'H' + (H.x - 64) + 'Z', plotCss: { strokeDasharray: 1, strokeDashoffset: 1 - plotOn, opacity: 1 - after(5) * 0.7 },
      pin: { x: cx, y: H.b, hy: pinY - 18, d: 'M' + cx + ' ' + pinY + 'C' + (cx - 14) + ' ' + (pinY - 18) + ' ' + (cx - 12) + ' ' + (pinY - 34) + ' ' + cx + ' ' + (pinY - 34) + 'C' + (cx + 12) + ' ' + (pinY - 34) + ' ' + (cx + 14) + ' ' + (pinY - 18) + ' ' + cx + ' ' + pinY + 'Z' },
      pinCss: { opacity: pinOn * (1 - after(4) * 0.8) }, ring1: ringR, ring1y: ringR * 0.18, ring2: ringR * 1.5, ring2y: ringR * 0.27,
      hl: { x: H.x + H.w - 45, y: H.y + Math.min(92, (H.b - H.y) / 2 - 17), cx: H.x + H.w - 30, cy: H.y + Math.min(92, (H.b - H.y) / 2 - 17) + 17 }, hlCss: { opacity: near(5) },
      pops: pops, mpops: mpops, vb: (hcx - 215) + ' 20 430 840',
      ground: dash(intro), hills: dash(c(intro * 1.2)), hills2: dash(c(intro * 1.4 - 0.2)),
      waterCss: { opacity: 0.4 + 0.6 * intro },
      door: { d: g.door, css: { opacity: after(6) } },
      dataCss: { opacity: data },
      call: Object.assign({}, g.call, { b1x: g.call.t1x - 16, b1y: g.call.t1y - 22, b2x: g.call.t2x - 16, b2y: g.call.t2y - 22, b3x: g.call.t3x - 16, b3y: g.call.t3y - 22 }),
      hill: g.hill || '', palms: g.palms || '', shore: g.shore || '', waves: g.waves || [], foam: g.foam || '', glints: g.glints || [], skyH: hkt ? 700 : 780,
      orb: { cx: g.orb.cx, cy: orbY, r: g.orb.r, css: { opacity: hkt ? 0 : intro * 0.8 } }, yachts: g.yachts || [],
      steps: steps,
      photoCss: { position: 'absolute', inset: 0, zIndex: 2, opacity: photo, transform: 'scale(' + (1.08 - 0.08 * photo) + ')', transition: 'opacity .6s', pointerEvents: photo > 0.5 ? 'auto' : 'none' },
      pickBkk: function () { self.setState({ city: 'bkk' }); },
      pickHkt: function () { self.setState({ city: 'hkt' }); },
      bkkStyle: hkt ? off : on, hktStyle: hkt ? on : off,
      headA: hkt ? 'ชีวิตริมทะเล' : 'ชีวิตในเมือง',
      sub: hkt ? 'โครงการ Exclusive ในภูเก็ตกำลังจะเปิดตัว ลงทะเบียนเพื่อรับข้อมูลก่อนใคร' : 'ตัวแทน Exclusive ของ XIM พระราม 3 – สุขสวัสดิ์ คอนโดสูง 38 ชั้นริมโค้งเจ้าพระยา สร้างเสร็จพร้อมอยู่',
      ch1: hkt ? 'เนินเขาหรือริมหาด ฝั่งตะวันตกหรือใต้ ในภูเก็ตทำเลกำหนดวิว ค่าเช่า และราคาขายต่อ' : 'ถนนสุขสวัสดิ์ ริมโค้งแม่น้ำเจ้าพระยา มองเห็นบางกะเจ้า ห่างสถานีพระประแดง รถไฟฟ้าสายสีม่วงใต้ 150 ม. คาดเปิดปี 2573',
      ch2: hkt ? 'ทุกประกาศแสดงประเภทกรรมสิทธิ์ชัดเจน: ต่างชาติถือครองได้ สิทธิการเช่า หรือเฉพาะคนไทย' : 'ห้องชุดเป็นกรรมสิทธิ์ (ฟรีโฮลด์) ชาวต่างชาติซื้อในชื่อตัวเองได้ภายในโควตา เรากำลังยืนยันโควตาที่เหลือเป็นลายลักษณ์อักษร',
      ch3: hkt ? 'เราตรวจผู้พัฒนา คุณภาพงานสร้าง และประวัติการส่งมอบ ก่อนลงประกาศ' : 'สร้างเสร็จมกราคม 2568 โดย W&W Property and Development สูง 38 ชั้น 730 ยูนิต ส่วนกลาง 4 ชั้น',
      ch4: hkt ? 'ราคาต่อ ตร.ม. เทียบทำเล ผลตอบแทนค่าเช่า และราคาเสนอขายรอบข้าง' : 'เริ่มประมาณ 7x,xxx บาท/ตร.ม. สูงกว่าค่าเฉลี่ยพระประแดงราว 24% ผลตอบแทนค่าเช่าโดยประมาณ 5.4–6.5% ต่อปี',
      ch5: hkt ? 'วิว แสง ส่วนกลาง และความง่ายในการปล่อยเช่า' : 'สระว่ายน้ำ 25 ม. และฟิตเนสชั้น 37 ดาดฟ้าวิว 360° ชั้น 38 โคเวิร์กกิ้งชั้นล่าง ห้อง 1 ห้องนอนให้เช่า 10,000–13,000 บาท/เดือน',
      cl1: hkt ? 'PRICE / SQM VS AREA' : 'VS PHRA PRADAENG AVG', cv1: hkt ? 'Coming soon' : '+24%', cv2: hkt ? 'Coming soon' : '5.4–6.5%', cv3: hkt ? 'Coming soon' : 'Freehold',
      cityName: hkt ? 'ภูเก็ต' : 'กรุงเทพฯ',
      s1: String(Math.round(2 * ease(t))), s2: String(Math.round(216 * ease(t))), s3: String(Math.round(5 * ease(t))), s4: String(Math.round(7 * ease(t)))
    };
    return R;
  }
}

export default Component;
