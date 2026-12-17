/* ATIVIDADES, USUÁRIOS E CONFIGURAÇÕES
   Aviso do módulo de Atividades (em breve), cadastro de usuários e as listas de opções e alertas. */
'use strict';

function vAtividades() {
  return `<div class="ph">
    <div>
    <h1>${ME.perfil === 'atividades' ? 'Minhas atividades' : 'Atividades'}</h1>
    <p class="sub">Este módulo vem na próxima etapa, depois que o módulo de Projetos estiver aprovado.</p></div></div>
    <section class="card">
    <p class="empty">O módulo de Atividades ainda não foi construído.${ME.perfil === 'atividades' ? ` Por enquanto você vê o resumo dos projetos de ${esc(ME.lado)}.` : ''}</p></section>`;
}

function vUsuarios() {
  const l = [...S.usuarios].sort((a, b) => b.ativo - a.ativo || a.nome.localeCompare(b.nome));
  const resp = u => S.projetos.filter(p => p.resp === u.id && aberto(p)).length;
  return `<div class="ph">
    <div>
    <h1>Usuários</h1>
    <p class="sub">Só o administrador cria acessos. Quem tem perfil Projetos entra automaticamente na lista de responsáveis.</p></div>
    <div class="acts"><button class="btn pri" type="button" data-act="novoUsuario">${ico('mais', 16)}Novo usuário</button></div></div>
    <section class="card">
      <div class="scroll">
      <table class="stack tusr">
      <thead>
      <tr>
      <th>Nome</th>
      <th>Perfil</th>
      <th>E-mail para alertas</th>
      <th class="n">Em aberto</th>
      <th>Situação</th>
      <th></th></tr></thead>
    <tbody>${l
      .map(
        u => `<tr>
          <td class="nm">${esc(u.nome)}${u.id === ME.id ? ' <span class="mute">(você)</span>' : ''}<small>usuário ${esc(u.usuario)}</small></td>
      <td class="nm">${esc(PERFIS[u.perfil])}${u.lado ? `<small>${esc(u.lado)}</small>` : ''}</td>
        <td>${u.email ? esc(u.email) : '<span class="mute">sem e-mail</span>'}</td>
        <td class="n">${u.perfil === 'atividades' ? '—' : resp(u)}</td>
      <td>${u.ativo ? '<span class="st con">Ativo</span>' : '<span class="st ni">Desativado</span>'}</td>
      <td>
        <div class="acts" style="flex-wrap:nowrap;justify-content:flex-end"><button class="btn sm" type="button" data-act="editarUsuario" data-id="${esc(u.id)}">Editar</button><button class="btn sm" type="button" data-act="senhaUsuario" data-id="${esc(u.id)}">Nova senha</button>
      ${u.id !== ME.id ? `<button class="btn sm ${u.ativo ? 'dan' : ''}" type="button" data-act="ativarUsuario" data-id="${esc(u.id)}">${u.ativo ? 'Desativar' : 'Reativar'}</button>` : ''}</div></td></tr>`
      )
      .join('')}</tbody></table></div></section>
    <section class="card">
        <div class="hd">
        <h2>O que cada perfil vê</h2></div>
        <ul class="plain">
      <li><b>Geral</b>: tudo. Projetos, aprovações, concluídos, atividades, usuários e configurações.</li>
      <li><b>Projetos</b>: todos os projetos de todos os setores. Cadastra, edita, marca a lista de material e envia para aprovação os projetos de que é responsável.</li>
      <li><b>Atividades</b>: ligado a Agro ou Estruturas. Vê as suas atividades e um resumo, só para leitura, dos projetos do seu lado.</li></ul></section>`;
}

