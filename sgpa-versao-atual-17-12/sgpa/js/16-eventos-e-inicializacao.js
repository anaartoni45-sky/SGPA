/* EVENTOS E INICIALIZAÇÃO
   O que acontece em cada clique, mudança de campo e tecla, e o início do sistema
   (carrega os dados, aplica o tema e abre a tela certa). Este arquivo é carregado por último. */
'use strict';

const popFechar = () => {
  ['#pnot', '#pum'].forEach(s => {
    const e = $(s);
    if (e) e.hidden = true;
  });
  $$('.bell,.who').forEach(b => b.setAttribute('aria-expanded', 'false'));
};
const pop = (sel, btn) => {
  const e = $(sel),
    ab = e.hidden;
  popFechar();
  e.hidden = !ab;
  btn.setAttribute('aria-expanded', String(ab));
};
function marcarItem(itId, ek, on) {
  const it = S.itens.find(i => i.id === itId);
  if (!it) return;
  const p = pj(it.pid);
  if (!podeEditar() || travado(p)) return render();
  const s = new Set(it.mk);
  on ? s.add(ek) : s.delete(ek);
  const l = S.listas.find(x => x.id === it.lid);
  it.mk = l.etapas.map(e => e.k).filter(k => s.has(k));
  it.por = ME.id;
  it.em = Date.now();
  const antes = p.pct;
  recalcular(p);
  if (Math.floor(antes * 10) !== Math.floor(p.pct * 10) || p.pct >= 0.9995)
    evento(p.id, 'andamento', `Andamento foi para ${pctTxt(p.pct)}.`);
  save();
  render();
  if (p.pct >= 0.9995 && antes < 0.9995) {
    toast(
      podeConcluir(p)
        ? `${cod(p)} chegou a 100%. Quando estiver pronto, use "${ehGeral() ? 'Concluir projeto' : 'Marcar como concluído'}".`
        : `${cod(p)} chegou a 100%.`
    );
  }
}
// a caixa que acabou de ser marcada dá um pulinho (a tela é redesenhada, então procura a caixa nova)
function pulsar(it, e) {
  if (reduz()) return;
  const el = document.querySelector(`input[data-it="${CSS.escape(it)}"][data-e="${CSS.escape(e)}"]`);
  if (!el) return;
  const alvo = el.closest('.kck') || el.closest('tr') || el;
  alvo.classList.add('pulsa');
  setTimeout(() => alvo.classList.remove('pulsa'), 700);
}

