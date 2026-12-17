/* TELA INÍCIO
   Filtros guardados de cada tela, cores dos setores, pedaços de gráfico e o painel inicial:
   meus projetos, mostrador, setores, atrasados, quadro por setor, responsáveis e próximas entregas. */
'use strict';

const F = { setor: '', status: 'abertos', resp: '', q: '', ord: 'prioridade', meus: false, local: '' };
const SCOR = { Antenas: '#257de0', Estruturas: '#f47230', Agro: '#00b894', Powertech: '#f2a600' };
const CF = { ano: new Date().getFullYear(), setor: '', resp: '', mes: '' };
const LF = {}; // filtro de cada lista: todos | pend | ok
const PTAB = {}; // aba aberta em cada projeto
const HSEL = { g: '', id: '', s: '' }; // pedaço escolhido nos gráficos do início (g: 'setor' ou 'resp')
const media = l => (l.length ? l.reduce((s, p) => s + p.pct, 0) / l.length : null);
const kpi = (lab, val, cls = '', href = '', sub = '') =>
  href
    ? `<a class="kpi ${cls}" href="#${href}"><span>${esc(lab)}</span><b>${val}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</a>`
    : `<div class="kpi ${cls}"><span>${esc(lab)}</span><b>${val}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
// barra empilhada (HTML): segs = [[rótulo, valor, cor, textoEscuro, chave]]
// com o = { g, id }, cada pedaço vira um botão: o clique mostra os projetos dele logo abaixo do gráfico
function trilho(lab, segs, max, o) {
  const t = segs.reduce((s, x) => s + x[1], 0);
  return `<div class="htrack">
    <div style="display:flex;gap:2px;height:100%;width:${max ? Math.max(t ? 2 : 0, (t / max) * 100) : 0}%">${segs
      .filter(x => x[1])
      .map(([l, v, c, dk, k]) => {
        const tip = `${esc(lab)} · ${esc(l)}: ${v}`,
          txt = v / (max || 1) >= 0.07 ? v : '',
          cls = `hseg${dk ? ' dk' : ''}`,
          st = `flex:${v} 1 0;background:${c}`;
        if (!o || k == null) return `<span class="${cls}" style="${st}" data-tip="${tip}">${txt}</span>`;
        const on = HSEL.g === o.g && HSEL.id === o.id && HSEL.s === k;
        return `<button type="button" class="${cls}${on ? ' on' : ''}" id="${hsegId(o.g, o.id, k)}" style="${st}" data-tip="${tip} · clique para ver os projetos" data-act="hsel" data-g="${o.g}" data-id="${esc(o.id)}" data-s="${esc(k)}" aria-pressed="${on}" aria-label="${tip}. Mostrar os projetos">${txt}</button>`;
      })
      .join('')}</div></div>`;
}
const hsegId = (g, id, k) => ('hs-' + g + '-' + id + '-' + k).replace(/[^\w-]/g, '_');
// lista que abre ao clicar num pedaço do gráfico: os projetos dele, do mais urgente para o menos
function detGrafico(titulo, l, info) {
  if (!l.length) return '';
  return `<div class="mdet hdet" id="hdet">
    <div class="mdeth">
      <div><b>${esc(titulo)}: ${plural(l.length, 'projeto', 'projetos')}</b><span class="mute">clique num projeto para abrir</span></div>
      <button class="btn sm" type="button" data-act="hsel" data-g="">${ico('x', 15)}Fechar</button></div>
    <ul class="agenda">${l
      .sort((a, b) => prazo(a).k - prazo(b).k)
      .map(p => {
        const z = prazo(p),
          d = p.data ? pd(p.data) : null;
        return `<li><a${atrasado(p) ? ' class="late"' : ''} href="#p-${esc(p.id)}"><span class="dt">${d ? `<b>${d.getDate()}</b><small>${MESES[d.getMonth()]}</small>` : '<small>sem<br>data</small>'}</span>
        <span class="agn"><b>${esc(p.nome)}</b><small>${cod(p)} · ${esc(info(p))}</small></span>
        <span class="agr"><span class="pz ${z.c}">${esc(z.t)}</span>${pbar(p.pct)}</span></a></li>`;
      })
      .join('')}</ul></div>`;
}
function hbar(lab, segs, max, tot, act, o) {
  const t = segs.reduce((s, x) => s + x[1], 0);
  return `<div class="hrow">${act ? `<a href="#" ${act}>${esc(lab)}</a>` : `<span>${esc(lab)}</span>`}${trilho(lab, segs, max, o)}<span class="htot">${tot ?? t}</span></div>`;
}
const legenda = itens =>
  `<div class="legend">${itens.map(([l, c]) => `<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}</div>`;
const DIAS_S = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado'
];
const hojeTxt = () => {
  const d = hojeD();
  return `${DIAS_S[d.getDay()]}, ${d.getDate()} de ${MESES_L[d.getMonth()]} de ${d.getFullYear()}`;
};
const mini = (lab, n, cls, attr) =>
  attr
    ? `<a class="mini ${cls}" ${/href=/.test(attr) ? '' : 'href="#"'} ${attr}><b>${n}</b><span>${esc(lab)}</span></a>`
    : `<div class="mini ${cls}"><b>${n}</b><span>${esc(lab)}</span></div>`;

// anel com o % médio de conclusão (mostrador do início e painel da tela de entrar)
// tam: número em px (118) ou uma medida do CSS ('var(--rs)')
function anel(v, tam = 104, rot = 'médio') {
  const t = typeof tam === 'number' ? tam + 'px' : tam;
  const r = 42;
  const c = 2 * Math.PI * r;
  const p = v == null || isNaN(v) ? 0 : Math.max(0, Math.min(1, v));
  const desc = v == null ? 'nenhum projeto em aberto' : pctTxt(v) + ' concluído em média';

  return `<div class="ring" style="--c:${c.toFixed(1)};width:${t};height:${t}" role="img" aria-label="${desc}">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="rtr" cx="50" cy="50" r="${r}"/>
      <circle class="rv" cx="50" cy="50" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}"/>
    </svg>
    <span class="rc"><b>${pctTxt(v)}</b><small>${rot}</small></span>
  </div>`;
}

function vInicio() {
  const ro = ME.perfil === 'atividades',
    ps = visiveis(),
    ab = ps.filter(aberto),
    late = ab.filter(atrasado).sort((a, b) => diasAtraso(b) - diasAtraso(a));
  const setores = ro ? [ME.lado] : SETORES,
    ano = new Date().getFullYear(),
    h = hoje();
  const conAno = ps.filter(p => p.status === CON && new Date(p.concluidoEm).getFullYear() === ano).length;
  const ag = ab.filter(p => p.status === AG).length,
    sb = ab.filter(p => p.status === SB).length,
    md = media(ab);
  // mostrador principal + faixas dos setores
  const STA = [NI, AND, SB, AG, COR];
  const maxS = Math.max(1, ...setores.map(s => ab.filter(p => p.setor === s).length));
  const strips = setores
    .map(s => {
      const l = ab.filter(p => p.setor === s),
        at = l.filter(atrasado).length,
        m = media(l);
      const nome = `<b><i></i>${esc(s)}</b><small>${plural(l.length, 'em aberto', 'em aberto')}${at ? ` · <em>${at} em atraso</em>` : ''}</small>`;
      return `<div class="strip" style="--sc:${SCOR[s]}">${ro ? `<div class="sname">${nome}</div>` : `<a class="sname" href="#" data-act="setor" data-s="${esc(s)}">${nome}</a>`}
      ${trilho(
        s,
        STA.map(st => [st, l.filter(p => p.status === st).length, STCOR[st], STESC[st], st]),
        maxS,
        { g: 'setor', id: s }
      )}
      <div class="spct"><b>${m == null ? '—' : pctTxt(m)}</b><small>% médio</small></div></div>`;
    })
    .join('');
  const hero = `<div class="hero">
    <section class="card readout">
    <div class="rtop">
    <div><span class="lab">${ro ? 'Projetos de ' + esc(ME.lado) + ' em aberto' : 'Projetos em aberto'}</span><b class="huge">${ab.length}</b>
      <p>${ro ? 'somente leitura' : 'nos 4 setores'}${md == null ? ' · nenhum em aberto' : ''}</p></div>${anel(md, 118)}</div>
      <div class="minis">${mini('em atraso', late.length, late.length ? 'hot' : '', ro ? '' : 'data-act="verStatus" data-s="atrasados"')}${mini('em stand by', sb, '', ro ? '' : 'data-act="verStatus" data-s="Stand by"')}
        ${mini('aguardando aprovação', ag, '', ehGeral() ? 'href="#aprovacoes"' : '')}${mini('concluídos em ' + ano, conAno, '', ro ? '' : 'href="#concluidos"')}</div></section>
    <section class="card">
          <div class="hd">
          <div>
          <h2>${ro ? esc(ME.lado) : 'Setores'}</h2>
      <p class="mute">projetos em aberto por situação e % médio de conclusão</p></div></div>
      ${legenda(STA.map(s => [s, STCOR[s]]))}${strips}${
        HSEL.g === 'setor'
          ? detGrafico(
              `${HSEL.id} · ${HSEL.s}`,
              ab.filter(p => p.setor === HSEL.id && p.status === HSEL.s),
              p => nomeU(p.resp)
            )
          : ''
      }</section></div>`;
  // tabela por setor, como na planilha
  const linha = (nome, l, act) => {
    const c = s => l.filter(p => p.status === s).length,
      a = l.filter(aberto),
      at = a.filter(atrasado).length,
      m = media(a);
    const n = v => `<td class="n${v ? '' : ' zero'}">${v}</td>`;
    return `<tr${act ? ` class="go" ${act}` : ''}>
      <td><b>${esc(nome)}</b></td>${n(l.length)}${n(c(NI))}${n(c(AND))}${n(c(SB))}${n(c(AG))}${n(c(COR))}${n(c(CON))}${n(c(CAN))}
      <td class="n${at ? ' late-n' : ' zero'}">${at}</td>
        <td>${m == null ? '<span class="mute">—</span>' : pbar(m)}</td></tr>`;
  };
  const tabelaSetor = `<section class="card">
    <div class="hd">
    <div>
    <h2>Projetos por setor</h2>
    <p class="mute">o mesmo quadro da planilha; % médio considera só os projetos em aberto</p></div></div>
    <div class="scroll">
    <table class="tset">
    <thead>
    <tr>
    <th>Setor</th>
    <th class="n">Total</th>
    <th class="n">Não iniciado</th>
    <th class="n">Em andamento</th>
    <th class="n">Stand by</th>
    <th class="n">Aguard. aprovação</th>
    <th class="n">Em correção</th>
    <th class="n">Concluídos</th>
    <th class="n">Cancelados</th>
    <th class="n">Em atraso</th>
    <th>% médio</th></tr></thead>
    <tbody>${setores
      .map(s =>
        linha(
          s,
          ps.filter(p => p.setor === s),
          ro ? '' : `data-act="setor" data-s="${esc(s)}"`
        )
      )
      .join('')}</tbody>
    ${setores.length > 1 ? `<tfoot>${linha('Total', ps, '')}</tfoot>` : ''}</table></div></section>`;
  const rs = [...new Set(ab.map(p => p.resp))]
    .map(id => ({ id, nome: nomeU(id), l: ab.filter(p => p.resp === id) }))
    .sort((a, b) => b.l.length - a.l.length || a.nome.localeCompare(b.nome));
  const maxR = Math.max(1, ...rs.map(r => r.l.length));
  // pedaços do gráfico por responsável: [rótulo, filtro, cor, textoEscuro]
  const RSEG = {
    dia: ['Em dia', p => !atrasado(p) && p.status !== SB, 'var(--s-and)'],
    atraso: ['Em atraso', atrasado, 'var(--s-late)'],
    sb: ['Stand by', p => p.status === SB, 'var(--s-sb)', 1]
  };
  const gResp = `<section class="card">
    <div class="hd">
    <h2>Em aberto por responsável</h2></div>
    ${legenda([
      ['Em dia', 'var(--s-and)'],
      ['Em atraso', 'var(--s-late)'],
      ['Stand by', 'var(--s-sb)']
    ])}
    ${
      rs.length
        ? rs
            .map(r =>
              hbar(
                r.nome,
                Object.entries(RSEG).map(([k, [l, f, c, dk]]) => [l, r.l.filter(f).length, c, dk, k]),
                maxR,
                undefined,
                '',
                { g: 'resp', id: r.id }
              )
            )
            .join('')
        : '<p class="empty">Nenhum projeto em aberto.</p>'
    }${
      HSEL.g === 'resp' && RSEG[HSEL.s]
        ? detGrafico(
            `${nomeU(HSEL.id)} · ${RSEG[HSEL.s][0]}`,
            ab.filter(p => p.resp === HSEL.id && RSEG[HSEL.s][1](p)),
            p => `${p.setor} · ${p.status}`
          )
        : ''
    }</section>`;
  const prox = ab
    .filter(p => ATIVOS.includes(p.status) && p.data && p.data >= h && dif(p.data, h) <= 15)
    .sort((a, b) => a.data.localeCompare(b.data));
  const gProx = `<section class="card">
    <div class="hd">
    <h2>Próximas entregas</h2><span class="mute">próximos 15 dias</span></div>
    ${
      prox.length
        ? `<ul class="agenda">${prox
            .map(p => {
              const z = prazo(p),
                d = pd(p.data);
              return `<li><a href="#p-${esc(p.id)}"><span class="dt"><b>${d.getDate()}</b><small>${MESES[d.getMonth()]}</small></span>
        <span class="agn"><b>${esc(p.nome)}</b><small>${cod(p)} · ${esc(nomeU(p.resp))}</small></span>
        <span class="agr"><span class="pz ${z.c}">${esc(z.t)}</span>${pbar(p.pct)}</span></a></li>`;
            })
            .join('')}</ul>`
        : '<p class="empty">Nenhuma entrega programada para os próximos 15 dias.</p>'
    }</section>`;
  const tAtr = `<section class="card">
    <div class="hd">
    <div>
    <h2>Projetos em atraso</h2>
    <p class="mute">${late.length ? plural(late.length, 'projeto passou', 'projetos passaram') + ' da data programada, do mais atrasado para o menos' : 'nenhum projeto passou da data programada'}</p></div></div>
    ${late.length ? projTabela(late, { setor: !ro }) : ''}</section>`;
  const meusAb = ro
      ? []
      : ab
          .filter(p => p.resp === ME.id)
          .sort((a, b) => prazo(a).k - prazo(b).k || prioIdx(a.prioridade) - prioIdx(b.prioridade)),
    mAt = meusAb.filter(atrasado).length;
  const cMeus = meusAb.length
    ? `<section class="card">
      <div class="hd">
      <div>
      <h2>Meus projetos</h2>
      <p class="mute">${plural(meusAb.length, 'projeto em aberto', 'projetos em aberto')} com você como responsável${mAt ? `, <b class="late-n">${mAt} em atraso</b>` : ''}. Do prazo mais curto para o mais longo.</p></div>
    <button class="btn sm" type="button" data-act="verMeus" title="Abre Todos os projetos já filtrado nos seus">Ver na lista completa${ico('seta', 15)}</button></div>
    <div class="mgrid">${meusAb
      .slice(0, 8)
      .map(p => cartaoProj(p, true))
      .join('')}</div>
    ${meusAb.length > 8 ? `<p class="mute" style="margin:10px 0 0;font-size:13.5px">E mais ${meusAb.length - 8} na lista completa.</p>` : ''}</section>`
    : '';
  const tAbertos = ro
    ? `<section class="card">
      <div class="hd">
      <h2>Projetos em aberto de ${esc(ME.lado)}</h2><span class="mute">somente leitura</span></div>
    ${
      ab.length
        ? projTabela(
            ab.sort((a, b) => prazo(a).k - prazo(b).k),
            { setor: false }
          )
        : '<p class="empty">Nenhum projeto em aberto.</p>'
    }</section>`
    : '';
  return `<div class="ph">
    <div>
    <h1>${ro ? 'Projetos de ' + esc(ME.lado) : 'Resumo dos projetos'}</h1>
    <p class="sub">Hoje é ${hojeTxt()}.</p></div>
      ${podeEditar() ? `<div class="acts"><button class="btn pri" type="button" data-act="novo">${ico('mais', 16)}Novo projeto</button></div>` : ''}</div>
    ${cMeus}${hero}${tAtr}${tabelaSetor}<div class="grid2">${gResp}${gProx}</div>${tAbertos}`;
}