function vConfig() {
  const O = S.opcoes,
    uso = (k, v) => S.projetos.filter(p => p[k] === v).length;
  const lista = (tipo, titulo, campo, desc, ordem) => `<section class="card">
    <div class="hd">
    <h2>${titulo}</h2></div>
    <p class="mute" style="margin:-4px 0 10px;font-size:13.5px">${desc}</p>
    <ul class="opt-list">${
      O[tipo]
        .map(
          (v, i) => `<li><span>${esc(v)} <small>${plural(uso(campo, v), 'projeto', 'projetos')}</small></span>
      ${ordem ? `<button class="ib" type="button" data-act="optSobe" data-t="${tipo}" data-i="${i}" aria-label="Subir ${esc(v)}" ${i ? '' : 'disabled'}>${ico('cima', 16)}</button><button class="ib" type="button" data-act="optDesce" data-t="${tipo}" data-i="${i}" aria-label="Descer ${esc(v)}" ${i < O[tipo].length - 1 ? '' : 'disabled'}>${ico('baixo', 16)}</button>` : ''}
      <button class="ib del" type="button" data-act="optDel" data-t="${tipo}" data-i="${i}" aria-label="Remover ${esc(v)}">${ico('x', 16)}</button></li>`
        )
        .join('') || '<li class="mute">Lista vazia.</li>'
    }</ul>
    <div class="addrow"><input class="inp" id="opt-${tipo}" placeholder="Adicionar" aria-label="Adicionar em ${titulo}" data-enter="optAdd" data-t="${tipo}"><button class="btn" type="button" data-act="optAdd" data-t="${tipo}">Adicionar</button></div>
    ${tipo === 'prioridades' ? `<div class="acts" style="margin-top:12px"><span class="mute" style="font-size:13.5px">Modelos prontos:</span><button class="btn sm" type="button" data-act="prioPreset" data-m="nivel">Alta / Média / Baixa</button><button class="btn sm" type="button" data-act="prioPreset" data-m="numero">1 a 5</button></div>` : ''}</section>`;
  return `<div class="ph">
    <div>
    <h1>Configurações</h1>
    <p class="sub">Listas de opções usadas no cadastro de projetos. Só o administrador altera.</p></div></div>
    <div class="cfg">${lista('produtos', 'Produtos', 'produto', 'Produto a que o projeto pertence.')}
      ${lista('prioridades', 'Prioridades', 'prioridade', 'A primeira da lista é a mais urgente. Ordena a fila de projetos.', true)}
      ${lista('locais', 'Locais', 'local', 'Onde o projeto é feito.')}
      <section class="card">
        <div class="hd">
        <h2>Alertas</h2></div>
        <p class="mute" style="margin:-4px 0 12px;font-size:13.5px">Os alertas vão só para o responsável do projeto, no sininho. Na versão final, também por e-mail (nesta demonstração o e-mail não é enviado). <a href="exemplo-email.html">Ver como vai ficar o e-mail</a>.</p>
        <div class="cfgn"><label for="cfgEnt"><b>Lembrete de entrega</b><small>o responsável é avisado quando a data programada está a</small></label>
          <span class="cfgv"><input class="inp" type="number" min="1" max="30" id="cfgEnt" data-chg="cfgNum" data-k="diasEntrega" value="${O.diasEntrega}">dias</span></div>
        <div class="cfgn"><label for="cfgLemb"><b>Lembrete de projeto sem data</b><small>o responsável é lembrado de definir a data a cada</small></label>
          <span class="cfgv"><input class="inp" type="number" min="1" max="60" id="cfgLemb" data-chg="cfgNum" data-k="diasLembrete" value="${O.diasLembrete}">dias</span></div>
        <div class="cfgn"><label for="cfgPar"><b>Sugerir stand by</b><small>quando o % não sobe há</small></label>
          <span class="cfgv"><input class="inp" type="number" min="1" max="120" id="cfgPar" data-chg="cfgNum" data-k="diasParado" value="${O.diasParado}">dias</span></div>
        <div class="cfgn"><label for="cfgSb"><b>Perguntar se o projeto continua</b><small>quando está em stand by há. Se não continua, vai para Cancelados.</small></label>
          <span class="cfgv"><input class="inp" type="number" min="1" max="365" id="cfgSb" data-chg="cfgNum" data-k="diasStandbyMax" value="${O.diasStandbyMax}">dias</span></div>
        <ul class="plain" style="margin-top:12px;font-size:14px">
            <li>Projeto em atraso: um aviso quando passa da data programada.</li>
            <li>Aprovação: o administrador recebe quando alguém marca como concluído; o responsável recebe a aprovação ou a reprovação com o motivo.</li></ul></section>
      <section class="card">
        <div class="hd">
        <h2>Cópia de segurança</h2></div>
        <p class="mute" style="margin:-4px 0 12px;font-size:13.5px">Baixa um arquivo com todos os dados (projetos, listas, peças, histórico, avisos e usuários). Guarde em outro lugar, como uma pasta da rede. Se algo for apagado por engano, dá para voltar por esse arquivo. Na versão com banco, uma cópia é feita sozinha todo dia.</p>
        <div class="acts"><button class="btn" type="button" data-act="copiaBaixar">${ico('baixo', 16)}Baixar cópia agora</button><button class="btn" type="button" data-act="copiaRestaurar">Restaurar de uma cópia</button></div>
        <p class="mute" style="margin:10px 0 0;font-size:13.5px">${(() => {
          const u = O.ultimaCopia,
            d = u ? Math.floor((Date.now() - u) / 864e5) : null;
          return !u
            ? '<b class="late">Nenhuma cópia baixada ainda.</b>'
            : `Última cópia: ${fdt(u)}${d >= 7 ? ` <b class="late">(há ${dias(d)}; baixe uma nova)</b>` : ''}.`;
        })()}</p></section>
      <section class="card">
            <div class="hd">
            <h2>Setores e situações</h2></div>
            <p class="mute" style="margin:-4px 0 10px;font-size:13.5px">Fixos, porque o número do projeto é por setor e as situações seguem o fluxo de aprovação.</p>
        <p style="margin:0 0 10px">${SETORES.map(s => `<span class="st pr" style="margin:0 4px 4px 0">${esc(s)} · ${SIG[s]}</span>`).join('')}</p>
        <p style="margin:0">${STATUS.map(s => `<span style="margin:0 4px 4px 0;display:inline-block">${stChip(s)}</span>`).join('')}</p></section></div>`;
}
