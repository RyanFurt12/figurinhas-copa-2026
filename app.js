// ── DATA ──────────────────────────────────────────────────────
const COUNTRIES = [
  { name: 'FIFA WC History', code: 'FWC', start: 0, end: 8 },
  { name: 'México', code: 'MEX', count: 20 }, { name: 'África do Sul', code: 'RSA', count: 20 },
  { name: 'Coreia do Sul', code: 'KOR', count: 20 }, { name: 'Rep. Tcheca', code: 'CZE', count: 20 },
  { name: 'Canadá', code: 'CAN', count: 20 }, { name: 'Bósnia', code: 'BIH', count: 20 },
  { name: 'Catar', code: 'QAT', count: 20 }, { name: 'Suíça', code: 'SUI', count: 20 },
  { name: 'Brasil', code: 'BRA', count: 20 }, { name: 'Marrocos', code: 'MAR', count: 20 },
  { name: 'Haiti', code: 'HAI', count: 20 }, { name: 'Escócia', code: 'SCO', count: 20 },
  { name: 'Estados Unidos', code: 'USA', count: 20 }, { name: 'Paraguai', code: 'PAR', count: 20 },
  { name: 'Austrália', code: 'AUS', count: 20 }, { name: 'Turquia', code: 'TUR', count: 20 },
  { name: 'Alemanha', code: 'GER', count: 20 }, { name: 'Curaçao', code: 'CUW', count: 20 },
  { name: 'Costa do Marfim', code: 'CIV', count: 20 }, { name: 'Equador', code: 'ECU', count: 20 },
  { name: 'Holanda', code: 'NED', count: 20 }, { name: 'Japão', code: 'JPN', count: 20 },
  { name: 'Suécia', code: 'SWE', count: 20 }, { name: 'Tunísia', code: 'TUN', count: 20 },
  { name: 'Bélgica', code: 'BEL', count: 20 }, { name: 'Egito', code: 'EGY', count: 20 },
  { name: 'Irã', code: 'IRN', count: 20 }, { name: 'Nova Zelândia', code: 'NZL', count: 20 },
  { name: 'Espanha', code: 'ESP', count: 20 }, { name: 'Cabo Verde', code: 'CPV', count: 20 },
  { name: 'Arábia Saudita', code: 'KSA', count: 20 }, { name: 'Uruguai', code: 'URU', count: 20 },
  { name: 'França', code: 'FRA', count: 20 }, { name: 'Senegal', code: 'SEN', count: 20 },
  { name: 'Iraque', code: 'IRQ', count: 20 }, { name: 'Noruega', code: 'NOR', count: 20 },
  { name: 'Argentina', code: 'ARG', count: 20 }, { name: 'Argélia', code: 'ALG', count: 20 },
  { name: 'Áustria', code: 'AUT', count: 20 }, { name: 'Jordânia', code: 'JOR', count: 20 },
  { name: 'Portugal', code: 'POR', count: 20 }, { name: 'Congo', code: 'COD', count: 20 },
  { name: 'Uzbequistão', code: 'UZB', count: 20 }, { name: 'Colômbia', code: 'COL', count: 20 },
  { name: 'Inglaterra', code: 'ENG', count: 20 }, { name: 'Croácia', code: 'CRO', count: 20 },
  { name: 'Gana', code: 'GHA', count: 20 }, { name: 'Panamá', code: 'PAN', count: 20 },
  { name: 'FIFA WC History', code: 'FWC', start: 9, end: 19 },
  { name: 'Coca-Cola', code: 'CC', count: 14, stickerNames: [
    'Lamine Yamal',
    'Jashua Kimmich',
    'Harry Kane',
    'Santiago Gimenez',
    'Josko Gvardiol',
    'Federico Valverde',
    'Jefferson Lerma',
    'Ener Valencio',
    'Gabriel Magalhães',
    'Virgil Van Dijk',
    'Alphonso Davies',
    'Emiliano Matinez',
    'Raúl Jiménez',
    'Lautaro Martinez',
  ]}
];

