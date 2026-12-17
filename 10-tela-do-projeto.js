/* PÁGINA DO PROJETO
   Ações, avisos no topo, resumo, abas (lista de material, informações, histórico) e a lista com as caixas de marcar. */
'use strict';

function vProjeto(p) {
  const ed = podeEditar(),
    ls = listasDe(p.id),
    trav = travado(p),
    h = hoje();
  // sem tela de origem, a seta volta para a lista onde o projeto aparece
  const volta =
    ME.perfil === 'atividades'
      ? ['resumo', `Projetos de ${ME.lado}`]
      : p.status === CON
        ? ['concluidos', 'Concluídos']
        : p.status === CAN
          ? ['cancelados', 'Cancelados']
          : ['projetos', 'Todos os projetos'];
  const a = [];
  if (ed && ((p.status !== CON && p.status !== CAN) || ehGeral()))
    a.push(
      `<button class="btn" type="button" data-act="editar" data-id="${esc(p.id)}">${ico('editar', 16)}Editar</button>`
    );
  if (ed && ATIVOS.includes(p.status))
    a.push(
      `<button class="btn" type="button" data-act="standby" data-id="${esc(p.id)}">${ico('pausa', 16)}Stand by</button>`
    );
  if (ed && p.status === SB)
    a.push(
      `<button class="btn pri" type="button" data-act="retomar" data-id="${esc(p.id)}">${ico('play', 16)}Retomar projeto</button>`
    );
  if (podeConcluir(p))
    a.push(
      `<button class="btn pri" type="button" data-act="concluir" data-id="${esc(p.id)}">${ico('check', 16)}${ehGeral() ? 'Concluir projeto' : 'Marcar como concluído'}</button>`
    );
  if (ehGeral() && p.status === AG)
    a.push(
      `<button class="btn danx" type="button" data-act="reprovar" data-id="${esc(p.id)}">Reprovar</button><button class="btn ok" type="button" data-act="aprovar" data-id="${esc(p.id)}">${ico('check', 16)}Aprovar conclusão</button>`
    );
  if ((p.status === SB && podeDecidir(p)) || (ehGeral() && [NI, AND, COR].includes(p.status)))
    a.push(
      `<button class="btn dan" type="button" data-act="cancelar" data-id="${esc(p.id)}">${ico('cancel', 16)}Cancelar projeto</button>`
    );
  if (ehGeral() && p.status === CAN)
    a.push(
      `<button class="btn pri" type="button" data-act="reativar" data-id="${esc(p.id)}">${ico('play', 16)}Reativar projeto</button>`
    );
  if (ehGeral())
    a.push(
      `<button class="ib del" type="button" data-act="excluir" data-id="${esc(p.id)}" aria-label="Excluir projeto" data-tip="Excluir projeto">${ico('lixo')}</button>`
    );
  // avisos no topo
  const b = [],
    ban = (c, ic, t, txt, extra = '') =>
      b.push(
        `<div class="banner ${c}" role="status">${ico(ic)}<div><b>${t}</b>${txt ? `<p>${txt}</p>` : ''}</div>${extra}</div>`
      );
  if (p.status === SB && !sbPergunta(p))
    ban(
      'sb',
      'pausa',
      `Em stand by há ${dias(dif(h, p.sbDesde))}, desde ${fd(p.sbDesde)}.`,
      `${p.sbDias == null ? 'O projeto estava sem data programada.' : `A contagem do prazo está congelada em ${dias(p.sbDias)}${p.sbDias < 0 ? ' (já estava atrasado)' : ''}.`} Para retomar, informe a nova data programada ou marque que ainda não há data.`
    );
  if (sbPergunta(p))
    ban(
      'late',
      'alerta',
      `Em stand by há ${dias(dif(h, p.sbDesde))}: este projeto vai continuar?`,
      podeDecidir(p)
        ? 'Se ele continua, retome agora ou confirme que segue em stand by. Se não, ele vai para Cancelados com o motivo, sem apagar nada.'
        : 'O responsável precisa dizer se o projeto continua ou se vai para Cancelados.',
      podeDecidir(p)
        ? `<div class="acts"><button class="btn sm" type="button" data-act="retomar" data-id="${esc(p.id)}">Retomar agora</button><button class="btn sm" type="button" data-act="manter" data-id="${esc(p.id)}">Continua em stand by</button><button class="btn sm danx" type="button" data-act="cancelar" data-id="${esc(p.id)}">Cancelar projeto</button></div>`
        : ''
    );
  if (p.status === CAN)
    ban(
      'can',
      'cancel',
      `Cancelado em ${fd(isoTs(p.canceladoEm))} por ${esc(nomeU(p.canceladoPor))}.`,
      `Motivo: ${esc(p.motivoCancel || '—')}${ehGeral() ? '. Para voltar com ele, use Reativar projeto.' : '. Só o administrador pode reativar.'}`
    );
  if (p.status === AG)
    ban(
      'ag',
      'relogio',
      `Aguardando aprovação desde ${fdt(p.enviadoEm)}.`,
      `${esc(nomeU(p.enviadoPor))} marcou como concluído. ${ehGeral() ? 'Revise e aprove ou reprove a conclusão.' : 'O administrador vai revisar e confirmar. A lista fica travada até lá.'}`
    );
  if (p.status === COR)
    ban(
      'cor',
      'alerta',
      'Em correção: a conclusão foi reprovada.',
      `Motivo: ${esc(p.motivo || '—')}. Depois de corrigir, marque como concluído de novo.`
    );
  if (p.status === CON) {
    const np = noPrazo(p);
    ban(
      'con',
      'check',
      `Concluído em ${fd(isoTs(p.concluidoEm))}, aprovado por ${esc(nomeU(p.aprovadoPor))}.`,
      np == null
        ? 'Projeto sem data programada.'
        : np
          ? 'Entregue dentro da data programada.'
          : `Entregue ${dias(dif(isoTs(p.concluidoEm), p.data))} depois da data programada (${fd(p.data)}).`
    );
  }
  if (atrasado(p))
    ban(
      'late',
      'alerta',
      `Em atraso há ${dias(diasAtraso(p))}.`,
      `A data programada era ${fd(p.data)}. Atualize a data ou o andamento.`
    );
  if (ATIVOS.includes(p.status) && p.semData)
    ban(
      'sb',
      'relogio',
      'Projeto sem data programada.',
      `O responsável recebe um lembrete a cada ${dias(S.opcoes.diasLembrete)} até a data ser definida.`,
      ed
        ? `<div class="acts"><button class="btn sm" type="button" data-act="editar" data-id="${esc(p.id)}">Definir data</button></div>`
        : ''
    );
  const sa = semAvanco(p);
  if (ATIVOS.includes(p.status) && sa >= S.opcoes.diasParado)
    ban(
      'sb',
      'alerta',
      `Sem avanço há ${dias(sa)}.`,
      'O percentual não sobe desde ' +
        fd(p.ultAvanco || isoTs(p.criadoEm)) +
        '. Se o projeto está parado, coloque em stand by.',
      ed
        ? `<div class="acts"><button class="btn sm" type="button" data-act="standby" data-id="${esc(p.id)}">Colocar em stand by</button></div>`
        : ''
    );
  // resumo no topo
  const its = S.itens.filter(i => ls.some(l => l.id === i.lid)),
    comp = its.filter(i => {
      const l = ls.find(x => x.id === i.lid);
      return i.mk.length >= l.etapas.length;
    }).length;
  const z = prazo(p),
    evs = agruparEventos(S.eventos.filter(e => e.pid === p.id).sort((x, y) => y.em - x.em)),
    tab = PTAB[p.id] || 'lista';
  const sum = `<div class="sum">
    <section class="card"><span class="lab">Andamento</span>
    <div class="big"><b>${pctTxt(p.pct)}</b><span class="mute">${ls.length ? `${comp} de ${plural(its.length, 'item completo', 'itens completos')}` : 'informado à mão'}</span></div>
      <div class="bigbar${p.pct >= 0.9995 ? ' done' : ''}"><i style="width:${Math.round(p.pct * 100)}%"></i></div></section>
    <section class="card"><span class="lab">Prazo</span><span class="val pz ${z.c}">${esc(z.t)}</span><small>${p.semData ? 'sem data programada' : 'data programada ' + fd(p.data)}</small></section>
    <section class="card"><span class="lab">Responsável</span><span class="val"><span class="av sm">${esc(iniciais(nomeU(p.resp)))}</span>${esc(nomeU(p.resp))}</span><small>local ${esc(p.local)}</small></section>
    <section class="card"><span class="lab">Produto</span><span class="val">${esc(p.produto)}</span><small>${esc(p.setor)} · prioridade ${esc(p.prioridade)}</small></section></div>`;
  const abas = `<div class="tabs" role="tablist" aria-label="Seções do projeto">${[
    ['lista', 'Lista de material', ls.length],
    ['info', 'Informações e observações', ''],
    ['hist', 'Histórico', evs.length]
  ]
    .map(
      ([k, t, n]) =>
        `<button type="button" role="tab" id="tab-${k}" aria-selected="${tab === k}" data-act="ptab" data-id="${esc(p.id)}" data-t="${k}">${t}${n !== '' ? `<em>${n}</em>` : ''}</button>`
    )
    .join('')}</div>`;
  let painel = '';
  if (tab === 'lista') {
    const manual =
      !ls.length && ed && !trav
        ? `<section class="card">
          <div class="hd">
          <div>
          <h2>Andamento sem lista</h2>
          <p class="mute">Enquanto não houver lista de material, informe o % à mão.</p></div></div>
      <div class="manual"><input type="range" id="pman" min="0" max="100" step="5" value="${Math.round(p.pct * 100)}" data-chg="pman" data-id="${esc(p.id)}" aria-label="Percentual feito"><output id="pmanv" class="num">${pctTxt(p.pct)}</output></div></section>`
        : '';
    painel = `<section class="card">
      <div class="hd">
      <div>
      <h2>Lista de material</h2>
      <p class="mute">Anexe a planilha .xlsx ou cole uma lista. Cada item vale as etapas marcadas ÷ etapas da lista, e o % do projeto é a média de todos os itens.</p></div>
      ${ed && !trav ? `<div class="acts"><button class="btn" type="button" data-act="anexar" data-id="${esc(p.id)}">${ico('anexo', 16)}Anexar planilha</button><button class="btn" type="button" data-act="colar" data-id="${esc(p.id)}">Colar lista</button></div>` : ''}</div>
      ${ls.length ? '' : `<p class="empty" style="padding:14px 0 4px">Nenhuma lista ainda.${ed && !trav ? ' Use os botões acima.' : ''}</p>`}
      ${trav && ls.length ? `<p class="note" style="margin:0">A lista está travada porque o projeto ${p.status === AG ? 'aguarda aprovação' : p.status === CAN ? 'foi cancelado' : 'foi concluído'}.</p>` : ''}</section>
      ${manual}${ls.map(l => listaCard(p, l, ed)).join('')}`;
  } else if (tab === 'info') {
    const info = [
      ['Número', cod(p)],
      ['Setor', p.setor],
      ['Prioridade', p.prioridade],
      ['Produto', p.produto],
      ['Responsável', nomeU(p.resp)],
      ['Local', p.local],
      ['Data programada', p.semData ? 'Sem data ainda' : fd(p.data)],
      ['Prazo', z.t],
      ['Situação', p.status],
      ['Último avanço', fd(p.ultAvanco)],
      ['Cadastrado por', `${nomeU(p.criadoPor)}, ${fd(isoTs(p.criadoEm))}`]
    ];
    painel = `<div class="pgrid">
      <section class="card">
      <div class="hd">
      <h2>Informações</h2>${ed && ((p.status !== CON && p.status !== CAN) || ehGeral()) ? `<button class="btn sm" type="button" data-act="editar" data-id="${esc(p.id)}">${ico('editar', 15)}Editar</button>` : ''}</div>
      <dl class="info">${info
        .map(
          ([k, v]) => `<dt>${k}</dt>
        <dd>${esc(v)}</dd>`
        )
        .join('')}</dl></section>
      <section class="card">
        <div class="hd">
        <h2>Observações</h2></div>${
          ed
            ? `<textarea class="inp" id="obs-${esc(p.id)}" aria-label="Observações" placeholder="Anotações sobre o projeto">${esc(p.obs)}</textarea>
        <div class="acts" style="margin-top:10px;justify-content:flex-end"><button class="btn sm" type="button" data-act="salvarObs" data-id="${esc(p.id)}">Salvar observações</button></div>`
            : `<p class="obs">${esc(p.obs) || '<span class="mute">Sem observações.</span>'}</p>`
        }</section></div>`;
  } else {
    painel = `<section class="card">
      <div class="hd">
      <h2>Histórico</h2><span class="mute">do mais recente para o mais antigo · o que a mesma pessoa mudou no mesmo minuto aparece junto</span></div>
      <ul class="hist">${evs.map(e => `<li>${esc(e.txt)}<small>${esc(nomeU(e.uid))} · ${fdt(e.em)}${e.n > 1 ? ` · ${e.n} mudanças` : ''}</small></li>`).join('') || '<li class="mute">Nada registrado.</li>'}</ul></section>`;
  }
  return `${voltaHtml('p-' + p.id, volta)}
    <div class="ph">
    <div>
    <div class="code"><span class="cd">${cod(p)}</span> · ${esc(p.setor)} · ${esc(p.produto)}</div>
      <h1>${esc(p.nome)}</h1>
      <div class="chips">${stChip(p.status)}${atrasoChip(p)}${prChip(p.prioridade)}</div></div>
      ${a.length ? `<div class="acts">${a.join('')}</div>` : ''}</div>
    ${b.join('')}${sum}${abas}<div role="tabpanel" aria-labelledby="tab-${tab}">${painel}</div>`;
}
// Histórico: as mudanças seguidas da mesma pessoa dentro de um minuto viram uma linha só.
// Recebe do mais recente para o mais antigo; o texto da linha fica na ordem em que as mudanças aconteceram.
const ANDAMENTO_AUTO = /^Andamento foi para /;
function agruparEventos(evs) {
  const gs = [];
  for (const e of evs) {
    const g = gs[gs.length - 1];
    if (g && g.uid === e.uid && g.em - e.em < 60e3) g.evs.push(e);
    else gs.push({ uid: e.uid, em: e.em, evs: [e] });
  }
  return gs.map(g => {
    const cron = g.evs.slice().reverse();
    // várias subidas de andamento no mesmo minuto ficam só com a última
    const txt = cron
      .filter(
        (e, i) => !(ANDAMENTO_AUTO.test(e.txt) && cron.slice(i + 1).some(o => ANDAMENTO_AUTO.test(o.txt)))
      )
      .map(e => e.txt)
      .join(' ');
    return { uid: g.uid, em: g.em, n: g.evs.length, txt };
  });
}
const nomeItem = it =>
  it.v.peca || it.v.item || it.v.desenho || it.v.comercial || Object.values(it.v)[0] || 'item';
