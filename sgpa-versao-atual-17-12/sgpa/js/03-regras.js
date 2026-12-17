/* REGRAS DO SISTEMA
   Quem pode fazer o quê, prazo e atraso, stand by, conclusão e aprovação, avisos.
   Na versão com banco de dados estas regras passam para o servidor (gatilhos e permissões);
   aqui elas rodam no navegador para a demonstração funcionar igual. */
'use strict';

const usr = id => S.usuarios.find(u => u.id === id);
const nomeU = id => {
  const u = usr(id);
  return u ? u.nome : '—';
};
// Índices para achar projeto, listas e itens sem varrer todos os dados a cada tela.
// São refeitos sozinhos quando entra ou sai um projeto, uma lista ou um item.
const IX = {};
function ix() {
  const P = S.projetos,
    L = S.listas,
    I = S.itens;
  if (
    IX.P !== P ||
    IX.np !== P.length ||
    IX.up !== P[P.length - 1] ||
    IX.L !== L ||
    IX.nl !== L.length ||
    IX.ul !== L[L.length - 1] ||
    IX.I !== I ||
    IX.ni !== I.length ||
    IX.ui !== I[I.length - 1]
  ) {
    const proj = new Map(),
      porProj = new Map(),
      porLista = new Map();
    for (const p of P) proj.set(p.id, p);
    for (const l of L) (porProj.get(l.pid) || porProj.set(l.pid, []).get(l.pid)).push(l);
    for (const i of I) (porLista.get(i.lid) || porLista.set(i.lid, []).get(i.lid)).push(i);
    for (const a of porLista.values()) a.sort((x, y) => x.ordem - y.ordem);
    Object.assign(IX, {
      P,
      np: P.length,
      up: P[P.length - 1],
      L,
      nl: L.length,
      ul: L[L.length - 1],
      I,
      ni: I.length,
      ui: I[I.length - 1],
      proj,
      porProj,
      porLista
    });
  }
  return IX;
}
const pj = id => ix().proj.get(id);
const listasDe = pid => (ix().porProj.get(pid) || []).slice();
const itensDe = lid => (ix().porLista.get(lid) || []).slice();
const ehGeral = () => ME && ME.perfil === 'geral';
const podeEditar = () => ME && (ME.perfil === 'geral' || ME.perfil === 'projetos');
const podeConcluir = p => podeEditar() && (ehGeral() || p.resp === ME.id) && ATIVOS.includes(p.status);
const travado = p => p.status === AG || p.status === CON || p.status === CAN;
const podeDecidir = p => podeEditar() && (ehGeral() || p.resp === ME.id);
// o que cada perfil enxerga (no banco isto vira regra de acesso: o que não é liberado nem chega à tela)
const visiveis = () =>
  ME.perfil === 'atividades' ? S.projetos.filter(p => p.setor === ME.lado) : S.projetos;
const aberto = p => p.status !== CON && p.status !== CAN;
const sbPergunta = p =>
  p.status === SB && dif(hoje(), p.sbConfirmado || p.sbDesde) >= S.opcoes.diasStandbyMax;
const atrasado = p => ATIVOS.includes(p.status) && !!p.data && p.data < hoje();
const diasAtraso = p => (atrasado(p) ? dif(hoje(), p.data) : 0);
const semAvanco = p => (ATIVOS.includes(p.status) ? dif(hoje(), p.ultAvanco || isoTs(p.criadoEm)) : 0);
const responsaveis = atual =>
  S.usuarios
    .filter(u => (u.ativo && (u.perfil === 'projetos' || u.perfil === 'geral')) || u.id === atual)
    .sort((a, b) => a.nome.localeCompare(b.nome));
