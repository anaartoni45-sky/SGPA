/* TELA DE ENTRAR E TEMA
   Tela escura: à esquerda a frase com o setor que vai trocando e um painel de exemplo
   com os números de hoje; à direita o cartão de login e o acesso rápido da demonstração.
   Também ficam aqui entrar e sair do sistema e a troca entre tema claro, escuro e automático. */
'use strict';

// estado da tela de entrar: intervalos ligados (t), setor da frase (i) e aviso do painel (f)
const LOG = { t: [], i: 0, f: 0, fatos: [] };

// tempos da tela de entrar, em milissegundos
const TEMPO = {
  setor: 2200, // troca do setor na frase (e da linha destacada no resumo)
  aviso: 2600, // troca do aviso no canto do resumo
  troca: 250 // duração do sumir e aparecer de cada troca
};

// usuários que aparecem no acesso rápido
const USUARIOS_DEMO = ['admin', 'carla', 'juliana', 'agro'];

const saudacao = () => {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Bom dia';
  if (h >= 12 && h < 18) return 'Boa tarde';
  return 'Boa noite';
};

// "Carla Mendes" vira "Carla"; nomes de equipe ficam inteiros
const primeiroNome = n => (/^equipe\b/i.test(n || '') ? n : String(n || '').split(/\s+/)[0]);

const relogioTxt = () => {
  const d = new Date();
  const hora = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return `${DIAS_S[d.getDay()]}, ${d.getDate()} de ${MESES_L[d.getMonth()]} · ${hora}`;
};

/* Acesso de quem entrou: fica guardado só nesta aba (sessionStorage), junto com a hora em que
   o sistema foi visto aberto pela última vez. Recarregar a página (F5) mantém o acesso;
   fechar o sistema e abrir de novo pede login outra vez, porque o computador pode ser
   usado por várias pessoas. */
const SESSAO_MAX = 30000; // ms com o sistema fechado para o acesso acabar

function sessaoGravar(id) {
  try {
    sessionStorage.setItem(KSES, JSON.stringify({ id, t: Date.now() }));
  } catch (e) {}
}

function sessaoLer() {
  try {
    const s = JSON.parse(sessionStorage.getItem(KSES) || 'null');
    if (!s || !s.id || Date.now() - s.t > SESSAO_MAX) return null;
    return s.id;
  } catch (e) {
    return null;
  }
}

function sessaoApagar() {
  try {
    sessionStorage.removeItem(KSES);
  } catch (e) {}
}

const espera = ms => new Promise(r => setTimeout(r, ms));

// espera um pouco antes de seguir (sem espera quando o computador pede menos movimento)
const depois = (ms, fn) => (reduz() ? fn() : setTimeout(fn, ms));

