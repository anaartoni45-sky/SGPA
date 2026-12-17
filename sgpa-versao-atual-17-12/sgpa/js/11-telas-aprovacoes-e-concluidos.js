/* APROVAÇÕES, CONCLUÍDOS E CANCELADOS
   Fila de aprovação do administrador, painel de concluídos (mês, ano, responsável, setor) e cancelados. */
'use strict';

function vAprovacoes() {
  const l = S.projetos.filter(p => p.status === AG).sort((a, b) => a.enviadoEm - b.enviadoEm);
  const cor = S.projetos.filter(p => p.status === COR);
  return `<div class="ph">
    <div>
    <h1>Aprovações</h1>
    <p class="sub">Projetos que o responsável marcou como concluídos. Ao aprovar, o projeto vai para Concluídos. Ao reprovar, volta para o responsável como Em correção, com o motivo.</p></div></div>
    <section class="card">
    <div class="hd">
    <h2>Aguardando sua aprovação</h2><span class="mute">${plural(l.length, 'projeto', 'projetos')}</span></div>
    ${
      l.length
        ? `<div class="scroll">
          <table class="stack">
          <thead>
          <tr>
          <th>Nº</th>
          <th>Projeto</th>
          <th>Responsável</th>
          <th>Enviado</th>
          <th>Data programada</th>
          <th>Feito</th>
          <th></th></tr></thead>
          <tbody>${l
            .map(
              p => `<tr>
      <td class="id">${cod(p)}</td>
        <td class="nm"><a href="#p-${esc(p.id)}">${esc(p.nome)}</a><small>${esc(p.setor)} · ${esc(p.produto)}</small></td>
        <td>${esc(nomeU(p.resp))}</td>
      <td class="num">${quandoEl(p.enviadoEm)}</td>
        <td class="num">${p.data ? fdc(p.data) : '—'}</td>
        <td>${pbar(p.pct)}</td>
      <td>
        <div class="acts" style="flex-wrap:nowrap"><button class="btn sm danx" type="button" data-act="reprovar" data-id="${esc(p.id)}">Reprovar</button><button class="btn sm ok" type="button" data-act="aprovar" data-id="${esc(p.id)}">Aprovar</button></div></td></tr>`
            )
            .join('')}</tbody></table></div>`
        : '<p class="empty">Nada aguardando aprovação.</p>'
    }</section>
    ${
      cor.length
        ? `<section class="card">
      <div class="hd">
      <h2>Em correção</h2><span class="mute">reprovados que voltaram para o responsável</span></div>${projTabela(cor)}</section>`
        : ''
    }`;
}

