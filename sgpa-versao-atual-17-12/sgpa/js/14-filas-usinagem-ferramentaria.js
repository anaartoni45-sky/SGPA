/* FILAS DA USINAGEM E DA FERRAMENTARIA
   Separadas por setor (abas). Dentro de cada setor, os projetos vêm da maior para a menor prioridade
   e depois pelo prazo, cada um com as peças que ainda têm etapa desta área para fazer.
   Marcar aqui é o mesmo que marcar na lista do projeto. */
'use strict';

const AREAS = {
  usinagem: {
    nome: 'Usinagem',
    et: ['corte', 'usi', 'retifica', 'erosao', 'tempera'],
    desc: 'corte, usinagem, retífica, erosão e têmpera'
  },
  ferramentaria: {
    nome: 'Ferramentaria',
    et: ['ajustagem', 'ajuste', 'bancada', 'montagem', 'polimento', 'solda', 'pintura'],
    desc: 'ajustagem, ajuste, bancada, montagem, polimento, solda e pintura'
  }
};
const FQ = {
  prio: '',
  setor: '',
  modo: 'setor',
  liberados: false,
  meus: false,
  local: '',
  abertos: new Set(),
  lim: 0
};
// com muitos projetos a fila ficava pesada: cada projeto mostra as primeiras peças e o resto abre num clique
const FQ_PECAS = 12,
  FQ_LINHAS = 100;