// Pre-build lookup: sticker id → entry de país
const COUNTRY_BY_ID = {};
// Pre-build lookup: sticker id → nome opcional do jogador
const STICKER_NAMES = {};
const ALL = COUNTRIES.flatMap(c => {
  const ids = stickerIds(c);
  ids.forEach((id, i) => {
    COUNTRY_BY_ID[id] = c;
    if (c.stickerNames?.[i]) STICKER_NAMES[id] = c.stickerNames[i];
  });
  return ids;
});
const TOTAL = ALL.length;

let state = {}, activeFilter = 'all';
let _saveTimer = null;
let _pollInterval = null;

// ── AUTH ───────────────────────────────────────────────────────
const PASSWORD = 'Naomizinha123';
const AUTH_KEY = 'fig_auth';

function isAuthenticated() {
  return localStorage.getItem(AUTH_KEY) === '1';
}

// Bloqueia edição em view-only: abre o modal de senha e retorna false
function guardEdit() {
  if (!isAuthenticated()) {
    openAuthModal();
    return false;
  }
  return true;
}

// Ação a executar após senha confirmada (null = login normal de edição)
let _pendingAuthAction = null;

function openAuthModal() {
  setAuthCopy('Editar álbum', 'Digite a senha para continuar');
  _pendingAuthAction = null;
  document.getElementById('auth-input').value = '';
  document.getElementById('auth-error').style.opacity = '0';
  document.getElementById('auth-modal').classList.add('open');
  setTimeout(() => document.getElementById('auth-input').focus(), 100);
}

// Pede a senha novamente antes de executar uma ação sensível (mesmo já autenticado)
function requirePassword(title, subtitle, action) {
  _pendingAuthAction = action;
  setAuthCopy(title, subtitle);
  document.getElementById('auth-input').value = '';
  document.getElementById('auth-error').style.opacity = '0';
  document.getElementById('auth-modal').classList.add('open');
  setTimeout(() => document.getElementById('auth-input').focus(), 100);
}

function setAuthCopy(title, subtitle) {
  document.getElementById('auth-title').textContent = title;
  document.getElementById('auth-subtitle').textContent = subtitle;
}

function closeAuthModal(e) {
  if (!e || e.target === document.getElementById('auth-modal')) {
    document.getElementById('auth-modal').classList.remove('open');
    _pendingAuthAction = null;
  }
}

function tryAuth() {
  const val = document.getElementById('auth-input').value;
  if (val === PASSWORD) {
    localStorage.setItem(AUTH_KEY, '1');
    document.getElementById('auth-modal').classList.remove('open');
    const action = _pendingAuthAction;
    _pendingAuthAction = null;
    if (action) {
      action();
    } else {
      activateEditMode();
    }
  } else {
    const input = document.getElementById('auth-input');
    const err = document.getElementById('auth-error');
    err.style.opacity = '1';
    input.classList.add('auth-shake');
    setTimeout(() => input.classList.remove('auth-shake'), 400);
  }
}

function activateViewMode() {
  document.getElementById('view-banner').style.display = 'flex';
  document.getElementById('danger-zone').style.display = 'none';
  // Não inicia polling em view-only (ainda lê, mas não escreve — polling vem do load)
  startPolling();
}

function activateEditMode() {
  document.getElementById('view-banner').style.display = 'none';
  document.getElementById('danger-zone').style.display = 'block';
  startPolling();
}

// ── PERSIST ───────────────────────────────────────────────────
const API = 'https://figurinhas-api.ryanfurt.dev';
const POLL_INTERVAL = 10_000; // ms — sincroniza a cada 10s

async function load() {
  try {
    const res = await fetch(`${API}/state`);
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        state = data;
      }
    }
  } catch (e) {
    console.warn('[figurinhas] Não foi possível carregar do servidor, usando estado vazio.', e);
  }
}

