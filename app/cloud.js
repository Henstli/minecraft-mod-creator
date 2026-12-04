// Replaces the claude.ai artifact capabilities (room, user, db) with Supabase,
// so the shared scanner code works unchanged inside the desktop app.
(function () {
  const URL = 'https://mfwmgnzawabxokgrzosa.supabase.co';
  const KEY = 'sb_publishable_SxqdL_kv6h6dvBaWlwinJA_5E7RETio';
  const LS = k => { try { return localStorage.getItem('nomad.' + k) || ''; } catch (e) { return ''; } };
  const SET = (k, v) => { try { localStorage.setItem('nomad.' + k, v); } catch (e) {} };
  const COLORS = ['#ff7a59', '#ffb454', '#ffd84d', '#7ee081', '#43d9c6', '#56b6ff', '#8f8cff', '#d58bff', '#ff7ab8'];
  if (!LS('uid')) SET('uid', (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)));
  if (!LS('color')) SET('color', COLORS[Math.floor(Math.random() * COLORS.length)]);
  const uid = LS('uid');
  const names = {}, colors = {};
  const avatar = (name, color) => 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" rx="30" fill="${color}"/><text x="30" y="39" font-family="sans-serif" font-size="26" font-weight="700" text-anchor="middle" fill="#0b0f18">${(name || '?').trim().charAt(0).toUpperCase().replace(/[<&>"']/g, '')}</text></svg>`);

  let resolveReady; const ready = new Promise(r => (resolveReady = r));
  let caps = {};
  window.claude = { use: async n => { await ready; return caps[n] || null; } };

  // ---------------- login dialog ----------------
  function dialog(err) {
    const box = document.getElementById('login');
    box.hidden = false;
    document.getElementById('lgName').value = LS('name');
    document.getElementById('lgCode').value = LS('team');
    document.getElementById('lgErr').textContent = err || '';
    document.getElementById('lgName').focus();
  }
  async function connect() {
    const name = LS('name'), team = LS('team');
    if (!name || !team || !window.supabase) return false;
    const sb = window.supabase.createClient(URL, KEY, { global: { headers: { 'x-team': team } }, auth: { persistSession: false } });
    const ok = await Promise.race([sb.rpc('nomad_check_team', { p_code: team }).then(r => (r.error ? null : r.data === true)).catch(() => null), new Promise(r => setTimeout(() => r(null), 8000))]);
    if (ok === false) { dialog('Tenhle kód týmu neexistuje.'); return 'bad'; }
    if (ok === null) { document.getElementById('liveNote').textContent = 'Nejde se připojit k internetu. Scanner funguje i tak, jen bez sdílení.'; return false; }
    names[uid] = name; colors[uid] = LS('color');
    caps = { room: makeRoom(sb, team, name), user: makeUser(), db: makeDb(sb, team, name) };
    return true;
  }
  async function safeConnect() {
    try { return await Promise.race([connect(), new Promise(r => setTimeout(() => r(false), 10000))]); }
    catch (e) { console.error('Nomad connect failed', e); showError('Připojení ke sdílení selhalo: ' + (e && e.message || e)); return false; }
  }
  function showError(msg) {
    let el = document.getElementById('errBox');
    if (!el) { el = document.createElement('div'); el.id = 'errBox'; el.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:30;max-width:min(560px,90vw);background:#2a1114;border:1px solid #ff7a6b;color:#ffd9d4;border-radius:10px;padding:10px 12px;font:13px/1.4 system-ui;white-space:pre-wrap'; document.body.appendChild(el); }
    el.textContent = msg + '\n(F12 otevře podrobnosti – pošli screenshot záložky Console)';
  }
  window.addEventListener('error', e => showError('Chyba: ' + (e.message || e.error)));
  window.addEventListener('unhandledrejection', e => { const m = e.reason && (e.reason.message || e.reason); if (m) showError('Chyba: ' + m); });
  document.getElementById('lgForm').addEventListener('submit', async e => {
    e.preventDefault();
    const n = document.getElementById('lgName').value.trim().slice(0, 30), c = document.getElementById('lgCode').value.trim().toUpperCase().slice(0, 60);
    if (!n || !c) { document.getElementById('lgErr').textContent = 'Vyplň jméno i kód.'; return; }
    SET('name', n); SET('team', c);
    // reconnecting with a different team is simplest with a reload
    if (Object.keys(caps).length) { location.reload(); return; }
    document.getElementById('login').hidden = true;
    const r = await safeConnect();
    if (r !== 'bad') resolveReady();
  });
  document.getElementById('lgSkip').addEventListener('click', () => { document.getElementById('login').hidden = true; resolveReady(); });
  document.getElementById('account').addEventListener('click', () => dialog(''));
  window.addEventListener('DOMContentLoaded', async () => {
    if (LS('name') && LS('team')) { const r = await safeConnect(); if (r !== 'bad') resolveReady(); }
    else dialog('');
  });

  // ---------------- user ----------------
  function makeUser() {
    const prof = id => ({ id, name: names[id] || '', color: colors[id] || '#ffb454', avatarUrl: avatar(names[id], colors[id] || '#ffb454'), isMe: id === uid, guest: false, email: null, roles: null });
    return {
      me: async () => ({ id: uid, name: names[uid], color: colors[uid], avatarUrl: avatar(names[uid], colors[uid]), email: null, isOwner: true, canEdit: true }),
      id: async () => uid,
      profiles: async ids => { const o = {}; for (const id of [].concat(ids)) o[id] = prof(id); return o; },
      can: async () => true, canEdit: async () => true, isOwner: async () => true
    };
  }

  // ---------------- room (presence over a Supabase Realtime channel) ----------------
  function makeRoom(sb, team, name) {
    const peer = uid.slice(0, 8) + Math.random().toString(36).slice(2, 8);
    const ch = sb.channel('nomad-' + team, { config: { presence: { key: peer }, broadcast: { self: false } } });
    let mine = {}, list = [], peerFns = [], connFns = [], connected = false, timer = 0, lastSent = 0;
    const build = () => {
      const st = ch.presenceState(), out = [];
      for (const [key, metas] of Object.entries(st)) {
        const m = metas[metas.length - 1] || {}; if (typeof m.uid === 'string') { names[m.uid] = String(m.name || '').slice(0, 30); colors[m.uid] = String(m.color || ''); }
        const p = key === peer ? mine : (m.p && typeof m.p === 'object' ? m.p : {});
        out.push(Object.freeze({ peer: key, by: typeof m.uid === 'string' ? m.uid : null, isMe: key === peer, sameTab: key === peer, kind: 'viewer', guest: false, presence: p, updatedAt: Date.now() }));
      }
      if (!out.some(p => p.sameTab)) out.push(Object.freeze({ peer, by: uid, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: mine, updatedAt: Date.now() }));
      list = Object.freeze(out);
      for (const f of peerFns) f({ peers: list, joined: [], left: [], updated: [] });
    };
    const flush = () => { timer = 0; lastSent = Date.now(); if (connected) ch.track({ uid, name, color: colors[uid], p: mine }).catch(() => {}); };
    ch.on('presence', { event: 'sync' }, build)
      .on('broadcast', { event: 'planets' }, () => { for (const f of planetFns) f(); })
      .subscribe(status => {
        const c = status === 'SUBSCRIBED'; if (c !== connected) { connected = c; for (const f of connFns) f(c); if (c) flush(); }
      });
    window.__nomadChannel = ch;
    return {
      presence: async patch => {
        for (const [k, v] of Object.entries(patch)) { if (v === null) delete mine[k]; else mine[k] = v; }
        mine = { ...mine };
        if (!timer) timer = setTimeout(flush, Math.max(0, 180 - (Date.now() - lastSent)));
      },
      onPeers: (fn) => { peerFns.push(fn); setTimeout(build, 0); return () => { peerFns = peerFns.filter(f => f !== fn); }; },
      peers: () => list,
      onConnection: fn => { connFns.push(fn); setTimeout(() => fn(connected), 0); return () => { connFns = connFns.filter(f => f !== fn); }; },
      connected: () => connected
    };
  }

  // ---------------- db (saved planets table) ----------------
  const planetFns = [];
  function makeDb(sb, team, name) {
    const toDoc = r => {
      if (r.by_id) { names[r.by_id] = names[r.by_id] || r.author; }
      const data = Object.freeze({ arch: r.arch, seed: r.seed, terrain: r.terrain, lush: r.lush, lushAuto: r.lush_auto, cx: r.cx, cz: r.cz, size: r.size, preset: r.preset, note: r.note, by: r.by_id || null, at: Date.parse(r.created_at) });
      return { id: r.id, exists: true, data: () => data, metadata: { fromCache: false, hasPendingWrites: false } };
    };
    const announce = () => { if (window.__nomadChannel) window.__nomadChannel.send({ type: 'broadcast', event: 'planets', payload: {} }).catch(() => {}); for (const f of planetFns) f(); };
    const query = {
      orderBy() { return query; }, limit() { return query; },
      onSnapshot(next, err) {
        let alive = true;
        const load = async () => {
          const { data, error } = await sb.from('nomad_planets').select('*').eq('team', team).order('created_at', { ascending: false }).limit(100);
          if (!alive) return;
          if (error) { err && err({ code: 'unavailable', message: error.message }); return; }
          const docs = data.map(toDoc); next({ docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: { fromCache: false, hasPendingWrites: false } });
        };
        planetFns.push(load); load(); const iv = setInterval(load, 30000);
        return () => { alive = false; clearInterval(iv); };
      },
      async add(d) {
        const row = { team, arch: d.arch, seed: String(d.seed), terrain: d.terrain, lush: d.lush, lush_auto: !!d.lushAuto, cx: d.cx, cz: d.cz, size: d.size, preset: d.preset || '', note: d.note || '', author: name, by_id: uid };
        const { error } = await sb.from('nomad_planets').insert(row);
        if (error) throw { code: 'unavailable', message: error.message };
        announce();
      }
    };
    return {
      collection: () => query,
      doc: path => {
        const id = String(path).split('/')[1];
        return {
          update: async d => { const { error } = await sb.from('nomad_planets').update({ note: String(d.note || '').slice(0, 300) }).eq('id', id); if (error) throw { code: 'unavailable', message: error.message }; announce(); },
          delete: async () => { const { error } = await sb.from('nomad_planets').delete().eq('id', id); if (error) throw { code: 'unavailable', message: error.message }; announce(); }
        };
      }
    };
  }

  // ---------------- updates (from the desktop shell) ----------------
  window.addEventListener('DOMContentLoaded', async () => {
    const t = document.getElementById('upd');
    if (!window.nomadApp) return;
    const v = await window.nomadApp.version(); document.getElementById('ver').textContent = 'verze ' + v;
    const btn = document.getElementById('updBtn'); btn.hidden = false;
    let st = 'idle';
    const label = { idle: 'Zkontrolovat aktualizace', checking: 'Hledám aktualizace…', latest: 'Máš nejnovější verzi ✓', downloading: 'Stahuji verzi ' , progress: 'Stahuji… ', ready: 'Nainstalovat a restartovat', error: 'Nejde ověřit – zkusit znovu', dev: 'Ve vývojové verzi se neaktualizuje' };
    window.nomadApp.onUpdate(({ state, info }) => {
      st = state;
      btn.textContent = state === 'downloading' ? label.downloading + info + '…' : state === 'progress' ? label.progress + info + ' %' : (label[state] || label.idle);
      btn.classList.toggle('on', state === 'ready');
      btn.disabled = ['checking', 'downloading', 'progress'].includes(state);
      if (state === 'latest' || state === 'error') setTimeout(() => { if (st === state) { btn.textContent = label.idle; st = 'idle'; } }, 4000);
      const m = { downloading: 'Stahuji verzi ' + info + '…', progress: 'Stahuji aktualizaci… ' + info + ' %', ready: 'Verze ' + info + ' je připravená' }[state];
      t.hidden = !m; t.querySelector('span').textContent = m || '';
      t.querySelector('button').hidden = state !== 'ready';
    });
    btn.onclick = () => { if (st === 'ready') window.nomadApp.restart(); else window.nomadApp.check(); };
    t.querySelector('button').onclick = () => window.nomadApp.restart();
  });
})();