// dono: sem valor segue o botão Meus/Todos; 'meus' força só os da pessoa
function filaDe(area, dono) {
  const A = AREAS[area],
    cols = [],
    fora = [];
  for (const p of visiveis()) {
    if (p.status === CON || p.status === AG || p.status === CAN) continue;
    if (FQ.prio && p.prioridade !== FQ.prio) continue;
    if (
      (FQ.local && p.local !== FQ.local) ||
      ((dono ? dono === 'meus' : FQ.meus && temMeus()) && p.resp !== ME.id)
    )
      continue;
    const pecas = [];
    let tot = 0;
    for (const l of listasDe(p.id)) {
      const ea = l.etapas.filter(e => A.et.includes(e.k));
      if (!ea.length) continue;
      for (const it of itensDe(l.id)) {
        tot++;
        const pend = ea.filter(e => !it.mk.includes(e.k));
        if (pend.length) pecas.push({ l, it, ea, pend });
      }
    }
    if (!tot) continue;
    if (p.status === SB) {
      fora.push(p);
      continue;
    }
    if (pecas.length || FQ.liberados) cols.push({ p, pecas, tot, feitas: tot - pecas.length });
  }
  cols.sort(
    (a, b) =>
      prioIdx(a.p.prioridade) - prioIdx(b.p.prioridade) ||
      prazo(a.p).k - prazo(b.p).k ||
      a.p.numero - b.p.numero
  );
  return { cols, fora };
}
// faixa de prioridade em tons de cinza (alta mais escura); vermelho fica só para atraso
const prioCor = v => {
  const i = prioIdx(v);
  return i === 0 ? 'var(--ink)' : i === 1 ? 'var(--s-ni)' : 'var(--line2)';
};
function vFila(area) {
  const A = AREAS[area],
    { cols: todas, fora } = filaDe(area),
    pode = podeEditar();
  const cols = FQ.setor ? todas.filter(c => c.p.setor === FQ.setor) : todas,
    sets = FQ.setor ? [FQ.setor] : SETORES;
  const nPecas = cols.reduce((s, c) => s + c.pecas.length, 0),
    nEt = cols.reduce((s, c) => s + c.pecas.reduce((t, x) => t + x.pend.length, 0), 0);
  const late = cols.filter(c => atrasado(c.p)).length;
  const det = x =>
    [x.it.v.desenho && 'Des. ' + x.it.v.desenho, x.it.v.qtd && 'Qtd ' + x.it.v.qtd]
      .filter(Boolean)
      .join(' · ');
  const mat = x => [x.it.v.aco, x.it.v.dim].filter(Boolean).join(' · ');
  const caixa = (x, e, pfx) =>
    `<label class="kck"><input type="checkbox" id="${pfx}-${esc(x.it.id)}-${esc(e.k)}" data-chg="marca" data-it="${esc(x.it.id)}" data-e="${esc(e.k)}" ${x.it.mk.includes(e.k) ? 'checked' : ''} ${pode ? '' : 'disabled'} aria-label="${esc(e.n)}: ${esc(nomeItem(x.it))}">${esc(e.n)}</label>`;
  // um bloco por projeto dentro do setor, na ordem de prioridade; as peças ficam em grade logo abaixo
  const bloco = (c, i) => {
    const p = c.p,
      z = prazo(p);
    return `<div class="fproj${atrasado(p) ? ' late' : ''}" style="--pc:${prioCor(p.prioridade)}" aria-label="${i + 1}º ${esc(p.nome)}">
      <div class="fph"><span class="ord">${i + 1}º</span>
        <div class="fpn"><a class="coln" href="#p-${esc(p.id)}"><span>${cod(p)}${meuTag(p)}</span>${esc(p.nome)}</a><small>${esc(nomeU(p.resp))} · ${esc(p.local)}${p.status === COR ? ' · <b>em correção</b>' : ''}</small></div>
        <div class="fpr">${atrasoChip(p)}${prChip(p.prioridade)}<span class="pz ${z.c}">${esc(z.t)}</span></div>
        <div class="colp"><span>${c.feitas} de ${plural(c.tot, 'peça liberada', 'peças liberadas')}</span><i><b style="width:${Math.round((c.feitas / c.tot) * 100)}%"></b></i></div></div>
      <div class="kgrid">${
        (FQ.abertos.has(p.id) ? c.pecas : c.pecas.slice(0, FQ_PECAS))
          .map(
            x => `<article class="kc"><b>${esc(nomeItem(x.it))}</b>${det(x) ? `<small>${esc(det(x))}</small>` : ''}${mat(x) ? `<small>${esc(mat(x))}</small>` : ''}
        <div class="kst">${x.ea.map(e => caixa(x, e, 'kq')).join('')}</div></article>`
          )
          .join('') || `<p class="kvazio">Todas as peças já passaram pela ${A.nome.toLowerCase()}.</p>`
      }</div>${
        c.pecas.length > FQ_PECAS
          ? `<button class="btn sm kmais" type="button" data-act="fqMais" data-id="${esc(p.id)}">${FQ.abertos.has(p.id) ? 'Mostrar menos peças' : `Mostrar mais ${plural(c.pecas.length - FQ_PECAS, 'peça', 'peças')} de ${cod(p)}`}</button>`
          : ''
      }</div>`;
  };
  const secao = s => {
    const cs = cols.filter(c => c.p.setor === s),
      np = cs.reduce((t, c) => t + c.pecas.length, 0);
    return `<section class="card ssec" style="--sc:${SCOR[s]}" aria-label="${esc(s)}">${cabSetor(s, np ? `${plural(np, 'peça pendente', 'peças pendentes')} em ${plural(cs.filter(c => c.pecas.length).length, 'projeto', 'projetos')}` : 'nada pendente')}
      ${cs.length ? cs.map(bloco).join('') : `<p class="empty">Nenhuma peça de ${esc(s)} na fila com estes filtros.</p>`}</section>`;
  };
  let n = 0;
  const limL = FQ.lim || FQ_LINHAS;
  const linhas = cols
    .flatMap(c => c.pecas.map(x => [c, x]))
    .slice(0, FQ.modo === 'lista' ? limL : 0)
    .map(([c, x]) => [c, [x]])
    .flatMap(([c, pecas]) =>
      pecas.map(
        x => `<tr>
          <td class="n"><b>${++n}</b></td>
          <td class="nm"><a href="#p-${esc(c.p.id)}">${esc(c.p.nome)}</a>${meuTag(c.p)}<small>${cod(c.p)} · ${esc(c.p.setor)}</small></td>
    <td>${esc(c.p.prioridade)}</td>
      <td>${pzCell(c.p)}</td>
      <td class="nm">${esc(nomeItem(x.it))}<small>${esc([det(x), mat(x)].filter(Boolean).join(' · '))}</small></td>
    <td>
      <div class="kst">${x.ea.map(e => caixa(x, e, 'kl')).join('')}</div></td></tr>`
      )
    )
    .join('');
  const nProj = v => (v ? todas.filter(c => c.p.setor === v) : todas).length; // as abas contam projetos, como em Projetos
  const nMeus = temMeus()
    ? filaDe(area, 'meus').cols.filter(c => !FQ.setor || c.p.setor === FQ.setor).length
    : 0;
  return `<div class="ph">
    <div>
    <h1>Fila da ${A.nome}</h1>
    <p class="sub">Separada por setor. Em cada setor, os projetos vêm da maior para a menor prioridade e, na mesma prioridade, pelo prazo. Cada cartão é uma peça com etapa de ${A.desc} ainda por fazer. Marcar aqui atualiza o % do projeto.</p></div></div>
    ${abasSetor(FQ.setor, 'fqSetor', nProj)}
    <div class="kpis">${kpi('Projetos na fila', cols.filter(c => c.pecas.length).length)}${kpi('Peças pendentes', nPecas)}${kpi('Etapas por fazer', nEt)}${kpi('Projetos em atraso', late, late ? 'hot' : '')}</div>
    <div class="toolbar">
      ${
        temMeus()
          ? `<div class="seg" role="group" aria-label="De quem são os projetos">${[
              ['0', 'Todos'],
              ['1', `Meus projetos <span class="mute">${nMeus}</span>`]
            ]
              .map(
                ([v, t]) =>
                  `<button type="button" class="${(v === '1') === !!FQ.meus ? 'on' : ''}" data-act="fqMeus" data-v="${v}" aria-pressed="${(v === '1') === !!FQ.meus}">${t}</button>`
              )
              .join('')}</div>`
          : ''
      }
      <div class="seg" role="group" aria-label="Visualização">${[
        ['setor', 'Por setor'],
        ['lista', 'Lista em ordem']
      ]
        .map(
          ([v, t]) =>
            `<button type="button" class="${FQ.modo === v ? 'on' : ''}" data-act="fqModo" data-v="${v}" aria-pressed="${FQ.modo === v}">${t}</button>`
        )
        .join('')}</div>
      <div class="seg" role="group" aria-label="Prioridade">${[['', 'Todas as prioridades'], ...S.opcoes.prioridades.map(v => [v, v])].map(([v, t]) => `<button type="button" class="${FQ.prio === v ? 'on' : ''}" data-act="fqPrio" data-v="${esc(v)}" aria-pressed="${FQ.prio === v}">${esc(t)}</button>`).join('')}</div>
      <select class="inp" id="fqLoc" data-chg="fqLoc" aria-label="Local">${opts([['', 'Todos os locais'], ...S.opcoes.locais.map(v => [v, v])], FQ.local)}</select>
      <label class="ck"><input type="checkbox" id="fqLib" data-chg="fqLib" ${FQ.liberados ? 'checked' : ''}>Mostrar projetos já liberados</label>
    </div>
    ${fora.length ? `<p class="note">${plural(fora.length, 'projeto em stand by fica', 'projetos em stand by ficam')} fora da fila: ${fora.map(p => `<a href="#p-${esc(p.id)}">${cod(p)}</a>`).join(', ')}.</p>` : ''}
    ${
      !cols.length
        ? `<section class="card">
          <p class="empty">Nenhuma peça pendente na ${A.nome.toLowerCase()} com estes filtros.${FQ.meus && temMeus() ? ' Você está vendo só os seus projetos. <button class="btn sm" type="button" data-act="fqMeus" data-v="0">Ver de todos</button>' : ` As peças entram aqui pelas listas de material com etapas de ${A.desc}.`}</p></section>`
        : FQ.modo === 'setor'
          ? secoesSetor(sets, s => cols.filter(c => c.p.setor === s).length, secao, 'peças na fila')
          : `<section class="card" style="padding:6px 8px">
            <div class="scroll">
            <table class="stack">
            <thead>
            <tr>
            <th class="n">Ordem</th>
            <th>Projeto</th>
            <th>Prioridade</th>
            <th>Prazo</th>
            <th>Peça</th>
            <th>Etapas</th></tr></thead>
            <tbody>${linhas}</tbody></table></div>${
              nPecas > limL
                ? `<div class="acts" style="justify-content:center;padding:10px"><span class="mute">Mostrando ${limL} de ${nPecas} peças</span><button class="btn sm" type="button" data-act="fqMaisLista">Mostrar mais ${Math.min(FQ_LINHAS, nPecas - limL)}</button></div>`
                : ''
            }</section>`
    }`;
}