function vConcluidos() {
  const todos = visiveis().filter(p => p.status === CON),
    anos = [
      ...new Set([new Date().getFullYear(), ...todos.map(p => new Date(p.concluidoEm).getFullYear())])
    ].sort((a, b) => b - a);
  const base = todos.filter(p => (!CF.setor || p.setor === CF.setor) && (!CF.resp || p.resp === CF.resp));
  const doAno = base.filter(p => new Date(p.concluidoEm).getFullYear() === +CF.ano);
  const lista = doAno
    .filter(p => CF.mes === '' || new Date(p.concluidoEm).getMonth() === +CF.mes)
    .sort((a, b) => b.concluidoEm - a.concluidoEm);
  const np = l => l.filter(p => noPrazo(p) === true).length,
    at = l => l.filter(p => noPrazo(p) === false).length,
    sd = l => l.filter(p => noPrazo(p) == null).length;
  const hojeM = new Date().getMonth(),
    anoAtual = +CF.ano === new Date().getFullYear();
  const porMes = MESES.map((m, i) => doAno.filter(p => new Date(p.concluidoEm).getMonth() === i));
  const maxM = Math.max(1, ...porMes.map(l => l.length));
  const atrs = doAno.filter(p => noPrazo(p) === false).map(p => dif(isoTs(p.concluidoEm), p.data));
  const comData = doAno.filter(p => noPrazo(p) != null).length;
  const C3 = [
    ['No prazo', 'var(--s-con)'],
    ['Com atraso', 'var(--s-late)'],
    ['Sem data', 'var(--s-ni)']
  ];
  // mês escolhido no gráfico: quem concluiu cada projeto, agrupado por responsável
  const nomeMes =
    CF.mes === '' ? '' : MESES_L[CF.mes].charAt(0).toUpperCase() + MESES_L[CF.mes].slice(1) + ' de ' + CF.ano;
  const fecharMes = '<button class="btn sm" type="button" data-act="cmesLimpar">Ver o ano inteiro</button>';
  const grupos = [...new Set(lista.map(p => p.resp))]
    .map(id => ({ nome: nomeU(id), l: lista.filter(p => p.resp === id) }))
    .sort((a, b) => b.l.length - a.l.length || a.nome.localeCompare(b.nome));
  const itemMes = p => {
    const r = noPrazo(p),
      res = r == null ? 'sem data' : r ? 'no prazo' : 'com atraso';
    return `<li><a href="#p-${esc(p.id)}" style="--sc:${SCOR[p.setor]}"><i></i>
      <span><b>${cod(p)}</b> ${esc(p.nome)}<small>${esc(p.setor)} · aprovado em ${fdc(isoTs(p.concluidoEm))} · ${res}</small></span></a></li>`;
  };
  const detMes =
    CF.mes === ''
      ? ''
      : `<div class="mdet" id="mdet">
    <div class="mdeth">
        <div><b>${nomeMes}: ${plural(lista.length, 'projeto concluído', 'projetos concluídos')}</b>
      <span class="mute">${grupos.length ? 'por responsável · clique num projeto para abrir' : 'nenhum projeto concluído neste mês com estes filtros'}</span></div>${fecharMes}</div>
    ${
      grupos.length
        ? `<div class="mdetg">${grupos
            .map(
              g => `<div class="mresp">
      <div class="mrh"><span class="av sm">${esc(iniciais(g.nome))}</span><b>${esc(g.nome)}</b><em>${g.l.length}</em></div>
      <ul>${g.l.map(itemMes).join('')}</ul></div>`
            )
            .join('')}</div>`
        : ''
    }</div>`;
  const gMes = `<section class="card">
    <div class="hd">
    <h2>Concluídos por mês em ${CF.ano}</h2><span class="mute">clique num mês para ver quem concluiu cada projeto</span></div>${legenda(C3)}
    <div class="vbars">${porMes
      .map((l, i) => {
        const t = l.length;
        return `<button type="button" class="vb${CF.mes !== '' && +CF.mes === i ? ' on' : ''}" data-act="cmes" data-m="${i}" aria-label="${MESES_L[i]}: ${t} concluídos" data-tip="${MESES_L[i]}: ${t} concluídos (${np(l)} no prazo, ${at(l)} com atraso${sd(l) ? ', ' + sd(l) + ' sem data' : ''})">
      <div class="vcol" style="height:${(t / maxM) * 100}%">${t ? `<em>${t}</em>` : ''}${[
        [np(l), C3[0][1]],
        [at(l), C3[1][1]],
        [sd(l), C3[2][1]]
      ]
        .filter(x => x[0])
        .map(([v, c]) => `<i style="flex:${v} 1 0;background:${c}"></i>`)
        .join('')}</div></button>`;
      })
      .join('')}</div>
    <div class="vlab">${MESES.map(m => `<span>${m}</span>`).join('')}</div>${detMes}</section>`;
  // por responsável: segue o mês escolhido no gráfico (ou o ano inteiro)
  const baseR = CF.mes === '' ? doAno : lista;
  const rs = [...new Set(baseR.map(p => p.resp))]
    .map(id => ({ nome: nomeU(id), l: baseR.filter(p => p.resp === id) }))
    .sort((a, b) => b.l.length - a.l.length);
  const maxR = Math.max(1, ...rs.map(r => r.l.length));
  const gResp = `<section class="card">
    <div class="hd">
    <h2>Por responsável em ${CF.mes === '' ? CF.ano : nomeMes}</h2></div>${legenda(C3)}
    ${
      rs.length
        ? rs
            .map(r =>
              hbar(
                r.nome,
                [
                  ['No prazo', np(r.l), C3[0][1]],
                  ['Com atraso', at(r.l), C3[1][1]],
                  ['Sem data', sd(r.l), C3[2][1]]
                ],
                maxR
              )
            )
            .join('')
        : `<p class="empty">Nenhum projeto concluído ${CF.mes === '' ? 'neste ano' : 'neste mês'}.</p>`
    }</section>`;
  const porAno = anos.map(a => {
    const l = base.filter(p => new Date(p.concluidoEm).getFullYear() === a),
      c = l.filter(p => noPrazo(p) != null).length;
    return { a, n: l.length, np: np(l), taxa: c ? np(l) / c : null };
  });
  const gAno = `<section class="card">
    <div class="hd">
    <h2>Por ano</h2></div>
    <table>
    <thead>
    <tr>
    <th>Ano</th>
    <th class="n">Concluídos</th>
    <th class="n">No prazo</th>
    <th class="n">% no prazo</th></tr></thead>
    <tbody>${porAno
      .map(
        r => `<tr class="go" data-act="cano" data-a="${r.a}">
      <td><b>${r.a}</b></td>
      <td class="n">${r.n}</td>
      <td class="n">${r.np}</td>
      <td class="n">${r.taxa == null ? '—' : pctTxt(r.taxa)}</td></tr>`
      )
      .join('')}</tbody></table>
    <p class="mute" style="font-size:13.5px;margin:10px 0 0">No prazo: aprovado até a data programada.</p></section>`;
  const SS = visiveis().filter(p => p.status === CON),
    ro = ME.perfil === 'atividades',
    setsC = ro ? [ME.lado] : CF.setor ? [CF.setor] : SETORES;
  // a contagem das abas segue ano, mês e responsável escolhidos, igual à lista abaixo
  const noPeriodo = todos.filter(
    p =>
      (!CF.resp || p.resp === CF.resp) &&
      new Date(p.concluidoEm).getFullYear() === +CF.ano &&
      (CF.mes === '' || new Date(p.concluidoEm).getMonth() === +CF.mes)
  );
  const tabCon = l => `<div class="scroll pscroll">
      <table class="stack ctab">
      <colgroup><col class="c-id"><col><col class="c-rs"><col class="c-dt"><col class="c-ap"><col class="c-res"></colgroup>
    <thead>
      <tr>
      <th>Nº</th>
      <th>Projeto</th>
      <th>Responsável</th>
      <th>Data programada</th>
      <th>Aprovado em</th>
      <th>Resultado</th></tr></thead>
      <tbody>${l
        .map(p => {
          const r = noPrazo(p);
          return `<tr class="go" data-act="abrir" data-id="${esc(p.id)}">
          <td class="id">${cod(p)}${meuTag(p) ? `<small>${meuTag(p)}</small>` : ''}</td>
          <td class="nm"><a href="#p-${esc(p.id)}">${esc(p.nome)}</a><small>${esc(p.produto)} · ${esc(p.local)}</small></td>
          <td>${esc(nomeU(p.resp))}</td>
        <td class="num">${p.data ? fdc(p.data) : '—'}</td>
          <td class="num">${fdc(isoTs(p.concluidoEm))}</td>
          <td>${r == null ? '<span class="mute">Sem data</span>' : r ? '<span class="st con">No prazo</span>' : `<span class="st late">${dias(dif(isoTs(p.concluidoEm), p.data))} depois</span>`}</td></tr>`;
        })
        .join('')}</tbody></table></div>`;
  return `<div class="ph">
    <div>
    <h1>Concluídos</h1>
    <p class="sub">Projetos aprovados pelo administrador, separados por setor. Use os filtros para ver por ano, mês ou responsável.</p></div></div>
    ${ro ? '' : abasSetor(CF.setor, 'csetor', v => (v ? noPeriodo.filter(p => p.setor === v) : noPeriodo).length)}
    <div class="toolbar">
      <select class="inp" id="cano" data-chg="cano" aria-label="Ano">${opts(
        anos.map(a => [a, String(a)]),
        CF.ano
      )}</select>
      <select class="inp" id="cmes" data-chg="cmesSel" aria-label="Mês">${opts([['', 'Ano inteiro'], ...MESES_L.map((m, i) => [i, m.charAt(0).toUpperCase() + m.slice(1)])], CF.mes)}</select>
      <select class="inp" id="cres" data-chg="cres" aria-label="Responsável">${opts([['', 'Todos os responsáveis'], ...[...new Set(SS.map(p => p.resp))].map(id => [id, nomeU(id)]).sort((a, b) => a[1].localeCompare(b[1]))], CF.resp)}</select>
    </div>
    <div class="kpis">${kpi('Concluídos em ' + CF.ano, doAno.length)}${anoAtual ? kpi('Neste mês (' + MESES[hojeM] + ')', porMes[hojeM].length) : kpi('Melhor mês', Math.max(...porMes.map(l => l.length)), '', '', MESES_L[porMes.findIndex(l => l.length === Math.max(...porMes.map(x => x.length)))])}
      ${kpi('Entregues no prazo', comData ? pctTxt(np(doAno) / comData) : '—', '', '', `${np(doAno)} de ${comData} com data`)}${kpi('Atraso médio', atrs.length ? dias(Math.round(atrs.reduce((s, v) => s + v, 0) / atrs.length)) : '—', '', '', 'entre os que atrasaram')}</div>
    ${gMes}<div class="grid2">${gResp}${gAno}</div>
    <div class="lsth">
      <h2>${CF.mes !== '' ? 'Concluídos em ' + MESES_L[CF.mes] + ' de ' + CF.ano : 'Concluídos em ' + CF.ano}${CF.setor ? ' · ' + esc(CF.setor) : ', por setor'}</h2>${CF.mes !== '' ? '<button class="btn sm ghost" type="button" data-act="cmesLimpar">Ver o ano inteiro</button>' : ''}</div>
    ${secoesSetor(
      setsC,
      s => lista.filter(p => p.setor === s).length,
      s => {
        const l = lista.filter(p => p.setor === s),
          cd = l.filter(p => noPrazo(p) != null).length;
        return `<section class="card ssec" style="--sc:${SCOR[s]}" aria-label="${esc(s)}">${cabSetor(s, `${plural(l.length, 'concluído', 'concluídos')}${cd ? ` · ${pctTxt(np(l) / cd)} no prazo` : ''}`)}
      ${l.length ? tabCon(l) : `<p class="empty">Nenhum projeto de ${esc(s)} concluído neste período.</p>`}</section>`;
      },
      'concluídos'
    )}`;
}

