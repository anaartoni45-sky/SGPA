/* JANELAS
   Novo projeto, editar, importar planilha, stand by, retomar, concluir, aprovar, reprovar, cancelar, usuários e senha. */
'use strict';

const numPrev = s => (s ? `${SIG[s]}-${String(numeroPrevisto(s)).padStart(3, '0')}` : 'escolha o setor');
const comAtual = (arr, v) => (v && !arr.includes(v) ? [...arr, v] : arr);
// campo da lista de material no novo projeto: caixa com botão, nome do arquivo escolhido e arrastar e soltar
const ARQ_VAZIO =
  '<b>Anexar a planilha do Excel</b><small>.xlsx<span class="arqdr"> · ou arraste o arquivo para cá</span></small>';
const arqCampo = () => `<div class="arqbox" id="arqbox">
    <label class="arqm"><input type="file" name="arq" class="arqin" accept=".xlsx,.xlsm" data-chg="arqEsc" aria-labelledby="arqLab arqTxt">
      <span class="arqi">${ico('anexo', 20)}</span><span class="arqt" id="arqTxt">${ARQ_VAZIO}</span>
      <span class="btn sm arqb" aria-hidden="true">Escolher arquivo</span></label>
    <button class="ib arqx" type="button" data-act="arqTira" aria-label="Tirar o arquivo escolhido" hidden>${ico('x', 16)}</button></div>`;
function arqMostra(inp) {
  const f = inp.files[0],
    box = inp.closest('.arqbox');
  box.classList.toggle('tem', !!f);
  box.querySelector('.arqi').innerHTML = ico(f ? 'check' : 'anexo', 20);
  box.querySelector('.arqt').innerHTML = f
    ? `<b>${esc(f.name)}</b><small>${tamanho(f.size)} · a lista é lida depois de cadastrar o projeto</small>`
    : ARQ_VAZIO;
  box.querySelector('.arqb').textContent = f ? 'Trocar' : 'Escolher arquivo';
  box.querySelector('.arqx').hidden = !f;
}