// Sincroniza do servidor sem sobrescrever mudanças locais pendentes
async function syncFromServer() {
  if (_saveTimer) return; // save pendente — aguarda antes de sobrescrever
  try {
    const res = await fetch(`${API}/state`);
    if (!res.ok) return;
    const data = await res.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    if (JSON.stringify(data) === JSON.stringify(state)) return;
    state = data;
    renderAll();
    console.info('[figurinhas] Estado sincronizado do servidor.');
  } catch (e) {
    // Falha silenciosa — tenta no próximo ciclo
  }
}

function startPolling() {
  if (_pollInterval) return;
  _pollInterval = setInterval(syncFromServer, POLL_INTERVAL);
}

function stopPolling() {
  clearInterval(_pollInterval);
  _pollInterval = null;
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopPolling();
  } else {
    syncFromServer();
    startPolling();
  }
});

// Debounced save — batches rapid taps into one write
function save() {
  if (_saveTimer) clearTimeout(_saveTimer);
  _saveTimer = setTimeout(() => {
    _saveTimer = null;
    fetch(`${API}/state`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    }).catch(e => console.warn('[figurinhas] Erro ao salvar no servidor:', e));
  }, 300);
}

// ── HELPERS ───────────────────────────────────────────────────
function gc(id) { return state[id] || 0; }
function haveN() { return ALL.filter(id => gc(id) >= 1).length; }
function missN() { return ALL.filter(id => gc(id) === 0).length; }
function repN() { return ALL.reduce((s, id) => s + Math.max(0, gc(id) - 1), 0); }

function stickerIds(c) {
  if (c.start !== undefined) {
    return Array.from({ length: c.end - c.start + 1 }, (_, i) => c.code + (c.start + i));
  }
  return Array.from({ length: c.count }, (_, i) => c.code + (i + 1));
}

function countryKey(c) {
  return c.start !== undefined ? `${c.code}_${c.start}` : c.code;
}

// ── HEADER (cheap — no DOM rebuild) ───────────────────────────
function updateHeader() {
  const h = haveN(), m = missN(), r = repN(), pct = Math.round(h / TOTAL * 100);
  document.getElementById('h-have').textContent = h;
  document.getElementById('h-miss').textContent = m;
  document.getElementById('h-rep').textContent = r;
  document.getElementById('h-pct').textContent = pct + '%';
  document.getElementById('h-prog-fill').style.width = pct + '%';
}

function updateBadges() {
  // Badges removidos com as abas — função mantida para não quebrar chamadas existentes
}

// Update the progress bar of a single country header
function updateCountryProgress(c) {
  const progWrap = document.querySelector(`#g-${countryKey(c)}`)?.previousElementSibling?.querySelector('.prog-wrap');
  if (!progWrap) return;
  const ids = stickerIds(c);
  const have = ids.filter(id => gc(id) >= 1).length;
  const total = ids.length;
  const pct = Math.round(have / total * 100);
  const done = have === total;
  const fill = progWrap.querySelector('.prog-fill');
  const num = progWrap.querySelector('.prog-num');
  if (fill) fill.style.width = pct + '%';
  if (num) num.textContent = `${have}/${total}`;
  progWrap.classList.toggle('prog-done', done);
}

// ── SURGICAL STICKER UPDATE (no full re-render) ────────────────
function updateStickerEl(id) {
  const div = document.querySelector(`.sticker[data-id="${id}"]`);
  if (!div) return;
  const cnt = gc(id);
  div.className = `sticker ${cnt === 0 ? 'missing' : cnt === 1 ? 'have' : 'repeat'}`;
  let badge = div.querySelector('.rbadge');
  if (cnt >= 2) {
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'rbadge';
      div.appendChild(badge);
    }
    badge.textContent = '+' + (cnt - 1);
  } else {
    badge?.remove();
  }
}

// ── FULL RENDER ────────────────────────────────────────────────
function renderAll() {
  updateHeader();
  const ap = document.getElementById('panel-album');
  if (ap.classList.contains('active')) renderAlbum();
}