function renderLogin() {
  pararLogin();
  document.title = 'Entrar · ' + TITULO;

  const demo = USUARIOS_DEMO.map(n => S.usuarios.find(u => u.ativo && u.usuario === n)).filter(Boolean);

  // números do painel de exemplo (vêm dos dados da demonstração)
  const ab = S.projetos.filter(aberto);
  const md = media(ab);
  const h = hoje();
  const ano = new Date().getFullYear();
  const late = ab.filter(atrasado).length;
  const ag = ab.filter(p => p.status === AG).length;

  const prox = ab
    .filter(p => ATIVOS.includes(p.status) && p.data && p.data >= h)
    .sort((a, b) => a.data.localeCompare(b.data))[0];

  const conAno = S.projetos.filter(
    p => p.status === CON && new Date(p.concluidoEm).getFullYear() === ano
  ).length;

  // avisos que se revezam no canto do painel: [classe, texto]; só o atraso ganha cor
  LOG.fatos = [
    late
      ? ['alerta', plural(late, 'projeto em atraso', 'projetos em atraso')]
      : ['', 'Nenhum projeto em atraso'],
    ag ? ['', plural(ag, 'projeto aguardando aprovação', 'projetos aguardando aprovação')] : null,
    prox
      ? ['', `Próxima entrega ${dif(prox.data, h) === 0 ? 'hoje' : 'em ' + dias(dif(prox.data, h))}`]
      : null,
    conAno ? ['', `${plural(conAno, 'projeto concluído', 'projetos concluídos')} em ${ano}`] : null
  ].filter(Boolean);
  LOG.i = 0;
  LOG.f = 0;

  // uma linha por setor no painel de exemplo
  const linhaSetor = (s, i) => {
    const l = ab.filter(p => p.setor === s);
    const m = media(l);
    const v = m == null ? 0 : Math.round(m * 100);

    return `
      <div class="lprow${i === 0 ? ' on' : ''}" data-s="${esc(s)}" style="--sc:${SCOR[s]}">
        <span class="lpn"><i></i><b>${esc(s)}</b><small>${l.length} em aberto</small></span>
        <span class="lpbar"><i style="width:${v}%"></i></span>
        <em>${m == null ? '—' : v + '%'}</em>
      </div>`;
  };

  // botão do acesso rápido
  const chip = u => `
    <button type="button" class="lchip" data-act="demoLogin" data-u="${esc(u.usuario)}">
      <span class="av">${esc(iniciais(u.nome))}</span>
      <span class="lci"><b>${esc(primeiroNome(u.nome))}</b><small>${esc(PERFIS[u.perfil])}</small></span>
      ${ico('seta', 15)}
    </button>`;

  const fato = LOG.fatos[0];
  const s0 = SETORES[0];

  ROOT.innerHTML = `
<div class="login" id="login">
  <div class="lbg" aria-hidden="true"><i class="blob b1"></i><i class="blob b2"></i><i class="grade"></i><i class="luz" id="lluz"></i></div>

  <header class="ltop">
    <div class="brand">
      <b class="l${MARCA.sigla.length}">${esc(MARCA.sigla)}</b>
      <span>${esc(MARCA.nome)}<small>${esc(MARCA.sub)}</small></span>
    </div>
    <p class="lclock" id="lclock">${esc(relogioTxt())}</p>
  </header>

  <section class="lhero" id="lhero">
    <h2 aria-label="Os projetos dos quatro setores num só lugar.">
      <span class="rl">Os projetos de</span>
      <span class="rl"><span class="rot" id="lrot" style="--sc:${SCOR[s0]}">${esc(s0)}</span></span>
      <span class="rl">num só lugar.</span>
    </h2>

    <p class="lsub">
      Prazo com contagem regressiva, lista de material importada do Excel, filas da usinagem e da
      ferramentaria e aprovação de conclusão, com aviso quando algo para ou atrasa.
    </p>

    <div class="lprev" id="lprev" aria-hidden="true">
      <div class="lph"><b>Resumo de hoje</b><em>dados de exemplo</em></div>

      <div class="lpbig">
        <div><small>Projetos em aberto</small><b>${ab.length}</b><span>nos 4 setores</span></div>
        ${anel(md, 'var(--rs)')}
      </div>

      <div class="lprows">${SETORES.map(linhaSetor).join('')}</div>

      ${
        fato
          ? `<div class="lpop${fato[0] ? ' ' + fato[0] : ''}" id="lpop"><i></i><span>${esc(fato[1])}</span></div>`
          : ''
      }
    </div>
  </section>

  <main class="lpanel">
    <form class="lcard" id="flogin" novalidate>
      <p class="lgreet">${esc(saudacao())}</p>
      <h1>Entrar no sistema</h1>
      <p class="sub">Use o usuário e a senha que o administrador criou para você.</p>

      <div class="fl">
        <input id="lu" name="u" placeholder=" " autocomplete="username" autocapitalize="none" spellcheck="false" >
        <label for="lu">Usuário</label>
        ${ico('pessoa', 18)}
      </div>

      <div class="fl">
        <input id="ls" name="s" type="password" placeholder=" " autocomplete="current-password">
        <label for="ls">Senha</label>
        ${ico('cadeado', 18)}
        <button class="eye" type="button" data-act="olho" aria-label="Mostrar senha" aria-pressed="false">${ico('olho', 18)}</button>
      </div>

      <p class="caps" id="lcaps" hidden>${ico('alerta', 15)}O Caps Lock está ligado</p>

      <div class="lrow">
        <button class="lnk" type="button" data-act="esqueci" aria-expanded="false" aria-controls="lnote">Esqueci a senha</button>
      </div>

      <p class="lnote" id="lnote" hidden>
        ${ico('info', 16)}<span>Fale com o administrador do sistema: ele cria uma senha nova para você na tela Usuários.</span>
      </p>

      <p class="err" id="lerr" role="alert"></p>

      <button class="lbtn" type="submit">
        <span class="t">Entrar${ico('seta', 18)}</span>
        <span class="spin" aria-hidden="true"></span>
        <span class="feito">${ico('check', 20)}Entrando</span>
      </button>

      ${
        demo.length
          ? `
      <div class="ldemo">
        <p><span>Acesso rápido · senha <b>1234</b></span></p>
        <div class="lchips">${demo.map(chip).join('')}</div>
      </div>`
          : ''
      }
    </form>

    <p class="lfoot">Demonstração com dados de exemplo · tudo fica salvo só neste navegador</p>
  </main>
</div>`;

  ligarLogin();
}