// novo projeto e editar projeto
function projModal(p) {
  const novo = !p,
    O = S.opcoes,
    rsp = responsaveis(p && p.resp);
  const d = p || {
    setor: F.setor || '',
    prioridade: O.prioridades[Math.floor((O.prioridades.length - 1) / 2)] || '',
    nome: '',
    produto: '',
    resp: rsp.some(u => u.id === ME.id) ? ME.id : '',
    local: O.locais[0] || '',
    data: '',
    semData: false,
    status: NI,
    obs: ''
  };
  const sb = p && p.status === SB;
  openModal(
    mhead(novo ? 'Novo projeto' : `Editar ${cod(p)}`) +
      `<div class="mb">
        <div class="fg">
    <label class="f"><span>Setor <em>*</em></span><select name="setor" ${novo ? 'data-chg="numPrev"' : 'disabled'}>${opts(SETORES, d.setor, 'Escolha o setor')}</select>${novo ? '' : '<small>O setor não muda: o número é por setor.</small>'}</label>
    <label class="f"><span>Número</span><input id="numPrev" readonly value="${esc(novo ? numPrev(d.setor) : cod(p))}">${novo ? '<small>Gerado automaticamente, em sequência dentro do setor.</small>' : ''}</label>
    <label class="f full"><span>Nomenclatura do projeto <em>*</em></span><input name="nome" value="${esc(d.nome)}" maxlength="140" autocomplete="off" ${novo ? 'autofocus' : ''}></label>
    <label class="f"><span>Produto <em>*</em></span><select name="produto">${opts(comAtual(O.produtos, d.produto), d.produto, 'Escolha o produto')}</select></label>
    <label class="f"><span>Prioridade <em>*</em></span><select name="prioridade">${opts(comAtual(O.prioridades, d.prioridade), d.prioridade, 'Escolha')}</select></label>
    <label class="f"><span>Responsável <em>*</em></span><select name="resp">${opts(
      rsp.map(u => [u.id, u.nome + (u.ativo ? '' : ' (desativado)')]),
      d.resp,
      'Escolha o responsável'
    )}</select>${novo && d.resp === ME.id ? '<small>Já vem com você. Pode trocar.</small>' : ''}</label>
    <label class="f"><span>Local <em>*</em></span><select name="local">${opts(comAtual(O.locais, d.local), d.local, 'Escolha')}</select></label>
    <label class="f"><span>Data programada <em>*</em></span><input type="date" name="data" value="${esc(d.data)}" ${sb || d.semData ? 'disabled' : ''}></label>
    <div class="f"><span aria-hidden="true">&nbsp;</span><label class="ck"><input type="checkbox" name="semData" data-chg="semData" ${d.semData ? 'checked' : ''} ${sb ? 'disabled' : ''}>Sem data programada ainda</label></div>
    ${sb ? '<p class="note full" style="margin:0">O projeto está em stand by: a nova data é pedida quando ele for retomado.</p>' : ''}
    ${novo || [NI, AND].includes(p.status) ? `<label class="f"><span>Situação</span><select name="status">${opts([NI, AND], d.status)}</select><small>Muda sozinha para Em andamento quando o % sobe.</small></label>` : ''}
    <label class="f full"><span>Observações</span><textarea name="obs" maxlength="2000">${esc(d.obs)}</textarea></label>
    ${novo ? `<div class="f full"><span id="arqLab">Lista de material (opcional)</span>${arqCampo()}<small>Você confere a lista antes de ela entrar no projeto.</small></div>` : ''}
    </div></div>` +
      mfoot(novo ? 'Cadastrar projeto' : 'Salvar alterações'),
    f => {
      if (p) p = pj(p.id) || p; // alguém pode ter salvo enquanto a janela estava aberta: usa o projeto como está agora
      const E = f.elements,
        v = n => (E[n] ? String(E[n].value).trim() : '');
      const dd = {
        setor: novo ? v('setor') : p.setor,
        nome: v('nome'),
        produto: v('produto'),
        prioridade: v('prioridade'),
        resp: v('resp'),
        local: v('local'),
        data: v('data'),
        semData: E.semData.checked,
        status: E.status ? v('status') : '',
        obs: E.obs.value.trim()
      };
      if (!dd.setor) return err(f, 'Escolha o setor.', 'setor');
      if (!dd.nome) return err(f, 'Escreva a nomenclatura do projeto.', 'nome');
      if (!dd.produto) return err(f, 'Escolha o produto.', 'produto');
      if (!dd.prioridade) return err(f, 'Escolha a prioridade.', 'prioridade');
      if (!dd.resp) return err(f, 'Escolha o responsável.', 'resp');
      if (!dd.local) return err(f, 'Escolha o local.', 'local');
      if (!sb && !dd.semData && !dd.data)
        return err(f, 'Informe a data programada ou marque "Sem data programada ainda".', 'data');
      if (!sb && !dd.semData && dd.data < hoje() && (novo || dd.data !== p.data))
        return err(f, 'A data programada já passou. Escolha hoje ou uma data futura.', 'data');
      if (novo) {
        const arq = E.arq.files[0],
          np = criarProjeto(dd);
        closeModal();
        save();
        ir('p-' + np.id);
        toast(`Projeto ${cod(np)} cadastrado.`);
        if (arq) anexar(np.id, arq);
      } else {
        if (sb) {
          dd.data = p.data;
          dd.semData = p.semData;
        }
        const n = editarProjeto(p, dd);
        closeModal();
        commit(n ? 'Alterações salvas.' : 'Nada mudou.');
      }
    }
  );
}

