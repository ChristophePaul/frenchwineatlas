/* My Sommelier: matching engine (prototype v0.1)
 * Pure functions, no DOM: reads wine-list text, recognises each wine, scores it
 * against the user's taste and picks three wines. Written so it can move as-is
 * into the future iOS / Android app (React Native runs plain JavaScript).
 */
(function (root) {
  const D = root.MS_DATA;
  const AX = ['b', 's', 'a', 't', 'o', 'f'];
  const clamp = (v, lo = 1, hi = 5) => Math.max(lo, Math.min(hi, v));

  function norm(s) {
    return (' ' + String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[’'`´]/g, ' ').replace(/&/g, ' ').replace(/[^a-z0-9]+/g, ' ') + ' ')
      .replace(/ st /g, ' saint ').replace(/ ste /g, ' sainte ').replace(/ +/g, ' ');
  }

  // ---------- index of every alias, longest first
  const IDX = [];
  D.APPS.forEach(a => a.alias.forEach(k => IDX.push({ k: norm(k), kind: 'app', ref: a })));
  D.GRAPES.forEach(g => g.alias.forEach(k => IDX.push({ k: norm(k), kind: 'grape', ref: g })));
  IDX.sort((x, y) => y.k.length - x.k.length);
  const GR = Object.fromEntries(D.GRAPES.map(g => [g.id, g]));
  const AP = Object.fromEntries(D.APPS.map(a => [a.id, a]));
  const KW = {};
  Object.entries(D.KEYWORDS).forEach(([t, list]) => { KW[t] = list.map(norm); });
  const SEC = {};
  Object.entries(D.SECTIONS).forEach(([t, list]) => { SEC[t] = list.map(norm); });
  const GLASS_SEC = ['by the glass', 'au verre', 'vins au verre', 'al calice', 'por copa', 'wines by the glass'].map(norm);
  const has = (n, list) => list.some(k => n.includes(k));

  // generic profiles when only the colour is known
  const GENERIC = { W: { b: 2.5, s: 1, a: 3.5, t: 1, o: 1.5, f: 3 }, R: { b: 3.5, s: 1, a: 3, t: 3, o: 2.5, f: 3.5 },
    P: { b: 2, s: 1, a: 3.5, t: 1, o: 1, f: 3 }, S: { b: 2.5, s: 1.5, a: 4, t: 1, o: 2, f: 2.5 }, D: { b: 4, s: 4.5, a: 3, t: 1, o: 2, f: 4.5 } };

  // ---------- price & vintage
  function parsePrices(raw) {
    // numbers after the last word of the line = prices ("… 2021 ...... 8 / 42")
    let s = raw.replace(/\b\d{1,3}([.,]\d)?\s*(cl|ml|l|%|°)\b/gi, ' ')     // 75cl, 13.5%
      .replace(/\(\s*\d{2,3}\s*(cl|ml)\s*\)/gi, ' ');
    s = s.replace(/\b(eur|euros?|usd|chf|gbp|dollars?)\b/gi, ' ');
    let last = -1;
    for (let i = s.length - 1; i >= 0; i--) if (/[a-zA-ZÀ-ÿ]/.test(s[i])) { last = i; break; }
    const tail = s.slice(last + 1);
    const nums = (tail.match(/\d{1,4}(?:[.,]\d{1,2})?/g) || []).map(x => parseFloat(x.replace(',', '.')))
      .filter(v => !(v >= 1900 && v <= 2035 && Number.isInteger(v)) && v >= 3 && v < 5000);
    return nums;
  }
  function parseVintage(raw) {
    const m = raw.match(/\b(19[5-9]\d|20[0-3]\d)\b/);
    if (m) return +m[1];
    return /\b(nv|n\.v\.|sa|mv)\b/i.test(raw) ? 'NV' : null;
  }

  // ---------- recognise one line
  function recognise(raw, sectionType, appHint) {
    let n = norm(raw);
    let app = appHint || null, appKey = '';
    const grapes = [];
    let masked = n;
    for (const e of IDX) {
      const key = e.k;
      if (!masked.includes(key)) continue;
      if (e.kind === 'app' && !app) { app = e.ref; appKey = key; masked = masked.replace(key, ' # '); }
      else if (e.kind === 'grape' && !grapes.includes(e.ref)) { grapes.push(e.ref); masked = masked.replace(key, ' # '); }
    }
    // colour / style words
    let want = null;
    if (has(n, KW.D)) want = 'D';
    else if (has(n, KW.S)) want = 'S';
    else if (has(n, KW.P)) want = 'P';
    else if (has(n, KW.R)) want = 'R';
    else if (has(n, KW.W)) want = 'W';
    if (!app && !grapes.length && !want) return null;

    let ty, p, conf = 'high', altG = null;
    const blend = list => { const o = {}; AX.forEach(k => o[k] = list.reduce((s, g) => s + g.p[k], 0) / list.length); return o; };
    if (app) {
      if (app.region) {
        const gl = grapes.length ? grapes : app.g.map(id => GR[id]).filter(Boolean);
        p = blend(gl); ty = gl[0].ty;
        AX.forEach(k => p[k] = p[k] + (app.mod[k] || 0));
        if (want && ['W', 'R', 'P'].includes(want) && want !== ty && !grapes.length) { p = { ...GENERIC[want] }; ty = want; conf = 'mid'; altG = []; }
      } else {
        ty = app.ty; p = { ...app.p };
        const gType = grapes.length ? grapes[0].ty : null;
        const target = (want && want !== 'S' && want !== 'D') ? want : (gType && gType !== app.ty ? gType : null);
        if (target && target !== app.ty && app.ty !== 'S' && app.ty !== 'D') {
          if (app.alt && app.alt[target]) { p = { ...app.alt[target].p }; ty = target; altG = app.alt[target].g || []; }
          else if (grapes.length && grapes[0].ty === target) { p = { ...grapes[0].p }; ty = target; }
          else { p = { ...GENERIC[target] }; ty = target; conf = 'mid'; altG = []; }
        }
      }
    } else if (grapes.length) {
      p = blend(grapes); ty = grapes[0].ty;
      if (want && ['W', 'R', 'P'].includes(want) && want !== ty) { ty = want; p = { ...GENERIC[want] }; }
      conf = 'mid';
    } else {
      ty = want; p = { ...GENERIC[want] }; conf = 'low';
    }
    // sparkling / sweet words change the style of a still wine
    if (want === 'S' && ty !== 'S' && ty !== 'D') { ty = 'S'; p.s = 1.5; p.o = Math.min(p.o, 2); p.t = 1; }
    let sweetStyle = false;
    if (want === 'D' && ty !== 'D') { ty = 'D'; sweetStyle = true; p.s = 4.5; p.b = clamp(p.b + 1); p.t = Math.min(p.t, 2); }
    if (sectionType === 'D' && ty !== 'D' && p.s >= 3) ty = 'D';
    if (ty === 'S') {
      if (has(n, [norm('brut nature'), norm('extra brut'), norm('zero dosage'), norm('pas dose')])) p.s = 1;
      else if (has(n, [norm('demi sec'), norm('doux'), norm('dolce')])) p.s = 3.5;
      else if (has(n, [norm('extra dry')])) p.s = 2.2;
    } else if (ty !== 'D') {
      if (has(n, KW.offdry)) p.s = Math.max(p.s, 2.5);
      if (has(n, KW.spat)) p.s = Math.max(p.s, 3.5);
      if (has(n, KW.dry) && !has(n, KW.offdry)) p.s = Math.min(p.s, 1.2);
    }
    if (has(n, [' reserva ', ' gran reserva ', ' riserva ', ' reserve ', ' grand vin '])) { p.o += 0.5; p.b += 0.3; }
    if (has(n, [' premier cru ', ' 1er cru ', ' grand cru '])) { p.b += 0.3; }
    if (has(n, [' nouveau ', ' novello '])) { p.b -= 0.5; p.t -= 0.5; }
    if (has(n, [' unoaked ', ' sans bois ', ' inox '])) p.o = 1;
    if (has(n, [' barrique ', ' fut de chene ', ' oaked ', ' barrel '])) p.o += 1;
    AX.forEach(k => p[k] = clamp(Math.round(p[k] * 10) / 10));
    if (ty === 'W' || ty === 'S') p.t = 1;

    const grapeIds = grapes.length ? grapes.map(g => g.id) : (app ? (altG || app.g) : []);
    let label;
    if (app && app.region && grapes.length) label = grapes.map(g => g.n.split(' / ')[0]).join(' · ') + ' · ' + app.n;
    else if (app) label = app.n;
    else if (grapes.length) label = grapes.map(g => g.n).join(' · ');
    else label = null;
    return { ty, p, app, grapes: grapeIds, label, conf, sweetStyle, sparkStyle: want === 'S' && app && app.ty !== 'S', country: app ? app.c : null };
  }

  // ---------- read a whole list
  function parseList(text) {
    const lines = String(text).split(/\r?\n/).map(l => l.replace(/\s+/g, ' ').trim()).filter(l => l.length > 1);
    let section = null, glassSection = false, pending = null;
    const wines = [], unknown = [];
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i];
      const n = norm(raw);
      const prices = parsePrices(raw);
      const letters = (raw.match(/[a-zA-ZÀ-ÿ]/g) || []).length;
      // section titles: short, no price
      if (!prices.length && letters < 40) {
        const words = n.trim();
        let sec = null;
        for (const [t, list] of Object.entries(SEC)) if (list.some(k => k.trim() === words || (words.length < 30 && n.includes(k) && words.split(' ').length <= 4))) { sec = t; break; }
        if (has(n, GLASS_SEC)) { glassSection = true; if (!sec) { pending = null; continue; } }
        if (sec) { section = sec; glassSection = has(n, GLASS_SEC); pending = null; continue; }
      }
      if (!prices.length) { pending = raw; continue; }
      let text = raw, rec = recognise(raw, section);
      if ((!rec || (!rec.app && !rec.grapes.length)) && pending) {
        const rec2 = recognise(pending + ' ' + raw, section);
        if (rec2 && (rec2.app || rec2.grapes.length)) { rec = rec2; text = pending + ' — ' + raw; }
      }
      pending = null;
      if (!rec && section) rec = { ty: section, p: { ...GENERIC[section] }, app: null, grapes: [], label: null, conf: 'low', country: null };
      if (!rec) { unknown.push(raw); continue; }
      if (section && rec.conf !== 'high' && rec.ty !== section && !(section === 'D' && rec.p.s >= 3)) {
        // trust the list's own section when we are unsure
        if (rec.conf === 'low' || (section !== 'S' && section !== 'D')) rec.ty = section;
      }
      let glass = null, bottle = null;
      const isGlass = glassSection || /\b(verre|glass|calice|copa)\b/i.test(raw);
      if (prices.length >= 2) { glass = Math.min(...prices); bottle = Math.max(...prices); }
      else if (isGlass) glass = prices[0]; else bottle = prices[0];
      const name = text.replace(/[.·…_]{2,}.*$/, '').replace(/\s[\d\s€$£.,\/|-]+$/, '').trim();
      wines.push({ id: wines.length, raw: text, name, glass, bottle, vintage: parseVintage(raw), section, ...rec });
    }
    return { wines, unknown };
  }

  // ---------- taste model
  function defaultTaste() {
    return {
      W: { b: 2.5, s: 1.5, a: 3.5, o: 2, f: 3 },
      R: { b: 3, s: 1, a: 3, t: 3, o: 2.5, f: 3.5 },
      S: { s: 1.5, o: 2.5 },
      sweetLove: 3,
    };
  }
  const WEIGHTS = {
    W: { b: 1, s: 1.6, a: 1.2, o: 1.3, f: 0.8 },
    R: { b: 1.2, s: 1, a: 0.6, t: 1.3, o: 0.8, f: 0.8 },
    S: { s: 1.5, o: 1, a: 0.4, b: 0.4 },
    P: { b: 1, s: 1.5, a: 1, f: 0.8 },
    D: { b: 0.6, f: 0.8, a: 0.6 },
  };
  function target(ty, taste) {
    if (ty === 'W') return taste.W;
    if (ty === 'R') return taste.R;
    if (ty === 'S') return { s: taste.S.s, o: taste.S.o, a: taste.W.a, b: taste.W.b };
    if (ty === 'P') return { b: Math.min(taste.W.b, taste.R.b), s: taste.W.s, a: taste.W.a, f: (taste.W.f + taste.R.f) / 2 };
    return { b: 4, f: 4.5, a: 3 };
  }
  function score(w, user, food) {
    const tgt = target(w.ty, user.taste), wt = WEIGHTS[w.ty];
    let num = 0, den = 0;
    for (const k in wt) { const d = (w.p[k] - tgt[k]); num += wt[k] * d * d; den += wt[k]; }
    let sc = 100 - Math.sqrt(num / den) * 25;
    if (w.ty === 'D') sc = 55 + (user.taste.sweetLove - 3) * 10 + (sc - 75) * 0.5;
    const favs = user.favs || [], dis = user.dislikes || [];
    const ids = [w.app && w.app.id, ...w.grapes].filter(Boolean);
    w.fav = ids.find(id => favs.includes(id)) || null;
    if (w.fav) sc += 8;
    if (ids.some(id => dis.includes(id))) sc -= 15;
    if (w.conf === 'low') sc -= 8; else if (w.conf === 'mid') sc -= 2;
    // food
    const p = w.p;
    if (food === 'fish') sc += (w.ty === 'W' || w.ty === 'S') ? 6 : (w.ty === 'R' ? (p.t >= 3.5 ? -10 : p.t <= 2 ? 1 : -4) : 2);
    if (food === 'meat') sc += w.ty === 'R' ? (p.b >= 3.5 ? 8 : 3) : (w.ty === 'D' ? -10 : -6);
    if (food === 'game') sc += w.ty === 'R' ? (p.b >= 3.5 ? 6 : 2) + (p.f <= 3.5 ? 3 : 0) + (p.a >= 3.5 ? 2 : 0) + (p.t >= 4.5 ? -2 : 0) : (w.ty === 'D' ? -10 : w.ty === 'P' ? -3 : -6);
    if (food === 'cheese') sc += w.ty === 'D' ? 4 : (w.ty === 'R' && p.t <= 3.5 ? 3 : 0);
    if (food === 'spicy') sc += (p.s >= 2 ? 8 : 0) + (p.t >= 4 ? -8 : 0) + (p.b >= 4.5 ? -4 : 0);
    if (food === 'veggie') sc += w.ty === 'P' ? 5 : (w.ty === 'R' && p.t <= 2.5 ? 4 : w.ty === 'W' ? 3 : 0);
    if (food === 'dessert') sc += w.ty === 'D' ? 14 : -12;
    w.score = Math.round(clamp(sc, 1, 99));
    return w.score;
  }

  // ---------- choose three wines
  const MOOD_TYPES = { W: ['W'], R: ['R'], P: ['P'], S: ['S'], D: ['D'], any: ['W', 'R', 'P', 'S', 'D'] };
  function pick(list, user, { mood = 'any', band = 'any', glass = false, food = null } = {}) {
    const price = w => glass ? w.glass : (w.bottle != null ? w.bottle : (w.glass != null ? w.glass * 5 : null));
    let pool = list.wines.filter(w => MOOD_TYPES[mood].includes(w.ty) || (mood === 'D' && w.ty === 'W' && w.p.s >= 3));
    if (glass) pool = pool.filter(w => w.glass != null);
    pool.forEach(w => score(w, user, food));
    // price bands: thirds of this list's own prices
    const all = list.wines.map(price).filter(v => v != null).sort((a, b) => a - b);
    const q = f => all.length ? all[Math.min(all.length - 1, Math.floor(all.length * f))] : 0;
    const cut1 = q(1 / 3), cut2 = q(2 / 3);
    const inBand = (w, b) => { const v = price(w); if (v == null || b === 'any') return true;
      return b === 'low' ? v <= cut1 : b === 'mid' ? v > cut1 && v <= cut2 : v > cut2; };
    let cands = pool.filter(w => inBand(w, band)), widened = false;
    if (cands.length < 3 && band !== 'any') {
      const near = band === 'mid' ? ['low', 'high'] : ['mid'];
      cands = pool.filter(w => inBand(w, band) || near.some(b => inBand(w, b)));
      widened = true;
    }
    cands.sort((a, b) => b.score - a.score);
    const out = { picks: [], pool: cands, all: pool.slice().sort((a, b) => b.score - a.score), widened, cuts: [cut1, cut2], total: pool.length, price, fallback: null };
    // Nothing (or nothing good) for what was asked: still point to a wine we know this person enjoys, and say so honestly.
    const WEAK = 55;
    if (!cands.length || cands[0].score < WEAK) {
      const others = list.wines.filter(w => !cands.includes(w) && w.conf !== 'low' && (w.ty !== 'D' || mood === 'D' || food === 'dessert' || user.taste.sweetLove >= 4));
      const scoreOf = w => { score(w, user, food); return w.score; };
      let fb = others.filter(w => (!glass || w.glass != null) && inBand(w, band));
      if (!fb.length) fb = others.filter(w => !glass || w.glass != null);
      if (!fb.length) fb = others;
      fb = fb.map(w => ({ w, k: scoreOf(w) + (w.fav ? 6 : 0) })).sort((a, b) => b.k - a.k)[0];
      if (fb && (!cands.length || fb.w.score >= cands[0].score + 8)) out.fallback = { w: fb.w, reason: cands.length ? 'weak' : 'none', priceOk: inBand(fb.w, band), glassOk: !glass || fb.w.glass != null };
      out.weak = cands.length > 0 && cands[0].score < WEAK;
    }
    if (!cands.length) return out;
    const safe = cands[0];
    out.picks.push({ role: 'safe', w: safe });
    const sp = price(safe);
    // best value: as close to your taste as possible, clearly cheaper (looks beyond the price band)
    let value = null;
    if (sp != null) value = pool.filter(w => w !== safe && price(w) != null && price(w) <= sp * 0.85 && w.score >= safe.score - 15)
      .map(w => ({ w, k: w.score - 18 * (price(w) / sp) })).sort((a, b) => b.k - a.k).map(x => x.w)[0] || null;
    let role = 'value';
    if (!value) { value = cands[1] || null; role = 'alt'; }
    if (value) out.picks.push({ role, w: value });
    const used = new Set(out.picks.map(p => p.w));
    const keyOf = w => (w.app ? w.app.id : '') + '|' + (w.grapes[0] || '');
    const usedKeys = new Set([...used].map(keyOf));
    const usedGr = new Set([...used].flatMap(w => w.grapes));
    let disc = cands.filter(w => !used.has(w) && !usedKeys.has(keyOf(w)) && w.conf !== 'low' && w.score >= 40)
      .map(w => ({ w, k: w.score + (w.grapes.some(g => usedGr.has(g)) ? -12 : 0) + (mood === 'any' && w.ty !== safe.ty ? 10 : 0) + (w.fav ? -6 : 0) + (w.country && w.country !== safe.country ? 4 : 0) }))
      .sort((a, b) => b.k - a.k)[0];
    disc = disc ? disc.w : cands.find(w => !used.has(w));
    if (disc) out.picks.push({ role: 'disc', w: disc });
    return out;
  }


  // ---------- wine shop: what to look for on the shelves
  // Every appellation (and its other colours) becomes a "virtual wine", scored against the person's taste.
  const SHOP_BANDS = { b1: [0, 10], b2: [10, 20], b3: [20, 40], b4: [40, 1e9], any: null };
  const GROUP_OF = {};
  Object.values(D.SETUP || {}).forEach(list => list.forEach(g => g.m.forEach(id => { if (!GROUP_OF[id]) GROUP_OF[id] = g.id; })));
  function appProfiles(app) {
    if (app.region) {
      const gl = app.g.map(id => GR[id]).filter(Boolean);
      const p = {}; AX.forEach(k => p[k] = clamp(Math.round((gl.reduce((s, g) => s + g.p[k], 0) / gl.length + (app.mod[k] || 0)) * 10) / 10));
      if (gl[0].ty === 'W') p.t = 1;
      return [{ ty: gl[0].ty, p, grapes: app.g.slice() }];
    }
    const out = [{ ty: app.ty, p: { ...app.p }, grapes: app.g.slice() }];
    if (app.alt) for (const ty in app.alt) out.push({ ty, p: { ...app.alt[ty].p }, grapes: (app.alt[ty].g || []).slice(), alt: true });
    return out;
  }
  function shortlist(user, { style = 'any', country = null, band = 'any', food = null, n = 5 } = {}) {
    const types = MOOD_TYPES[style] || MOOD_TYPES.any, rng = SHOP_BANDS[band] || null;
    const build = useBand => {
      const c = [];
      for (const app of D.APPS) {
        if (country && app.c !== country) continue;
        if (useBand && rng && app.pr && (app.pr[1] < rng[0] || app.pr[0] > rng[1])) continue;
        for (const v of appProfiles(app)) {
          if (!types.includes(v.ty)) continue;
          if (v.ty === 'D' && style === 'any' && food !== 'dessert' && user.taste.sweetLove < 4) continue;
          const w = { id: app.id + '|' + v.ty, ty: v.ty, p: v.p, app, grapes: v.grapes, conf: 'high', label: app.n, name: app.n, country: app.c, pr: app.pr, alt: !!v.alt };
          // the % shown is the match to the person's taste; the food only changes the order
          const pen = v.alt ? 7 : 0; // the less usual colour of an appellation is harder to find
          const taste = score(w, user, null);
          w.rank = (food ? score(w, user, food) : taste) - pen;
          w.score = Math.max(1, taste - pen);
          c.push(w);
        }
      }
      return c.sort((a, b) => b.rank - a.rank || b.score - a.score);
    };
    let all = build(true), widened = false;
    if (all.length < 3 && rng) { all = build(false); widened = true; }
    const keyOf = w => GROUP_OF[w.app.id] ? GROUP_OF[w.app.id] + '|' + w.ty : w.app.c + '|' + (w.grapes[0] || w.app.id) + '|' + w.ty;
    const items = [], used = new Set();
    for (const w of all) { if (items.length >= n - 1) break; const k = keyOf(w); if (used.has(k)) continue; used.add(k); items.push(w); }
    // the last place goes to a discovery: a good fit from another country or another grape
    const seenC = new Set(items.map(w => w.country)), seenG = new Set(items.flatMap(w => w.grapes));
    const disc = all.filter(w => !items.includes(w) && !used.has(keyOf(w)) && w.score >= 45)
      .map(w => ({ w, k: w.rank + (seenC.has(w.country) ? 0 : 8) + (w.grapes.some(g => seenG.has(g)) ? -8 : 0) }))
      .sort((a, b) => b.k - a.k)[0];
    if (disc) { disc.w.disc = true; items.push(disc.w); }
    return { items, total: all.length, widened };
  }

  // ---------- wine shop: read one bottle label
  // A label has no price and many words (address, bottler…): the appellation printed as
  // "Appellation X Contrôlée / Protégée" wins over any other place name on it.
  const LABEL_NAME = /\b(ch(a|â)teau|domaine|clos|maison|mas|cave|tenuta|cantina|castello|fattoria|bodegas?|quinta|weingut|schloss|estate|winery|vineyards?|cellars?)\b/i;
  function readLabel(text) {
    const raw = String(text || '');
    const lines = raw.split(/\r?\n|\s[·|•–—-]\s/).map(l => l.replace(/\s+/g, ' ').trim()).filter(l => /[a-zA-ZÀ-ÿ]{3}/.test(l));
    const flat = lines.join(' ');
    // the bottler's address and the generic "Grand Vin de Bordeaux" name other places: leave them out
    const core = lines.filter(l => !/(mis en bouteille|bottled|embotellado|imbottigliat|abf(u|ü)llung|n[ée]gociant|produced by|produit par|elabor)/i.test(l)).join(' ')
      .replace(/\b(grand )?vins? de (bordeaux|bourgogne)\b/gi, ' ').replace(/\b(vin de france|produit de france|product of \w+)\b/gi, ' ');
    const n = norm(core);
    let hint = null;
    for (const re of [/ appellation (.{2,60}?) (?:controlee|protegee) /, / ((?:[a-z0-9]+ ){1,5})appellation d origine (?:controlee|protegee) /, / (?:aoc|aop|docg|doc|doca|do) ((?:[a-z]+ ){1,4})/]) {
      const m = n.match(re); if (!m) continue;
      const r = recognise(m[1]); if (r && r.app) { hint = r.app; break; }
    }
    let rec = recognise(core, null, hint);
    if (!rec || (!rec.app && !rec.grapes.length)) rec = recognise(flat, null, hint);
    if (!rec || (!rec.app && !rec.grapes.length)) return null;
    // the wine's own name: a "Château / Domaine…" line, else the first line that is not just the appellation, a grape or legal text
    const plain = new Set([rec.app && rec.app.n, ...rec.grapes.map(id => GR[id] && GR[id].n), ...rec.grapes.map(id => GR[id] && GR[id].n.split(' / ')[0])].filter(Boolean).map(x => norm(x).trim()));
    const legal = /(appellation|denominaci|denominazione|contr[oô]l|prot[eé]g|mis en bouteille|bottled|embotellado|imbottigliat|product of|produit de|produce of|grand vin de|vin de france|\d+\s*(cl|ml|%))/i;
    let name = lines.find(l => LABEL_NAME.test(l) && !legal.test(l))
      || lines.find(l => !legal.test(l) && !plain.has(norm(l).trim()) && !(KW.W.concat(KW.R, KW.P, KW.dry)).some(k => norm(l).trim() === k.trim())) || '';
    if (!name || name.length > 60) name = rec.label || lines[0] || '';
    if (name === name.toUpperCase() && /[A-Z]/.test(name)) // CHÂTEAU LYNCH-BAGES → Château Lynch-Bages
      name = name.toLowerCase().replace(/(^|[\s\-'’.(])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(De|Du|Des|La|Le|Les|Di|Del|Della|Y|E|Et|En|Sur)\b(?!\.)/g, (m, w, i) => i ? w.toLowerCase() : w);
    return { raw, name, vintage: parseVintage(raw), ...rec };
  }


  // ---------- wine shop: EU e-label (QR code on the bottle, compulsory since Dec 2023)
  // The page gives the name, often the appellation, and the nutrition table: alcohol, and sugars per 100 ml.
  // Sugar is the one fact a label rarely prints, so it corrects the wine's sweetness.
  function eLabelFacts(text) {
    const s = String(text || '').replace(/(\d),(\d)/g, '$1.$2');
    const f = { abv: null, sugarGL: null, kcal: null };
    const ab = [...s.matchAll(/(\d{1,2}(?:\.\d{1,2})?)\s*%\s*(?:vol|alc|abv|v\/v)?/gi)].map(m => +m[1]).find(v => v >= 5 && v <= 23);
    if (ab != null) f.abv = ab;
    const rs = s.match(/(sucres?\s+r[ée]siduels?|residual\s+sugars?|az[uú]car(?:es)?\s+residual(?:es)?|zucchero\s+residuo|restzucker)\D{0,30}?(\d{1,3}(?:\.\d{1,2})?)\s*g\s*\/\s*l/i);
    if (rs) f.sugarGL = +rs[2];
    else {
      const su = s.match(/(?:dont\s+sucres|of\s+which\s+sugars|de\s+los\s+cuales\s+az[uú]cares|di\s+cui\s+zuccheri|davon\s+zucker|sucres|sugars|az[uú]cares|zuccheri|zucker)\D{0,25}?(\d{1,3}(?:\.\d{1,2})?)\s*g\b(?!\s*\/\s*l)/i);
      if (su) f.sugarGL = Math.round(+su[1] * 10 * 10) / 10; // the table is per 100 ml
    }
    const kc = s.match(/(\d{2,3}(?:\.\d)?)\s*kcal/i);
    if (kc) f.kcal = +kc[1];
    return f;
  }
  function readELabel(text) {
    const w = readLabel(text);
    if (!w) return null;
    const f = eLabelFacts(text);
    if (f.sugarGL != null) {
      const g = f.sugarGL;
      if (w.ty === 'S') w.p.s = g < 6 ? 1 : g < 12 ? 1.5 : g < 17 ? 2.2 : g < 32 ? 3 : 3.5;
      else if (w.ty !== 'D') w.p.s = g < 4 ? 1 : g < 9 ? 1.5 : g < 18 ? 2.5 : g < 45 ? 3.5 : 4.5;
      else if (g < 30) w.p.s = Math.min(w.p.s, 3);
    }
    if (f.abv != null && w.ty !== 'D') {
      if (f.abv >= 14.5) w.p.b = clamp(w.p.b + 0.5);
      else if (f.abv <= 11.5) w.p.b = clamp(w.p.b - 0.5);
    }
    w.facts = f;
    return w;
  }


  // ---------- wine shop: barcodes (EAN-13 / UPC-A / EAN-8)
  // A barcode is only a number: it names no wine. What it does tell is where the company that registered it is based.
  function gtinNorm(s) {
    const d = String(s || '').replace(/\D/g, '');
    if (d.length === 14 && d[0] === '0') return d.slice(1); // GTIN-14 from a GS1 link
    if (d.length === 12) return '0' + d;                   // UPC-A → EAN-13
    return d;
  }
  function gtinValid(d) {
    if (!/^(\d{8}|\d{13})$/.test(d)) return false;
    const a = d.split('').map(Number), c = a.pop();
    const s = a.reverse().reduce((t, v, i) => t + v * (i % 2 ? 1 : 3), 0);
    return (10 - s % 10) % 10 === c;
  }
  // GS1 prefixes → ISO country of the company (not always where the wine comes from)
  const GS1 = [[0, 19, 'US'], [20, 29, 'STORE'], [30, 39, 'US'], [40, 49, 'STORE'], [50, 59, 'COUPON'], [60, 139, 'US'], [200, 299, 'STORE'],
    [300, 379, 'FR'], [380, 380, 'BG'], [383, 383, 'SI'], [385, 385, 'HR'], [387, 387, 'BA'], [389, 389, 'ME'], [400, 440, 'DE'], [450, 459, 'JP'], [460, 469, 'RU'],
    [470, 470, 'KG'], [471, 471, 'TW'], [474, 474, 'EE'], [475, 475, 'LV'], [477, 477, 'LT'], [479, 479, 'LK'], [480, 480, 'PH'], [481, 481, 'BY'], [482, 482, 'UA'],
    [484, 484, 'MD'], [485, 485, 'AM'], [486, 486, 'GE'], [487, 487, 'KZ'], [489, 489, 'HK'], [490, 499, 'JP'], [500, 509, 'GB'], [520, 521, 'GR'], [528, 528, 'LB'],
    [529, 529, 'CY'], [531, 531, 'MK'], [535, 535, 'MT'], [539, 539, 'IE'], [540, 549, 'BE'], [560, 560, 'PT'], [569, 569, 'IS'], [570, 579, 'DK'], [590, 590, 'PL'],
    [594, 594, 'RO'], [599, 599, 'HU'], [600, 601, 'ZA'], [611, 611, 'MA'], [613, 613, 'DZ'], [619, 619, 'TN'], [622, 622, 'EG'], [640, 649, 'FI'], [690, 699, 'CN'],
    [700, 709, 'NO'], [729, 729, 'IL'], [730, 739, 'SE'], [754, 755, 'CA'], [760, 769, 'CH'], [770, 771, 'CO'], [773, 773, 'UY'], [775, 775, 'PE'], [777, 777, 'BO'],
    [778, 779, 'AR'], [780, 780, 'CL'], [784, 784, 'PY'], [786, 786, 'EC'], [789, 790, 'BR'], [800, 839, 'IT'], [840, 849, 'ES'], [850, 850, 'CU'], [858, 858, 'SK'],
    [859, 859, 'CZ'], [860, 860, 'RS'], [865, 865, 'MN'], [867, 867, 'KP'], [868, 869, 'TR'], [870, 879, 'NL'], [880, 880, 'KR'], [885, 885, 'TH'], [888, 888, 'SG'],
    [890, 890, 'IN'], [893, 893, 'VN'], [899, 899, 'ID'], [900, 919, 'AT'], [930, 939, 'AU'], [940, 949, 'NZ'], [955, 955, 'MY']];
  function gtinCountry(d) {
    if (!d || d.length !== 13) return null;
    const p = +d.slice(0, 3), r = GS1.find(([lo, hi]) => p >= lo && p <= hi);
    return r ? r[2] : null;
  }
  // Open Food Facts product → text readLabel understands. Categories ("en:bordeaux-wines") name broad regions,
  // so they are only added when the product's own name does not already name the appellation.
  function offText(p) {
    const tag = t => String(t).replace(/^[a-z]{2}:/, '').replace(/-/g, ' ');
    const own = [p.product_name_fr, p.product_name, p.generic_name_fr, p.generic_name, p.brands].filter(Boolean).join('\n');
    const cats = (p.categories_tags || []).concat(p.labels_tags || []).map(tag);
    const colour = cats.find(c => /\b(red|rouge|white|blanc|rose|sparkling|effervescent|champagne|sweet|dessert)\b/.test(c)) || '';
    const r = readLabel(own);
    if (r && r.app) return own + (colour ? '\n' + colour : '');
    return own + '\n' + cats.filter(c => !/^(beverages|alcoholic beverages|drinks|boissons|boissons alcoolisees)$/.test(c)).join('\n') + (p.origins ? '\n' + p.origins : '');
  }

  // ---------- words for a profile (en / fr / es)
  function traits(w, lang) {
    const p = w.p, T = [];
    const L = (en, f, es) => lang === 'fr' ? f : lang === 'es' ? es : en;
    if (w.ty === 'S') {
      T.push(p.s <= 1.3 ? L('bone dry', 'très sec', 'muy seco') : p.s <= 2.2 ? L('dry', 'sec', 'seco') : p.s <= 3 ? L('a touch sweet', 'légèrement doux', 'ligeramente dulce') : L('sweet', 'doux', 'dulce'));
      T.push(p.o >= 2.8 ? L('toasty, brioche notes', 'notes briochées, toastées', 'notas tostadas, de brioche') : L('fresh and fruity', 'frais et fruité', 'fresco y afrutado'));
      return T;
    }
    if (w.ty === 'D') {
      T.push(p.s >= 4.5 ? L('rich and sweet', 'riche et liquoreux', 'rico y dulce') : L('gently sweet', 'moelleux', 'suavemente dulce'));
      T.push(p.b <= 2 ? L('light and floral', 'léger et floral', 'ligero y floral') : p.a >= 4.5 ? L('fresh, not cloying', 'frais, jamais lourd', 'fresco, nunca empalagoso') : L('honeyed, ripe fruit', 'miel et fruits mûrs', 'miel y fruta madura'));
      return T;
    }
    T.push(p.b <= 2 ? L('light', 'léger', 'ligero') : p.b <= 3.4 ? L('medium-bodied', 'de corps moyen', 'de cuerpo medio') : L('full-bodied', 'ample', 'con cuerpo'));
    if (w.ty === 'R') {
      T.push(p.t <= 2.2 ? L('smooth', 'souple', 'suave') : p.t >= 4.2 ? L('firm tannins', 'tanins fermes', 'taninos firmes') : L('gently structured', 'bien structuré', 'bien estructurado'));
      T.push(p.f >= 4.2 ? L('ripe dark fruit', 'fruits noirs mûrs', 'fruta negra madura') : p.f <= 2.6 ? L('red berries and earthy notes', 'fruits rouges et notes de sous-bois', 'frutos rojos y notas terrosas') : L('red and black fruit', 'fruits rouges et noirs', 'frutos rojos y negros'));
    } else {
      T.push(p.a >= 4.5 ? L('crisp and zesty', 'vif et tranchant', 'vivo y cítrico') : p.a <= 2.5 ? L('soft and round', 'rond et doux', 'suave y redondo') : L('fresh', 'frais', 'fresco'));
      T.push(p.o >= 3.5 ? L('buttery, toasty oak', 'boisé, beurré', 'madera tostada, mantecoso') : p.f >= 4.2 ? L('ripe, exotic fruit', 'fruits mûrs, exotiques', 'fruta madura, exótica') : p.f <= 2 ? L('citrus and mineral', 'agrumes et minéralité', 'cítrico y mineral') : L('orchard fruit', 'fruits du verger', 'fruta de huerto'));
    }
    if (p.s >= 2.4 && w.ty !== 'R') T.push(p.s >= 3.4 ? L('noticeably sweet', 'nettement doux', 'claramente dulce') : L('a hint of sweetness', 'une pointe de douceur', 'un toque de dulzor'));
    return T;
  }
  // the axis where a wine differs most from the user's taste
  function stretch(w, user, lang) {
    const tgt = target(w.ty, user.taste);
    let best = null;
    for (const k in WEIGHTS[w.ty]) { const d = w.p[k] - tgt[k]; if (!best || Math.abs(d) > Math.abs(best.d)) best = { k, d }; }
    if (!best || Math.abs(best.d) < 0.6) return { en: 'close to your usual style, from somewhere new', fr: 'proche de vos habitudes, mais d’une autre région', es: 'parecido a su estilo habitual, pero de otra región' }[lang] || 'close to your usual style, from somewhere new';
    const words = {
      b: [['lighter', 'plus léger', 'más ligero'], ['fuller', 'plus ample', 'con más cuerpo']], s: [['drier', 'plus sec', 'más seco'], ['sweeter', 'plus doux', 'más dulce']],
      a: [['softer', 'plus rond', 'más suave'], ['crisper', 'plus vif', 'más vivo']], t: [['smoother', 'plus souple', 'más sedoso'], ['more structured', 'plus tannique', 'más tánico']],
      o: [['less oaky', 'moins boisé', 'menos amaderado'], ['oakier', 'plus boisé', 'más amaderado']], f: [['more savoury', 'plus minéral', 'más mineral'], ['fruitier', 'plus fruité', 'más afrutado']],
    }[best.k][best.d > 0 ? 1 : 0];
    if (lang === 'fr') return `un peu ${words[1]} que d’habitude`;
    if (lang === 'es') return `un poco ${words[2]} de lo habitual`;
    return `a little ${words[0]} than you usually go`;
  }

  // ---------- learning from feedback
  function learn(taste, w, liked) {
    const t = JSON.parse(JSON.stringify(taste));
    const box = w.ty === 'W' || w.ty === 'P' ? t.W : w.ty === 'R' ? t.R : w.ty === 'S' ? t.S : null;
    if (w.ty === 'D') { t.sweetLove = clamp(t.sweetLove + (liked ? 0.4 : -0.4)); return t; }
    if (!box) return t;
    for (const k in box) {
      if (w.p[k] == null) continue;
      const d = w.p[k] - box[k];
      box[k] = clamp(liked ? box[k] + d * 0.2 : (Math.abs(d) > 0.5 ? box[k] - Math.sign(d) * 0.25 : box[k]));
      box[k] = Math.round(box[k] * 10) / 10;
    }
    return t;
  }

  root.MS_ENGINE = { norm, parseList, recognise, pick, score, shortlist, readLabel, readELabel, eLabelFacts, gtinNorm, gtinValid, gtinCountry, offText, SHOP_BANDS, traits, stretch, learn, defaultTaste, target, GR, AP };
})(typeof window !== 'undefined' ? window : globalThis);
