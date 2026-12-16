/* Jogo de conversação, moedas e avatar do app Inglês do Kleber.
   Depende de window.APP (exposto pelo index.html). */
(() => {
const A = window.APP; if (!A) return;
const $ = id => document.getElementById(id), esc = A.esc;
const SB_URL = 'https://kaxtlbucpmbemdjwrsmo.supabase.co', SBK = 'sb_publishable_NSNrGwfPpAvh2Jnn2buF3A_1c476c4A';
const FN = SB_URL + '/functions/v1/ingles-conversa';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtheHRsYnVjcG1iZW1kandyc21vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM2MzM2NTQsImV4cCI6MjEwOTIwOTY1NH0.IQKF9_om_VzXOisFVaoAiIJEOPhGVmg0UgRlN99iUl0';
const S = () => A.S;

/* ---------------- avatar ---------------- */
const SK = ['#ffdbac', '#f1c27d', '#c68642', '#8d5524'];
const HC = '#2b1d14';
const IT = [ // id, slot, nome, preço, svg (S = pele)
 ['curto','hair','Curto',0,`<path d="M38 46C37 22 83 22 82 46C79 34 68 30 60 30C51 30 41 34 38 46Z" fill="${HC}"/>`],
 ['careca','hair','Careca',0,''],
 ['topete','hair','Topete',40,`<path d="M38 44C36 22 70 12 84 36C79 30 69 25 59 29C49 31 42 36 38 44Z" fill="${HC}"/><path d="M48 28C54 10 78 12 82 28C74 20 60 20 48 28Z" fill="${HC}"/>`],
 ['cacheado','hair','Cacheado',60,`<g fill="${HC}"><circle cx="41" cy="38" r="8"/><circle cx="48" cy="29" r="8"/><circle cx="59" cy="25" r="9"/><circle cx="71" cy="29" r="8"/><circle cx="79" cy="38" r="8"/></g>`],
 ['longo','hair','Longo',70,`<path d="M36 52C33 18 87 18 84 52L87 80L76 74L78 44C70 33 50 33 42 44L44 74L33 80Z" fill="${HC}"/>`],
 ['nada','face','Sem barba',0,''],
 ['barba','face','Barba',50,`<path d="M39 50C40 76 80 76 81 50C78 66 70 70 60 70C50 70 42 66 39 50Z" fill="${HC}"/>`],
 ['bigode','face','Bigode',40,`<path d="M49 59C53 54 58 56 60 57C62 56 67 54 71 59C66 58 62 59 60 60C58 59 54 58 49 59Z" fill="${HC}"/>`],
 ['camiseta','shirt','Camiseta',0,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#0a8f87"/>'],
 ['polo','shirt','Polo',40,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#e5484d"/><path d="M50 80L60 92L70 80Z" fill="#fff"/><path d="M60 92V104" stroke="#fff" stroke-width="2"/>'],
 ['social','shirt','Camisa social',50,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#7fa6ff"/><path d="M48 80L60 96L72 80L66 78L60 86L54 78Z" fill="#fff"/><path d="M60 96V120" stroke="#5b82d6" stroke-width="2"/>'],
 ['colete','shirt','Colete de obra',80,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#9fb2bb"/><path d="M30 120C31 98 40 86 52 82L56 120ZM90 120C89 98 80 86 68 82L64 120Z" fill="#ff7a1a"/><path d="M32 104H55M65 104H88" stroke="#e8f05a" stroke-width="5"/>'],
 ['havaiana','shirt','Camisa florida',100,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#d9467a"/><g fill="#ffd166"><circle cx="38" cy="100" r="5"/><circle cx="62" cy="108" r="5"/><circle cx="84" cy="98" r="5"/><circle cx="50" cy="88" r="3"/></g><path d="M50 80L60 94L70 80Z" fill="#a8305c"/>'],
 ['terno','shirt','Terno',150,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#1d2b33"/><path d="M50 80L60 120L70 80Z" fill="#fff"/><path d="M57 86L60 82L63 86L61 106L60 110L59 106Z" fill="#e5484d"/>'],
 ['semchapeu','hat','Sem chapéu',0,''],
 ['bone','hat','Boné',40,'<path d="M37 40C37 18 83 18 83 40Z" fill="#3b6fe0"/><path d="M80 37L104 41L80 43Z" fill="#2a52ad"/>'],
 ['capacete','hat','Capacete de obra',60,'<path d="M36 40C36 16 84 16 84 40Z" fill="#ffb020"/><rect x="30" y="37" width="60" height="7" rx="3" fill="#e09400"/><rect x="57" y="18" width="6" height="18" rx="2" fill="#e09400"/>'],
 ['panama','hat','Chapéu panamá',90,'<ellipse cx="60" cy="36" rx="36" ry="7" fill="#e8d3a2"/><path d="M42 36C42 18 78 18 78 36Z" fill="#e8d3a2"/><rect x="42" y="29" width="36" height="5" fill="#1d2b33"/>'],
 ['coroa','hat','Coroa',500,'<path d="M40 32L43 12L52 24L60 8L68 24L77 12L80 32Z" fill="#ffc83d" stroke="#c98a00" stroke-width="2"/><circle cx="60" cy="22" r="3" fill="#e5484d"/>'],
 ['semoculos','glasses','Sem óculos',0,''],
 ['redondo','glasses','Óculos redondos',50,'<g fill="none" stroke="#1d2b33" stroke-width="2.5"><circle cx="51" cy="48" r="7"/><circle cx="69" cy="48" r="7"/><path d="M58 48H62"/></g>'],
 ['escuro','glasses','Óculos escuros',70,'<g fill="#1d2b33"><rect x="42" y="43" width="16" height="10" rx="4"/><rect x="62" y="43" width="16" height="10" rx="4"/></g><path d="M58 47H62" stroke="#1d2b33" stroke-width="2.5"/>'],
 ['semitem','acc','Mãos livres',0,''],
 ['cafe','acc','Café',30,'<path d="M84 96H100V110A6 6 0 0 1 94 116H90A6 6 0 0 1 84 110Z" fill="#fff" stroke="#8b5a2b" stroke-width="2"/><path d="M100 100H103A4 4 0 0 1 103 108H100" fill="none" stroke="#8b5a2b" stroke-width="2"/>'],
 ['prancheta','acc','Prancheta',40,'<rect x="80" y="86" width="26" height="32" rx="3" fill="#8b5a2b"/><rect x="83" y="91" width="20" height="24" fill="#fff"/><path d="M86 97H100M86 102H100M86 107H96" stroke="#9fb2bb" stroke-width="2"/>'],
 ['rolo','acc','Rolo de planta',60,'<rect x="76" y="92" width="34" height="11" rx="5" fill="#3b6fe0" transform="rotate(-30 93 97)"/><ellipse cx="106" cy="88" rx="3" ry="5" fill="#7fa6ff" transform="rotate(-30 106 88)"/>'],
 ['notebook','acc','Notebook',90,'<rect x="38" y="100" width="44" height="16" rx="2" fill="#4b5a63"/><rect x="32" y="114" width="56" height="5" rx="2" fill="#9fb2bb"/><circle cx="60" cy="108" r="3" fill="#cfd8dc"/>'],
 ['trofeu','acc','Troféu',300,'<path d="M84 90H104V98A10 10 0 0 1 84 98Z" fill="#ffc83d"/><rect x="91" y="106" width="6" height="6" fill="#ffc83d"/><rect x="86" y="112" width="16" height="5" rx="2" fill="#c98a00"/>'],
 ['m','body','Masculino',0,''],
 ['f','body','Feminino',0,''],
 ['baguncado','hair','Bagunçado',30,`<path d="M37 46C34 18 86 18 83 46L78 30L72 38L66 24L58 34L52 22L46 36L40 30Z" fill="${HC}"/>`],
 ['bob','hair','Chanel',50,`<path d="M35 64C30 20 90 20 85 64L76 64L78 42C70 34 50 34 42 42L44 64Z" fill="${HC}"/>`],
 ['coque','hair','Coque',50,`<circle cx="60" cy="20" r="10" fill="${HC}"/><path d="M38 46C37 22 83 22 82 46C79 34 68 30 60 30C51 30 41 34 38 46Z" fill="${HC}"/>`],
 ['barbinha','face','Barba rala',30,`<path d="M42 56C44 72 76 72 78 56C74 66 68 68 60 68C52 68 46 66 42 56Z" fill="${HC}" opacity=".55"/>`],
 ['moletom','shirt','Moletom',40,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#6f8f4f"/><path d="M60 84V100" stroke="#fff" stroke-width="2"/>'],
 ['jaqueta','shirt','Jaqueta com capuz',70,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#5f7346"/><path d="M52 81L60 120L68 81Z" fill="#9aa0a6"/>'],
 ['jeans','shirt','Jaqueta jeans',80,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#5f86b0"/><path d="M52 81L60 120L68 81Z" fill="#ece4d4"/>'],
 ['suéter','shirt','Suéter tricô',60,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#e9dfc9"/><path d="M48 88V120M60 86V120M72 88V120" stroke="#d2c6ab" stroke-width="3"/>'],
 ['cardigan','shirt','Cardigã',70,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#6f9180"/><path d="M52 81L60 120L68 81Z" fill="#efe3c8"/>'],
 ['colete_la','shirt','Colete de lã',70,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#7d6a3a"/><path d="M52 81L60 120L68 81Z" fill="#efe6d2"/>'],
 ['puffer','shirt','Colete acolchoado',90,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#d9692e"/><path d="M26 100H94M22 112H98" stroke="#b5551f" stroke-width="3"/>'],
 ['parka','shirt','Parka',100,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#6b8a3a"/><path d="M52 81L60 120L68 81Z" fill="#a8432c"/>'],
 ['sobretudo','shirt','Sobretudo',130,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#c8ad80"/><path d="M52 81L60 120L68 81Z" fill="#2b2f36"/>'],
 ['capa','shirt','Capa de chuva',110,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#e8c43a"/><path d="M60 82V120" stroke="#b8961f" stroke-width="2"/>'],
 ['avental','shirt','Avental de barista',90,'<path d="M18 120C20 92 38 80 60 80C82 80 100 92 102 120Z" fill="#d8d2c6"/><rect x="44" y="88" width="32" height="32" fill="#6b4a35"/>'],
 ['calca','bottom','Calça jeans',0,''],
 ['bermuda','bottom','Bermuda',30,''],
 ['saia','bottom','Saia pregueada',50,''],
 ['tenis','shoes','Tênis claro',0,''],
 ['escuro','shoes','Tênis escuro',20,''],
 ['bota','shoes','Bota',60,''],
 ['gorro','hat','Gorro',40,'<path d="M37 42C37 14 83 14 83 42Z" fill="#4f6b3a"/><rect x="35" y="36" width="50" height="8" rx="3" fill="#3f5a2e"/>'],
 ['boina','hat','Boina',60,'<path d="M36 36C38 20 82 20 86 34L94 38L36 40Z" fill="#6b6a66"/>'],
 ['quadrado','glasses','Óculos quadrados',50,'<g fill="none" stroke="#1d2b33" stroke-width="2.5"><rect x="43" y="42" width="14" height="11" rx="2"/><rect x="63" y="42" width="14" height="11" rx="2"/><path d="M57 47H63"/></g>'],
 ['mochila','acc','Mochila',60,'<path d="M30 92C32 84 38 82 42 84L42 120H30Z" fill="#e0a83a"/>'],
 ['ecobag','acc','Ecobag',30,'<rect x="82" y="96" width="24" height="22" rx="2" fill="#ece4d2"/><path d="M86 96L92 82M102 96L96 82" stroke="#d6ccb6" stroke-width="2"/>'],
 ['cachecol','acc','Cachecol',40,'<path d="M44 78H76V86H44ZM48 86H58V110H48Z" fill="#4f7a3a"/>'],
 ['fones','acc','Fones de ouvido',50,'<path d="M42 82A18 10 0 0 0 78 82" stroke="#3a3d42" stroke-width="4" fill="none"/><circle cx="42" cy="82" r="5" fill="#2b2d31"/><circle cx="78" cy="82" r="5" fill="#2b2d31"/>'],
 ['skate','acc','Skate',80,'<rect x="96" y="70" width="10" height="48" rx="5" fill="#2b2d31"/><rect x="97" y="72" width="8" height="44" rx="4" fill="#c65a3a"/>'],
 ['escritorio','bg','Escritório',0,'<rect width="120" height="120" fill="#e8f1f2"/><rect x="8" y="12" width="30" height="34" fill="#bfe6f5" stroke="#fff" stroke-width="3"/><rect x="96" y="70" width="14" height="16" fill="#8b5a2b"/><circle cx="103" cy="62" r="10" fill="#2fb344"/>'],
 ['obra','bg','Canteiro de obra',80,'<rect width="120" height="120" fill="#cdeefa"/><rect y="96" width="120" height="24" fill="#d9b98a"/><path d="M12 96V14H16V96ZM8 16H70V20H8Z" fill="#ffb020"/><path d="M60 20V40" stroke="#1d2b33"/><rect x="54" y="40" width="12" height="7" fill="#9fb2bb"/>'],
 ['aeroporto','bg','Aeroporto',100,'<rect width="120" height="120" fill="#9fd6ff"/><circle cx="20" cy="22" r="8" fill="#fff"/><circle cx="30" cy="22" r="6" fill="#fff"/><path d="M118 26C118 24 116 23 114 23H104L96 12H92L96 23H86L83 19H80L82 26L80 33H83L86 29H96L92 40H96L104 29H114C116 29 118 28 118 26Z" fill="#fff"/>'],
 ['praia','bg','Praia',120,'<rect width="120" height="120" fill="#ffd9a8"/><circle cx="96" cy="24" r="12" fill="#ffb020"/><rect y="70" width="120" height="22" fill="#3fb6e8"/><rect y="92" width="120" height="28" fill="#f4dca5"/>'],
 ['londres','bg','Londres',200,'<rect width="120" height="120" fill="#c9d3d8"/><rect x="8" y="30" width="18" height="90" fill="#8a7356"/><path d="M8 30L17 10L26 30Z" fill="#5d4c38"/><circle cx="17" cy="42" r="6" fill="#fff"/><rect x="96" y="70" width="18" height="30" rx="3" fill="#e5484d"/>'],
 ['novayork','bg','Nova York',250,'<rect width="120" height="120" fill="#ffb38a"/><g fill="#3d4a7a"><rect x="0" y="60" width="16" height="60"/><rect x="18" y="36" width="14" height="84"/><rect x="88" y="48" width="14" height="72"/><rect x="104" y="30" width="16" height="90"/><path d="M25 36L25 18L27 36Z"/></g>']];
const SLOTS = [['body','Corpo'],['skin','Pele'],['hair','Cabelo'],['hairc','Cor do cabelo'],['face','Rosto'],['shirt','Roupa'],['bottom','Calça/saia'],['shoes','Calçado'],['hat','Chapéu'],['glasses','Óculos'],['acc','Item'],['bg','Fundo']];
const HCOL = ['#1c1410', '#4a2e1e', '#7a4a2a', '#a5532e', '#c9a066', '#bdbcb6'], HNOM = ['Preto', 'Castanho escuro', 'Castanho', 'Ruivo', 'Loiro', 'Grisalho'];
const DEF = {body:'m',skin:1,hair:'curto',hairc:1,face:'nada',shirt:'camiseta',bottom:'calca',shoes:'tenis',hat:'semchapeu',glasses:'semoculos',acc:'semitem',bg:'escritorio'};
const itm = id => IT.find(i => i[0] === id);
const avCfg = c => Object.assign({}, DEF, c || {});
function avatar(c, cls) {
  c = avCfg(c); const hcol = HCOL[c.hairc] || HC, g = s => ((itm(c[s]) || [])[4] || '').split(HC).join(hcol), sk = SK[c.skin] || SK[1];
  return `<svg class="${cls || 'av'}" viewBox="0 0 120 120" aria-hidden="true"><clipPath id="cp"><rect width="120" height="120" rx="20"/></clipPath><g clip-path="url(#cp)">${g('bg')}${g('shirt')}<rect x="52" y="64" width="16" height="18" fill="${sk}"/><circle cx="60" cy="48" r="22" fill="${sk}"/><circle cx="52" cy="48" r="2.6" fill="#1d2b33"/><circle cx="68" cy="48" r="2.6" fill="#1d2b33"/><path d="M53 57Q60 62 67 57" stroke="#1d2b33" stroke-width="2.2" fill="none" stroke-linecap="round"/>${g('face')}${g('hair')}${g('glasses')}${g('hat')}${g('acc')}</g></svg>`;
}
A.avatar = avatar;
function ensure() { const s = S(); if (s.coins == null) s.coins = s.xp || 0; s.owned = s.owned || []; s.av = avCfg(s.av); }
A.addCoins = n => { ensure(); S().coins += n; A.save(); hud(); };
function hud() { ensure(); const c = $('sCoins'); if (c) c.textContent = S().coins; const wc = $('wCoins'); if (wc) wc.textContent = S().coins; const m = $('miniAv'); if (m) m.innerHTML = avatar(S().av, 'mini'); }

/* ---------------- loja ---------------- */
let shopSlot = 'shirt', pend = null, ST = null, stLoading = false;
function shopFrame() {
  const v = $('shopV'); if ($('shopBody')) return v;
  v.innerHTML = `${glOK() ? '<div class="studio" id="studio"><div class="stLoad" id="stLoad">Montando teu avatar 3D...</div><div class="stBar" id="stBar"></div></div>' : '<div id="stFlat"></div>'}<div id="shopBody"></div>`;
  if (glOK() && !stLoading) { stLoading = true; import('./vitrine.js').then(m => m.studio($('studio'), {av: avCfg(S().av), onProgress: f => { const l = $('stLoad'); if (l) l.textContent = 'Montando teu avatar 3D... ' + Math.round(f * 100) + '%'; }}))
    .then(st => { ST = st; const l = $('stLoad'); if (l) l.remove(); shop(); }).catch(e => { console.error('vitrine', e && (e.stack || e)); stLoading = false; $('studio').outerHTML = '<div id="stFlat"></div>'; shop(); }); }
  return v;
}
function glOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
function shop() {
  ensure(); const s = S(); shopFrame();
  const list = shopSlot === 'skin' ? SK.map((_, i) => ({id: i, nome: 'Tom ' + (i + 1), p: 0, own: true, on: s.av.skin === i, cfg: Object.assign({}, s.av, {skin: i})}))
    : shopSlot === 'hairc' ? HCOL.map((_, i) => ({id: i, nome: HNOM[i], p: 0, own: true, on: s.av.hairc === i, cfg: Object.assign({}, s.av, {hairc: i})}))
    : IT.filter(i => i[1] === shopSlot).map(i => ({id: i[0], nome: i[2], p: i[3], own: !i[3] || s.owned.includes(i[0]), on: s.av[shopSlot] === i[0], cfg: Object.assign({}, s.av, {[shopSlot]: i[0]})}));
  const cur = pend ? pend.cfg : s.av;
  if (ST) ST.show(avCfg(cur)); else if ($('stFlat')) $('stFlat').innerHTML = `<div class="shopTop">${avatar(cur, 'big')}</div>`;
  const bar = $('stBar'); if (bar) bar.innerHTML = `<span class="pill"><span class="coin"></span><b>${s.coins}</b></span>${pend ? `<button class="pill buy" id="buy">Comprar por ${pend.p} <span class="coin"></span></button><button class="pill" id="cancel">Cancelar</button>` : `<span class="pill soft2">Arraste pra girar</span>`}`;
  $('shopBody').innerHTML = `${$('stFlat') ? `<p class="coinBig"><span class="coin"></span>${s.coins}</p>${pend ? `<button class="btn" id="buy">Comprar ${esc(pend.nome)} por ${pend.p}</button><button class="btn ghost" id="cancel">Cancelar</button>` : ''}` : ''}
  <div class="slots">${SLOTS.map(([k, n]) => `<button data-s="${k}" class="${k === shopSlot ? 'on' : ''}">${n}</button>`).join('')}</div>
  <div class="items">${list.map(x => `<button class="it${x.on ? ' on' : ''}${pend && String(pend.id) === String(x.id) ? ' try' : ''}" data-i="${x.id}"><span class="th">${ST ? '<i class="sk"></i>' : avatar(x.cfg, 'thumb')}</span><b>${esc(x.nome)}</b><span>${x.on ? 'Usando' : x.own ? 'Usar' : '<span class="coin"></span>' + x.p}</span></button>`).join('')}</div>
  <p class="soft" style="text-align:center;margin-top:14px">Ganhe moedas nas lições e nas conversas.</p>`;
  if (ST) list.forEach(x => ST.thumb(avCfg(x.cfg), shopSlot).then(u => { const el = document.querySelector(`.it[data-i="${x.id}"] .th`); if (el) el.innerHTML = `<img src="${u}" alt="">`; }));
  const v = $('shopV');
  v.querySelector('.slots').onclick = e => { const b = e.target.closest('button'); if (b) { shopSlot = b.dataset.s; pend = null; shop(); } };
  v.querySelector('.items').onclick = e => { const b = e.target.closest('.it'); if (!b) return; const x = list.find(y => String(y.id) === b.dataset.i);
    if (x.own) { s.av[shopSlot] = x.id; pend = null; A.save(); hud(); shop(); ST && ST.cheer(); return; }
    pend = x; shop(); if (s.coins < x.p) A.toast('Provando! Faltam ' + (x.p - s.coins) + ' moedas pra comprar.'); };
  const buy = $('buy'); if (buy) buy.onclick = () => { if (s.coins < pend.p) { A.toast('Faltam ' + (pend.p - s.coins) + ' moedas. Faz mais uma lição!'); return; } s.coins -= pend.p; s.owned.push(pend.id); s.av[shopSlot] = pend.id; A.toast(pend.nome + ' é teu!'); pend = null; A.save(); hud(); shop(); ST && ST.cheer(); A.beep && A.beep(true); };
  const cn = $('cancel'); if (cn) cn.onclick = () => { pend = null; shop(); };
}

/* ---------------- cenários ---------------- */
const SC = [
 {id:'obra',t:'Visita à obra',ico:'crane',nome:'Mr. Johnson',av:{skin:0,hair:'careca',face:'bigode',shirt:'social',hat:'capacete',bg:'obra'},
  ia:'Mr. Johnson, an American client visiting the construction site of his new house. He is friendly but worried about the deadline and wants a bigger kitchen.',
  eu:'the architect responsible for the house', ctx:'The house is in the structure phase. The client arrives at the site.',
  objEu:['Cumprimentar e se apresentar','Explicar em que etapa a obra está','Dar um prazo de entrega','Responder sobre a cozinha maior'],
  objIa:['Perguntar sobre o andamento','Perguntar quando fica pronto','Pedir uma cozinha maior','Perguntar quanto vai custar'], pal:['deadline','structure','kitchen','will']},
 {id:'hotel',t:'Check-in no hotel',ico:'bed',nome:'Emma',av:{skin:1,hair:'longo',shirt:'terno',bg:'londres'},
  ia:'Emma, a polite receptionist at a hotel in London', eu:'a guest arriving for a business trip', ctx:'Evening. The guest has a reservation for three nights.',
  objEu:['Dizer que tem uma reserva','Confirmar quantas noites','Perguntar o horário do café','Pedir a senha do Wi-Fi'],
  objIa:['Pedir o nome e o passaporte','Confirmar as noites','Explicar o café da manhã','Entregar a chave'], pal:['reservation','nights','breakfast','Wi-Fi']},
 {id:'restaurante',t:'Jantar em Nova York',ico:'menu',nome:'Mike',av:{skin:2,hair:'topete',shirt:'polo',bg:'novayork'},
  ia:'Mike, a cheerful waiter in a New York restaurant', eu:'a customer having dinner', ctx:'A busy restaurant. The customer just sat down.',
  objEu:['Pedir o cardápio','Pedir um prato e uma bebida','Perguntar sobre um ingrediente','Pedir a conta'],
  objIa:['Dar boas-vindas e oferecer bebida','Anotar o pedido','Recomendar um prato','Trazer a conta'], pal:['menu','I\'d like','without','check']},
 {id:'aeroporto',t:'Imigração no aeroporto',ico:'passport',nome:'Officer Davis',av:{skin:3,hair:'curto',shirt:'social',hat:'bone',bg:'aeroporto'},
  ia:'Officer Davis, a serious but fair immigration officer in the USA', eu:'a traveler arriving from Brazil', ctx:'Immigration desk at the airport.',
  objEu:['Cumprimentar e entregar o passaporte','Dizer o motivo da viagem','Dizer quanto tempo vai ficar','Dizer onde vai se hospedar'],
  objIa:['Pedir o passaporte','Perguntar o motivo da viagem','Perguntar quanto tempo fica','Perguntar onde vai ficar'], pal:['passport','business','week','hotel']},
 {id:'reuniao',t:'Negociação com cliente',ico:'handshake',nome:'Sarah',av:{skin:1,hair:'cacheado',shirt:'havaiana',glasses:'redondo',bg:'escritorio'},
  ia:'Sarah, a client who wants a beach house project. She has a limited budget and asks for a discount.', eu:'the architect presenting the proposal', ctx:'Meeting at the architecture office about the project fee.',
  objEu:['Apresentar a proposta','Explicar o que está incluso','Oferecer uma condição (If you...)','Fechar o acordo'],
  objIa:['Perguntar o preço','Pedir desconto','Perguntar o prazo','Aceitar ou recusar a proposta'], pal:['proposal','discount','if','deal']},
 {id:'apresentacao',t:'Apresentar um projeto',ico:'blueprint',nome:'Mr. Tanaka',av:{skin:0,hair:'careca',shirt:'terno',glasses:'escuro',bg:'novayork'},
  ia:'Mr. Tanaka, an investor who listens to a residential project pitch and asks direct questions', eu:'an architect presenting a residential building project', ctx:'A short pitch meeting with an investor.',
  objEu:['Apresentar o projeto e o local','Explicar uma escolha de projeto (because)','Falar de materiais (is made of)','Encerrar e se colocar à disposição'],
  objIa:['Perguntar onde fica','Perguntar por que tal escolha','Perguntar sobre custos','Agradecer e encerrar'], pal:['located','because','made of','sum up']}];
const lvl = () => { const d = Object.keys(S().done || {}).length; return d >= 24 ? 'B1' : d >= 12 ? 'A2+ (towards B1)' : 'A2'; };

/* ---------------- voz ---------------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, recOn = false;
function mic(btn, inp, done) {
  if (!SR) { inp.focus(); A.toast(A.NODICT); return; }
  if (recOn && rec) { rec.stop(); return; }
  let base = inp.value ? inp.value + ' ' : '';
  rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true;
  rec.onresult = e => { let f = '', p = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; e.results[i].isFinal ? f += t : p += t; } if (f) base += f + ' '; inp.value = base + p; };
  rec.onend = () => { recOn = false; btn.classList.remove('on'); if (inp.value.trim() && done) done(); };
  rec.onerror = e => { if (e.error === 'not-allowed') A.toast(A.NODICT); };
  try { rec.start(); recOn = true; btn.classList.add('on'); } catch (e) {}
}
const VOX = {};
function speak(t, who) {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
  if (who && !(who in VOX)) VOX[who] = Object.keys(VOX).length;
  const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US';
  if (vs.length) u.voice = vs[(VOX[who] || 0) % vs.length];
  u.pitch = who ? [1, 1.2, .85, 1.05, .95, 1.15][(VOX[who] || 0) % 6] : 1; u.rate = .95;
  if (W && G && G.world && who && who !== 'eu') { u.onstart = () => W.talk('npc', true); u.onend = u.onerror = () => W.talk('npc', false); }
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

/* ---------------- IA ---------------- */
async function ia(body) {
  const r = await fetch(FN, {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + ANON}, body: JSON.stringify(Object.assign({codigo: A.code, nivel: lvl()}, body))});
  const d = await r.json().catch(() => ({erro: 'rede'}));
  if (d.erro) throw new Error(d.erro);
  return d;
}
const errMsg = e => ({sem_chave: 'O mediador ainda não está ligado: falta configurar a chave da IA no Supabase.', limite: 'Limite diário de conversa atingido. Volta amanhã!'}[e.message] || 'Falha de conexão com o mediador. Tenta de novo.');
const icoSvg = k => A.pic ? A.pic(k) : '';

/* ---------------- mundo 3D ---------------- */
let W = null, wLoading = false;
const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
function shell() { if ($('gpanel')) return; $('gameV').innerHTML = '<div id="world" class="world hide"><div id="worldCv"></div><div class="whud"><span class="pill"><span class="coin"></span><b id="wCoins">0</b></span><button class="pill" id="wFriends">Jogar com amigos</button><button class="pill" id="wList">Lista</button></div><div class="whint" id="whint">Toque no chão pra andar. Toque num personagem pra conversar.</div><div id="worldUI"></div></div><div id="gpanel"></div>'; }
function worldErr(msg) {
  const h = $('whint'); if (!h) return; h.classList.remove('hide'); h.style.pointerEvents = 'auto';
  h.innerHTML = `A cidade não abriu (${esc(String(msg || 'erro desconhecido').slice(0, 120))}).<br><button class="pill" id="wRetry" style="margin:8px auto 0">Tentar de novo</button> <button class="pill" id="wList2" style="margin:8px auto 0">Ver lista</button>`;
  $('wRetry').onclick = () => location.reload(); $('wList2').onclick = () => listHome();
}
function panel() { shell(); $('world').classList.add('hide'); const p = $('gpanel'); p.classList.remove('hide'); return p; }
function world() {
  shell(); $('gpanel').classList.add('hide'); $('world').classList.remove('hide'); $('wCoins').textContent = S().coins;
  $('wFriends').onclick = () => live(null); $('wList').onclick = () => listHome();
  if (W) { W.refresh(); return; }
  if (wLoading) return; wLoading = true;
  import('./cidade.js').then(m => {
    $('whint').textContent = 'Carregando a cidade...';
    return m.init($('worldCv'), {onLost: () => worldErr('o celular liberou a memória de vídeo'), scenarios: SC, getAv: () => avCfg(S().av), onProgress: f => { $('whint').textContent = 'Carregando a cidade... ' + Math.round(f * 100) + '%'; }, onTalk: c => { $('whint').classList.add('hide'); solo(c, true); }});
  }).then(w => { W = w; A.W = W; $('whint').textContent = 'Toque no chão pra andar. Toque num personagem pra conversar.'; Object.keys(S().conv || {}).forEach(id => W.setDone(id)); }).catch(e => { console.error('cidade', e && (e.stack || e.message || e)); wLoading = false; worldErr(e && (e.message || String(e))); });
}

/* ---------------- tela inicial do jogo ---------------- */
function home() { ensure(); stopLive(); G = null; if (gl) world(); else listHome(); }
function listHome() {
  ensure(); stopLive(); G = null;
  panel().innerHTML = `<div class="ghead ghero"><img src="arte/rapaz.webp" alt=""><div><h2>Conversar</h2><p class="soft">Fale com personagens ou jogue com amigos. O mediador sugere frases e corrige no caminho.</p></div></div>
  <div class="live"><div><b>Jogar com amigos</b><span>Cada um no seu celular, mesma sala</span></div><button class="btn" id="mk">Criar sala</button><div class="join"><input id="jc" maxlength="4" placeholder="CÓDIGO" autocapitalize="characters" autocomplete="off"><button class="btn" id="jn">Entrar</button></div></div>
  ${gl ? '<button class="btn ghost" id="toCity">Voltar pra cidade</button>' : ''}<h3 class="sub">Treinar sozinho</h3>
  <div class="scs">${SC.map(c => `<button class="sc" data-id="${c.id}" style="--img:url(cenas/${c.id}.webp)">${avatar(c.av, 'scav')}<div><b>${esc(c.t)}</b><span>${esc(c.nome)} · até 30 moedas</span></div>${icoSvg(c.ico)}</button>`).join('')}</div>`;
  panel().querySelector('.scs').onclick = e => { const b = e.target.closest('.sc'); if (b) solo(SC.find(c => c.id === b.dataset.id)); };
  $('mk').onclick = () => live(null); if ($('toCity')) $('toCity').onclick = () => world();
  $('jn').onclick = () => { const c = $('jc').value.trim().toUpperCase(); if (!/^[A-Z]{4}$/.test(c)) { A.toast('O código tem 4 letras.'); return; } live(c); };
}

/* ---------------- chat (compartilhado) ---------------- */
function chatShell(title, sub, goals) {
  panel().innerHTML = `<div class="chat"><div class="ctop"><button class="x" id="cx" aria-label="Sair">×</button><div><b>${esc(title)}</b><span id="csub">${sub}</span></div><button class="end" id="cend">Encerrar</button></div>
  <div class="goals" id="goals">${goals}</div><div class="msgs" id="msgs"></div><div class="tips hide" id="tips"></div>
  <div class="cin"><button class="help" id="help">Me ajuda</button><textarea id="cinp" rows="1" placeholder="Fale ou escreva em inglês" autocapitalize="off" autocomplete="off"></textarea><button class="cmic" id="cmic" aria-label="Falar"><svg viewBox="0 0 24 24"><path fill="#fff" d="M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1a7 7 0 0 0 6-6.9z"/></svg></button><button class="csend" id="csend" aria-label="Enviar">➤</button></div></div>`;
  const inp = $('cinp'); inp.oninput = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 110) + 'px'; };
  inp.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('csend').click(); } };
  $('cmic').onclick = () => mic($('cmic'), inp);
}
function goalsHtml(list, done) { return list.map((g, i) => `<span class="${done.has(i) ? 'ok' : ''}">${done.has(i) ? '✓' : '○'} ${esc(g)}</span>`).join(''); }
function bubble(m) {
  const me = m.mine, d = document.createElement('div'); d.className = 'msg' + (me ? ' me' : ''); d.id = 'm' + m.id;
  d.innerHTML = `${me ? '' : avatar(m.av, 'mav')}<div class="bw">${m.name ? `<small>${esc(m.name)}</small>` : ''}<div class="bb">${esc(m.t)}</div><div class="bt"><button data-a="say">Ouvir</button>${m.pt ? '<button data-a="pt">Tradução</button>' : ''}</div><div class="ptx hide">${esc(m.pt || '')}</div><div class="fix"></div></div>`;
  d.querySelector('.bt').onclick = e => { const a = e.target.dataset.a; if (a === 'say') speak(m.t, m.name || 'eu'); if (a === 'pt') d.querySelector('.ptx').classList.toggle('hide'); };
  $('msgs').appendChild(d); d.scrollIntoView({behavior: 'smooth', block: 'end'}); return d;
}
function fix(id, c) { const el = document.querySelector('#m' + id + ' .fix'); if (!el || !c || !c.better) return; el.innerHTML = `<div class="corr"><b>Melhor assim:</b> ${esc(c.better)}<br><span>${esc(c.why_pt || '')}</span></div>`; el.scrollIntoView({behavior: 'smooth', block: 'end'}); }
function typing(on) { let t = $('typing'); if (on && !t) { t = document.createElement('div'); t.id = 'typing'; t.className = 'typing'; t.innerHTML = '<i></i><i></i><i></i>'; $('msgs').appendChild(t); t.scrollIntoView({block: 'end'}); } if (!on && t) t.remove(); }
function tips(sug, pt, title) {
  const el = $('tips'); if (!sug || !sug.length) { el.classList.add('hide'); return; }
  el.innerHTML = `<small>${title || 'Dicas do mediador'} · toque pra usar</small>` + sug.slice(0, 3).map((s, i) => `<button data-i="${i}"><b>${esc(s)}</b>${pt && pt[i] ? `<span>${esc(pt[i])}</span>` : ''}</button>`).join('');
  el.classList.remove('hide');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = sug[+b.dataset.i]; $('cinp').value = s; speak(s); el.classList.add('hide'); $('cinp').focus(); };
}
let mid = 0;

/* ---------------- modo solo ---------------- */
let G = null;
function solo(c, inWorld) {
  G = {c, hist: [], done: new Set(), turns: 0, busy: false, sug: null, pt: null, world: !!inWorld};
  (inWorld ? $('worldUI') : panel()).innerHTML = `<div class="scene${inWorld ? ' inworld' : ''}"><div class="sfill" ${inWorld ? '' : `style="background-image:url(cenas/${c.id}.webp)"`}><div class="stop"><button class="x" id="cx" aria-label="Sair">×</button><div class="sbar"><i id="sbar"></i></div><button class="end" id="cend">Encerrar</button></div>
  <div class="goals" id="goals">${goalsHtml(c.objEu, G.done)}</div></div>
  <div class="dlg"><span class="tag">${esc(c.nome)}</span><div id="said"></div><p class="line" id="line"></p><p class="lpt" id="lpt"></p><div class="lbt"><button id="lsay">Ouvir de novo</button><button id="lslow">Devagar</button><button id="lpb">Tradução</button></div>
  <div class="ops" id="ops"></div>
  <div class="cin"><textarea id="cinp" rows="1" placeholder="Ou fale do teu jeito" autocapitalize="off" autocomplete="off"></textarea><button class="cmic" id="cmic" aria-label="Falar"><svg viewBox="0 0 24 24"><path fill="#fff" d="M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1a7 7 0 0 0 6-6.9z"/></svg></button><button class="csend" id="csend" aria-label="Enviar">➤</button></div></div></div>`;
  const inp = $('cinp'); inp.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); soloSend(); } };
  $('cmic').onclick = () => mic($('cmic'), inp, soloSend);
  $('csend').onclick = () => soloSend();
  $('cx').onclick = soloExit; $('cend').onclick = soloEnd;
  $('lsay').onclick = () => speak($('line').textContent, c.nome);
  $('lslow').onclick = () => { speak($('line').textContent, c.nome); try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance($('line').textContent); u.lang = 'en-US'; u.rate = .7; speechSynthesis.speak(u); } catch (e) {} };
  $('lpb').onclick = () => $('lpt').classList.toggle('show');
  $('ops').onclick = e => { const b = e.target.closest('button'); if (b && !G.busy) soloSend(G.sug[+b.dataset.i]); };
  soloTurn();
}
function soloExit() { const w = G && G.world; if (w) { $('worldUI').innerHTML = ''; W && W.endTalk(); speechSynthesis.cancel(); G = null; } else home(); }
function dots(on) { const l = $('line'); if (on) { l.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; $('lpt').textContent = ''; $('ops').innerHTML = ''; } }
async function soloTurn() {
  G.busy = true; dots(true);
  try {
    const r = await ia({modo: 'turno', cenario: G.c, hist: G.hist});
    const last = G.hist[G.hist.length - 1];
    const c = r.correction && last && last.q === 'eu' ? r.correction : null;
    $('said').innerHTML = last && last.q === 'eu' ? `<div class="saidl${c ? ' bad' : ''}"><b>Tu:</b> ${esc(last.t)}${c ? `<div class="corr"><b>Melhor assim:</b> ${esc(c.better)}<br><span>${esc(c.why_pt || '')}</span></div>` : ' <span class="okk">✓</span>'}</div>` : '';
    const t = r.reply || '...'; G.hist.push({q: 'ia', t});
    if (W && G.world && last && last.q === 'eu') W.react(!c);
    $('line').textContent = t; $('lpt').textContent = r.reply_pt || ''; $('lpt').classList.remove('show');
    speak(t, G.c.nome);
    G.sug = (r.suggestions || []).slice(0, 3); G.pt = r.suggestions_pt || [];
    $('ops').innerHTML = G.sug.map((s, i) => `<button data-i="${i}"><b>${esc(s)}</b>${G.pt[i] ? `<span>${esc(G.pt[i])}</span>` : ''}</button>`).join('');
    (r.goals_done || []).forEach(i => { if (i >= 0 && i < G.c.objEu.length) G.done.add(+i); });
    $('goals').innerHTML = goalsHtml(G.c.objEu, G.done); $('sbar').style.width = (G.done.size / G.c.objEu.length * 100) + '%';
    if (G.done.size === G.c.objEu.length) A.toast('Objetivos completos! Toca em Encerrar pra ver tua nota.');
  } catch (e) { $('line').textContent = errMsg(e); }
  G.busy = false;
}
function soloSend(txt) {
  if (!G || G.busy) return; const inp = $('cinp'), t = (typeof txt === 'string' ? txt : inp.value).trim(); if (!t) return;
  if (recOn && rec) rec.stop();
  inp.value = ''; G.hist.push({q: 'eu', t}); G.turns++; if (W && G.world) W.talk('me', true, 1.6);
  $('said').innerHTML = `<div class="saidl"><b>Tu:</b> ${esc(t)}</div>`;
  if (G.turns >= 14) { soloEnd(); return; }
  soloTurn();
}
async function soloEnd() {
  if (!G) return; if (!G.hist.some(h => h.q === 'eu')) { home(); return; }
  G.busy = true; dots(true);
  let r = {score: 60, feedback_pt: 'Boa conversa!', practice: []};
  try { r = await ia({modo: 'fim', cenario: G.c, hist: G.hist}); } catch (e) {}
  const sc = Math.max(0, Math.min(100, +r.score || 0)), coins = 10 + Math.round(sc / 5) + G.done.size * 2;
  A.addCoins(Math.min(coins, 38)); A.markDay && A.markDay();
  const s0 = S(); s0.conv = s0.conv || {}; s0.conv[G.c.id] = Math.max(s0.conv[G.c.id] || 0, sc); A.save(); W && W.setDone(G.c.id);
  const cc = G.c, wd = G.world;
  result(`${sc}`, 'pontos', coins, r.feedback_pt, r.focus_pt, r.practice, () => solo(cc, wd), wd);
}
function result(big, label, coins, fb, focus, practice, again, inWorld) {
  (inWorld ? $('worldUI') : panel()).innerHTML = `<div class="res${inWorld ? ' inworld' : ''}">${avatar(S().av, 'big')}<h2>${esc(big)} <small>${label}</small></h2><p class="coinBig">+${coins} <span class="coin"></span></p>
  ${fb ? `<p>${esc(fb)}</p>` : ''}${focus ? `<p class="soft"><b>Pra treinar:</b> ${esc(focus)}</p>` : ''}
  ${(practice || []).length ? `<div class="prac">${practice.map(p => `<button>${esc(p)}</button>`).join('')}</div>` : ''}
  <button class="btn" id="again">Jogar de novo</button><button class="btn ghost" id="back">${inWorld ? 'Continuar explorando' : 'Voltar'}</button></div>`;
  $('again').onclick = again; $('back').onclick = inWorld ? () => { $('worldUI').innerHTML = ''; W && W.endTalk(); G = null; } : home;
  const pr = (inWorld ? $('worldUI') : panel()).querySelector('.prac'); if (pr) pr.onclick = e => { const b = e.target.closest('button'); if (b) speak(b.textContent); };
  A.beep && A.beep(true);
}

/* ---------------- modo ao vivo ---------------- */
let L = null, sbc = null;
function lib() { return window.supabase ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
function stopLive() { if (L && L.ch) { try { L.ch.unsubscribe(); } catch (e) {} } L = null; }
async function live(code) {
  ensure(); const s = S();
  if (!s.name) { const n = await askName(); if (!n) return; s.name = n; A.save(); }
  try { await lib(); } catch (e) { A.toast('Sem conexão pra abrir a sala.'); return; }
  sbc = sbc || window.supabase.createClient(SB_URL, SBK);
  const host = !code; code = code || Array.from({length: 4}, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random() * 24 | 0]).join('');
  const me = {id: Math.random().toString(36).slice(2, 10), name: s.name, av: s.av, t: Date.now()};
  L = {code, host, me, ch: null, players: [], started: false, sc: SC[0], role: 'A', hist: [], gA: new Set(), gB: new Set(), words: new Set()};
  lobby();
  const ch = sbc.channel('ingles-' + code, {config: {broadcast: {self: true}, presence: {key: me.id}}});
  L.ch = ch;
  ch.on('presence', {event: 'sync'}, () => { const st = ch.presenceState(); L.players = Object.values(st).map(a => a[0]).sort((a, b) => a.t - b.t); if (!L.started) lobby(); else liveSub(); })
    .on('broadcast', {event: 'start'}, ({payload: p}) => liveStart(p))
    .on('broadcast', {event: 'sc'}, ({payload: p}) => { L.sc = SC.find(c => c.id === p.sc) || SC[0]; if (!L.started) lobby(); })
    .on('broadcast', {event: 'msg'}, ({payload: p}) => liveMsg(p))
    .on('broadcast', {event: 'med'}, ({payload: p}) => liveMed(p))
    .on('broadcast', {event: 'end'}, () => liveEnd())
    .subscribe(async st => { if (st === 'SUBSCRIBED') await ch.track(me); else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') A.toast('Não consegui conectar na sala.'); });
}
function askName() { return new Promise(ok => {
  panel().innerHTML = `<div class="ghead"><h2>Como teus amigos vão te ver?</h2><input id="nm" class="field" maxlength="16" placeholder="Teu nome"><button class="btn" id="nmok">Continuar</button><button class="btn ghost" id="nmno">Voltar</button></div>`;
  $('nmok').onclick = () => { const v = $('nm').value.trim(); if (v) ok(v); }; $('nmno').onclick = () => { home(); ok(null); }; $('nm').focus(); }); }
function lobby() {
  if (!L) return; const n = L.players.length;
  panel().innerHTML = `<div class="lobby"><button class="x" id="lx" aria-label="Sair">×</button><p class="soft">Código da sala</p><p class="code">${L.code}</p><button class="btn ghost" id="cp">Copiar código</button>
  <div class="pls">${L.players.map(p => `<div>${avatar(p.av, 'scav')}<b>${esc(p.name)}</b></div>`).join('') || '<p class="soft">Conectando...</p>'}</div>
  <h3 class="sub">Situação</h3><div class="scs mini">${SC.map(c => `<button class="sc${c.id === L.sc.id ? ' on' : ''}" data-id="${c.id}" ${L.host ? '' : 'disabled'}>${icoSvg(c.ico)}<div><b>${esc(c.t)}</b><span>${esc(c.eu.replace(/^(the|an?) /, ''))} × ${esc(c.nome)}</span></div></button>`).join('')}</div>
  ${L.host ? `<button class="btn" id="go2" ${n < 2 ? 'disabled' : ''}>${n < 2 ? 'Esperando mais alguém...' : 'Começar com ' + n + ' jogadores'}</button>` : '<p class="soft">Esperando quem criou a sala começar.</p>'}</div>`;
  $('lx').onclick = home;
  $('cp').onclick = () => navigator.clipboard.writeText(L.code).then(() => A.toast('Código copiado.')).catch(() => {});
  if (L.host) {
    panel().querySelector('.scs').onclick = e => { const b = e.target.closest('.sc'); if (b) L.ch.send({type: 'broadcast', event: 'sc', payload: {sc: b.dataset.id}}); };
    const g = $('go2'); if (g) g.onclick = () => { const roles = {}; L.players.forEach((p, i) => roles[p.id] = i % 2 ? 'B' : 'A'); L.ch.send({type: 'broadcast', event: 'start', payload: {sc: L.sc.id, roles}}); };
  }
}
const roleName = (c, r) => r === 'A' ? c.eu.replace(/^(the|an?) /, '') : c.ia.split(',')[0];
function liveStart(p) {
  L.started = true; L.sc = SC.find(c => c.id === p.sc) || SC[0]; L.role = p.roles[L.me.id] || 'A'; L.roles = p.roles; L.hist = []; L.gA = new Set(); L.gB = new Set(); L.words = new Set();
  const c = L.sc, obj = L.role === 'A' ? c.objEu : c.objIa;
  chatShell(c.t, '', goalsHtml(obj, new Set()));
  $('msgs').style.backgroundImage = `linear-gradient(color-mix(in srgb,var(--bg) 82%,transparent),color-mix(in srgb,var(--bg) 82%,transparent)),url(cenas/${c.id}.webp)`;
  liveSub();
  $('cx').onclick = home; $('cend').onclick = () => { if (L.host) L.ch.send({type: 'broadcast', event: 'end', payload: {}}); else A.toast('Quem criou a sala encerra a partida.'); };
  if (!L.host) $('cend').classList.add('hide');
  $('csend').onclick = liveSend;
  $('help').onclick = async () => { $('help').disabled = true; try { const r = await ia({modo: 'dica', cenario: c, papel: L.role, hist: L.hist}); tips(r.suggestions, r.suggestions_pt, 'Só pra ti'); } catch (e) { A.toast(errMsg(e)); } $('help').disabled = false; };
  const card = document.createElement('div'); card.className = 'rolecard';
  card.innerHTML = `<b>Teu papel: ${esc(roleName(c, L.role))}</b><span>Use estas palavras e ganhe pontos: ${c.pal.map(w => `<i>${esc(w)}</i>`).join(' ')}</span>`;
  $('msgs').appendChild(card);
}
function liveSub() { const el = $('csub'); if (el && L) el.textContent = L.players.length + ' na sala · tu é ' + roleName(L.sc, L.role); }
function liveSend() {
  const inp = $('cinp'), t = inp.value.trim(); if (!t || !L) return;
  if (recOn && rec) rec.stop();
  inp.value = ''; inp.style.height = 'auto'; $('tips').classList.add('hide');
  const id = L.me.id + '-' + (++mid);
  L.ch.send({type: 'broadcast', event: 'msg', payload: {id, from: L.me.id, name: L.me.name, av: L.me.av, role: L.role, t}});
}
async function liveMsg(p) {
  if (!L || !p || typeof p.t !== 'string') return;
  const t = p.t.slice(0, 400), mine = p.from === L.me.id;
  L.hist.push({q: p.role === 'B' ? 'B' : 'A', t});
  bubble({id: String(p.id).replace(/[^\w-]/g, ''), t, name: mine ? '' : String(p.name || '').slice(0, 16), av: p.av, mine});
  if (!mine) speak(t, String(p.name || 'x'));
  if (mine) {
    const low = ' ' + t.toLowerCase() + ' '; L.sc.pal.forEach(w => { if (low.includes(w.toLowerCase())) L.words.add(w); });
    try { const r = await ia({modo: 'mediar', cenario: L.sc, papel: L.role, hist: L.hist}); L.ch.send({type: 'broadcast', event: 'med', payload: {id: p.id, role: L.role, c: r.correction || null, sug: r.suggestions || [], pt: r.suggestions_pt || [], gA: r.goals_A || [], gB: r.goals_B || []}}); } catch (e) { if (e.message === 'sem_chave') A.toast(errMsg(e)); }
  }
}
function liveMed(p) {
  if (!L || !p) return;
  fix(String(p.id).replace(/[^\w-]/g, ''), p.c);
  (p.gA || []).forEach(i => L.gA.add(+i)); (p.gB || []).forEach(i => L.gB.add(+i));
  const obj = L.role === 'A' ? L.sc.objEu : L.sc.objIa; $('goals') && ($('goals').innerHTML = goalsHtml(obj, L.role === 'A' ? L.gA : L.gB));
  if (p.role !== L.role && p.sug && p.sug.length) tips(p.sug, p.pt);
}
function liveEnd() {
  if (!L) return; const done = (L.role === 'A' ? L.gA : L.gB).size, mine = L.hist.length;
  const coins = Math.min(40, 10 + done * 4 + L.words.size * 2);
  A.addCoins(coins); A.markDay && A.markDay();
  const sc = L.sc; stopLive();
  result(done + ' de ' + (sc.objEu.length), 'objetivos', coins, mine ? 'Boa partida! Cada conversa de verdade vale mais que dez exercícios.' : '', '', [], () => live(null));
}

/* ---------------- navegação ---------------- */
function tab(t) {
  ['home', 'gameV', 'shopV'].forEach(id => $(id).classList.toggle('hide', id !== (t === 'trilha' ? 'home' : t === 'conversa' ? 'gameV' : 'shopV')));
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  if (t === 'conversa' && !G && !L) home(); else if (t === 'conversa' && W && $('world') && !$('world').classList.contains('hide')) W.refresh();
  if (t === 'loja') shop();
  if (t !== 'conversa') { speechSynthesis && speechSynthesis.cancel(); }
  scrollTo(0, 0);
}
$('nav').onclick = e => { const b = e.target.closest('button'); if (b) tab(b.dataset.t); };
$('miniAv') && ($('miniAv').onclick = () => tab('loja'));
A.onSync = hud;
hud(); shell();
})();
