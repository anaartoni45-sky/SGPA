/* ESTRUTURA DA TELA
   Ícones, menu lateral, barra de cima, avisos, troca de tela (render), números que contam,
   mensagem rápida (toast) e as funções que abrem e fecham janelas. */
'use strict';

const ROOT = $('#root'),
  MO = $('#modal'),
  TIP = $('#tip');
const IC = {
  inicio: '<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-6h6v6"/>',
  lista: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  arquivo:
    '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  tarefa: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11l2 2 4-4M9 17h6"/>',
  usuarios:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.6.8 2.6 2.5 3 5.2"/>',
  config:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  voltar: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  pausa: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  play: '<path d="M7 4v16l13-8z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  anexo:
    '<path d="M21.4 11.1 12.2 20.3a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>',
  alerta:
    '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cima: '<path d="m18 15-6-6-6 6"/>',
  baixo: '<path d="m6 9 6 6 6-6"/>',
  usinagem:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  ferramentaria:
    '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/>',
  fechaCol: '<path d="m11 17-5-5 5-5M18 17l-5-5 5-5"/>',
  abreCol: '<path d="m6 17 5-5-5-5M13 17l5-5-5-5"/>',
  cancel: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  quadro:
    '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="14" rx="1"/>',
  editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>',
  cadeado: '<rect x="4" y="10.5" width="16" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  olhoX:
    '<path d="m3 3 18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6A17.3 17.3 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  lua: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  tela: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  prancheta:
    '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.8h6V4"/><path d="m8.8 12.2 2.2 2.2 4.2-4.4"/>'
};
const ico = (n, s = 18) =>
  `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const stChip = s => `<span class="st ${STC[s]}">${esc(s)}</span>`;
const prChip = v =>
  v
    ? `<span class="st pr${prioIdx(v) === 0 ? ' p0' : ''}" title="Prioridade">Prioridade ${esc(v)}</span>`
    : '';
// selo de atraso: vermelho cheio; o vermelho forte fica reservado só para atraso
const atrasoChip = p => (atrasado(p) ? '<span class="st atraso">Em atraso</span>' : '');
const pbar = v =>
  `<div class="pbar${v >= 0.9995 ? ' done' : ''}"><span><i style="width:${Math.round(Math.min(1, v) * 100)}%"></i></span><b>${pctTxt(v)}</b></div>`;
const pzCell = p => {
  const z = prazo(p);
  return `<span class="pz ${z.c}">${esc(z.t)}${z.s ? `<small>${esc(z.s)}</small>` : ''}</span>`;
};

function menu() {
  if (ME.perfil === 'atividades')
    return [
      ['g', 'Projetos'],
      ['resumo', `Projetos de ${ME.lado}`, 'inicio'],
      ['g', 'Atividades'],
      ['atividades', 'Minhas atividades', 'tarefa', 'em breve']
    ];
  const m = [
    ['g', 'Projetos'],
    ['inicio', 'Início', 'inicio'],
    ['projetos', 'Todos os projetos', 'lista']
  ];
  m.push(
    ['usinagem', 'Fila da Usinagem', 'usinagem'],
    ['ferramentaria', 'Fila da Ferramentaria', 'ferramentaria']
  );
  if (ehGeral())
    m.push(['aprovacoes', 'Aprovações', 'check', S.projetos.filter(p => p.status === AG).length || '']);
  m.push(['concluidos', 'Concluídos', 'arquivo'], ['cancelados', 'Cancelados', 'cancel']);
  if (ehGeral())
    m.push(
      ['g', 'Atividades'],
      ['atividades', 'Atividades', 'tarefa', 'em breve'],
      ['g', 'Administração'],
      ['usuarios', 'Usuários', 'usuarios'],
      ['configuracoes', 'Configurações', 'config']
    );
  return m;
}
const rotaPadrao = () => (ME.perfil === 'atividades' ? 'resumo' : 'inicio');
// tela que a pessoa logada pode abrir (projeto visível para ela ou item do menu); senão null
function rotaValida(h) {
  if (/^p-[\w-]+$/.test(h)) {
    const p = pj(h.slice(2));
    return p && visiveis().includes(p) ? h : null;
  }
  return h !== 'g' && menu().some(m => m[0] === h) ? h : null;
}
const rota = () => rotaValida(location.hash.slice(1)) || rotaPadrao();
// nome da tela, usado na seta de voltar
function telaNome(r) {
  if (r.startsWith('p-')) {
    const p = pj(r.slice(2));
    return p ? `${cod(p)} · ${p.nome}` : 'projeto';
  }
  const m = menu().find(m => m[0] === r);
  return m ? m[1] : 'Início';
}

/* VOLTAR
   Cada tela aberta guarda, no histórico do navegador, de onde a pessoa veio, até onde tinha
   rolado a página e os filtros dela. A seta "Voltar para…" no topo (e o voltar do navegador
   ou do mouse) leva de volta para a tela anterior do jeito que estava.
   Quem entra pelo menu lateral não ganha seta: ali a pessoa escolheu trocar de seção. */
const NAV = { menu: false, atual: null, voltando: null, t: 0 };
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// estado da tela atual no histórico (só vale para a pessoa logada agora)
const navEstado = () => {
  const s = history.state;
  return s && s.sgpa && ME && s.u === ME.id ? s : null;
};
// o que cada tela lembra além da rolagem: filtros, modo da fila, aba do projeto
function navFiltros(r) {
  if (r === 'inicio' || r === 'resumo') return { H: { ...HSEL } };
  if (r === 'projetos') return { F: { ...F } };
  if (r === 'usinagem' || r === 'ferramentaria') return { FQ: { ...FQ } };
  if (r === 'concluidos') return { CF: { ...CF } };
  if (r.startsWith('p-')) return { t: PTAB[r.slice(2)] || '' };
  return null;
}
function navAplicar(r, f) {
  if (!f) return;
  if (f.H) Object.assign(HSEL, f.H);
  if (f.F) Object.assign(F, f.F);
  if (f.FQ) Object.assign(FQ, f.FQ);
  if (f.CF) Object.assign(CF, f.CF);
  if (f.t && r.startsWith('p-')) PTAB[r.slice(2)] = f.t;
}
// grava a rolagem e os filtros da tela atual no histórico (só quando mudaram)
function navGuardar() {
  clearTimeout(NAV.t);
  const s = navEstado(),
    a = NAV.atual;
  if (!s || !a || s.n !== a.n) return;
  const y = Math.round(window.scrollY),
    f = navFiltros(a.r);
  if (s.y === y && JSON.stringify(s.f) === JSON.stringify(f)) return;
  try {
    history.replaceState({ ...s, y, f }, '');
  } catch (e) {} // o navegador limita gravações seguidas: fica valendo a última
}
const navGuardarLogo = () => {
  clearTimeout(NAV.t);
  NAV.t = setTimeout(navGuardar, 150);
};
// seta "Voltar para…": volta uma página no histórico; se não houver para onde voltar, abre a tela de origem
function navVoltar() {
  const s = navEstado(),
    de = s && s.de;
  if (!de) return ir(rotaPadrao(), true);
  navGuardar();
  NAV.voltando = de;
  history.back();
  setTimeout(() => {
    if (NAV.voltando !== de) return;
    NAV.voltando = null;
    ir(de.r, true);
  }, 600);
}
// seta no topo da tela; sem origem (menu ou endereço aberto direto) a página do projeto volta para a lista dela
function voltaHtml(r, padrao) {
  const s = navEstado(),
    de = s && s.de && s.de.r !== r ? rotaValida(s.de.r) : null;
  if (de)
    return `<a class="btn sm back" href="#${de}" data-act="voltar">${ico('voltar', 16)}<span>Voltar para ${esc(telaNome(de))}</span></a>`;
  return padrao
    ? `<a class="btn sm back" href="#${padrao[0]}" data-volta>${ico('voltar', 16)}<span>Voltar para ${esc(padrao[1])}</span></a>`
    : '';
}
// abre uma tela; menu = true quando a troca vem do menu (aí a tela nova não ganha seta de voltar)
const ir = (r, menu = false) => {
  navGuardar();
  NAV.menu = menu;
  if (location.hash.slice(1) === r) render();
  else location.hash = r;
};

function render() {
  if (!ME) {
    NAV.atual = null;
    return renderLogin();
  }
  if (!$('.app')) renderShell();
  const r = rota();
  if (location.hash.slice(1) !== r) history.replaceState(null, '', '#' + r);
  const foco = document.activeElement && document.activeElement.id,
    y = window.scrollY,
    mesma = r === render.ult;
  // histórico: tela nova ganha a origem; voltar (ou F5) recupera filtros e rolagem
  let s = navEstado(),
    volta = false;
  if (NAV.voltando && !mesma && (!s || s.n !== NAV.voltando.n)) {
    const v = NAV.voltando; // o histórico não levou para a tela de origem: abre ela direto
    NAV.voltando = null;
    return ir(v.r, true);
  }
  if (s && !mesma) {
    volta = true;
    navAplicar(r, s.f);
  } else if (!s) {
    const a = NAV.atual;
    if (r === 'inicio' || r === 'resumo') Object.assign(HSEL, { g: '', id: '', s: '' }); // início aberto de novo: gráficos fechados
    s = {
      sgpa: 1,
      u: ME.id,
      n: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      de: !NAV.menu && a && a.r !== r ? { r: a.r, n: a.n } : null,
      y: 0,
      f: navFiltros(r)
    };
    try {
      history.replaceState(s, '');
    } catch (e) {}
  }
  NAV.voltando = null;
  NAV.menu = false;
  NAV.atual = { r, n: s.n };
  render.ult = r;
  TIP.hidden = true;
  renderNav(r);
  renderTop();
  const V = {
    inicio: vInicio,
    resumo: vInicio,
    projetos: vProjetos,
    aprovacoes: vAprovacoes,
    concluidos: vConcluidos,
    atividades: vAtividades,
    usuarios: vUsuarios,
    configuracoes: vConfig,
    cancelados: vCancelados,
    usinagem: () => vFila('usinagem'),
    ferramentaria: () => vFila('ferramentaria')
  };
  const view = $('#view'),
    antes = mesma ? progresso(view) : null,
    mov = !reduz();
  const html = r.startsWith('p-') ? vProjeto(pj(r.slice(2))) : voltaHtml(r) + V[r]();
  if (mesma) trocar(view, html);
  else view.innerHTML = html;
  view.classList.toggle('anim', !mesma && !volta && mov); // tela nova: blocos sobem em sequência
  view.classList.toggle('leve', mesma && mov && !!render.leve); // troca de aba: seções aparecem suaves
  view.classList.toggle('volta', volta && mov); // voltou para uma tela: ela reaparece de leve, no mesmo ponto
  render.leve = false;
  document.title =
    (r.startsWith('p-')
      ? cod(pj(r.slice(2))) + ' · ' + pj(r.slice(2)).nome
      : (menu().find(m => m[0] === r) || [, 'Início'])[1]) +
    ' · ' +
    TITULO;
  if (mesma) {
    window.scrollTo(0, y);
    if (foco) {
      const el = document.getElementById(foco);
      if (el) el.focus({ preventScroll: true });
    }
  } else window.scrollTo(0, volta ? s.y || 0 : 0);
  if (foco === 'gq2') {
    const g = $('#gq2');
    if (g) {
      g.focus({ preventScroll: true });
      g.setSelectionRange(g.value.length, g.value.length);
    }
  }
  if (mov) {
    if (!mesma && !volta) contar(view);
    else if (antes) seguirProgresso(view, antes);
  }
  navGuardarLogo();
}
// números que contam do zero ao abrir a tela
const CONTA = '.huge,.mini b,.kpi b,.spct b,.big b,.ring .rc b,.lpbig b,.lprow em';
function contarEl(el, de, ate, suf, dur = 900) {
  const t0 = performance.now(),
    vez = (el.__conta = (el.__conta || 0) + 1); // uma contagem nova no mesmo número cancela a anterior
  const passo = t => {
    if (!el.isConnected || el.__conta !== vez) return;
    const k = Math.min(1, (t - t0) / dur),
      e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(de + (ate - de) * e) + suf;
    if (k < 1) requestAnimationFrame(passo);
  };
  el.textContent = de + suf;
  requestAnimationFrame(passo);
}
function contar(raiz) {
  for (const el of raiz.querySelectorAll(CONTA)) {
    const m = /^(\d{1,5})(%?)$/.exec(el.textContent.trim());
    if (m && +m[1] > 0) contarEl(el, 0, +m[1], m[2]);
  }
}
// página do projeto: ao marcar um item, a barra e o número do andamento andam do valor antigo para o novo
const progresso = v => {
  const i = v.querySelector('.bigbar i'),
    b = v.querySelector('.big b');
  return i && b ? { w: i.style.width, n: parseInt(b.textContent, 10) } : null;
};
function seguirProgresso(v, a) {
  const i = v.querySelector('.bigbar i'),
    b = v.querySelector('.big b');
  if (!i || !b) return;
  if (i.style.width !== a.w) {
    const w = i.style.width;
    i.style.transition = 'none';
    i.style.width = a.w;
    void i.offsetWidth;
    i.style.transition = '';
    i.style.width = w;
  }
  const n = parseInt(b.textContent, 10);
  if (!isNaN(a.n) && !isNaN(n) && n !== a.n) contarEl(b, a.n, n, '%', 600);
}
// preferências de cada pessoa neste navegador: ver só os meus, menu recolhido, setor escolhido
function pref(k, v) {
  if (!ME) return undefined;
  let all = {};
  try {
    all = JSON.parse(localStorage.getItem(KPREF)) || {};
  } catch (e) {}
  const me = all[ME.id] || {};
  if (v === undefined) return me[k];
  me[k] = v;
  all[ME.id] = me;
  try {
    localStorage.setItem(KPREF, JSON.stringify(all));
  } catch (e) {}
  return v;
}
// quem pode usar "Meus projetos": perfil Projetos, ou o administrador quando é responsável por algum projeto
const temMeus = () =>
  !!ME && ME.perfil !== 'atividades' && (ME.perfil === 'projetos' || S.projetos.some(p => p.resp === ME.id));
const meuTag = p => (ME && p.resp === ME.id ? '<em class="meu">Meu</em>' : '');
/* Atualizar a tela sem recriar tudo: compara o HTML novo com o que já está na tela e muda só o que
   ficou diferente. Assim um clique em andamento não se perde quando chega uma mudança de outra pessoa,
   o campo em que a pessoa está digitando continua com o foco, e a tela não pisca. Elementos com
   identidade diferente (outro projeto, outra peça, outro botão) são trocados, nunca reaproveitados. */
const CHAVES = ['id', 'data-id', 'data-it', 'data-e', 'data-act', 'data-t', 'href'];
function chaveNo(n) {
  if (n.nodeType !== 1) return '#' + n.nodeType;
  let k = n.nodeName;
  if (n.hasAttributes())
    for (const a of CHAVES) if (n.hasAttribute(a)) k += '|' + a + '=' + n.getAttribute(a);
  return k;
}
function trocar(alvo, html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  trocarFilhos(alvo, t.content);
}
// caixas de marcar cujo estado na tela difere do HTML (a pessoa clicou e a mudança não foi aceita)
const caixasOk = el => {
  if (el.nodeName === 'INPUT') return el.checked === el.hasAttribute('checked');
  for (const i of el.getElementsByTagName('input')) if (i.checked !== i.hasAttribute('checked')) return false;
  return true;
};
function trocarFilhos(a, b) {
  // caminho rápido: a mesma sequência de elementos (o caso comum: só textos e números mudaram)
  let x = a.firstChild,
    y = b.firstChild;
  while (x && y && chaveNo(x) === chaveNo(y)) {
    const nx = x.nextSibling,
      ny = y.nextSibling;
    trocarNo(x, y);
    x = nx;
    y = ny;
  }
  if (!x && !y) return;
  const livres = new Map();
  for (let n = x; n; n = n.nextSibling) {
    const k = chaveNo(n),
      l = livres.get(k);
    l ? l.push(n) : livres.set(k, [n]);
  }
  let pos = x;
  const novos = [];
  for (let n = y; n; n = n.nextSibling) novos.push(n);
  for (const nb of novos) {
    const l = livres.get(chaveNo(nb)),
      velho = l && l.length ? l.shift() : null;
    if (velho) {
      if (velho === pos) pos = pos.nextSibling;
      else a.insertBefore(velho, pos);
      trocarNo(velho, nb);
    } else a.insertBefore(nb, pos);
  }
  for (const l of livres.values()) for (const n of l) n.remove();
}
function trocarNo(a, b) {
  if (a.nodeType !== 1) {
    if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue;
    return;
  }
  if (a.isEqualNode(b) && caixasOk(a)) return; // nada mudou neste pedaço
  for (let i = a.attributes.length - 1; i >= 0; i--) {
    const n = a.attributes[i].name;
    if (!b.hasAttribute(n)) a.removeAttribute(n);
  }
  for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  const foco = document.activeElement === a;
  if (a.nodeName === 'INPUT') {
    const c = b.hasAttribute('checked');
    if (a.checked !== c) a.checked = c;
    if (!foco && !/^(checkbox|radio|file)$/.test(a.type)) {
      const v = b.getAttribute('value') || '';
      if (a.value !== v) a.value = v;
    }
    return;
  }
  if (a.nodeName === 'TEXTAREA') {
    if (!foco && a.value !== b.textContent) a.value = b.textContent;
    return;
  }
  const sel =
    a.nodeName === 'SELECT' ? [...b.querySelectorAll('option')].find(o => o.hasAttribute('selected')) : null;
  trocarFilhos(a, b);
  if (sel && !foco && a.value !== sel.value) a.value = sel.value;
}
function renderShell() {
  ROOT.innerHTML = `<div class="app${pref('menuRecolhido') ? ' recolhido' : ''}">
  <aside class="side" id="side">
    <a class="brand" href="#${rotaPadrao()}"><b class="l${MARCA.sigla.length}">${esc(MARCA.sigla)}</b><span>${esc(MARCA.nome)}<small>${esc(MARCA.sub)}</small></span></a>
    <nav id="nav" aria-label="Seções"></nav>
    <p class="foot">Demonstração com dados de exemplo. Tudo fica salvo só neste navegador.</p>
    <button class="recolher" type="button" data-act="recolher" aria-label="Recolher ou abrir o menu" data-tip="Abrir o menu" data-tip-menu><span class="i-fecha">${ico('fechaCol', 18)}</span><span class="i-abre">${ico('abreCol', 18)}</span><b>Recolher menu</b></button>
  </aside>
  <main>
    <header class="top" id="top"></header>
    <div id="view"></div>
  </main></div>`;
}
function renderNav(r) {
  const at = r.startsWith('p-')
    ? ME.perfil === 'atividades'
      ? 'resumo'
      : pj(r.slice(2)).status === CON
        ? 'concluidos'
        : pj(r.slice(2)).status === CAN
          ? 'cancelados'
          : 'projetos'
    : r;
  trocar(
    $('#nav'),
    menu()
      .map((m, k) =>
        m[0] === 'g'
          ? `<div class="grp" style="--i:${k}">${esc(m[1])}</div>`
          : `<a href="#${m[0]}" class="${m[0] === at ? 'on' : ''}"${m[0] === at ? ' aria-current="page"' : ''} data-tip="${esc(m[1])}" data-tip-menu style="--i:${k}">${ico(m[2])}${esc(m[1])}${m[3] === 'em breve' ? '<em class="soon">em breve</em>' : m[3] ? `<em class="bdg" aria-label="${m[3]} aguardando">${m[3]}</em>` : ''}</a>`
      )
      .join('')
  );
}
const minhas = () => S.notifs.filter(n => n.para === ME.id);
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),
  ATALHO = MAC ? '⌘ K' : 'Ctrl K';
function renderTop() {
  const nn = minhas().filter(n => !n.lida).length,
    abertoN = $('#pnot') && !$('#pnot').hidden,
    abertoU = $('#pum') && !$('#pum').hidden;
  const esc_ = escuroAgora(),
    tm = temaSalvo();
  trocar(
    $('#top'),
    `<button class="ib menu-btn" type="button" data-act="menu" aria-label="Abrir o menu">${ico('menu', 20)}</button>
    <button class="gs" type="button" data-act="cmd" aria-label="Busca rápida: projetos, telas e ações (${ATALHO.replace(' ', '+')})">${ico('busca', 17)}<span>Buscar projeto ou ir para…</span><kbd>${ATALHO}</kbd></button>
    <div class="tr">
      <button class="ib tema" type="button" data-act="tema" aria-label="${esc_ ? 'Usar tema claro' : 'Usar tema escuro'}" data-tip="${esc_ ? 'Tema claro' : 'Tema escuro'}">${ico(esc_ ? 'sol' : 'lua', 19)}</button>
      <button class="bell" type="button" data-act="sino" aria-expanded="${abertoN}" aria-label="Avisos${nn ? ': ' + nn + ' não lidos' : ''}">${ico('sino', 20)}${nn ? `<i>${nn > 99 ? '99+' : nn}</i>` : ''}</button>
      <button class="who" type="button" data-act="eu" aria-expanded="${abertoU}"><span class="av">${esc(iniciais(ME.nome))}</span><span>${esc(ME.nome)}<small>${esc(PERFIS[ME.perfil])}${ME.lado ? ' · ' + esc(ME.lado) : ''}</small></span></button>
    </div>
    <div class="pop" id="pnot" ${abertoN ? '' : 'hidden'}>${painelAvisos()}</div>
    <div class="pop um" id="pum" ${abertoU ? '' : 'hidden'}>
      <div class="umh"><span class="av">${esc(iniciais(ME.nome))}</span>
        <div><b>${esc(ME.nome)}</b><small>${esc(ME.usuario)} · ${esc(PERFIS[ME.perfil])}${ME.lado ? ' · ' + esc(ME.lado) : ''}</small></div></div>
      <p class="uml">Tema</p>
      <div class="seg temas" role="group" aria-label="Tema">${[
        ['claro', 'sol', 'Claro'],
        ['escuro', 'lua', 'Escuro'],
        ['auto', 'tela', 'Auto']
      ]
        .map(
          ([v, ic, l]) =>
            `<button type="button" class="${tm === v ? 'on' : ''}" aria-pressed="${tm === v}" data-act="temaSet" data-v="${v}"${v === 'auto' ? ' title="Segue o tema do computador"' : ''}>${ico(ic, 15)}${l}</button>`
        )
        .join('')}</div>
      <hr>
      <button type="button" data-act="cmd">${ico('busca', 16)}Busca rápida<kbd>${ATALHO}</kbd></button>
      <button type="button" data-act="minhaSenha">${ico('cadeado', 16)}Trocar minha senha</button>
      <button type="button" data-act="restaurar">${ico('relogio', 16)}Restaurar dados de exemplo</button>
      <a href="teste-banco.html" role="menuitem">${ico('quadro', 16)}Relatório do teste com banco (30 dias)</a>
      <a href="exemplo-email.html" role="menuitem">${ico('sino', 16)}Exemplo do aviso por e-mail</a>
      <hr><button type="button" data-act="sair">${ico('sair', 16)}Sair</button>
    </div>`
  );
}
function painelAvisos() {
  const L = minhas()
      .sort((a, b) => b.em - a.em)
      .slice(0, 50),
    nn = L.filter(n => !n.lida).length;
  return `<div class="nh"><b>Avisos</b>${nn ? '<button class="btn sm ghost" type="button" data-act="lerTodas">Marcar todos como lidos</button>' : ''}</div>
  <div class="nl">${
    L.length
      ? L.map(
          n => `<button type="button" class="nitem ${n.lida ? 'lida' : 'nova'}" data-act="aviso" data-id="${esc(n.id)}"><i></i>
            <div>
    <div class="ntop"><b>${esc(n.tit)}</b>${quandoEl(n.em)}</div><span>${esc(n.txt)}</span>${n.email ? `<small>Na versão final, este aviso também vai por e-mail para ${esc(n.email)}</small>` : ''}</div></button>`
        ).join('')
      : '<p class="nempty">Nenhum aviso por enquanto. Os alertas dos seus projetos aparecem aqui.</p>'
  }</div>`;
}

let toastT;
function toast(msg, tipo) {
  const t = $('#toast');
  tipo = tipo || (/^(Não|Nada|Escolha|Deixe|Use |Esta opção|Digite)/.test(msg) ? 'aviso' : 'ok');
  t.innerHTML = `<span class="ti ${tipo}">${ico(tipo === 'ok' ? 'check' : tipo === 'info' ? 'info' : 'alerta', 16)}</span><span class="tt">${esc(msg)}</span><i class="tbar"></i>`;
  t.classList.remove('on');
  void t.offsetWidth;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 4200);
}
function commit(msg) {
  save();
  render();
  if (msg) toast(msg);
}

/* janelas */
let lastFocus = null,
  onOk = null;
function openModal(html, ok, wide) {
  lastFocus = document.activeElement;
  onOk = ok;
  MO.innerHTML = `<form class="mod${wide ? ' wide' : ''}" role="dialog" aria-modal="true" novalidate>${html}</form>`;
  MO.hidden = false;
  document.body.style.overflow = 'hidden';
  const f =
    MO.querySelector('[autofocus]') ||
    MO.querySelector(
      'input:not([type=hidden]):not([readonly]):not([disabled]),select,textarea,button.pri,button'
    );
  if (f) f.focus();
}
function closeModal() {
  MO.hidden = true;
  MO.innerHTML = '';
  onOk = null;
  document.body.style.overflow = '';
  if (lastFocus && lastFocus.isConnected) lastFocus.focus();
}
function err(f, msg, name) {
  const e = f.querySelector('.err');
  if (e) e.textContent = msg;
  const el = name && f.elements[name];
  if (el && el.focus) el.focus();
  return false;
}
const mhead = t =>
  `<div class="mh">
    <h2>${esc(t)}</h2><button class="ib" type="button" data-act="fechar" aria-label="Fechar">${ico('x')}</button></div>`;
const mfoot = (ok, cls = 'pri') =>
  `<div class="mf">
    <p class="err" role="alert"></p><button class="btn" type="button" data-act="fechar">Cancelar</button><button class="btn ${cls}" type="submit">${esc(ok)}</button></div>`;
function confirmar({ titulo, msg, ok = 'Confirmar', cls = 'pri', campo, fn }) {
  openModal(
    mhead(titulo) +
      `<div class="mb">
      <p style="margin:0">${msg}</p>${campo || ''}</div>` +
      mfoot(ok, cls),
    f => fn(f)
  );
}
const opts = (arr, v, blank) =>
  (blank != null ? `<option value="">${esc(blank)}</option>` : '') +
  arr
    .map(o => {
      const [val, lab] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(val)}"${String(val) === String(v ?? '') ? ' selected' : ''}>${esc(lab)}</option>`;
    })
    .join('');
