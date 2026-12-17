/* TELA TODOS OS PROJETOS
   Tabela de projetos, filtros, ordem, abas de setor e as seções por setor
   (os setores sem resultado vão para o fim). */
'use strict';

// tabela de projetos usada em várias telas
function projTabela(l, o = {}) {
  const st = o.setor !== false;
  return `<div class="scroll pscroll">
    <table class="ptab">
    <colgroup><col class="c-id"><col><col class="c-pri"><col class="c-rs"><col class="c-pz"><col class="c-st"><col class="c-pb"></colgroup>
    <thead>
    <tr>
    <th>Nº</th>
    <th>Projeto</th>
    <th>Prioridade</th>
    <th>Responsável</th>
    <th>Prazo</th>
    <th>Situação</th>
    <th>Feito</th></tr></thead>
    <tbody>${l
      .map(p => {
        const z = prazo(p),
          zs = z.s || (p.data ? 'data ' + fdc(p.data) : '');
        return `<tr class="go${atrasado(p) ? ' late' : ''}" data-act="abrir" data-id="${esc(p.id)}">
        <td class="id">${cod(p)}${st || meuTag(p) ? `<small>${st ? esc(p.setor) : ''}${meuTag(p)}</small>` : ''}</td>
    <td class="nm"><a href="#p-${esc(p.id)}">${esc(p.nome)}</a><small>${esc(p.produto)} · ${esc(p.local)}</small></td>
    <td class="pri"><span>Prioridade </span>${esc(p.prioridade)}</td>
      <td class="rs">${esc(nomeU(p.resp))}</td>
    <td class="pzc"><span class="pz ${z.c}">${esc(z.t)}${zs ? `<small>${esc(zs)}</small>` : ''}</span></td>
      <td class="stc"><span class="stw">${stChip(p.status)}${atrasoChip(p)}</span></td>
      <td class="pbc">${pbar(p.pct)}</td></tr>`;
      })
      .join('')}</tbody></table></div>`;
}
// dono: sem valor segue o botão Meus/Todos; 'meus' força só os da pessoa
function filtrar(todosSetores, dono) {
  const q = nz(F.q),
    meus = dono ? dono === 'meus' : F.meus && temMeus();
  return visiveis().filter(
    p =>
      (todosSetores || !F.setor || p.setor === F.setor) &&
      (F.status === 'todos' ||
        (F.status === 'abertos'
          ? aberto(p)
          : F.status === 'atrasados'
            ? atrasado(p)
            : p.status === F.status)) &&
      (meus ? p.resp === ME.id : !F.resp || p.resp === F.resp) &&
      (!F.local || p.local === F.local) &&
      (!q ||
        nz([cod(p), p.nome, p.produto, nomeU(p.resp), p.setor, p.local, p.prioridade].join(' ')).includes(q))
  );
}
function ordenar(l) {
  const pk = p => prazo(p).k,
    by = {
      prazo: (a, b) => pk(a) - pk(b) || prioIdx(a.prioridade) - prioIdx(b.prioridade),
      id: (a, b) => SETORES.indexOf(a.setor) - SETORES.indexOf(b.setor) || a.numero - b.numero,
      prioridade: (a, b) => prioIdx(a.prioridade) - prioIdx(b.prioridade) || pk(a) - pk(b),
      pct: (a, b) => b.pct - a.pct,
      nome: (a, b) => a.nome.localeCompare(b.nome)
    };
  const f = by[F.ord] || by.prazo,
    eu = ME && ME.id;
  return l.sort((a, b) => (b.resp === eu) - (a.resp === eu) || f(a, b)); // os da pessoa logada primeiro
}
// cartão de projeto para o quadro por setor
function cartaoProj(p, semMeu) {
  const z = prazo(p);
  return `<a class="pc${atrasado(p) ? ' late' : ''}" href="#p-${esc(p.id)}" style="--pc:${prioCor(p.prioridade)}">
    <span class="pct"><b>${cod(p)}${semMeu ? '' : meuTag(p)}</b>${prChip(p.prioridade)}</span><span class="pcn">${esc(p.nome)}</span>
    <small>${esc(p.produto)}${semMeu ? '' : ' · ' + esc(nomeU(p.resp))} · ${esc(p.local)}</small>
    <span class="pcr">${stChip(p.status)}${atrasoChip(p)}</span>
    <span class="pcz"><span class="pz ${z.c}">${esc(z.t)}</span>${p.data && p.status !== CON && p.status !== CAN ? `<small>data ${fdc(p.data)}</small>` : ''}</span>${pbar(p.pct)}</a>`;
}
// abas de setor, usadas em Projetos e nas filas: cada aba mostra a contagem com os filtros atuais
function abasSetor(atual, act, n) {
  return `<div class="stabs" role="tablist" aria-label="Setor">${[
    ['', 'Todos os setores'],
    ...SETORES.map(s => [s, s])
  ]
    .map(
      ([v, t]) =>
        `<button type="button" role="tab" class="${atual === v ? 'on' : ''}" aria-selected="${atual === v}" data-act="${act}" data-s="${esc(v)}"${v ? ` style="--sc:${SCOR[v]}"` : ''}>${v ? '<i></i>' : ''}${esc(t)}<em>${n(v)}</em></button>`
    )
    .join('')}</div>`;
}
// cabeçalho da seção de um setor
const cabSetor = (s, info) =>
  `<div class="ssech">
    <h2><i></i>${esc(s)}</h2><span class="mute">${info}</span></div>`;

