/* Relatório do teste de uso contínuo: monta números, filme, gráficos e tabelas a partir de teste/dados.js */
'use strict';
const D = window.TESTE;
const $ = s => document.querySelector(s);
const H = 3600e3;
const fmt = (n, c = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const loc = t => new Date(t - 3 * H);
const dataTxt = t => loc(t).toLocaleDateString('pt-BR', { timeZone: 'UTC', weekday: 'short', day: '2-digit', month: '2-digit' });
const horaTxt = t => loc(t).toISOString().slice(11, 16);
const ymd = t => loc(t).toISOString().slice(0, 10);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TIPO = {
  util: 'dia útil',
  sab: 'sábado com pouca gente',
  folga: 'fim de semana, ninguém trabalhando',
  meio: 'véspera de Natal, meio período',
  feriado: 'Natal, feriado',
  reduzido: 'recesso, metade da equipe'
};
const tipoDe = t => (D.dias.find(d => d.data === ymd(t)) || {}).tipo || '';
const HS = D.horas;
const ult = HS[HS.length - 1];
const LIM = 5.2e6;
const T = D.tempos;
const telasP95 = ['inicio', 'projetos', 'projeto', 'usinagem', 'ferramentaria', 'concluidos', 'aprovacoes', 'resumo']
  .filter(k => T[k])
  .map(k => T[k].p95);
const pior95 = Math.max(...telasP95);
const totAcoes = HS.reduce((s, h) => s + Object.values(h.acoes).reduce((a, b) => a + b, 0), 0);
const totSaves = HS.reduce((s, h) => s + h.saves, 0);
const perdasSalv = D.perdas.filter(p => p[4] === 'salvamento').length;
const perdasJan = D.perdas.filter(p => p[4] === 'janela').length;
const integOk = D.integridade.every(x => x[1] === 0);
const dias = (D.meta.fim - D.meta.inicio) / H;

$('#lead').innerHTML =
  `${D.meta.pessoas.length} pessoas usaram o sistema ao mesmo tempo, cada uma na sua aba, de ${dataTxt(D.meta.inicio)} às ${horaTxt(D.meta.inicio)} até ${dataTxt(D.meta.fim)} às ${horaTxt(D.meta.fim)} (${Math.floor(dias / 24)} dias e ${dias % 24} horas, com Natal e recesso no meio). ` +
  `O relógio do sistema foi adiantado para o teste caber em ${fmt(D.meta.real / 60000)} minutos, mas cada clique, planilha anexada, aviso e salvamento passou pelo sistema de verdade.`;

$('#tiles').innerHTML = [
  ['Ações feitas', fmt(totAcoes), `${fmt(totSaves)} salvamentos`, ''],
  ['Projetos no fim', fmt(ult.proj), `${fmt(ult.con)} concluídos · ${fmt(ult.itens)} peças nas listas`, ''],
  ['Tela mais lenta', `${fmt(pior95)} ms`, '95% das vezes abaixo disso', pior95 < 100 ? ['ok', 'rápido'] : ['at', 'perceptível']],
  ['Erros do sistema', fmt(D.erros.length), D.erros.length ? 'veja abaixo' : 'nenhum erro na tela em todo o teste', D.erros.length ? ['at', 'conferir'] : ['ok', 'sem erros']],
  ['Dados conferidos', integOk ? 'Tudo certo' : 'Atenção', `${D.integridade.length} conferências no fim`, integOk ? ['ok', 'íntegro'] : ['at', 'ver']],
  ['Espaço usado', `${fmt(ult.bytes / 1e6, 1)} MB`, `de cerca de 5 MB do navegador (${fmt((ult.bytes / LIM) * 100)}%)`, ult.bytes / LIM < 0.6 ? ['ok', 'folga'] : ['at', 'perto do limite']]
]
  .map(
    ([l, v, s, b]) =>
      `<div class="tile"><span>${l}</span><b>${v}</b><small>${s}</small>${b ? `<div><span class="${b[0]}">${b[1]}</span></div>` : ''}</div>`
  )
  .join('');

/* ---------- gráficos (SVG simples, um eixo, dica ao passar o mouse) ---------- */
const TIP = $('#tip');
const graficos = [];
function grafico(el, series, o = {}) {
  const W = 520,
    Hh = 190,
    m = { l: 40, r: o.dirLab ? 78 : 12, t: 10, b: 24 };
  const n = HS.length,
    x = i => m.l + (i / (n - 1)) * (W - m.l - m.r);
  const max = o.max || Math.max(1, ...series.flatMap(s => s.v)) * 1.12;
  const y = v => Hh - m.b - (v / max) * (Hh - m.t - m.b);
  const ticks = [0, max / 2, max].map(v => (o.fy ? o.fy(v) : fmt(v)));
  let g = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.aria || '')}">`;
  [0, 0.5, 1].forEach((f, i) => {
    const yy = y(max * f);
    g += `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}"/><text x="${m.l - 6}" y="${yy + 4}" text-anchor="end">${ticks[i]}</text>`;
  });
  D.dias.forEach(d => {
    const i = HS.findIndex(h => ymd(h.t) === d.data && horaTxt(h.t) === '12:00');
    if (i > 0 && (d.data.endsWith('14') || d.data.endsWith('21') || d.data.endsWith('28') || d.data.endsWith('25')))
      g += `<text x="${x(i)}" y="${Hh - 6}" text-anchor="middle">${d.data.slice(8, 10)}/${d.data.slice(5, 7)}</text>`;
  });
  if (o.ref) {
    const yy = y(o.ref.v);
    g += `<line class="ref" x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}"/><text x="${W - m.r}" y="${yy - 5}" text-anchor="end">${esc(o.ref.t)}</text>`;
  }
  series.forEach(s => {
    if (s.barras) {
      const bw = Math.max(1, (W - m.l - m.r) / n - 0.4);
      s.v.forEach((v, i) => {
        if (v) g += `<rect x="${x(i) - bw / 2}" y="${y(v)}" width="${bw}" height="${y(0) - y(v)}" fill="${s.cor}" rx="0.6"/>`;
      });
    } else {
      g += `<path d="${s.v.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('')}" fill="none" stroke="${s.cor}" stroke-width="2" stroke-linejoin="round"/>`;
      if (o.dirLab) g += `<text class="lab" x="${W - m.r + 6}" y="${y(s.v[n - 1]) + 4}">${esc(s.nome)}</text>`;
    }
  });
  g += `<line class="cur" id="${el.id}C" x1="0" x2="0" y1="${m.t}" y2="${Hh - m.b}"/></svg>`;
  el.innerHTML =
    g + (series.length > 1 ? `<div class="leg">${series.map(s => `<span><i style="background:${s.cor}"></i>${esc(s.nome)}</span>`).join('')}</div>` : '');
  const svg = el.querySelector('svg');
  const idx = e => {
    const r = svg.getBoundingClientRect(),
      px = ((e.clientX - r.left) / r.width) * W;
    return Math.max(0, Math.min(n - 1, Math.round(((px - m.l) / (W - m.l - m.r)) * (n - 1))));
  };
  svg.addEventListener('mousemove', e => {
    const i = idx(e);
    TIP.innerHTML = `<b>${dataTxt(HS[i].t)} ${horaTxt(HS[i].t)}</b><br>${series.map(s => `${esc(s.nome)}: ${o.fy ? o.fy(s.v[i]) : fmt(s.v[i])}`).join('<br>')}`;
    TIP.hidden = false;
    TIP.style.left = Math.min(e.clientX + 14, innerWidth - 270) + 'px';
    TIP.style.top = e.clientY + 14 + 'px';
    cursor(i, el);
  });
  svg.addEventListener('mouseleave', () => {
    TIP.hidden = true;
    cursor(P.i, null);
  });
  svg.addEventListener('click', e => mostrar(idx(e)));
  graficos.push({ el, x });
}
function cursor(i) {
  graficos.forEach(g => {
    const c = document.getElementById(g.el.id + 'C');
    c.setAttribute('x1', g.x(i));
    c.setAttribute('x2', g.x(i));
  });
}
grafico($('#gPessoas'), [{ nome: 'Abas abertas', v: HS.map(h => h.abas), cor: 'var(--s-and)', barras: true }], { aria: 'Abas abertas por hora' });
grafico(
  $('#gProj'),
  [
    { nome: 'Em aberto', v: HS.map(h => h.abertos), cor: 'var(--s-and)' },
    { nome: 'Concluídos', v: HS.map(h => h.con), cor: 'var(--s-con)' },
    { nome: 'Em atraso', v: HS.map(h => h.atraso), cor: 'var(--late)' }
  ],
  { aria: 'Projetos por situação', dirLab: true }
);
grafico($('#gTempo'), [{ nome: 'Tempo da tela', v: HS.map(h => h.r95), cor: 'var(--s-ag)' }], {
  aria: 'Tempo para a tela aparecer',
  fy: v => fmt(v) + ' ms',
  ref: { v: 100, t: '100 ms: a partir daqui a pessoa sente demora' },
  max: Math.max(130, ...HS.map(h => h.r95)) * 1.1
});
grafico($('#gEspaco'), [{ nome: 'Espaço usado', v: HS.map(h => h.bytes / 1e6), cor: 'var(--ink)' }], {
  aria: 'Espaço usado no navegador',
  fy: v => fmt(v, 1) + ' MB',
  max: 5.6,
  ref: { v: LIM / 1e6, t: 'limite do navegador (cerca de 5 MB)' }
});