let IMP = null;
async function anexar(pid, file, lista) {
  if (!/\.(xlsx|xlsm)$/i.test(file.name)) return toast('Escolha uma planilha .xlsx.');
  try {
    IMP = { pid, r: await lerLista(file), lista, i: 0 };
    impModal();
  } catch (e) {
    console.error(e);
    toast(
      e.amigavel
        ? e.message
        : 'Não consegui ler esta planilha. Confira se ela abre no Excel e se está salva como .xlsx.'
    );
  }
}
function impModal() {
  const { r, lista } = IMP,
    t = r.abas[IMP.i],
    E = t.etapas,
    tot = t.itens.length * E.length,
    mk = t.itens.reduce((s, it) => s + it.mk.length, 0);
  const D = lista ? comparar(lista, t) : null,
    cols = t.cols.filter(c => t.itens.some(i => i.v[c.k])).slice(0, 6);
  openModal(
    mhead(lista ? `Atualizar "${lista.nome}"` : 'Anexar lista de material') +
      `<div class="mb">
    ${
      r.abas.length > 1
        ? `<label class="f" style="margin-bottom:12px"><span>Aba da planilha</span><select id="impAba" data-chg="impAba">${opts(
            r.abas.map((a, i) => [i, `${a.aba} (${plural(a.itens.length, 'item', 'itens')})`]),
            IMP.i
          )}</select></label>`
        : ''
    }
    <p class="note">Arquivo <b>${esc(r.arquivo)}</b>, aba <b>${esc(t.aba)}</b>: ${plural(t.itens.length, 'item', 'itens')}${t.titulo ? ` (${esc(t.titulo)})` : ''}.
      ${t.semEtapas ? 'Não encontrei colunas de marcação, então cada item terá uma caixa <b>Feito</b>.' : `Etapas para marcar: <b>${E.map(e => esc(e.n)).join(', ')}</b>. ${E.length > 1 ? `Cada item vale as etapas marcadas ÷ ${E.length}.` : ''}`}</p>
    ${
      D
        ? `<div class="diff"><span class="st and">${plural(D.mantidos.length, 'item continua', 'itens continuam')}</span><span class="st con">${plural(D.novos.length, 'item novo', 'itens novos')}</span><span class="st late">${plural(D.removidos.length, 'item sai', 'itens saem')}</span></div>
      <p class="mute" style="font-size:13.5px;margin:0 0 10px">As marcações feitas no sistema ficam nos itens que continuam.${
        D.removidos.length
          ? ' Saem: ' +
            D.removidos
              .slice(0, 6)
              .map(i => esc(nomeItem(i)))
              .join(', ') +
            (D.removidos.length > 6 ? '…' : '') +
            '.'
          : ''
      }</p>`
        : `<label class="f" style="margin-bottom:12px"><span>Nome da lista</span><input name="nome" value="${esc(t.nome)}" maxlength="120"></label>`
    }
    ${mk ? `<label class="ck"><input type="checkbox" name="marcas" checked>Trazer as marcações que já estão na planilha (${mk} de ${tot} ${E.length > 1 ? 'etapas' : 'caixas'} marcadas)</label>` : ''}
    <div class="prev">
      <table>
      <thead>
      <tr>${cols.map(c => `<th>${esc(c.n)}</th>`).join('')}${E.map(e => `<th class="c">${esc(e.n)}</th>`).join('')}</tr></thead>
      <tbody>${t.itens
        .slice(0, 40)
        .map(
          it =>
            `<tr>${cols.map(c => `<td>${esc(it.v[c.k] || '')}</td>`).join('')}${E.map(e => `<td class="c">${it.mk.includes(e.k) ? '✓' : '<span class="zero">·</span>'}</td>`).join('')}</tr>`
        )
        .join('')}</tbody></table></div>
    ${t.itens.length > 40 ? `<p class="mute" style="font-size:13px;margin:6px 0 0">Mostrando 40 de ${t.itens.length} itens.</p>` : ''}
    </div>` +
      mfoot(lista ? 'Atualizar lista' : 'Anexar lista'),
    f => {
      const cm = !!(f.elements.marcas && f.elements.marcas.checked),
        p = pj(IMP.pid);
      if (lista) {
        atualizarLista(lista, t, r.arquivo, cm);
        evento(
          p.id,
          'lista',
          `Lista "${lista.nome}" atualizada com ${r.arquivo}: ${D.novos.length} novos, ${D.removidos.length} removidos.`
        );
        closeModal();
        commit('Lista atualizada.');
      } else {
        const nome = String(f.elements.nome.value).trim() || t.nome;
        const l = criarLista(p.id, t, nome, r.arquivo, cm, 'planilha');
        closeModal();
        commit(
          `Lista anexada com ${plural(t.itens.length, 'item', 'itens')}. O projeto está em ${pctTxt(p.pct)}.`
        );
        setTimeout(() => {
          const el = document.getElementById('lista-' + l.id);
          if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }, 60);
      }
    },
    true
  );
}
function colarModal(pid) {
  openModal(
    mhead('Colar lista') +
      `<div class="mb">
        <p class="note">Cole a lista com um item por linha. Linhas que começam com <b>[x]</b> ou <b>✔</b> entram já marcadas; <b>[ ]</b> entra em branco. Cada item ganha uma caixa para marcar.</p>
    <label class="f" style="margin-bottom:12px"><span>Nome da lista</span><input name="nome" value="Checklist" maxlength="120"></label>
    <label class="f"><span>Itens <em>*</em></span><textarea name="txt" rows="10" style="min-height:200px" placeholder="[ ] Cortar chapas&#10;[x] Comprar parafusos&#10;Soldar estrutura" autofocus></textarea></label></div>` +
      mfoot('Criar lista'),
    f => {
      const its = lerTexto(f.elements.txt.value);
      if (!its.length) return err(f, 'Cole pelo menos um item.', 'txt');
      const p = pj(pid),
        nome = String(f.elements.nome.value).trim() || 'Checklist';
      criarLista(
        pid,
        { cols: [{ k: 'item', n: 'Item' }], etapas: ETAPA_UNICA.map(e => ({ ...e })), itens: its },
        nome,
        '',
        true,
        'texto'
      );
      closeModal();
      commit(`Lista criada com ${plural(its.length, 'item', 'itens')}. O projeto está em ${pctTxt(p.pct)}.`);
    }
  );
}
// a janela foi confirmada, mas outra pessoa já tinha mudado o projeto nesse meio tempo
function outraPessoa(msg) {
  closeModal();
  render();
  toast(msg);
}
function standbyModal(p) {
  confirmar({
    titulo: `Colocar ${cod(p)} em stand by`,
    ok: 'Colocar em stand by',
    msg: `${p.data ? `A contagem do prazo fica congelada em <b>${dias(dif(p.data, hoje()))}</b>` : 'O projeto está sem data programada'} e o sistema passa a mostrar há quantos dias ele está parado. Para sair do stand by será preciso informar a nova data.`,
    campo:
      '<label class="f" style="margin-top:14px"><span>Motivo (opcional)</span><textarea name="motivo" maxlength="500"></textarea></label>',
    fn: f => {
      p = pj(p.id) || p; // alguém pode ter salvo enquanto a janela estava aberta: usa o projeto como está agora
      standby(p, f.elements.motivo.value.trim());
      closeModal();
      commit(`${cod(p)} está em stand by.`);
    }
  });
}
function retomarModal(p) {
  openModal(
    mhead(`Retomar ${cod(p)}`) +
      `<div class="mb">
        <p style="margin:0 0 14px">Parado há <b>${dias(dif(hoje(), p.sbDesde))}</b>. Para tirar do stand by, informe a nova data programada.</p>
    <div class="fg"><label class="f"><span>Nova data programada</span><input type="date" name="data" min="${hoje()}" autofocus></label>
    <div class="f"><span aria-hidden="true">&nbsp;</span><label class="ck"><input type="checkbox" name="semData" data-chg="semData">Sem data programada ainda</label></div></div>
    <p class="mute" style="font-size:13.5px;margin:12px 0 0">Sem data, o responsável recebe um lembrete a cada ${dias(S.opcoes.diasLembrete)}.</p></div>` +
      mfoot('Retomar projeto'),
    f => {
      p = pj(p.id) || p; // alguém pode ter salvo enquanto a janela estava aberta: usa o projeto como está agora
      try {
        retomar(p, f.elements.data.value, f.elements.semData.checked);
      } catch (e) {
        return err(f, e.message, 'data');
      }
      closeModal();
      commit(`${cod(p)} saiu do stand by.`);
    }
  );
}
function concluirModal(p) {
  const falta = p.pct < 0.9995;
  const aviso = falta
    ? `<span class="note warn" style="display:block">O andamento está em <b>${pctTxt(p.pct)}</b>. Confira se a lista está toda marcada antes de concluir.</span>`
    : '';

  // administrador: conclui direto, porque é ele mesmo quem aprovaria
  if (ehGeral()) {
    confirmar({
      titulo: `Concluir ${cod(p)}`,
      ok: 'Concluir projeto',
      cls: 'ok',
      msg: `${aviso}Como você é o administrador, não precisa de aprovação: o projeto vai direto para <b>Concluídos</b>${p.resp !== ME.id ? ` e ${esc(nomeU(p.resp))} recebe um aviso` : ''}.`,
      campo:
        '<label class="f" style="margin-top:14px"><span>Observação (opcional)</span><textarea name="obs" maxlength="500"></textarea></label>',
      fn: f => {
        p = pj(p.id) || p; // alguém pode ter salvo enquanto a janela estava aberta: usa o projeto como está agora
        if (!ATIVOS.includes(p.status))
          return outraPessoa(`${cod(p)} já mudou de situação enquanto a janela estava aberta.`);
        concluirDireto(p, f.elements.obs.value.trim());
        closeModal();
        commit(`${cod(p)} concluído e movido para Concluídos.`);
      }
    });
    return;
  }

  // demais perfis: vai para o administrador aprovar
  confirmar({
    titulo: `Concluir ${cod(p)}`,
    ok: 'Enviar para aprovação',
    msg: `${aviso}O projeto vai para <b>Aguardando aprovação</b> e o administrador recebe um aviso. Se ele aprovar, o projeto vai para Concluídos; se reprovar, volta para você com o motivo.`,
    campo:
      '<label class="f" style="margin-top:14px"><span>Observação para quem aprova (opcional)</span><textarea name="obs" maxlength="500"></textarea></label>',
    fn: f => {
      p = pj(p.id) || p; // alguém pode ter salvo enquanto a janela estava aberta: usa o projeto como está agora
      if (!ATIVOS.includes(p.status))
        return outraPessoa(`${cod(p)} já mudou de situação enquanto a janela estava aberta.`);
      concluir(p, f.elements.obs.value.trim());
      closeModal();
      commit(`${cod(p)} enviado para aprovação.`);
    }
  });
}
function aprovarModal(p) {
  confirmar({
    titulo: `Aprovar ${cod(p)}`,
    ok: 'Aprovar conclusão',
    cls: 'ok',
    msg: `<b>${esc(p.nome)}</b>, responsável ${esc(nomeU(p.resp))}, ${pctTxt(p.pct)} feito. Ao aprovar, o projeto vai para Concluídos e o responsável recebe um aviso.`,
    campo:
      '<label class="f" style="margin-top:14px"><span>Observação (opcional)</span><textarea name="obs" maxlength="500"></textarea></label>',
    fn: f => {
      p = pj(p.id) || p; // alguém pode ter salvo enquanto a janela estava aberta: usa o projeto como está agora
      if (p.status !== AG) return outraPessoa(`${cod(p)} já foi decidido por outra pessoa.`);
      aprovar(p, f.elements.obs.value.trim());
      closeModal();
      commit(`${cod(p)} aprovado e movido para Concluídos.`);
    }
  });
}
function reprovarModal(p) {
  confirmar({
    titulo: `Reprovar ${cod(p)}`,
    ok: 'Reprovar e devolver',
    cls: 'danx',
    msg: `O projeto volta para ${esc(nomeU(p.resp))} como <b>Em correção</b>. Escreva o que precisa ser corrigido: o responsável recebe esse motivo.`,
    campo:
      '<label class="f" style="margin-top:14px"><span>Motivo <em>*</em></span><textarea name="motivo" maxlength="800" autofocus></textarea></label>',
    fn: f => {
      p = pj(p.id) || p; // alguém pode ter salvo enquanto a janela estava aberta: usa o projeto como está agora
      if (p.status !== AG) return outraPessoa(`${cod(p)} já foi decidido por outra pessoa.`);
      const m = f.elements.motivo.value.trim();
      if (!m) return err(f, 'Escreva o motivo da reprovação.', 'motivo');
      reprovar(p, m);
      closeModal();
      commit(`${cod(p)} devolvido para correção.`);
    }
  });
}