// seções por setor: os setores com resultado vêm primeiro;
// os que ficaram sem nada com os filtros vão para o fim, juntos num aviso só
function secoesSetor(sets, n, secao, oque, extra = '') {
  if (sets.length === 1) return secao(sets[0]); // uma aba de setor escolhida: mostra a seção normal
  const com = sets.filter(s => n(s) > 0);
  const sem = sets.filter(s => !n(s));
  const aviso = !sem.length
    ? ''
    : `<div class="semres" role="note">${ico('info', 16)}
    <span>${com.length ? `Sem ${oque} com estes filtros em` : `Nenhum setor tem ${oque} com estes filtros:`}</span>
    ${sem.map(s => `<em style="--sc:${SCOR[s]}"><i></i>${esc(s)}</em>`).join('')}${extra}</div>`;
  return com.map(secao).join('') + aviso;
}
function vProjetos() {
  const eu = temMeus(),
    meus = F.meus && eu,
    l = ordenar(filtrar(true)),
    sets = F.setor ? [F.setor] : SETORES;
  const nMeus = eu ? filtrar(true, 'meus').filter(p => !F.setor || p.setor === F.setor).length : 0,
    primeiro = !meus && eu && l.some(p => p.resp === ME.id);
  const segMeus = eu
    ? `<div class="seg" role="group" aria-label="De quem são os projetos">${[
        ['0', 'Todos'],
        ['1', `Meus projetos <span class="mute">${nMeus}</span>`]
      ]
        .map(
          ([v, t]) =>
            `<button type="button" class="${(v === '1') === meus ? 'on' : ''}" data-act="fmeus" data-v="${v}" aria-pressed="${(v === '1') === meus}">${t}</button>`
        )
        .join('')}</div>`
    : '';
  const vazioMeus = meus
    ? ` Você está vendo só os seus projetos. <button class="btn sm" type="button" data-act="fmeus" data-v="0">Ver de todos</button>`
    : '';
  const secao = s => {
    const ls = l.filter(p => p.setor === s),
      at = ls.filter(atrasado).length,
      m = media(ls.filter(aberto));
    return `<section class="card ssec" style="--sc:${SCOR[s]}" aria-label="${esc(s)}">${cabSetor(s, `${plural(ls.length, 'projeto', 'projetos')}${at ? ` · <b class="late-n">${at} em atraso</b>` : ''}${m == null ? '' : ` · % médio ${pctTxt(m)}`}`)}
      ${ls.length ? projTabela(ls, { setor: false }) : `<p class="empty">Nenhum projeto de ${esc(s)} com estes filtros.${vazioMeus}</p>`}</section>`;
  };
  return `<div class="ph">
    <div>
    <h1>${meus ? 'Meus projetos' : 'Todos os projetos'}</h1>
    <p class="sub">Separados por setor, do mais urgente para o menos. Clique num projeto para ver a lista de material, o histórico e as ações.</p></div>
    <div class="acts"><button class="btn pri" type="button" data-act="novo">${ico('mais', 16)}Novo projeto</button></div></div>
    ${abasSetor(F.setor, 'fsetor', v => (v ? l.filter(p => p.setor === v) : l).length)}
    <div class="toolbar">${segMeus}
      <input class="inp search msearch" id="gq2" type="search" placeholder="Buscar projeto" aria-label="Buscar projetos" autocomplete="off" value="${esc(F.q)}">
      <select class="inp" id="fst" data-chg="fst" aria-label="Situação">${opts([['abertos', 'Em aberto'], ['atrasados', 'Em atraso'], ...STATUS.map(s => [s, s]), ['todos', 'Todas as situações']], F.status)}</select>
      ${meus ? '' : `<select class="inp" id="frs" data-chg="frs" aria-label="Responsável">${opts([['', 'Todos os responsáveis'], ...responsaveis().map(u => [u.id, u.nome])], F.resp)}</select>`}
      <select class="inp" id="floc" data-chg="floc" aria-label="Local">${opts([['', 'Todos os locais'], ...S.opcoes.locais.map(v => [v, v])], F.local)}</select>
      <select class="inp" id="ford" data-chg="ford" aria-label="Ordenar">${opts(
        [
          ['prioridade', 'Ordenar por prioridade'],
          ['prazo', 'Ordenar por prazo'],
          ['id', 'Ordenar por número'],
          ['pct', 'Ordenar por % feito'],
          ['nome', 'Ordenar por nome']
        ],
        F.ord
      )}</select>
      ${F.q || (F.resp && !meus) || F.local || F.status !== 'abertos' ? '<button class="btn sm ghost" type="button" data-act="limpar">Limpar filtros</button>' : ''}
      <span class="mute cnt">${plural(F.setor ? l.filter(p => p.setor === F.setor).length : l.length, 'projeto', 'projetos')}${primeiro ? ' · os seus aparecem primeiro' : ''}</span>
    </div>
    ${secoesSetor(sets, s => l.filter(p => p.setor === s).length, secao, 'projetos', meus ? ' <button class="btn sm" type="button" data-act="fmeus" data-v="0">Ver de todos</button>' : '')}`;
}
