/* BUSCA RÁPIDA
   Janela de busca aberta com Ctrl+K (ou /): acha projetos, telas e ações. */
'use strict';

const PAL = $('#cmd'),
  CMD = { i: 0, itens: [], volta: null };
// texto com o trecho buscado destacado (sem ligar para acento nem maiúscula)
function marcaTxt(txt, termos) {
  txt = String(txt ?? '');
  const n = txt.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  if (!termos.length || n.length !== txt.length) return esc(txt);
  const on = new Array(txt.length).fill(false);
  termos.forEach(t => {
    let k = n.indexOf(t);
    while (k >= 0) {
      for (let j = k; j < k + t.length; j++) on[j] = true;
      k = n.indexOf(t, k + t.length);
    }
  });
  let h = '',
    ab = false;
  for (let j = 0; j < txt.length; j++) {
    if (on[j] !== ab) {
      h += on[j] ? '<mark>' : '</mark>';
      ab = on[j];
    }
    h += esc(txt[j]);
  }
  return h + (ab ? '</mark>' : '');
}
function buscaItens(q) {
  const termos = nz(q).split(' ').filter(Boolean),
    bate = (...v) => termos.every(t => nz(v.join(' ')).includes(t)),
    ro = ME.perfil === 'atividades',
    L = [];
  // projetos: com busca, os que batem (em aberto primeiro); sem busca, os seus e os mais urgentes
  const eu = p => p.resp === ME.id;
  let ps = visiveis();
  ps = termos.length
    ? ps
        .filter(p =>
          bate(
            cod(p),
            p.nome,
            p.produto,
            nomeU(p.resp),
            p.setor,
            p.local,
            p.status,
            'prioridade ' + p.prioridade
          )
        )
        .sort((a, b) => aberto(b) - aberto(a) || eu(b) - eu(a) || prazo(a).k - prazo(b).k)
    : ps.filter(aberto).sort((a, b) => eu(b) - eu(a) || atrasado(b) - atrasado(a) || prazo(a).k - prazo(b).k);
  const g = termos.length ? 'Projetos' : 'Sugestões';
  ps.slice(0, termos.length ? 7 : 5).forEach(p =>
    L.push({
      g,
      cor: SCOR[p.setor],
      t: `<span class="cmdcod">${esc(cod(p))}</span>${marcaTxt(p.nome, termos)}`,
      s: `${marcaTxt(p.setor, termos)} · ${marcaTxt(nomeU(p.resp), termos)} · ${marcaTxt(p.produto, termos)}${atrasado(p) ? ' · <b class="late-n">em atraso</b>' : ''}`,
      dir: `<span class="cmdr">${stChip(p.status)}<b>${pctTxt(p.pct)}</b></span>`,
      fn: () => ir('p-' + p.id)
    })
  );
  if (termos.length && !ro && ps.length)
    L.push({
      g,
      ic: 'lista',
      t:
        ps.length > 1
          ? `Ver os ${ps.length} projetos encontrados na lista`
          : 'Ver o projeto encontrado na lista',
      s: `em Todos os projetos, com a busca “${esc(q.trim())}”`,
      fn: () => {
        F.q = q.trim();
        F.setor = '';
        F.status = 'todos';
        F.resp = '';
        F.local = '';
        F.meus = false;
        ir('projetos');
      }
    });
  // telas (abrir por aqui é como usar o menu: a tela não ganha seta de voltar)
  menu()
    .filter(m => m[0] !== 'g' && bate(m[1], m[0]))
    .forEach(m => L.push({ g: 'Ir para', ic: m[2], t: marcaTxt(m[1], termos), fn: () => ir(m[0], true) }));
  // ações
  const tm = temaSalvo(),
    rec = !!$('.app.recolhido'),
    acs = [];
  if (!ro && podeEditar())
    acs.push({ ic: 'mais', t: 'Novo projeto', k: 'criar cadastrar adicionar', fn: () => projModal() });
  if (temMeus())
    acs.push({ ic: 'pessoa', t: 'Ver só os meus projetos', k: 'meus responsavel', fn: () => A.verMeus() });
  if (tm !== 'claro')
    acs.push({ ic: 'sol', t: 'Usar tema claro', k: 'tema claro dia', fn: () => trocarTema('claro') });
  if (tm !== 'escuro')
    acs.push({ ic: 'lua', t: 'Usar tema escuro', k: 'tema escuro noite', fn: () => trocarTema('escuro') });
  if (tm !== 'auto')
    acs.push({
      ic: 'tela',
      t: 'Tema automático, igual ao do computador',
      k: 'tema sistema',
      fn: () => trocarTema('auto')
    });
  if (matchMedia('(min-width:901px)').matches)
    acs.push({
      ic: rec ? 'abreCol' : 'fechaCol',
      t: rec ? 'Abrir o menu lateral' : 'Recolher o menu lateral',
      k: 'menu barra lateral',
      fn: () => A.recolher()
    });
  acs.push(
    { ic: 'cadeado', t: 'Trocar minha senha', k: 'senha', fn: () => senhaModal(ME, true) },
    { ic: 'sair', t: 'Sair', k: 'sair deslogar logout', fn: () => sair() }
  );
  acs
    .filter(a => bate(a.t, a.k))
    .forEach(a => L.push({ g: 'Ações', ic: a.ic, t: marcaTxt(a.t, termos), fn: a.fn }));
  return L;
}
function abrirBusca() {
  if (!ME || !PAL.hidden) return;
  popFechar();
  TIP.hidden = true;
  CMD.volta = document.activeElement;
  PAL.innerHTML = `<div class="cmd" role="dialog" aria-modal="true" aria-label="Busca rápida">
    <div class="cmdin">${ico('busca', 20)}<input id="cmdq" type="text" placeholder="Buscar projeto, número, responsável ou tela" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmdl" aria-autocomplete="list"><kbd>Esc</kbd></div>
    <div class="cmdl" id="cmdl" role="listbox" aria-label="Resultados"></div>
    <div class="cmdf"><span><kbd>↑</kbd><kbd>↓</kbd>escolher</span><span><kbd>Enter</kbd>abrir</span><span><kbd>Esc</kbd>fechar</span><span class="cmdat"><kbd>${ATALHO}</kbd>abre esta busca de qualquer tela</span></div></div>`;
  PAL.hidden = false;
  document.body.style.overflow = 'hidden';
  buscaLista('');
  $('#cmdq').focus();
}
function fecharBusca() {
  if (PAL.hidden) return;
  PAL.hidden = true;
  PAL.innerHTML = '';
  if (MO.hidden) document.body.style.overflow = '';
  const v = CMD.volta;
  CMD.volta = null;
  if (v && v.isConnected && v !== document.body) v.focus({ preventScroll: true });
}
function buscaLista(q) {
  CMD.itens = buscaItens(q);
  CMD.i = 0;
  const l = $('#cmdl');
  if (!l) return;
  let g = '',
    h = '';
  CMD.itens.forEach((it, i) => {
    if (it.g !== g) {
      g = it.g;
      h += `<div class="cmdg" role="presentation">${esc(g)}</div>`;
    }
    h += `<div class="cmdi${i === CMD.i ? ' on' : ''}" role="option" id="cmdo-${i}" aria-selected="${i === CMD.i}" data-i="${i}">
      <span class="cmdic"${it.cor ? ` style="--sc:${it.cor}"` : ''}>${it.cor ? '<i></i>' : ico(it.ic, 17)}</span>
      <span class="cmdt"><b>${it.t}</b>${it.s ? `<small>${it.s}</small>` : ''}</span>${it.dir || ''}<kbd class="cmdk">${ico('seta', 14)}</kbd></div>`;
  });
  l.innerHTML =
    h ||
    `<p class="cmdvazio"><b>Nada encontrado para “${esc(q.trim())}”.</b>Tente o número (como EST-012), o nome do projeto, o produto ou o responsável.</p>`;
  $('#cmdq').setAttribute('aria-activedescendant', CMD.itens.length ? 'cmdo-0' : '');
}
function buscaAtivo(rolar) {
  $$('.cmdi').forEach(b => {
    const on = +b.dataset.i === CMD.i;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', on);
    if (on && rolar) b.scrollIntoView({ block: 'nearest' });
  });
  const q = $('#cmdq');
  if (q) q.setAttribute('aria-activedescendant', 'cmdo-' + CMD.i);
}
function buscaMove(d) {
  if (!CMD.itens.length) return;
  CMD.i = (CMD.i + d + CMD.itens.length) % CMD.itens.length;
  buscaAtivo(true);
}
function buscaExec(i) {
  const it = CMD.itens[i];
  if (!it) return;
  fecharBusca();
  it.fn();
}