function cancelarModal(p) {
  confirmar({
    titulo: `Cancelar ${cod(p)}`,
    ok: 'Cancelar projeto',
    cls: 'danx',
    msg: `<b>${esc(p.nome)}</b> sai dos projetos em aberto e vai para <b>Cancelados</b>. Nada é apagado: a lista, o histórico e as observações ficam guardados, e o administrador pode reativar depois.`,
    campo:
      '<label class="f" style="margin-top:14px"><span>Motivo <em>*</em></span><textarea name="motivo" maxlength="800" autofocus></textarea></label>',
    fn: f => {
      p = pj(p.id) || p; // alguém pode ter salvo enquanto a janela estava aberta: usa o projeto como está agora
      const m = f.elements.motivo.value.trim();
      if (!m) return err(f, 'Escreva o motivo do cancelamento.', 'motivo');
      cancelar(p, m);
      closeModal();
      commit(`${cod(p)} foi para Cancelados.`);
    }
  });
}
function manterModal(p) {
  confirmar({
    titulo: `${cod(p)} continua em stand by`,
    ok: 'Confirmar',
    msg: `O projeto segue parado e a contagem continua. A pergunta volta daqui a ${dias(S.opcoes.diasStandbyMax)}, se ele ainda estiver em stand by.`,
    fn: () => {
      p = pj(p.id) || p; // alguém pode ter salvo enquanto a janela estava aberta: usa o projeto como está agora
      manterStandby(p);
      closeModal();
      commit('Confirmado: o projeto continua em stand by.');
    }
  });
}
function reativarModal(p) {
  openModal(
    mhead(`Reativar ${cod(p)}`) +
      `<div class="mb">
        <p style="margin:0 0 14px">O projeto volta para os projetos em aberto${p.pct > 0 ? `, em andamento com ${pctTxt(p.pct)}` : ''}. Informe a nova data programada.</p>
    <div class="fg"><label class="f"><span>Nova data programada</span><input type="date" name="data" min="${hoje()}" autofocus></label>
    <div class="f"><span aria-hidden="true">&nbsp;</span><label class="ck"><input type="checkbox" name="semData" data-chg="semData">Sem data programada ainda</label></div></div></div>` +
      mfoot('Reativar projeto'),
    f => {
      p = pj(p.id) || p; // alguém pode ter salvo enquanto a janela estava aberta: usa o projeto como está agora
      try {
        reativar(p, f.elements.data.value, f.elements.semData.checked);
      } catch (e) {
        return err(f, e.message, 'data');
      }
      closeModal();
      commit(`${cod(p)} reativado.`);
    }
  );
}