const prioIdx = v => {
  const i = S.opcoes.prioridades.indexOf(v);
  return i < 0 ? 99 : i;
};
// Próximo número do setor. Na versão com banco quem dá o número é o banco (window.numeroDoBanco), assim duas
// pessoas cadastrando juntas nunca recebem o mesmo; sem banco, conta aqui mesmo.
// A prévia do formulário só conta aqui (pedir ao banco gastaria um número a cada vez que o formulário abre).
const numeroPrevisto = setor =>
  S.projetos.filter(p => p.setor === setor).reduce((m, p) => Math.max(m, p.numero), 0) + 1;
const proxNumero = setor =>
  (typeof window.numeroDoBanco === 'function' && window.numeroDoBanco(setor)) || numeroPrevisto(setor);
const noPrazo = p => (p.data ? isoTs(p.concluidoEm) <= p.data : null);

// prazo: dias até a data programada; em stand by a contagem fica congelada
function prazo(p) {
  if (p.status === CON) {
    const np = noPrazo(p);
    return {
      t:
        np == null
          ? 'Concluído'
          : np
            ? 'Entregue no prazo'
            : `${dias(dif(isoTs(p.concluidoEm), p.data))} depois`,
      c: '',
      k: 1e6
    };
  }
  if (p.status === CAN) return { t: 'Cancelado', c: '', s: fdc(isoTs(p.canceladoEm)), k: 1.1e6 };
  if (p.status === AG) return { t: 'Em aprovação', c: '', s: p.data ? 'data ' + fdc(p.data) : '', k: 9e5 };
  if (p.status === SB) {
    const n = dif(hoje(), p.sbDesde);
    return {
      t: `Parado há ${dias(n)}`,
      c: 'sb',
      s: p.sbDias == null ? 'sem data programada' : `prazo congelado em ${dias(p.sbDias)}`,
      k: 8e5 + (p.sbDias ?? 0)
    };
  }
  if (!p.data) return { t: 'Sem data', c: 'semd', s: 'defina a data', k: 7e5 };
  const d = dif(p.data, hoje());
  if (d < 0) return { t: `${dias(-d)} de atraso`, c: 'late', k: d };
  if (d === 0) return { t: 'Vence hoje', c: 'soon', k: 0 };
  return { t: `${d === 1 ? 'Falta' : 'Faltam'} ${dias(d)}`, c: d <= 7 ? 'soon' : '', k: d };
}

function evento(pid, tipo, txt, quem) {
  S.eventos.push({ id: uid(), pid, uid: quem || (ME && ME.id) || '', tipo, txt, em: Date.now() });
}
// aviso no sininho; se a pessoa tem e-mail cadastrado, o mesmo aviso vai por e-mail (simulado nesta demonstração)
function notificar(para, p, tipo, tit, txt) {
  const u = usr(para);
  if (!u || !u.ativo) return;
  S.notifs.unshift({
    id: uid(),
    para,
    pid: p ? p.id : '',
    tipo,
    tit,
    txt,
    lida: false,
    em: Date.now(),
    email: u.email || ''
  });
}
const notificarGeral = (p, tipo, tit, txt) =>
  S.usuarios.filter(u => u.ativo && u.perfil === 'geral').forEach(u => notificar(u.id, p, tipo, tit, txt));

function recalcular(p) {
  const novo = pctCalc(S, p);
  if (novo > p.pct + 1e-9) {
    p.ultAvanco = hoje();
    p.alertaParado = '';
  }
  p.pct = novo;
  if (p.status === NI && novo > 0) {
    p.status = AND;
    evento(p.id, 'status', 'Situação mudou para Em andamento (o percentual começou a subir).');
  }
}