const A = {
  demoLogin: b => entrarDemo(b),
  olho: b => {
    const i = $('#ls'),
      v = i.type === 'password';
    i.type = v ? 'text' : 'password';
    b.setAttribute('aria-pressed', v);
    b.setAttribute('aria-label', v ? 'Esconder senha' : 'Mostrar senha');
    b.innerHTML = ico(v ? 'olhoX' : 'olho', 18);
    i.focus();
    i.setSelectionRange(i.value.length, i.value.length);
  },
  esqueci: b => {
    const n = $('#lnote');
    n.hidden = !n.hidden;
    b.setAttribute('aria-expanded', String(!n.hidden));
  },
  cmd: () => abrirBusca(),
  tema: (b, e) => trocarTema(escuroAgora() ? 'claro' : 'escuro', e),
  temaSet: (b, e) => trocarTema(b.dataset.v, e),
  menu: () => $('#side').classList.toggle('open'), // celular: abre e fecha o menu por cima da tela
  recolher: () => {
    const app = $('.app'),
      v = !app.classList.contains('recolhido');
    app.classList.toggle('recolhido', v);
    pref('menuRecolhido', v);
    TIP.hidden = true;
  }, // computador: botão no fim da barra lateral
  fmeus: b => {
    F.meus = b.dataset.v === '1';
    pref('meus', F.meus);
    if (F.meus) F.resp = '';
    render.leve = true;
    render();
  },
  verMeus: () => {
    F.meus = true;
    pref('meus', true);
    F.resp = '';
    F.status = 'abertos';
    ir('projetos');
  },
  fqMeus: b => {
    FQ.meus = b.dataset.v === '1';
    pref('meusFila', FQ.meus);
    render.leve = true;
    render();
  },
  fqSetor: b => {
    FQ.setor = b.dataset.s;
    pref('setorFila', FQ.setor);
    render.leve = true;
    render();
  },
  sino: b => {
    const p = $('#pnot');
    if (p.hidden) p.innerHTML = painelAvisos(); // ao abrir, os avisos mostram há quanto tempo chegaram, contado agora
    pop('#pnot', b);
  },
  eu: b => pop('#pum', b),
  sair: () => sair(),
  minhaSenha: () => {
    popFechar();
    senhaModal(ME, true);
  },
  restaurar: () => {
    popFechar();
    confirmar({
      titulo: 'Restaurar dados de exemplo',
      ok: 'Restaurar',
      cls: 'danx',
      msg: 'Apaga tudo o que foi feito nesta demonstração (projetos, listas, usuários e avisos) e volta aos dados de exemplo. Você vai precisar entrar de novo.',
      fn: () => {
        S = demo();
        save();
        closeModal();
        sair();
        toast('Dados de exemplo restaurados.');
      }
    });
  },
  aviso: b => {
    const n = S.notifs.find(x => x.id === b.dataset.id);
    if (!n) return;
    n.lida = true;
    save();
    popFechar();
    if (n.pid && pj(n.pid) && visiveis().includes(pj(n.pid))) ir('p-' + n.pid);
    else render();
  },
  lerTodas: () => {
    minhas().forEach(n => (n.lida = true));
    save();
    renderTop();
    $('#pnot').hidden = false;
    $('.bell').setAttribute('aria-expanded', 'true');
  },
  novo: () => projModal(),
  abrir: (b, e) => {
    if (e.target.closest('a,button,input,label')) return;
    ir('p-' + b.dataset.id);
  },
  arqTira: b => {
    const inp = b.closest('.arqbox').querySelector('input[type=file]');
    inp.value = '';
    arqMostra(inp);
    inp.focus();
  },
  voltar: (b, e) => {
    e.preventDefault();
    navVoltar();
  },
  // gráficos do início: clicar num pedaço mostra os projetos dele; clicar de novo (ou em Fechar) esconde
  hsel: b => {
    const v = { g: b.dataset.g || '', id: b.dataset.id || '', s: b.dataset.s || '' },
      antes = HSEL.g ? hsegId(HSEL.g, HSEL.id, HSEL.s) : '',
      fecha = !v.g || (HSEL.g === v.g && HSEL.id === v.id && HSEL.s === v.s);
    Object.assign(HSEL, fecha ? { g: '', id: '', s: '' } : v);
    render.leve = true;
    render();
    if (fecha) {
      const el = antes && document.getElementById(antes); // o foco volta para o pedaço que estava aberto
      if (el && !b.id) el.focus({ preventScroll: true });
      return;
    }
    const d = $('#hdet');
    if (d) d.scrollIntoView({ block: 'nearest', behavior: reduz() ? 'auto' : 'smooth' });
  },
  setor: (b, e) => {
    e.preventDefault();
    F.setor = b.dataset.s;
    F.status = 'abertos';
    F.meus = false;
    ir('projetos');
  },
  verStatus: (b, e) => {
    e.preventDefault();
    F.status = b.dataset.s;
    F.setor = '';
    F.resp = '';
    F.local = '';
    F.meus = false;
    ir('projetos');
  },
  ptab: b => {
    PTAB[b.dataset.id] = b.dataset.t;
    render();
    const t = $('#tab-' + b.dataset.t);
    if (t) t.focus();
  },
  fsetor: b => {
    F.setor = b.dataset.s;
    pref('setor', F.setor);
    render.leve = true;
    render();
  },
  limpar: () => {
    F.setor = '';
    F.status = 'abertos';
    F.resp = '';
    F.local = '';
    F.q = '';
    render();
  },
  editar: b => projModal(pj(b.dataset.id)),
  standby: b => standbyModal(pj(b.dataset.id)),
  retomar: b => retomarModal(pj(b.dataset.id)),
  cancelar: b => cancelarModal(pj(b.dataset.id)),
  manter: b => manterModal(pj(b.dataset.id)),
  reativar: b => reativarModal(pj(b.dataset.id)),
  concluir: b => concluirModal(pj(b.dataset.id)),
  aprovar: b => aprovarModal(pj(b.dataset.id)),
  reprovar: b => reprovarModal(pj(b.dataset.id)),
  excluir: b => {
    const p = pj(b.dataset.id);
    confirmar({
      titulo: `Excluir ${cod(p)}`,
      ok: 'Excluir projeto',
      cls: 'danx',
      msg: `Apaga <b>${esc(p.nome)}</b>, as listas de material e o histórico. Não dá para desfazer. O número ${cod(p)} não será reutilizado enquanto houver projetos depois dele no setor.`,
      fn: () => {
        excluirProjeto(p);
        closeModal();
        save();
        ir('projetos');
        toast('Projeto excluído.');
      }
    });
  },
  anexar: b => {
    const x = $('#xfile');
    x.value = '';
    x.dataset.pid = b.dataset.id;
    x.dataset.lid = '';
    x.click();
  },
  atualizarLista: b => {
    const x = $('#xfile'),
      l = S.listas.find(y => y.id === b.dataset.id);
    x.value = '';
    x.dataset.pid = l.pid;
    x.dataset.lid = l.id;
    x.click();
  },
  colar: b => colarModal(b.dataset.id),
  removerLista: b => {
    const l = S.listas.find(y => y.id === b.dataset.id),
      p = pj(l.pid);
    confirmar({
      titulo: 'Remover lista',
      ok: 'Remover lista',
      cls: 'danx',
      msg: `Remove <b>${esc(l.nome)}</b> e as marcações dela. O % do projeto é recalculado.`,
      fn: () => {
        S.itens = S.itens.filter(i => i.lid !== l.id);
        S.listas = S.listas.filter(y => y !== l);
        recalcular(p);
        evento(p.id, 'lista', `Lista "${l.nome}" removida.`);
        closeModal();
        commit('Lista removida.');
      }
    });
  },
  lfil: b => {
    LF[b.dataset.id] = b.dataset.f;
    render();
  },
  addItem: b => {
    const l = S.listas.find(y => y.id === b.dataset.id),
      inp = $('#add-' + l.id),
      t = inp.value.trim();
    if (!t) return inp.focus();
    const its = lerTexto(t);
    if (!its.length) return;
    const ord = itensDe(l.id).reduce((m, i) => Math.max(m, i.ordem), -1);
    its.forEach((it, k) =>
      S.itens.push({
        id: uid(),
        lid: l.id,
        pid: l.pid,
        ordem: ord + 1 + k,
        key: it.key + '#' + Date.now() + k,
        v: it.v,
        mk: it.mk,
        por: it.mk.length ? ME.id : '',
        em: it.mk.length ? Date.now() : 0
      })
    );
    recalcular(pj(l.pid));
    save();
    render();
    const n = $('#add-' + l.id);
    if (n) n.focus();
  },
  delItem: b => {
    const it = S.itens.find(i => i.id === b.dataset.id);
    S.itens = S.itens.filter(i => i !== it);
    recalcular(pj(it.pid));
    commit('Item removido.');
  },
  salvarObs: b => {
    const p = pj(b.dataset.id),
      v = $('#obs-' + p.id).value.trim();
    if (v === p.obs) return toast('Nada mudou.');
    editarProjeto(p, { ...p, obs: v });
    commit('Observações salvas.');
  },
  cmes: b => {
    CF.mes = CF.mes !== '' && +CF.mes === +b.dataset.m ? '' : b.dataset.m;
    render.leve = true;
    render();
  },
  cmesLimpar: () => {
    CF.mes = '';
    render.leve = true;
    render();
  },
  csetor: b => {
    CF.setor = b.dataset.s;
    render.leve = true;
    render();
  },
  cano: b => {
    CF.ano = +b.dataset.a;
    CF.mes = '';
    render();
  },
  fqPrio: b => {
    FQ.prio = b.dataset.v;
    render();
  },
  fqModo: b => {
    FQ.modo = b.dataset.v;
    FQ.lim = 0;
    render();
  },
  copiaBaixar: () => {
    S.opcoes.ultimaCopia = Date.now();
    save();
    gravarAgora();
    const txt = JSON.stringify({ sgpaCopia: 1, em: Date.now(), por: ME.nome, dados: S }),
      a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
    a.download = `sgpa-copia-${iso(hojeD())}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 1000);
    render();
    toast('Cópia baixada. Guarde o arquivo num lugar seguro.');
  },
  copiaRestaurar: () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json,application/json';
    inp.addEventListener('change', async () => {
      const f = inp.files[0];
      if (!f) return;
      let c = null;
      try {
        c = JSON.parse(await f.text());
      } catch (e) {}
      const D = c && c.sgpaCopia === 1 && c.dados;
      if (
        !D ||
        D.v !== 1 ||
        !Array.isArray(D.projetos) ||
        !Array.isArray(D.itens) ||
        !Array.isArray(D.usuarios)
      )
        return toast('Esse arquivo não é uma cópia do sistema.');
      confirmar({
        titulo: 'Restaurar de uma cópia',
        ok: 'Restaurar',
        cls: 'danx',
        msg: `Os dados de agora serão trocados pelos da cópia de ${fdt(c.em)}, baixada por ${esc(c.por || '—')} (${plural(D.projetos.length, 'projeto', 'projetos')}). O que foi feito depois dessa data se perde.`,
        fn: () => {
          S = D;
          ME = usr(ME.id) || S.usuarios.find(u => u.perfil === 'geral' && u.ativo) || null;
          save();
          closeModal();
          render();
          toast(`Dados restaurados da cópia de ${fdt(c.em)}.`);
        }
      });
    });
    inp.click();
  },
  fqMais: b => {
    const id = b.dataset.id;
    FQ.abertos.has(id) ? FQ.abertos.delete(id) : FQ.abertos.add(id);
    render();
  },
  fqMaisLista: () => {
    FQ.lim = (FQ.lim || FQ_LINHAS) + FQ_LINHAS;
    render();
  },
  novoUsuario: () => usuarioModal(),
  editarUsuario: b => usuarioModal(usr(b.dataset.id)),
  senhaUsuario: b => senhaModal(usr(b.dataset.id)),
  ativarUsuario: b => {
    const u = usr(b.dataset.id);
    if (u.ativo) {
      const n = S.projetos.filter(p => p.resp === u.id && aberto(p)).length;
      confirmar({
        titulo: `Desativar ${u.nome}`,
        ok: 'Desativar acesso',
        cls: 'danx',
        msg: `${esc(u.nome)} não vai mais conseguir entrar e sai da lista de responsáveis para novos projetos.${n ? ` Continua como responsável de ${plural(n, 'projeto em aberto', 'projetos em aberto')}: passe esses projetos para outra pessoa.` : ''}`,
        fn: () => {
          const v = usr(u.id) || u; // usa a pessoa como está agora (outra aba pode ter salvo)
          v.ativo = false;
          closeModal();
          commit('Acesso desativado.');
        }
      });
    } else {
      u.ativo = true;
      commit('Acesso reativado.');
    }
  },
  optAdd: b => {
    const t = b.dataset.t,
      inp = $('#opt-' + t),
      v = inp.value.trim().replace(/\s+/g, ' ');
    if (!v) return inp.focus();
    if (S.opcoes[t].some(x => nz(x) === nz(v))) return toast('Esta opção já existe.');
    S.opcoes[t].push(v);
    save();
    render();
    const n = $('#opt-' + t);
    if (n) n.focus();
    toast(`"${v}" adicionado.`);
  },
  optDel: b => {
    const t = b.dataset.t,
      i = +b.dataset.i,
      v = S.opcoes[t][i],
      campo = { produtos: 'produto', prioridades: 'prioridade', locais: 'local' }[t],
      n = S.projetos.filter(p => p[campo] === v).length;
    if (S.opcoes[t].length === 1) return toast('Deixe pelo menos uma opção na lista.');
    confirmar({
      titulo: `Remover "${v}"`,
      ok: 'Remover',
      cls: 'danx',
      msg: n
        ? `${plural(n, 'projeto usa', 'projetos usam')} esta opção e ${n === 1 ? 'continua' : 'continuam'} com ela. Ela só deixa de aparecer nos novos cadastros.`
        : 'Ela deixa de aparecer nos cadastros.',
      fn: () => {
        S.opcoes[t].splice(i, 1);
        closeModal();
        commit(`"${v}" removido.`);
      }
    });
  },
  optSobe: b => {
    const t = b.dataset.t,
      i = +b.dataset.i,
      L = S.opcoes[t];
    if (i > 0) {
      [L[i - 1], L[i]] = [L[i], L[i - 1]];
      commit();
    }
  },
  optDesce: b => {
    const t = b.dataset.t,
      i = +b.dataset.i,
      L = S.opcoes[t];
    if (i < L.length - 1) {
      [L[i + 1], L[i]] = [L[i], L[i + 1]];
      commit();
    }
  },
  prioPreset: b => {
    const m = b.dataset.m,
      novo = PRIO_PRESETS[m];
    confirmar({
      titulo: m === 'nivel' ? 'Usar Alta / Média / Baixa' : 'Usar 1 a 5',
      ok: 'Trocar prioridades',
      msg: `A lista de prioridades passa a ser <b>${novo.join(', ')}</b>. Os projetos que já existem são convertidos: ${m === 'nivel' ? '1 e 2 viram Alta, 3 vira Média, 4 e 5 viram Baixa' : 'Alta vira 1, Média vira 3 e Baixa vira 5'}.`,
      fn: () => {
        const conv =
          m === 'nivel'
            ? { 1: 'Alta', 2: 'Alta', 3: 'Média', 4: 'Baixa', 5: 'Baixa' }
            : { Alta: '1', Média: '3', Baixa: '5' };
        S.projetos.forEach(p => {
          if (conv[p.prioridade]) p.prioridade = conv[p.prioridade];
        });
        S.opcoes.prioridades = [...novo];
        FQ.prio = '';
        closeModal();
        commit('Prioridades trocadas.');
      }
    });
  },
  fechar: () => closeModal()
};
const CH = {
  fst: el => {
    F.status = el.value;
    render();
  },
  frs: el => {
    F.resp = el.value;
    render();
  },
  floc: el => {
    F.local = el.value;
    render();
  },
  fqLoc: el => {
    FQ.local = el.value;
    render();
  },
  ford: el => {
    F.ord = el.value;
    render();
  },
  marca: el => {
    const it = el.dataset.it;
    const k = el.dataset.e;
    marcarItem(it, k, el.checked);
    pulsar(it, k);
  },
  pman: el => {
    const p = pj(el.dataset.id);
    p.pctManual = +el.value / 100;
    const antes = p.pct;
    recalcular(p);
    evento(p.id, 'andamento', `Percentual informado à mão: ${pctTxt(antes)} → ${pctTxt(p.pct)}.`);
    commit();
  },
  semData: el => {
    const d = el.form.elements.data;
    if (d) {
      d.disabled = el.checked;
      if (el.checked) d.value = '';
    }
  },
  numPrev: el => {
    $('#numPrev').value = numPrev(el.value);
  },
  perfilU: el => {
    $('#ladoF').hidden = el.value !== 'atividades';
  },
  impAba: el => {
    IMP.i = +el.value;
    impModal();
  },
  cano: el => {
    CF.ano = +el.value;
    CF.mes = '';
    render();
  },
  cmesSel: el => {
    CF.mes = el.value;
    render();
  },
  cset: el => {
    CF.setor = el.value;
    render();
  },
  cres: el => {
    CF.resp = el.value;
    render();
  },
  fqLib: el => {
    FQ.liberados = el.checked;
    render();
  },
  arqEsc: el => {
    const f = el.files[0];
    if (f && !/\.xls[xm]$/i.test(f.name)) {
      el.value = '';
      toast('Use uma planilha do Excel (.xlsx).');
    }
    arqMostra(el);
  },
  cfgNum: el => {
    const v = Math.round(+el.value);
    if (!(v >= 1 && v <= 365)) {
      el.value = S.opcoes[el.dataset.k];
      return toast('Use um número de dias entre 1 e 365.');
    }
    S.opcoes[el.dataset.k] = v;
    commit('Alerta atualizado.');
  }
};
// antes de sair da tela por um link, guarda onde a pessoa estava;
// links do menu lateral (e a volta para a lista) não deixam seta de voltar na tela seguinte
document.addEventListener(
  'click',
  e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (a.getAttribute('href') === location.hash) return;
    navGuardar();
    NAV.menu = !!a.closest('#side') || a.hasAttribute('data-volta');
  },
  true
);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!e.target.closest('.pop,.bell,.who')) popFechar();
  if (!e.target.closest('#side,.menu-btn')) {
    const s = $('#side');
    if (s) s.classList.remove('open');
  }
  const na = e.target.closest('#nav a');
  if (na) {
    $('#side').classList.remove('open');
    if (na.getAttribute('href') === '#projetos') {
      F.meus = !!pref('meus');
      F.setor = prefSetor('setor');
      if (rota() === 'projetos') render();
    }
  } // pelo menu volta ao que a pessoa deixou escolhido
  if (b && A[b.dataset.act]) A[b.dataset.act](b, e);
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-chg]');
  if (el && CH[el.dataset.chg]) CH[el.dataset.chg](el);
});
document.addEventListener('input', e => {
  if (e.target.id === 'gq2') {
    F.q = e.target.value;
    render();
  }
  if (e.target.id === 'pman') {
    const o = $('#pmanv');
    if (o) o.textContent = e.target.value + '%';
  }
});
document.addEventListener('keydown', e => {
  // busca rápida: Ctrl+K (ou ⌘K) abre e fecha de qualquer tela; "/" abre quando não se está digitando
  if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) && ME) {
    e.preventDefault();
    if (PAL.hidden) {
      if (!MO.hidden) closeModal();
      abrirBusca();
    } else fecharBusca();
    return;
  }
  if (!PAL.hidden) {
    if (e.key === 'Escape') {
      e.preventDefault();
      fecharBusca();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      buscaMove(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      buscaExec(CMD.i);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const q = $('#cmdq');
      if (q) q.focus();
    }
    return;
  }
  if (
    e.key === '/' &&
    ME &&
    MO.hidden &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !(e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))
  ) {
    e.preventDefault();
    abrirBusca();
    return;
  }
  if (e.key === 'Escape') {
    if (!MO.hidden) closeModal();
    else popFechar();
  }
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.enter) {
    e.preventDefault();
    A[e.target.dataset.enter](e.target);
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'flogin') {
    tentarEntrar();
    return;
  }
  if (e.target.closest('#modal') && onOk) onOk(e.target);
});
MO.addEventListener('mousedown', e => {
  if (e.target === MO) closeModal();
});
PAL.addEventListener('mousedown', e => {
  if (e.target === PAL) fecharBusca();
});
PAL.addEventListener('input', e => {
  if (e.target.id === 'cmdq') buscaLista(e.target.value);
});
PAL.addEventListener('click', e => {
  const b = e.target.closest('.cmdi');
  if (b) buscaExec(+b.dataset.i);
});
PAL.addEventListener('mousemove', e => {
  const b = e.target.closest('.cmdi');
  if (b && +b.dataset.i !== CMD.i) {
    CMD.i = +b.dataset.i;
    buscaAtivo(false);
  }
});
// tema automático acompanha a troca de tema do computador
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (temaSalvo() === 'auto' && ME && $('.app')) renderTop();
});
$('#xfile').addEventListener('change', e => {
  const f = e.target.files[0],
    x = e.target;
  if (!f) return;
  anexar(x.dataset.pid, f, x.dataset.lid ? S.listas.find(l => l.id === x.dataset.lid) : null);
});
window.addEventListener('hashchange', () => {
  popFechar();
  render();
});
// "há 5 min" dos avisos e da tela de aprovações anda sozinho
setInterval(() => $$('time[data-t]').forEach(el => (el.textContent = quando(+el.dataset.t))), 30000);
// arrastar a planilha para a caixa do novo projeto; fora dela, soltar um arquivo não tira a pessoa do sistema
const caixaArq = e => e.target.closest && e.target.closest('.arqbox');
document.addEventListener('dragover', e => {
  if (!e.dataTransfer || ![...e.dataTransfer.types].includes('Files')) return;
  e.preventDefault();
  const b = caixaArq(e);
  $$('.arqbox.arrasta').forEach(x => x !== b && x.classList.remove('arrasta'));
  if (b) b.classList.add('arrasta');
});
document.addEventListener('dragleave', e => {
  const b = caixaArq(e);
  if (b && !b.contains(e.relatedTarget)) b.classList.remove('arrasta');
});
document.addEventListener('drop', e => {
  if (!e.dataTransfer || ![...e.dataTransfer.types].includes('Files')) return;
  e.preventDefault();
  const b = caixaArq(e);
  if (!b) return;
  b.classList.remove('arrasta');
  const f = e.dataTransfer.files[0];
  if (!f) return;
  if (!/\.xls[xm]$/i.test(f.name)) return toast('Use uma planilha do Excel (.xlsx).');
  const inp = b.querySelector('input[type=file]'),
    dt = new DataTransfer();
  dt.items.add(f);
  inp.files = dt.files;
  arqMostra(inp);
});
// a rolagem de cada tela fica guardada para quando a pessoa voltar a ela
window.addEventListener('scroll', () => ME && NAV.atual && navGuardarLogo(), { passive: true });
window.addEventListener('storage', e => {
  if (e.key === KEY) {
    S = load();
    if (ME) ME = usr(ME.id) || null;
    render();
  }
});
// rolar os avisos (ou o menu da pessoa) não rola a página do fundo
const travaFundo = (e, dy) => {
  const pp = e.target.closest('.pop');
  if (!pp || pp.hidden) return;
  const l = e.target.closest('.nl');
  if (
    !l ||
    l.scrollHeight <= l.clientHeight ||
    (dy < 0 && l.scrollTop <= 0) ||
    (dy > 0 && l.scrollTop + l.clientHeight >= l.scrollHeight - 1)
  )
    e.preventDefault();
};
document.addEventListener('wheel', e => travaFundo(e, e.deltaY), { passive: false });
let toqueY = 0;
document.addEventListener(
  'touchstart',
  e => {
    toqueY = e.touches[0].clientY;
  },
  { passive: true }
);
document.addEventListener(
  'touchmove',
  e => {
    if (e.target.closest('.pop')) {
      const y = e.touches[0].clientY;
      travaFundo(e, toqueY - y);
      toqueY = y;
    }
  },
  { passive: false }
);
const menuMini = () => !!$('.app.recolhido') && matchMedia('(min-width:901px)').matches;
document.addEventListener('mouseover', e => {
  const t = e.target.closest('[data-tip]');
  if (!t || ('tipMenu' in t.dataset && !menuMini())) return;
  TIP.textContent = t.dataset.tip;
  TIP.hidden = false;
});
document.addEventListener('mousemove', e => {
  if (TIP.hidden) return;
  const w = TIP.offsetWidth,
    x = Math.min(e.clientX + 14, innerWidth - w - 8);
  TIP.style.left = x + 'px';
  TIP.style.top = e.clientY + 16 + 'px';
});
document.addEventListener('mouseout', e => {
  const t = e.target.closest('[data-tip]');
  if (t && !t.contains(e.relatedTarget)) TIP.hidden = true;
});
// tabelas empilhadas no celular: cada célula recebe o nome da coluna
const rotulos = new MutationObserver(() => {
  for (const c of $$('.stack td:not([data-l])')) {
    let i = 0,
      p = c;
    while ((p = p.previousElementSibling)) i += p.colSpan;
    const h = c.closest('table').querySelector('thead tr');
    c.dataset.l = h && h.cells[i] ? h.cells[i].textContent : '';
  }
});
rotulos.observe(document.body, { childList: true, subtree: true });

const prefSetor = k => {
  const v = pref(k);
  return SETORES.includes(v) ? v : '';
};
function carregarPrefs() {
  F.meus = !!pref('meus');
  FQ.meus = !!pref('meusFila');
  F.setor = prefSetor('setor');
  FQ.setor = prefSetor('setorFila');
  F.local = '';
  FQ.local = '';
}
aplicarTema(temaSalvo());
S = load();

// versões anteriores guardavam o acesso e o "usuário lembrado" no navegador; apaga os dois
try {
  localStorage.removeItem(KSES);
  localStorage.removeItem('sca-projetos-lembrar');
} catch (e) {}

// volta a quem já tinha entrado nesta aba (só quando foi um F5, não depois de fechar o sistema)
{
  const id = sessaoLer();
  const u = id && usr(id);
  if (u && u.ativo) {
    ME = u;
    sessaoGravar(u.id);
    gerarAlertas();
    save();
    carregarPrefs();
  } else sessaoApagar();
}

// enquanto o sistema está aberto, anota a hora a cada 10 segundos e ao sair da página
setInterval(() => ME && sessaoGravar(ME.id), 10000);
addEventListener('pagehide', () => ME && sessaoGravar(ME.id));

render();