function usuarioModal(u) {
  const novo = !u,
    d = u || { nome: '', usuario: '', perfil: 'projetos', lado: '', email: '' };
  const R = [
    ['geral', 'Geral', 'Administrador: vê e faz tudo, aprova conclusões, cria acessos e listas.'],
    ['projetos', 'Projetos', 'Vê todos os projetos. Entra na lista de responsáveis.'],
    ['atividades', 'Atividades', 'Vê as suas atividades e o resumo dos projetos do seu lado.']
  ];
  openModal(
    mhead(novo ? 'Novo usuário' : `Editar ${u.nome}`) +
      `<div class="mb">
        <div class="fg">
    <label class="f full"><span>Nome <em>*</em></span><input name="nome" value="${esc(d.nome)}" maxlength="80" autocomplete="off" autofocus></label>
    <label class="f"><span>Usuário para entrar <em>*</em></span><input name="usuario" value="${esc(d.usuario)}" maxlength="40" autocapitalize="none" spellcheck="false" autocomplete="off"><small>Sem espaços. Ex.: carla.mendes</small></label>
    ${novo ? '<label class="f"><span>Senha inicial <em>*</em></span><input name="senha" type="text" maxlength="60" autocomplete="off"><small>Pelo menos 4 caracteres. A pessoa pode trocar depois.</small></label>' : '<div></div>'}
    <div class="f full"><span>Perfil <em>*</em></span>
      <div class="radios">${R.map(([v, t, s]) => `<label class="radio"><input type="radio" name="perfil" value="${v}" data-chg="perfilU" ${d.perfil === v ? 'checked' : ''} ${u && u.id === ME.id ? 'disabled' : ''}><span><b>${t}</b><small>${s}</small></span></label>`).join('')}</div>
    ${u && u.id === ME.id ? '<small>Você não pode mudar o seu próprio perfil.</small>' : ''}</div>
    <label class="f" id="ladoF" ${d.perfil === 'atividades' ? '' : 'hidden'}><span>Lado <em>*</em></span><select name="lado">${opts(LADOS, d.lado, 'Escolha')}</select></label>
    <label class="f full"><span>E-mail para alertas</span><input name="email" type="email" value="${esc(d.email)}" maxlength="120" autocomplete="off"><small>Na versão final, os alertas dos projetos em que a pessoa é responsável também chegam neste e-mail. Nesta demonstração o e-mail não é enviado.</small></label>
    </div></div>` +
      mfoot(novo ? 'Criar acesso' : 'Salvar'),
    f => {
      if (u) u = usr(u.id) || u; // dados podem ter mudado em outra aba
      const E = f.elements,
        nome = E.nome.value.trim(),
        us = E.usuario.value.trim().toLowerCase(),
        perfil = u && u.id === ME.id ? u.perfil : E.perfil.value || '',
        lado = E.lado.value,
        email = E.email.value.trim();
      if (!nome) return err(f, 'Escreva o nome.', 'nome');
      if (!/^[a-z0-9._-]{2,40}$/.test(us))
        return err(
          f,
          'O usuário precisa ter de 2 a 40 letras minúsculas, números, ponto, hífen ou sublinhado, sem espaços.',
          'usuario'
        );
      if (S.usuarios.some(x => x.usuario === us && x !== u))
        return err(f, 'Já existe um acesso com este usuário.', 'usuario');
      if (novo && E.senha.value.length < 4)
        return err(f, 'A senha precisa ter pelo menos 4 caracteres.', 'senha');
      if (!perfil) return err(f, 'Escolha o perfil.');
      if (perfil === 'atividades' && !lado) return err(f, 'Escolha o lado: Agro ou Estruturas.', 'lado');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err(f, 'Confira o e-mail.', 'email');
      if (novo) {
        S.usuarios.push({
          id: uid(),
          nome,
          usuario: us,
          senha: E.senha.value,
          perfil,
          lado: perfil === 'atividades' ? lado : '',
          email,
          ativo: true,
          criadoEm: Date.now()
        });
        closeModal();
        commit(
          perfil === 'projetos'
            ? `Acesso criado. ${nome} já aparece na lista de responsáveis.`
            : 'Acesso criado.'
        );
      } else {
        if (
          u.perfil !== perfil &&
          perfil === 'atividades' &&
          S.projetos.some(p => p.resp === u.id && aberto(p))
        )
          return err(
            f,
            'Esta pessoa é responsável por projetos em aberto. Passe os projetos para outra pessoa antes de mudar o perfil para Atividades.'
          );
        Object.assign(u, { nome, usuario: us, perfil, lado: perfil === 'atividades' ? lado : '', email });
        if (u.id === ME.id) ME = u;
        closeModal();
        commit('Usuário atualizado.');
      }
    }
  );
}
function senhaModal(u, propria) {
  openModal(
    mhead(propria ? 'Trocar minha senha' : `Nova senha para ${u.nome}`) +
      `<div class="mb">
        <div class="fg">
    ${propria ? '<label class="f full"><span>Senha atual</span><input name="atual" type="password" autocomplete="current-password" autofocus></label>' : ''}
    <label class="f"><span>Nova senha</span><input name="nova" type="${propria ? 'password' : 'text'}" autocomplete="new-password" ${propria ? '' : 'autofocus'}></label>
    <label class="f"><span>Repita a nova senha</span><input name="rep" type="${propria ? 'password' : 'text'}" autocomplete="new-password"></label></div></div>` +
      mfoot('Salvar senha'),
    f => {
      if (u) u = usr(u.id) || u; // dados podem ter mudado em outra aba
      const E = f.elements;
      if (propria && E.atual.value !== u.senha) return err(f, 'A senha atual não confere.', 'atual');
      if (E.nova.value.length < 4) return err(f, 'A nova senha precisa ter pelo menos 4 caracteres.', 'nova');
      if (E.nova.value !== E.rep.value) return err(f, 'As duas senhas não são iguais.', 'rep');
      u.senha = E.nova.value;
      closeModal();
      commit('Senha alterada.');
    }
  );
}