function setFilter(f) {
  activeFilter = f;
  document.getElementById('f-all').classList.toggle('active', f === 'all');
  document.getElementById('f-miss').classList.toggle('active', f === 'missing');
  document.getElementById('f-have').classList.toggle('active', f === 'have');
  document.getElementById('f-rep').classList.toggle('active', f === 'repeat');
  renderAlbum();
}

function renderAlbum() {
  const q = document.getElementById('search').value.trim().toLowerCase();
  const wrap = document.getElementById('album-content');
  wrap.innerHTML = '';
  let any = false;
  const frag = document.createDocumentFragment();

  COUNTRIES.forEach(c => {
    const allIds = stickerIds(c);
    let ids = allIds;
    if (activeFilter === 'missing') ids = ids.filter(id => gc(id) === 0);
    if (activeFilter === 'have') ids = ids.filter(id => gc(id) >= 1);
    if (activeFilter === 'repeat') ids = ids.filter(id => gc(id) >= 2);
    if (q) {
      const match = c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
      if (!match) ids = ids.filter(id => id.toLowerCase().includes(q));
      if (!ids.length && !match) return;
    }
    if (!ids.length) return;
    any = true;

    const have = ids.filter(id => gc(id) >= 1).length;
    const pct = Math.round(have / ids.length * 100);
    const done = have === ids.length;

    const block = document.createElement('div');
    block.className = 'country-block';
    block.innerHTML = `
      <div class="country-hd">
        <span class="country-name">${c.name}</span>
        <span class="country-code">${c.code}</span>
        <div class="prog-wrap${done ? ' prog-done' : ''}">
          <div class="prog-bar"><div class="prog-fill" style="width:${pct}%"></div></div>
          <span class="prog-num">${have}/${ids.length}</span>
        </div>
      </div>
      <div class="sticker-grid" id="g-${countryKey(c)}"></div>
    `;
    frag.appendChild(block);

    const gridFrag = document.createDocumentFragment();
    ids.forEach(id => {
      const cnt = gc(id);
      const cls = cnt === 0 ? 'missing' : cnt === 1 ? 'have' : 'repeat';
      const num = id.replace(c.code, '');
      const div = document.createElement('div');
      div.className = `sticker ${cls}`;
      div.dataset.id = id;
      div.innerHTML = `<span class="sticker-code">${num}<br><span style="font-size:8px;opacity:.7">${c.code}</span></span>`;
      if (cnt >= 2) {
        const badge = document.createElement('span');
        badge.className = 'rbadge';
        badge.textContent = '+' + (cnt - 1);
        div.appendChild(badge);
      }
      attachStickerEvents(div, id);
      gridFrag.appendChild(div);
    });

    block.querySelector('.sticker-grid').appendChild(gridFrag);
  });

  if (any) {
    wrap.appendChild(frag);
  } else {
    wrap.innerHTML = '<div class="empty-state"><big>🔍</big><p>Nenhuma figurinha encontrada.</p></div>';
  }
}

// ── CLICK / LONG-PRESS HANDLER ────────────────────────────────
function attachStickerEvents(el, id) {
  let pressTimer = null;
  let didLongPress = false;

  const startPress = () => {
    didLongPress = false;
    pressTimer = setTimeout(() => {
      didLongPress = true;
      if (navigator.vibrate) navigator.vibrate(40);
      if (!guardEdit()) return;
      openStickerModal(id);
    }, 500);
  };

  const cancelPress = () => clearTimeout(pressTimer);

  el.addEventListener('touchstart', startPress, { passive: true });
  el.addEventListener('touchend', cancelPress, { passive: true });
  el.addEventListener('touchmove', cancelPress, { passive: true });
  el.addEventListener('mousedown', startPress);
  el.addEventListener('mouseup', cancelPress);
  el.addEventListener('mouseleave', cancelPress);

  el.addEventListener('click', () => {
    if (didLongPress) { didLongPress = false; return; }
    tapSticker(id);
  });
}