// liga o que se mexe na tela de entrar: Caps Lock, relógio, frase, avisos, luz e inclinação do painel
function ligarLogin() {
  const lg = $('#login');
  if (!lg) return;

  const ls = $('#ls');
  const caps = e => {
    const c = $('#lcaps');
    if (c && e.getModifierState) c.hidden = !e.getModifierState('CapsLock');
  };
  ls.addEventListener('keydown', caps);
  ls.addEventListener('keyup', caps);
  ls.addEventListener('blur', () => {
    const c = $('#lcaps');
    if (c) c.hidden = true;
  });

  // relógio do canto
  LOG.t.push(
    setInterval(() => {
      const c = $('#lclock');
      if (c) c.textContent = relogioTxt();
      else pararLogin();
    }, 10000)
  );

  // foco no campo do usuário
  setTimeout(() => {
    const campo = $('#lu');
    if (campo) campo.focus();
  }, 40);

  if (reduz()) return;

  contar(lg);
  LOG.t.push(setInterval(girarPalavra, TEMPO.setor));
  if (LOG.fatos.length > 1) LOG.t.push(setInterval(trocarFato, TEMPO.aviso));

  // luz fraca que acompanha o mouse e inclinação leve do resumo.
  // O mouse só anota a posição; o desenho acontece uma vez por quadro (requestAnimationFrame)
  // e mexe só no "transform", que a placa de vídeo faz sem travar a tela.
  const luz = $('#lluz');
  const hero = $('#lhero');
  const prev = $('#lprev');
  const pos = { x: innerWidth * 0.3, y: innerHeight * 0.4, sobre: false, pedido: 0 };
  const lim = v => Math.max(-1, Math.min(1, v));

  const desenhar = () => {
    pos.pedido = 0;

    // primeiro lê a posição do resumo, depois escreve (assim o navegador não refaz a tela à toa)
    let rx = 0;
    let ry = 0;
    if (prev && pos.sobre) {
      const r = prev.getBoundingClientRect();
      ry = lim((pos.cx - r.left - r.width / 2) / r.width) * 5;
      rx = lim(-(pos.cy - r.top - r.height / 2) / r.height) * 4;
    }

    if (luz) luz.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    if (prev)
      prev.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };

  const pedir = () => {
    if (!pos.pedido) pos.pedido = requestAnimationFrame(desenhar);
  };

  lg.addEventListener(
    'pointermove',
    e => {
      if (e.pointerType !== 'mouse') return;
      pos.x = e.pageX;
      pos.y = e.pageY;
      pos.cx = e.clientX;
      pos.cy = e.clientY;
      pos.sobre = !!(hero && hero.contains(e.target));
      pedir();
    },
    { passive: true }
  );

  lg.addEventListener('pointerleave', () => {
    pos.sobre = false;
    pedir();
  });

  desenhar();
}

function pararLogin() {
  LOG.t.forEach(clearInterval);
  LOG.t = [];
}

// troca o setor da frase e destaca a linha dele no painel
function girarPalavra() {
  const el = $('#lrot');
  if (!el) return pararLogin();

  el.classList.add('sai');

  setTimeout(() => {
    if (!el.isConnected) return;

    LOG.i = (LOG.i + 1) % SETORES.length;
    const s = SETORES[LOG.i];

    el.textContent = s;
    el.style.setProperty('--sc', SCOR[s]);
    el.classList.remove('sai');
    el.classList.add('entra');
    void el.offsetWidth;
    el.classList.remove('entra');

    $$('.lprow').forEach(r => r.classList.toggle('on', r.dataset.s === s));
  }, TEMPO.troca);
}

// troca o aviso do canto do painel
function trocarFato() {
  const el = $('#lpop');
  if (!el) return;

  el.classList.add('sai');

  setTimeout(() => {
    if (!el.isConnected) return;

    LOG.f = (LOG.f + 1) % LOG.fatos.length;
    const [cls, txt] = LOG.fatos[LOG.f];

    el.className = 'lpop sai' + (cls ? ' ' + cls : '');
    el.innerHTML = `<i></i><span>${esc(txt)}</span>`;
    void el.offsetWidth;
    el.classList.remove('sai');
  }, TEMPO.troca);
}

function validarLogin(u, s) {
  const x = S.usuarios.find(v => v.usuario.toLowerCase() === String(u).trim().toLowerCase());
  if (!x || x.senha !== s) throw falha('Usuário ou senha incorretos.');
  if (!x.ativo) throw falha('Este acesso está desativado. Fale com o administrador.');
  return x;
}