function criarProjeto(d) {
  const p = {
    id: uid(),
    setor: d.setor,
    numero: proxNumero(d.setor),
    prioridade: d.prioridade,
    nome: d.nome,
    produto: d.produto,
    resp: d.resp,
    local: d.local,
    data: d.semData ? '' : d.data,
    semData: !!d.semData,
    status: d.status || NI,
    pct: 0,
    pctManual: null,
    obs: d.obs || '',
    sbDesde: '',
    sbDias: null,
    sbAntes: '',
    ultAvanco: hoje(),
    lembSemData: d.semData ? hoje() : '',
    alertaParado: '',
    alertaAtraso: '',
    enviadoEm: 0,
    enviadoPor: '',
    concluidoEm: 0,
    aprovadoPor: '',
    motivo: '',
    criadoPor: ME.id,
    criadoEm: Date.now(),
    atualizadoEm: Date.now()
  };
  S.projetos.push(p);
  evento(p.id, 'criado', 'Projeto cadastrado.');
  if (p.resp !== ME.id)
    notificar(
      p.resp,
      p,
      'resp',
      'Novo projeto para você',
      `${cod(p)} · ${p.nome}: ${ME.nome} colocou você como responsável.`
    );
  return p;
}
function editarProjeto(p, d) {
  const mud = [],
    CAMPOS = { prioridade: 'prioridade', nome: 'nomenclatura', produto: 'produto', local: 'local' };
  for (const k in CAMPOS)
    if (d[k] !== p[k]) {
      mud.push(`${CAMPOS[k]}: ${p[k] || '—'} → ${d[k] || '—'}`);
      p[k] = d[k];
    }
  if (d.resp !== p.resp) {
    mud.push(`responsável: ${nomeU(p.resp)} → ${nomeU(d.resp)}`);
    p.resp = d.resp;
    if (d.resp !== ME.id)
      notificar(
        d.resp,
        p,
        'resp',
        'Projeto passado para você',
        `${cod(p)} · ${p.nome}: ${ME.nome} colocou você como responsável.`
      );
  }
  if (p.status !== SB && (d.semData !== p.semData || (!d.semData && d.data !== p.data))) {
    mud.push(
      `data programada: ${p.semData ? 'sem data' : fd(p.data)} → ${d.semData ? 'sem data' : fd(d.data)}`
    );
    p.semData = !!d.semData;
    p.data = d.semData ? '' : d.data;
    p.alertaAtraso = '';
    if (p.semData) p.lembSemData = hoje();
  }
  if (d.status && d.status !== p.status && [NI, AND].includes(p.status)) {
    mud.push(`situação: ${p.status} → ${d.status}`);
    p.status = d.status;
  }
  if ((d.obs ?? p.obs) !== p.obs) {
    p.obs = d.obs;
    mud.push('observações');
  }
  p.atualizadoEm = Date.now();
  if (mud.length) evento(p.id, 'editado', 'Alterou ' + mud.join('; ') + '.');
  return mud.length;
}
function standby(p, motivo) {
  p.sbAntes = p.status;
  p.status = SB;
  p.sbDesde = hoje();
  p.sbDias = p.data ? dif(p.data, hoje()) : null;
  evento(p.id, 'standby', 'Colocado em stand by.' + (motivo ? ' Motivo: ' + motivo : ''));
}
// sair do stand by só com nova data ou com "sem data programada ainda"
function retomar(p, data, semData) {
  if (!semData && (!data || data < hoje()))
    throw falha(
      'Informe a nova data programada (hoje ou depois) ou marque "Sem data programada ainda". O projeto continua em stand by.'
    );
  const parado = dif(hoje(), p.sbDesde);
  p.status = p.sbAntes === COR ? COR : p.pct > 0 ? AND : NI;
  p.semData = !!semData;
  p.data = semData ? '' : data;
  p.lembSemData = semData ? hoje() : '';
  p.sbDesde = '';
  p.sbDias = null;
  p.sbAntes = '';
  p.sbConfirmado = '';
  p.sbPergunta = '';
  p.ultAvanco = hoje();
  p.alertaParado = '';
  p.alertaAtraso = '';
  evento(
    p.id,
    'retomado',
    `Saiu do stand by depois de ${dias(parado)}. ${semData ? 'Ficou sem data programada.' : 'Nova data programada: ' + fd(data) + '.'}`
  );
}
function concluir(p, obs) {
  p.status = AG;
  p.enviadoEm = Date.now();
  p.enviadoPor = ME.id;
  evento(
    p.id,
    'enviado',
    'Marcado como concluído e enviado para aprovação.' + (obs ? ' Observação: ' + obs : '')
  );
  notificarGeral(
    p,
    'aprovacao',
    'Projeto aguardando aprovação',
    `${cod(p)} · ${p.nome}: ${ME.nome} marcou como concluído.`
  );
}
// o administrador é quem aprova: quando ele mesmo conclui, o projeto vai direto para Concluídos
function concluirDireto(p, obs) {
  p.status = CON;
  p.concluidoEm = Date.now();
  p.aprovadoPor = ME.id;
  p.enviadoEm = Date.now();
  p.enviadoPor = ME.id;
  p.motivo = '';
  evento(
    p.id,
    'aprovado',
    'Concluído pelo administrador, sem precisar de aprovação.' + (obs ? ' Observação: ' + obs : '')
  );
  if (p.resp !== ME.id)
    notificar(
      p.resp,
      p,
      'aprovado',
      'Projeto concluído',
      `${cod(p)} · ${p.nome} foi concluído pelo administrador e está em Concluídos.`
    );
}
function aprovar(p, obs) {
  p.status = CON;
  p.concluidoEm = Date.now();
  p.aprovadoPor = ME.id;
  p.motivo = '';
  evento(p.id, 'aprovado', 'Conclusão aprovada.' + (obs ? ' Observação: ' + obs : ''));
  notificar(
    p.resp,
    p,
    'aprovado',
    'Conclusão aprovada',
    `${cod(p)} · ${p.nome} foi aprovado e está em Concluídos.`
  );
}
function reprovar(p, motivo) {
  p.status = COR;
  p.motivo = motivo;
  p.ultAvanco = hoje();
  p.alertaParado = '';
  evento(p.id, 'reprovado', 'Conclusão reprovada. Motivo: ' + motivo);
  notificar(p.resp, p, 'reprovado', 'Conclusão reprovada', `${cod(p)} · ${p.nome}: ${motivo}`);
}
// stand by longo: a pessoa diz se o projeto continua; se não, ele vai para Cancelados (nada é apagado)
function manterStandby(p) {
  p.sbConfirmado = hoje();
  p.sbPergunta = '';
  evento(
    p.id,
    'standby',
    `Confirmado que o projeto continua, mesmo parado há ${dias(dif(hoje(), p.sbDesde))}. Ele segue em stand by.`
  );
}
function cancelar(p, motivo) {
  const antes = p.status,
    parado = p.status === SB ? dif(hoje(), p.sbDesde) : null;
  p.status = CAN;
  p.canceladoEm = Date.now();
  p.canceladoPor = ME.id;
  p.motivoCancel = motivo;
  evento(
    p.id,
    'cancelado',
    `Projeto cancelado${parado != null ? ` depois de ${dias(parado)} em stand by` : ` (estava ${antes})`}. Motivo: ${motivo}`
  );
  if (!ehGeral())
    notificarGeral(
      p,
      'cancelado',
      'Projeto cancelado',
      `${cod(p)} · ${p.nome}: ${ME.nome} cancelou. Motivo: ${motivo}`
    );
  if (p.resp !== ME.id)
    notificar(
      p.resp,
      p,
      'cancelado',
      'Projeto cancelado',
      `${cod(p)} · ${p.nome}: ${ME.nome} cancelou. Motivo: ${motivo}`
    );
}
function reativar(p, data, semData) {
  if (!semData && (!data || data < hoje()))
    throw falha('Informe a nova data programada (hoje ou depois) ou marque "Sem data programada ainda".');
  p.status = p.pct > 0 ? AND : NI;
  p.semData = !!semData;
  p.data = semData ? '' : data;
  p.lembSemData = semData ? hoje() : '';
  p.sbDesde = '';
  p.sbDias = null;
  p.sbAntes = '';
  p.sbConfirmado = '';
  p.sbPergunta = '';
  p.ultAvanco = hoje();
  p.alertaParado = '';
  p.alertaAtraso = '';
  p.canceladoEm = 0;
  p.canceladoPor = '';
  p.motivoCancel = '';
  evento(
    p.id,
    'reativado',
    `Projeto reativado. ${semData ? 'Ficou sem data programada.' : 'Nova data programada: ' + fd(data) + '.'}`
  );
  if (p.resp !== ME.id)
    notificar(
      p.resp,
      p,
      'reativado',
      'Projeto reativado',
      `${cod(p)} · ${p.nome} voltou para a lista de projetos em aberto.`
    );
}
function excluirProjeto(p) {
  const ls = new Set(listasDe(p.id).map(l => l.id));
  S.itens = S.itens.filter(i => !ls.has(i.lid));
  S.listas = S.listas.filter(l => l.pid !== p.id);
  S.eventos = S.eventos.filter(e => e.pid !== p.id);
  S.notifs = S.notifs.filter(n => n.pid !== p.id);
  S.projetos = S.projetos.filter(x => x !== p);
}