function tapSticker(id) {
  if (!guardEdit()) return;
  const cnt = gc(id);

  if (cnt === 0) {
    state[id] = 1;
    toast('✅ ' + id + ' — tenho!');
  } else if (cnt === 1) {
    state[id] = 2;
    toast('♻️ ' + id + ' — 1 repetida!');
  } else {
    openStickerModal(id);
    return;
  }

  updateStickerEl(id);
  updateCountryProgress(COUNTRY_BY_ID[id]);
  updateHeader();
  save();
  if (navigator.vibrate) navigator.vibrate(30);
}

// ── STICKER MODAL ─────────────────────────────────────────────
let _modalId = null;

function openStickerModal(id) {
  if (!guardEdit()) return;
  _modalId = id;
  const country = COUNTRY_BY_ID[id] || {};
  document.getElementById('modal-sticker-id').textContent = id;
  document.getElementById('modal-sticker-country').textContent = country.name || '';
  const playerName = STICKER_NAMES[id];
  const playerEl = document.getElementById('modal-sticker-player');
  if (playerEl) {
    playerEl.textContent = playerName || '';
    playerEl.style.display = playerName ? 'block' : 'none';
  }
  renderModalState();
  document.getElementById('sticker-modal').classList.add('open');
}

function renderModalState() {
  if (!_modalId) return;
  const cnt = gc(_modalId);
  const have = cnt >= 1;
  const repeats = Math.max(0, cnt - 1);

  document.getElementById('modal-btn-have').className = 'toggle-btn' + (have ? ' active-have' : '');
  document.getElementById('modal-btn-miss').className = 'toggle-btn' + (!have ? ' active-miss' : '');

  const repSection = document.getElementById('modal-repeat-section');
  repSection.classList.toggle('disabled', !have);
  document.getElementById('modal-rep-val').textContent = repeats;
  document.getElementById('modal-rep-minus').disabled = repeats <= 0;
}

function modalSetHave(val) {
  if (!_modalId) return;
  state[_modalId] = val ? (gc(_modalId) < 1 ? 1 : gc(_modalId)) : 0;
  _afterModalChange();
}

function modalChangeRep(delta) {
  if (!_modalId) return;
  state[_modalId] = Math.max(1, gc(_modalId) + delta);
  _afterModalChange();
}

function _afterModalChange() {
  renderModalState();
  updateStickerEl(_modalId);
  updateCountryProgress(COUNTRY_BY_ID[_modalId]);
  updateHeader();
  save();
  if (navigator.vibrate) navigator.vibrate(20);
}

function closeModal(e) {
  if (!e || e.target === document.getElementById('sticker-modal')) {
    document.getElementById('sticker-modal').classList.remove('open');
    _modalId = null;
  }
}

// ── SUMMARY ───────────────────────────────────────────────────
function renderSummary() {
  const h = haveN(), m = missN(), r = repN(), pct = Math.round(h / TOTAL * 100);
  const comp = COUNTRIES.filter(c => stickerIds(c).every(id => gc(id) >= 1)).length;
  document.getElementById('s-pct').textContent = pct + '%';
  document.getElementById('s-have').textContent = h;
  document.getElementById('s-miss').textContent = m;
  document.getElementById('s-rep').textContent = r;
  document.getElementById('s-comp').textContent = comp;
  const prog = document.getElementById('summary-prog');
  prog.innerHTML = '';
  const frag = document.createDocumentFragment();
  [...COUNTRIES].sort((a, b) => {
    const pa = stickerIds(a).filter(id => gc(id) >= 1).length / stickerIds(a).length;
    const pb = stickerIds(b).filter(id => gc(id) >= 1).length / stickerIds(b).length;
    return pb - pa;
  }).forEach(c => {
    const ids = stickerIds(c);
    const total = ids.length;
    const hv = ids.filter(id => gc(id) >= 1).length;
    const pt = Math.round(hv / total * 100);
    const done = hv === total;
    const row = document.createElement('div');
    row.className = 'cprow';
    row.innerHTML = `
      <span class="cpname">${c.name}</span>
      <div class="cpbar"><div class="cpbar-fill${done ? ' done' : ''}" style="width:${pt}%"></div></div>
      <span class="cpnum">${hv}/${total}</span>
    `;
    frag.appendChild(row);
  });
  prog.appendChild(frag);
}