function loginErro(msg, foco) {
  const f = $('#flogin');
  if (!f) return;

  $('#lerr').textContent = msg;

  // o cartão balança de leve para chamar a atenção para o erro
  if (!reduz()) {
    f.classList.remove('treme');
    void f.offsetWidth;
    f.classList.add('treme');
  }

  const el = $(foco);
  if (el) {
    el.focus();
    if (el.value) el.select();
  }
}

// botão Entrar: gira, mostra "Entrando" e a tela de entrar some revelando o sistema
function tentarEntrar() {
  const f = $('#flogin');
  if (!f || f.classList.contains('busy') || f.classList.contains('ok')) return;

  const u = $('#lu').value;
  const s = $('#ls').value;

  $('#lerr').textContent = '';
  $('#lnote').hidden = true;

  if (!u.trim()) return loginErro('Digite seu usuário.', '#lu');
  if (!s) return loginErro('Digite sua senha.', '#ls');

  f.classList.add('busy');

  depois(300, () => {
    let x;
    try {
      x = validarLogin(u, s);
    } catch (e) {
      f.classList.remove('busy');
      return loginErro(e.message, '#ls');
    }

    f.classList.remove('busy');
    f.classList.add('ok');

    depois(260, () => {
      const lg = $('#login');
      if (lg) lg.classList.add('saindo');
      depois(240, () => entrar(x));
    });
  });
}

// acesso rápido: digita o usuário e a senha na frente da pessoa e entra
async function entrarDemo(b) {
  const u = S.usuarios.find(x => x.usuario === b.dataset.u);
  const f = $('#flogin');
  if (!u || !f || f.dataset.dig || f.classList.contains('busy') || f.classList.contains('ok')) return;

  const lu = $('#lu');
  const ls = $('#ls');

  if (reduz()) {
    lu.value = u.usuario;
    ls.value = u.senha;
    return tentarEntrar();
  }

  f.dataset.dig = '1';
  $$('.lchip').forEach(c => c.classList.toggle('on', c === b));
  $('#lerr').textContent = '';

  const digita = async (el, txt, ms) => {
    el.focus();
    el.value = '';
    for (const ch of txt) {
      if (!el.isConnected) return;
      el.value += ch;
      await espera(ms);
    }
  };

  await digita(lu, u.usuario, 40);
  await espera(100);
  await digita(ls, u.senha, 55);
  await espera(120);

  delete f.dataset.dig;
  if (f.isConnected) tentarEntrar();
}

function entrar(x) {
  pararLogin();

  ME = x;
  sessaoGravar(x.id);

  gerarAlertas();
  save();

  F.q = '';
  F.resp = '';
  F.setor = '';
  carregarPrefs();

  ROOT.innerHTML = '';
  history.replaceState(null, '', '#' + rotaPadrao());
  render.ult = '';
  render();

  // o menu e a barra de cima deslizam para o lugar logo depois de entrar
  if (reduz()) return;
  const app = $('.app');
  app.classList.add('chega');
  setTimeout(() => app.classList.remove('chega'), 1200);
}

function sair() {
  ME = null;
  fecharBusca();
  popFechar();
  sessaoApagar();
  history.replaceState(null, '', location.pathname + location.search);
  render.ult = '';
  render();
}

/* tema claro, escuro ou automático (segue o computador) */
const temaSalvo = () => {
  try {
    return localStorage.getItem(KTEMA) || 'auto';
  } catch (e) {
    return 'auto';
  }
};

const escuroAgora = () => {
  const t = temaSalvo();
  return t === 'escuro' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
};

function aplicarTema(t) {
  const r = document.documentElement;
  if (t === 'claro') r.dataset.theme = 'light';
  else if (t === 'escuro') r.dataset.theme = 'dark';
  else delete r.dataset.theme;
}

function trocarTema(t) {
  try {
    localStorage.setItem(KTEMA, t);
  } catch (e) {}

  // guarda o botão que estava em foco para devolver o foco depois de redesenhar a barra
  const a = document.activeElement;
  const k = a && a.dataset ? [a.dataset.act, a.dataset.v] : [];

  aplicarTema(t);

  if (ME && $('.app')) {
    renderTop();
    if (k[0]) {
      const b = $(`#top [data-act="${k[0]}"]${k[1] ? `[data-v="${k[1]}"]` : ''}`);
      if (b) b.focus({ preventScroll: true });
    }
  }
}