function vCancelados() {
  const l = visiveis()
    .filter(p => p.status === CAN)
    .sort((a, b) => b.canceladoEm - a.canceladoEm);
  return `<div class="ph">
    <div>
    <h1>Cancelados</h1>
    <p class="sub">Projetos que não vão continuar. Nada é apagado: o histórico e a lista de material ficam guardados${ehGeral() ? ' e você pode reativar qualquer um' : ' e o administrador pode reativar'}.</p></div></div>
    <section class="card">${
      l.length
        ? `<div class="scroll">
          <table class="stack">
          <thead>
          <tr>
          <th>Nº</th>
          <th>Projeto</th>
          <th>Responsável</th>
          <th>Cancelado em</th>
          <th>Por</th>
          <th>Motivo</th>
          <th>Feito</th>${ehGeral() ? '<th></th>' : ''}</tr></thead>
          <tbody>${l
            .map(
              p => `<tr class="go" data-act="abrir" data-id="${esc(p.id)}">
      <td class="id">${cod(p)}</td>
        <td class="nm"><a href="#p-${esc(p.id)}">${esc(p.nome)}</a><small>${esc(p.setor)} · ${esc(p.produto)}</small></td>
        <td>${esc(nomeU(p.resp))}</td>
      <td class="num">${fdc(isoTs(p.canceladoEm))}</td>
        <td>${esc(nomeU(p.canceladoPor))}</td>
        <td style="min-width:220px">${esc(p.motivoCancel)}</td>
        <td>${pbar(p.pct)}</td>
      ${ehGeral() ? `<td><button class="btn sm" type="button" data-act="reativar" data-id="${esc(p.id)}">Reativar</button></td>` : ''}</tr>`
            )
            .join('')}</tbody></table></div>`
        : '<p class="empty">Nenhum projeto cancelado.</p>'
    }</section>
    <p class="mute" style="font-size:14px">Um projeto vai para cá quando o responsável ou o administrador cancela, com o motivo. Quem está em stand by há ${dias(S.opcoes.diasStandbyMax)} recebe a pergunta se o projeto continua.</p>`;
}