// ── EXPORT / SHARE ────────────────────────────────────────────
function copyShareLink() {
  navigator.clipboard.writeText(location.href).then(() => {
    toast('🔗 Link copiado!');
  }).catch(() => {
    // Fallback para browsers sem clipboard API
    prompt('Copie o link:', location.href);
  });
}

function copyMissingText() {
  const lines = ['❓ *Figurinhas que faltam — Copa 2026*', ''];
  COUNTRIES.forEach(c => {
    const miss = stickerIds(c).filter(id => gc(id) === 0);
    if (!miss.length) return;
    // Mostra só os números, não o código repetido
    const nums = miss.map(id => id.replace(c.code, '')).join(', ');
    lines.push(`*${c.name}* (${c.code}): ${nums}`);
  });
  const total = missN();
  lines.push('', `Total: ${total} figurinha${total !== 1 ? 's' : ''} faltando`);
  _copyText(lines.join('\n'), `❓ Lista de faltando copiada (${total})`);
}

function copyRepeatsText() {
  const lines = ['🔄 *Figurinhas repetidas — Copa 2026*', ''];
  COUNTRIES.forEach(c => {
    const reps = stickerIds(c).filter(id => gc(id) >= 2);
    if (!reps.length) return;
    const parts = reps.map(id => {
      const n = id.replace(c.code, '');
      const x = gc(id) - 1;
      return x > 1 ? `${n} (×${x})` : n;
    }).join(', ');
    lines.push(`*${c.name}* (${c.code}): ${parts}`);
  });
  const total = repN();
  lines.push('', `Total: ${total} repetida${total !== 1 ? 's' : ''}`);
  _copyText(lines.join('\n'), `🔄 Lista de repetidas copiada (${total})`);
}

function _copyText(text, successMsg) {
  navigator.clipboard.writeText(text).then(() => {
    toast(successMsg);
  }).catch(() => {
    prompt('Copie o texto:', text);
  });
}

// ── NAV ───────────────────────────────────────────────────────
function showPanel(name, btn) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('panel-' + name).classList.add('active');
  if (btn) btn.classList.add('active');
  document.getElementById('scroll-area').scrollTop = 0;
  if (name === 'summary') renderSummary();
}

// ── TOAST ─────────────────────────────────────────────────────
let _toastTimer = null;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ── RESET ─────────────────────────────────────────────────────
function resetAll() {
  if (!guardEdit()) return;
  requirePassword('Resetar tudo', 'Confirme a senha para apagar todos os dados', () => {
    if (!confirm('Apagar tudo? Esta ação não pode ser desfeita.')) return;
    state = {}; save(); renderAll(); toast('🗑️ Resetado');
  });
}

// ── LIMPAR REPETIDAS ──────────────────────────────────────────
// Mantém 1 de cada figurinha que você tem, removendo apenas as extras.
function clearRepeats() {
  if (!guardEdit()) return;
  const total = repN();
  if (total === 0) { toast('Nenhuma repetida para limpar'); return; }
  requirePassword('Limpar repetidas', `Confirme a senha para remover ${total} repetida${total !== 1 ? 's' : ''}`, () => {
    if (!confirm(`Remover ${total} repetida${total !== 1 ? 's' : ''}? As figurinhas que você tem serão mantidas.`)) return;
    for (const id in state) {
      if (state[id] > 1) state[id] = 1;
    }
    save(); renderAll(); toast('♻️ Repetidas limpas');
  });
}

// ── INIT ──────────────────────────────────────────────────────
load().then(() => {
  renderAll();
  if (isAuthenticated()) {
    activateEditMode();
  } else {
    activateViewMode();
  }
});