/* alertas automáticos (no banco: tarefa agendada uma vez por dia). Só o responsável do projeto recebe. */
function gerarAlertas() {
  const h = hoje(),
    O = S.opcoes;
  for (const p of S.projetos) {
    if (sbPergunta(p) && (!p.sbPergunta || dif(h, p.sbPergunta) >= 15)) {
      const n = dif(h, p.sbDesde);
      notificar(
        p.resp,
        p,
        'standby90',
        `Stand by há ${dias(n)}: o projeto continua?`,
        `${cod(p)} · ${p.nome} está parado há ${dias(n)}. Abra o projeto e diga se ele continua ou se deve ir para Cancelados.`
      );
      p.sbPergunta = h;
    }
    if (!ATIVOS.includes(p.status)) continue;
    if (p.semData) {
      if (!p.lembSemData) p.lembSemData = h;
      else if (dif(h, p.lembSemData) >= O.diasLembrete) {
        notificar(
          p.resp,
          p,
          'semdata',
          'Projeto sem data programada',
          `${cod(p)} · ${p.nome} continua sem data. Defina a data programada assim que puder.`
        );
        p.lembSemData = h;
      }
    }
    if (atrasado(p) && p.alertaAtraso !== p.data) {
      notificar(
        p.resp,
        p,
        'atraso',
        'Projeto em atraso',
        `${cod(p)} · ${p.nome} passou da data programada (${fd(p.data)}).`
      );
      p.alertaAtraso = p.data;
    }
    // lembrete de entrega: quando a data programada está a poucos dias (padrão 3), um aviso por data
    const falta = p.data && !atrasado(p) ? dif(p.data, h) : -1;
    if (falta >= 0 && falta <= O.diasEntrega && p.lembEntrega !== p.data) {
      notificar(
        p.resp,
        p,
        'entrega',
        falta === 0
          ? 'A entrega é hoje'
          : `${falta === 1 ? 'Falta' : 'Faltam'} ${dias(falta)} para a entrega`,
        `${cod(p)} · ${p.nome} tem data programada para ${fd(p.data)} e está com ${pctTxt(p.pct)} feito.`
      );
      p.lembEntrega = p.data;
    }
    const n = semAvanco(p);
    if (n >= O.diasParado && (!p.alertaParado || dif(h, p.alertaParado) >= O.diasParado)) {
      notificar(
        p.resp,
        p,
        'parado',
        `Sem avanço há ${dias(n)}`,
        `${cod(p)} · ${p.nome} está com o mesmo percentual há ${dias(n)}. Se ele está parado, coloque em stand by.`
      );
      p.alertaParado = h;
    }
  }
}