function listaCard(p, l, ed) {
  const its = itensDe(l.id),
    E = l.etapas,
    n = E.length || 1,
    tot = its.length,
    ok = its.filter(i => i.mk.length >= n).length;
  const f = LF[l.id] || 'todos',
    vis = its.filter(i => f === 'todos' || (f === 'ok' ? i.mk.length >= n : i.mk.length < n));
  const pl = tot ? its.reduce((s, i) => s + Math.min(i.mk.length, n) / n, 0) / tot : 0;
  const todas = l.cols.filter(c => its.some(i => i.v[c.k])),
    LEAD = ['desenho', 'peca', 'item', 'comercial'],
    pode = ed && !travado(p),
    txt = l.tipo === 'texto';
  const ant = LEAD.map(k => todas.find(c => c.k === k)).filter(Boolean),
    dep = todas.filter(c => !ant.includes(c)),
    cols = ant.length ? ant : todas.slice(0, 1),
    resto = ant.length ? dep : todas.slice(1);
  const info = [
    l.arquivo,
    plural(tot, 'item', 'itens'),
    n > 1 ? `${n} etapas por item: ${E.map(e => e.n).join(', ')}` : 'uma caixa por item'
  ]
    .filter(Boolean)
    .join(' · ');
  return `<section class="card" id="lista-${esc(l.id)}">
    <div class="hd">
    <div>
    <h2>${esc(l.nome)}</h2>
    <p class="mute" style="margin:4px 0 0;font-size:13.5px">${esc(info)}</p></div>
    <div class="acts">${pbar(pl)}${pode && !txt ? `<button class="btn sm" type="button" data-act="atualizarLista" data-id="${esc(l.id)}">Atualizar planilha</button>` : ''}
    ${pode ? `<button class="ib del" type="button" data-act="removerLista" data-id="${esc(l.id)}" aria-label="Remover lista" data-tip="Remover lista">${ico('lixo')}</button>` : ''}</div></div>
    <div class="lfil">
      <div class="seg" role="group" aria-label="Filtrar itens">${[
        ['todos', `Todos (${tot})`],
        ['pend', `Pendentes (${tot - ok})`],
        ['ok', `Completos (${ok})`]
      ]
        .map(
          ([v, t]) =>
            `<button type="button" class="${f === v ? 'on' : ''}" data-act="lfil" data-id="${esc(l.id)}" data-f="${v}" aria-pressed="${f === v}">${t}</button>`
        )
        .join('')}</div></div>
    ${
      vis.length
        ? `<div class="scroll">
          <table class="lt">
          <thead>
          <tr>${cols.map(c => `<th>${esc(c.n)}</th>`).join('')}${E.map(e => `<th class="cb">${esc(e.n)}</th>`).join('')}${n > 1 ? '<th class="n">%</th>' : ''}${resto.map(c => `<th>${esc(c.n)}</th>`).join('')}${txt && pode ? '<th></th>' : ''}</tr></thead>
    <tbody>${vis
      .map(
        it => `<tr class="${it.mk.length >= n ? 'done' : ''}">${cols.map(c => `<td${c.k === 'peca' || c.k === 'item' ? ' class="desc"' : ''}>${esc(it.v[c.k] || '')}</td>`).join('')}
      ${E.map(e => `<td class="cb"><input type="checkbox" id="ck-${esc(it.id)}-${esc(e.k)}" data-chg="marca" data-it="${esc(it.id)}" data-e="${esc(e.k)}" ${it.mk.includes(e.k) ? 'checked' : ''} ${pode ? '' : 'disabled'} aria-label="${esc(e.n)}: ${esc(nomeItem(it))}"></td>`).join('')}
      ${n > 1 ? `<td class="n">${pctTxt(Math.min(it.mk.length, n) / n)}</td>` : ''}${resto.map(c => `<td>${esc(it.v[c.k] || '')}</td>`).join('')}
      ${txt && pode ? `<td class="c"><button class="ib del" type="button" data-act="delItem" data-id="${esc(it.id)}" aria-label="Remover item ${esc(nomeItem(it))}">${ico('x', 16)}</button></td>` : ''}</tr>`
      )
      .join('')}</tbody></table></div>`
        : `<p class="empty">${f === 'ok' ? 'Nenhum item completo ainda.' : f === 'pend' ? 'Todos os itens estão completos.' : 'Lista vazia.'}</p>`
    }
    ${txt && pode ? `<div class="addrow"><input class="inp" id="add-${esc(l.id)}" placeholder="Novo item da lista" aria-label="Novo item" data-enter="addItem" data-id="${esc(l.id)}"><button class="btn" type="button" data-act="addItem" data-id="${esc(l.id)}">Adicionar</button></div>` : ''}</section>`;
}