/* ---------- filme ---------- */
const P = { i: 0, vel: 1, t: 0 };
const barra = $('#barra');
barra.max = HS.length - 1;
const feedHora = i => {
  const a = HS[i].t,
    b = a + H;
  return D.feed.filter(f => f[0] >= a && f[0] < b);
};
function mostrar(i) {
  P.i = i;
  barra.value = i;
  const h = HS[i];
  $('#fData').textContent = dataTxt(h.t);
  $('#fHora').textContent = horaTxt(h.t);
  $('#fTipo').textContent = TIPO[tipoDe(h.t)] || '';
  const q = [...D.quadros].reverse().find(f => f[0] <= h.t + H) || D.quadros[0];
  const img = $('#fImg');
  if (q && img.getAttribute('src') !== 'teste/' + q[1]) img.src = 'teste/' + q[1];
  $('#fCap').textContent = q ? `Tela de Início do administrador em ${dataTxt(q[0])} às ${horaTxt(q[0])}` : '';
  const pct = h.cx ? Math.round((h.mk / h.cx) * 100) : 0;
  $('#fNums').innerHTML = [
    ['Abas abertas agora', fmt(h.abas)],
    ['Projetos', fmt(h.proj)],
    ['Em atraso', fmt(h.atraso)],
    ['Concluídos', fmt(h.con)],
    ['Peças nas listas', fmt(h.itens)],
    ['Caixas marcadas', `${fmt(h.mk)} (${pct}%)`],
    ['Avisos enviados até aqui', fmt(h.avisos)],
    ['Espaço usado', fmt(h.bytes / 1e6, 2) + ' MB']
  ]
    .map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`)
    .join('');
  const f = feedHora(i).filter(x => x[3] !== 'saida');
  $('#fFeed').innerHTML = f.length
    ? f
        .slice(0, 60)
        .map(x => `<li class="${x[3] === 'perda' ? 'perda' : ''}"><time>${horaTxt(x[0])}</time><span>${esc(x[2])}</span></li>`)
        .join('')
    : '<li class="vazio">Ninguém mexeu no sistema nesta hora.</li>';
  cursor(i);
}
barra.addEventListener('input', () => mostrar(+barra.value));
const play = $('#play');
function tocar(on) {
  clearInterval(P.t);
  play.textContent = on ? '❚❚' : '▶';
  play.setAttribute('aria-label', on ? 'Pausar' : 'Tocar');
  if (!on) return;
  if (P.i >= HS.length - 1) mostrar(0);
  P.t = setInterval(() => {
    if (P.i >= HS.length - 1) return tocar(false);
    mostrar(Math.min(HS.length - 1, P.i + 1));
  }, 900 / P.vel);
}
play.addEventListener('click', () => tocar(play.textContent === '▶'));
document.querySelectorAll('.vel button').forEach(b =>
  b.addEventListener('click', () => {
    document.querySelectorAll('.vel button').forEach(x => x.classList.toggle('on', x === b));
    P.vel = +b.dataset.v;
    if (play.textContent !== '▶') tocar(true);
  })
);
mostrar(HS.findIndex(h => horaTxt(h.t) === '10:00') || 0);

/* ---------- tabelas ---------- */
const NOMES = {
  abrir: 'Abrir o sistema e entrar',
  inicio: 'Início',
  projetos: 'Todos os projetos',
  projeto: 'Tela do projeto (com a lista)',
  usinagem: 'Fila da Usinagem',
  ferramentaria: 'Fila da Ferramentaria',
  concluidos: 'Concluídos',
  aprovacoes: 'Aprovações',
  resumo: 'Projetos do lado (perfil Atividades)',
  importar: 'Anexar planilha (depois de ler o arquivo)'
};
const maxT = Math.max(...Object.keys(NOMES).filter(k => T[k]).map(k => T[k].p95));
$('#tTelas').innerHTML =
  '<thead><tr><th>Tela</th><th class="n">Vezes</th><th class="n">Normal</th><th class="n">95% abaixo de</th><th class="n">Pior vez</th></tr></thead><tbody>' +
  Object.keys(NOMES)
    .filter(k => T[k])
    .map(
      k =>
        `<tr><td>${NOMES[k]}</td><td class="n">${fmt(T[k].n)}</td><td class="n">${fmt(T[k].med)} ms</td><td class="n">${fmt(T[k].p95)} ms<span class="barra" style="width:${Math.round((T[k].p95 / maxT) * 80)}px"></span></td><td class="n">${fmt(T[k].max)} ms</td></tr>`
    )
    .join('') +
  '</tbody>';

const NT = { resp: 'Novo projeto para a pessoa', aprovacao: 'Projeto aguardando aprovação', aprovado: 'Conclusão aprovada', reprovado: 'Conclusão reprovada', entrega: 'Lembrete de entrega (3 dias)', atraso: 'Projeto em atraso', semdata: 'Projeto sem data', parado: 'Projeto parado', cancelado: 'Projeto cancelado', standby90: 'Stand by longo', reativado: 'Projeto reativado' };
const nt = ult.nt || {};
$('#tAvisos').innerHTML =
  '<thead><tr><th>Tipo de aviso</th><th class="n">Quantos</th></tr></thead><tbody>' +
  Object.entries(nt)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `<tr><td>${NT[k] || k}</td><td class="n">${fmt(v)}</td></tr>`)
    .join('') +
  `<tr><td><b>Total</b></td><td class="n"><b>${fmt(ult.avisos)}</b></td></tr></tbody>`;

$('#lInteg').innerHTML = D.integridade
  .map(([t, v]) => `<li><span>${t}</span><b class="${v ? 'ruim' : ''}">${v ? fmt(v) + ' casos' : 'nenhum problema'}</b></li>`)
  .join('');

$('#tDias').innerHTML =
  '<thead><tr><th>Dia</th><th>Como foi</th><th class="n">Pico de abas</th><th class="n">Ações</th><th class="n">Projetos novos</th><th class="n">Caixas marcadas</th><th class="n">Aprovados</th><th class="n">Abrir a Fila da Usinagem</th></tr></thead><tbody>' +
  D.dias
    .map(d => {
      const tl = D.telas.find(x => ymd(x.t) === d.data);
      return `<tr class="${['util', 'reduzido'].includes(d.tipo) ? '' : 'fds'}"><td>${dataTxt(Date.parse(d.data + 'T12:00:00-03:00'))}</td><td>${TIPO[d.tipo]}</td><td class="n">${fmt(d.pico)}</td><td class="n">${fmt(d.acoes)}</td><td class="n">${fmt(d.criados)}</td><td class="n">${fmt(d.marcas)}</td><td class="n">${fmt(d.aprov)}</td><td class="n">${tl ? fmt(tl.usinagem) + ' ms' : '—'}</td></tr>`;
    })
    .join('') +
  '</tbody>';

/* ---------- achados ---------- */
const A = D.antes;
const achados = [
  [
    'feito',
    'Corrigido',
    'Alteração perdida quando alguém salvava com uma janela aberta',
    `No teste piloto (1 dia, antes da correção), ${fmt(A.janela)} confirmações se perderam: a pessoa abria "Concluir", "Aprovar" ou "Editar", alguém salvava outra coisa enquanto ela preenchia, e o que ela confirmou não ficava gravado. Agora a janela usa o projeto como ele está no momento de confirmar, e se outra pessoa já decidiu (dois aprovando o mesmo projeto, por exemplo) o sistema avisa em vez de gravar duas vezes. No teste completo: ${fmt(perdasJan)} perdas desse tipo.`
  ],
  [
    'atencao',
    'Para a versão com banco',
    'Dois salvamentos no mesmo instante',
    `Em ${fmt(perdasSalv)} de ${fmt(totSaves)} salvamentos (${fmt((perdasSalv / Math.max(1, totSaves)) * 100, 2)}%), duas pessoas salvaram quase juntas e a alteração de uma delas sumiu. Isso acontece porque esta demonstração grava tudo de uma vez no navegador a cada clique. No teste, um dia inteiro de trabalho foi espremido em poucos minutos, então os choques foram bem mais frequentes do que na vida real. Na versão com banco de dados cada clique grava só o que mudou (uma caixa, um projeto), e esse problema não existe.`
  ],
  [
    pior95 < 100 ? 'feito' : 'atencao',
    pior95 < 100 ? 'Sem problema' : 'Atenção',
    'Velocidade com muitos dados',
    `Com ${fmt(ult.proj)} projetos e ${fmt(ult.itens)} peças, a tela mais pesada abriu em até ${fmt(pior95)} ms em 95% das vezes. Abaixo de 100 ms a pessoa sente como instantâneo. A aba do Sérgio ficou aberta os ${Math.floor(dias / 24)} dias sem recarregar e continuou recebendo as mudanças dos outros.`
  ],
  [
    ult.bytes / LIM < 0.6 ? 'info' : 'atencao',
    'Só na demonstração',
    'Espaço do navegador',
    `A demonstração guarda tudo no navegador, que tem cerca de 5 MB. Depois de ${Math.floor(dias / 24)} dias foram usados ${fmt(ult.bytes / 1e6, 1)} MB (${fmt((ult.bytes / LIM) * 100)}%). Nesse ritmo, o espaço acabaria em uns ${fmt((LIM / (ult.bytes / (dias / 24))) | 0)} dias de uso. A versão com banco de dados não tem esse limite.`
  ],
  [
    D.erros.length ? 'atencao' : 'feito',
    D.erros.length ? 'Conferir' : 'Sem problema',
    'Erros na tela',
    D.erros.length
      ? `Apareceram ${fmt(D.erros.length)} mensagens de erro: ${esc(D.erros.slice(0, 3).map(e => e[2]).join(' | '))}`
      : 'Nenhuma mensagem de erro em nenhuma das abas durante todo o teste.'
  ]
];
$('#lAchados').innerHTML = achados
  .map(([c, s, t, p]) => `<div class="achado"><span class="st ${c}">${s}</span><h3>${t}</h3><p>${p}</p></div>`)
  .join('');

$('#lComo').innerHTML = [
  `Um navegador de verdade abriu o sistema em várias abas, uma por pessoa: ${D.meta.pessoas.filter(p => p.perfil === 'geral').length} administradores, ${D.meta.pessoas.filter(p => p.perfil === 'projetos').length} projetistas e ${D.meta.pessoas.filter(p => p.perfil === 'atividades').length} pessoas do perfil Atividades. Cada uma entrava com usuário e senha na hora de chegar, trabalhava, almoçava e ia embora; algumas deixavam o sistema aberto de um dia para o outro.`,
  'Elas cadastraram projetos pelo formulário, anexaram planilhas do Excel (240 listas fictícias, de 8 a 160 peças), colaram checklists, marcaram caixas na tela do projeto e na Fila da Usinagem, mudaram datas, colocaram em stand by, concluíram, aprovaram, reprovaram, abriram avisos e usaram a busca. Quem tem prazo mais perto recebia mais atenção, como na vida real.',
  'A cada hora o teste guardou os números e o tempo de cada tela, e uma vez por dia abriu o sistema do zero, mediu as telas e tirou a foto que aparece no filme. Depois de cada rodada de cliques, conferiu se tudo o que cada pessoa fez continuava gravado.',
  'Os nomes de pessoas, projetos e peças são fictícios. O relógio foi adiantado: o teste mostra o comportamento do sistema com esse volume e esse número de pessoas, não o tempo de espera real entre um clique e outro.'
]
  .map(p => `<p>${p}</p>`)
  .join('');
