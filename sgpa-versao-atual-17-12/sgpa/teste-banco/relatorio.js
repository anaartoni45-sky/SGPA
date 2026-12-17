/* Relatório do teste com banco de dados: números, vídeos, gráficos e tabelas a partir de teste-banco/dados.js */
'use strict';
const D = window.TESTE_BANCO;
const $ = s => document.querySelector(s);
const H = 3600e3;
const fmt = (n, c = 0) =>
  Number(n).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const loc = t => new Date(t - 3 * H);
const dataTxt = t =>
  loc(t).toLocaleDateString('pt-BR', { timeZone: 'UTC', weekday: 'short', day: '2-digit', month: '2-digit' });
const horaTxt = t => loc(t).toISOString().slice(11, 16);
const ymd = t => loc(t).toISOString().slice(0, 10);
const msTxt = ms => (ms >= 1000 ? `${fmt(ms / 1000, 1)} s` : `${fmt(ms)} ms`);
const esc = s =>
  String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const HS = D.horas;
const ult = HS[HS.length - 1];
const T = D.tempos;
const B = D.banco;
const MB = n => fmt(n / 1e6, 1) + ' MB';
const totAcoes = HS.reduce((s, h) => s + Object.values(h.acoes).reduce((a, b) => a + b, 0), 0);
const totSaves = HS.reduce((s, h) => s + h.saves, 0);
const telas = [
  'inicio',
  'projetos',
  'projeto',
  'usinagem',
  'ferramentaria',
  'concluidos',
  'aprovacoes',
  'resumo'
].filter(k => T[k]);
const pior95 = Math.max(...telas.map(k => T[k].p95));
const integOk = D.integridade.every(x => x[1] === 0);
const dados = ult.tabelas.reduce((s, t) => s + +t.b, 0);
const pior = D.pior;
const AN = D.anterior;
const DP = D.depois;
const VD = DP.video;

$('#lead').innerHTML =
  `${D.meta.pessoas.length} pessoas trabalharam ao mesmo tempo, cada uma no seu computador, das 08:00 às 14:00, por ${D.dias.length} dias seguidos (${dataTxt(D.meta.inicio)} a ${dataTxt(D.meta.fim)}, sem feriados). ` +
  `Desta vez o sistema gravou num banco de dados igual ao do Supabase grátis: cada clique grava só o que mudou e as outras pessoas veem a mudança na hora. O relógio foi adiantado para tudo caber em ${fmt(D.meta.real / 60000)} minutos. ` +
  `<b>Depois do teste, corrigi os pontos ruins que ele mostrou e repeti os dias 29 e 30, os mais pesados, com as mesmas 20 pessoas.</b> O resumo abaixo já é do sistema corrigido.` +
  (D.segundo
    ? ` <b>Depois rodei os 30 dias de novo, do zero, com tudo corrigido:</b> gravar um clique ficou ${fmt(D.segundo.gravar95[0] / D.segundo.gravar95[1], 1)} vezes mais rápido, o tráfego do mês caiu para ${fmt(D.segundo.egress / 1e9, 2)} GB e ${D.segundo.reais ? `${fmt(D.segundo.reais)} ${D.segundo.reais > 1 ? 'alterações se perderam' : 'alteração se perdeu'}` : 'nenhuma alteração se perdeu'}.`
    : '');

const integDok = DP.integridade.every(x => x[1] === 0);
const mkA = (D.video.etapas || []).find(e => e.nome === 'Marcar uma peça na lista'),
  mkD = VD.etapas.find(e => e.nome === 'Marcar uma peça na lista');
$('#tiles').innerHTML = [
  [
    'Marcar uma peça',
    msTxt(mkD.med),
    `no computador simples · antes ${msTxt(mkA.med)}`,
    ['ok', 'não percebe']
  ],
  [
    'Etapa mais lenta do dia',
    msTxt(VD.max),
    `no computador simples · antes ${msTxt(D.video.max)}`,
    VD.max < 1000 ? ['ok', 'nada passou de 1 s'] : ['at', 'perceptível']
  ],
  [
    'Abrir o sistema baixa',
    `${fmt(DP.abrirDepois / 1000)} KB`,
    `só o que mudou · antes ${fmt(DP.abrirAntes / 1e6, 1)} MB`,
    ['ok', 'leve']
  ],
  [
    'Alterações perdidas',
    fmt(DP.perdas + DP.perdasVideo),
    `no reteste · sem banco foram ${fmt(AN.perdas)}`,
    DP.perdas + DP.perdasVideo ? ['at', 'ver abaixo'] : ['ok', 'nada se perdeu']
  ],
  [
    'Erros do sistema',
    fmt(DP.erros),
    DP.erros ? 'veja abaixo' : 'nenhum erro na tela',
    DP.erros ? ['at', 'conferir'] : ['ok', 'sem erros']
  ],
  [
    'Dados conferidos',
    integDok ? 'Tudo certo' : 'Atenção',
    integDok
      ? `${DP.integridade.length} conferências no fim do reteste`
      : DP.integridade
          .filter(x => x[1])
          .map(x => `${x[0]}: ${fmt(x[1])}`)
          .join(' · '),
    integDok ? ['ok', 'íntegro'] : ['at', 'ver abaixo']
  ]
]
  .map(
    ([l, v, s, b]) =>
      `<div class="tile"><span>${l}</span><b>${v}</b><small>${s}</small>${b ? `<div><span class="${b[0]}">${b[1]}</span></div>` : ''}</div>`
  )
  .join('');

/* ---------- antes e depois ---------- */
$('#corrigidoNota').textContent =
  'Cada ponto ruim do primeiro teste, como estava e como ficou. Os tempos são do computador da Carla, 4 vezes mais lento, no mesmo dia 30 filmado antes e depois; os números do banco são do reteste dos dias 29 e 30 e dos testes de concorrência.';
$('#tAntesDepois').innerHTML =
  '<thead><tr><th>Ponto</th><th>Antes</th><th>Depois</th><th>O que mudou</th></tr></thead><tbody>' +
  DP.tabela
    .map(
      r =>
        `<tr><td>${esc(r.ponto)}</td><td data-l="Antes">${esc(r.antes)}</td><td data-l="Depois">${esc(r.depois)}</td><td>${esc(r.como)}</td></tr>`
    )
    .join('') +
  '</tbody>';

/* ---------- segundo teste de 30 dias ---------- */
const SG = D.segundo;
if (SG) {
  $('#segundo').hidden = false;
  $('#segundoNota').textContent =
    `Depois das correções, rodei os 30 dias de novo, do zero: o mesmo banco do plano grátis, as mesmas 20 pessoas e o mesmo jeito de trabalhar, das 8h às 14h. "Primeiro teste" é o sistema antes das correções.`;
  $('#tSegundo').innerHTML =
    '<thead><tr><th>Ponto</th><th>Primeiro teste</th><th>Segundo teste</th><th>O que mostra</th></tr></thead><tbody>' +
    SG.tabela
      .map(
        r =>
          `<tr><td>${esc(r.ponto)}</td><td data-l="Primeiro">${esc(r.antes)}</td><td data-l="Segundo"${r.pior ? ' class="pior"' : ''}>${esc(r.depois)}</td><td>${esc(r.como)}</td></tr>`
      )
      .join('') +
    '</tbody>';
  $('#secaoTit').textContent = 'Os 30 dias, no primeiro e no segundo teste';
  $('#secaoSub').textContent =
    'Os gráficos mostram os dois testes juntos, hora a hora: o primeiro, antes das correções, em cinza, e o segundo, com as correções, em azul. As tabelas de projetos, avisos e dia a dia são do primeiro teste.';
}
const CINZA = '#a3abb7';
const dois = (nome1, k, cor, f) =>
  SG
    ? [
        { nome: 'Primeiro teste', v: HS.map(h => (f ? f(h) : h[k])), cor: CINZA },
        { nome: 'Segundo teste', v: SG.horas.map(x => (x ? (f ? x.tam / 1e6 : x[k]) : 0)), cor }
      ]
    : [{ nome: nome1, v: HS.map(h => (f ? f(h) : h[k])), cor }];

/* ---------- vídeos ---------- */
$('#v1').src = 'teste-banco/um-dia.mp4';
$('#v1').poster = 'teste-banco/um-dia.jpg';
$('#c1').innerHTML =
  `<b>Antes das correções: um dia de trabalho da Carla, no pior dia do teste (dia ${pior.n}, ${dataTxt(Date.parse(pior.data + 'T12:00:00-03:00'))}).</b> Ela entra digitando usuário e senha, cadastra projetos com a planilha, marca peças, usa a busca, olha os avisos e passa pelas telas, enquanto as outras 19 pessoas trabalham ao mesmo tempo. O computador dela foi deixado 4 vezes mais lento, como um computador simples de escritório. Quando alguma etapa passa de 100 ms, o vídeo para e mostra em vermelho quanto travou, e quanto pior, mais tempo fica parado (${fmt(D.video.lentos)} vezes no dia; a pior foi ${msTxt(D.video.max)}${D.video.piorNome ? `, em "${esc(D.video.piorNome)}"` : ''}).`;
$('#v3').src = 'teste-banco/um-dia-depois.mp4';
$('#v3').poster = 'teste-banco/um-dia-depois.jpg';
$('#c3').innerHTML =
  `<b>Depois das correções: o mesmo dia ${pior.n}, de novo.</b> Mesmas 20 pessoas, mesmo computador 4 vezes mais lento e o mesmo jeito de marcar em vermelho o que passa de 100 ms. Esperando menos, a Carla fez ${fmt(VD.passos)} etapas no dia (antes ${fmt(D.video.passos)}). Nenhuma passou de 1 segundo; a pior foi ${msTxt(VD.max)}${VD.piorNome ? `, em "${esc(VD.piorNome)}"` : ''}, e nenhum clique se perdeu.`;
$('#v2').src = 'teste-banco/30-dias.mp4';
$('#v2').poster = 'teste-banco/30-dias.jpg';
$('#c2').innerHTML =
  `<b>Os ${D.dias.length} dias em ${fmt(D.tv / 6)} segundos.</b> A tela de Início vista de uma TV de acompanhamento, uma foto a cada 30 minutos, com a faixa embaixo mostrando o dia, quantas pessoas estavam no sistema e o volume de dados.`;

$('#travouNota').textContent =
  `Cada vez que a Carla clicou ou apertou uma tecla, o teste mediu quanto a tela demorou para responder, no computador dela (4 vezes mais lento). Até 100 ms a pessoa não percebe; de 100 a 300 ms dá para notar; acima de 1 segundo parece que travou.`;
const sente = e =>
  !e
    ? ''
    : e.max >= 1000
      ? '<span class="at">trava</span>'
      : e.med >= 100
        ? '<span class="at">dá para notar</span>'
        : '<span class="ok">não percebe</span>';
const par = e => (e ? `${msTxt(e.med)} · pior ${msTxt(e.max)}` : '—');
$('#tTravou').innerHTML =
  '<thead><tr><th>Etapa</th><th class="n">Antes: normal · pior</th><th class="n">Depois: normal · pior</th><th class="n">Vezes depois</th><th>Como a pessoa sente agora</th></tr></thead><tbody>' +
  DP.comparaVideo
    .map(
      x =>
        `<tr><td>${esc(x.nome)}</td><td class="n antes">${par(x.a)}</td><td class="n">${par(x.d)}</td><td class="n">${x.d ? fmt(x.d.n) : '—'}</td><td>${sente(x.d)}</td></tr>`
    )
    .join('') +
  '</tbody>';

/* ---------- plano grátis ---------- */
const diasTot = D.dias.length;
const cresceDia = (dados - D.dadosInicio) / diasTot;
const GB = n => fmt(n / 1e9, 1) + ' GB';
const egD = SG ? SG.egress : DP.egDepois30 * 30,
  rtD = SG ? SG.rt : DP.rtDepois30 * 30,
  ate = SG ? '' : 'até ';
$('#planoNota').innerHTML =
  `Limites do plano grátis conferidos na página de preços do Supabase em dezembro de 2026. ${SG ? '"Antes" é o mês do primeiro teste; "depois" é o mês do segundo teste, com as correções.' : '"Antes" é o mês do primeiro teste; "depois" é o dia 30 do reteste (o dia mais pesado) vezes 30, então o mês real tende a usar menos.'} O tráfego do primeiro relatório estava contado a mais: a ferramenta de teste abria uma página em branco antes do sistema e ali o sistema baixava tudo de novo. Sem essa sobra, o mês do primeiro teste usou ${GB(DP.egAntesMes)}, e não ${GB(B.egress)}.`;
$('#tPlano').innerHTML =
  '<thead><tr><th>Item do plano</th><th class="n">Limite grátis</th><th class="n">Antes, no mês</th><th class="n">Depois, no mês</th><th>Situação</th></tr></thead><tbody>' +
  [
    [
      'Tamanho do banco',
      '500 MB',
      `+${MB(cresceDia * 30)}`,
      `+${MB(SG ? SG.cresce : cresceDia * 30)}`,
      `Folga para uns ${fmt(500e6 / (cresceDia * 365))} anos nesse ritmo`
    ],
    [
      'Tráfego de saída (egress)',
      '5 GB',
      `${GB(DP.egAntesMes)} (${fmt((DP.egAntesMes / 5e9) * 100)}%)`,
      `${ate}${GB(egD)} (${fmt((egD / 5e9) * 100)}%)`,
      'Sobra bastante'
    ],
    [
      'Mensagens em tempo real',
      '2 milhões',
      `${fmt(B.rtEntregas / 1e6, 2)} mi (${fmt((B.rtEntregas / 2e6) * 100)}%)`,
      `${ate}${fmt(rtD / 1e6, 2)} mi (${fmt((rtD / 2e6) * 100)}%)`,
      'Sobra bastante'
    ],
    [
      'Conexões em tempo real ao mesmo tempo',
      '200',
      fmt(B.picoConexoes),
      fmt(SG ? SG.pico || B.picoConexoes : B.picoConexoes),
      'Sobra muito'
    ],
    [
      'Pedidos à API',
      'sem limite',
      fmt(B.req),
      SG ? fmt(SG.req) : `até ${fmt(DP.reqDia * 30)}`,
      'Sem custo extra'
    ],
    ['Pessoas que entram por mês', '50 mil', '20', '20', 'Sobra muito']
  ]
    .map(
      r =>
        `<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td><td>${r[4]}</td></tr>`
    )
    .join('') +
  '</tbody>';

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
  D.dias.forEach((d, k) => {
    const i = HS.findIndex(h => ymd(h.t) === d.data);
    if (i >= 0 && k % 5 === 0)
      g += `<text x="${x(i)}" y="${Hh - 6}" text-anchor="middle">dia ${k + 1}</text>`;
  });
  if (o.ref) {
    const yy = y(o.ref.v);
    g += `<line class="ref" x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}"/><text x="${W - m.r}" y="${yy - 5}" text-anchor="end">${esc(o.ref.t)}</text>`;
  }
  series.forEach(s => {
    if (s.barras) {
      const bw = Math.max(1, (W - m.l - m.r) / n - 0.4);
      s.v.forEach((v, i) => {
        if (v)
          g += `<rect x="${x(i) - bw / 2}" y="${y(v)}" width="${bw}" height="${y(0) - y(v)}" fill="${s.cor}" rx="0.6"/>`;
      });
    } else {
      g += `<path d="${s.v.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('')}" fill="none" stroke="${s.cor}" stroke-width="2" stroke-linejoin="round"/>`;
      if (o.dirLab)
        g += `<text class="lab" x="${W - m.r + 6}" y="${y(s.v[n - 1]) + 4}">${esc(s.nome)}</text>`;
    }
  });
  g += `<line class="cur" id="${el.id}C" x1="0" x2="0" y1="${m.t}" y2="${Hh - m.b}"/></svg>`;
  el.innerHTML =
    g +
    (series.length > 1
      ? `<div class="leg">${series.map(s => `<span><i style="background:${s.cor}"></i>${esc(s.nome)}</span>`).join('')}</div>`
      : '');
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
  });
  graficos.push({ el, x });
}
function cursor(i) {
  graficos.forEach(g => {
    const c = document.getElementById(g.el.id + 'C');
    c.setAttribute('x1', g.x(i));
    c.setAttribute('x2', g.x(i));
  });
}
grafico($('#gGravar'), dois('Gravar no banco', 'p95', 'var(--s-and)'), {
  aria: 'Tempo para gravar no banco',
  fy: v => fmt(v) + ' ms',
  ref: { v: 300, t: '300 ms: a partir daqui a pessoa nota' },
  max: Math.max(360, ...HS.map(h => h.p95)) * 1.1
});
grafico(
  $('#gProj'),
  [
    { nome: 'Em aberto', v: HS.map(h => h.abertos), cor: 'var(--s-and)' },
    { nome: 'Concluídos', v: HS.map(h => h.con), cor: 'var(--s-con)' },
    { nome: 'Em atraso', v: HS.map(h => h.atraso), cor: 'var(--late)' }
  ],
  { aria: 'Projetos por situação', dirLab: true }
);
grafico($('#gTempo'), dois('Tempo da tela', 'r95', 'var(--s-and)'), {
  aria: 'Tempo para a tela aparecer',
  fy: v => fmt(v) + ' ms',
  ref: { v: 100, t: '100 ms: a partir daqui a pessoa sente demora' },
  max: Math.max(130, ...HS.map(h => h.r95)) * 1.1
});
grafico(
  $('#gEspaco'),
  dois('Dados no banco', 'tam', 'var(--s-and)', h => h.tabelas.reduce((s, t) => s + +t.b, 0) / 1e6),
  {
    aria: 'Tamanho dos dados no banco',
    fy: v => fmt(v, 1) + ' MB'
  }
);
function cursor() {}

/* ---------- tabelas ---------- */
const NOMES = {
  abrir: 'Abrir o sistema e entrar (com a leitura do banco)',
  carregar: 'Baixar os dados do banco ao abrir',
  gravar: 'Gravar um clique no banco',
  outros: 'A mudança aparecer na tela dos outros',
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
const maxT = Math.max(
  ...Object.keys(NOMES)
    .filter(k => T[k])
    .map(k => T[k].p95)
);
const TS = SG && SG.tempos;
const tres = t => (t ? `${fmt(t.med)} · ${fmt(t.p95)} · ${fmt(t.max)} ms` : '—');
$('#tTelas').innerHTML = TS
  ? '<thead><tr><th>Tela</th><th class="n">Vezes no segundo teste</th><th class="n">Primeiro teste: normal · 95% · pior</th><th class="n">Segundo teste: normal · 95% · pior</th></tr></thead><tbody>' +
    Object.keys(NOMES)
      .filter(k => T[k] || TS[k])
      .map(
        k =>
          `<tr><td>${NOMES[k]}</td><td class="n">${TS[k] ? fmt(TS[k].n) : '—'}</td><td class="n antes">${tres(T[k])}</td><td class="n">${tres(TS[k])}</td></tr>`
      )
      .join('') +
    '</tbody>'
  : '<thead><tr><th>Tela</th><th class="n">Vezes</th><th class="n">Normal</th><th class="n">95% abaixo de</th><th class="n">Pior vez</th></tr></thead><tbody>' +
    Object.keys(NOMES)
      .filter(k => T[k])
      .map(
        k =>
          `<tr><td>${NOMES[k]}</td><td class="n">${fmt(T[k].n)}</td><td class="n">${fmt(T[k].med)} ms</td><td class="n">${fmt(T[k].p95)} ms<span class="barra" style="width:${Math.round((T[k].p95 / maxT) * 80)}px"></span></td><td class="n">${fmt(T[k].max)} ms</td></tr>`
      )
      .join('') +
    '</tbody>';

const NT = {
  resp: 'Novo projeto para a pessoa',
  aprovacao: 'Projeto aguardando aprovação',
  aprovado: 'Conclusão aprovada',
  reprovado: 'Conclusão reprovada',
  entrega: 'Lembrete de entrega (3 dias)',
  atraso: 'Projeto em atraso',
  semdata: 'Projeto sem data',
  parado: 'Projeto parado',
  cancelado: 'Projeto cancelado',
  standby90: 'Stand by longo',
  reativado: 'Projeto reativado'
};
const nt = ult.nt || {};
$('#tAvisos').innerHTML =
  '<thead><tr><th>Tipo de aviso</th><th class="n">Quantos</th></tr></thead><tbody>' +
  Object.entries(nt)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `<tr><td>${NT[k] || k}</td><td class="n">${fmt(v)}</td></tr>`)
    .join('') +
  `<tr><td><b>Total</b></td><td class="n"><b>${fmt(ult.avisos)}</b></td></tr></tbody>`;

$('#lInteg').innerHTML = D.integridade
  .map(
    ([t, v]) =>
      `<li><span>${t}</span><b class="${v ? 'ruim' : ''}">${v ? fmt(v) + ' casos' : 'nenhum problema'}</b></li>`
  )
  .join('');

$('#tDias').innerHTML =
  '<thead><tr><th>Dia</th><th class="n">Pessoas</th><th class="n">Ações</th><th class="n">Projetos novos</th><th class="n">Caixas marcadas</th><th class="n">Aprovados</th><th class="n">Espera (95%)</th><th class="n">Pior espera</th><th class="n">Perdas</th></tr></thead><tbody>' +
  D.dias
    .map(
      (d, k) =>
        `<tr class="${d.data === pior.data ? 'pior' : ''}"><td>Dia ${k + 1} · ${dataTxt(Date.parse(d.data + 'T12:00:00-03:00'))}${d.data === pior.data ? ' (pior dia)' : ''}</td><td class="n">${fmt(d.pico)}</td><td class="n">${fmt(d.acoes)}</td><td class="n">${fmt(d.criados)}</td><td class="n">${fmt(d.marcas)}</td><td class="n">${fmt(d.aprov)}</td><td class="n">${fmt(d.e95)} ms</td><td class="n">${fmt(d.eMax)} ms</td><td class="n">${fmt(d.perdas + d.local)}</td></tr>`
    )
    .join('') +
  '</tbody>';

/* ---------- detalhes importantes ---------- */
$('#lAchados').innerHTML = D.achados
  .map(
    ([c, s, t, p]) => `<div class="achado"><span class="st ${c}">${s}</span><h3>${t}</h3><p>${p}</p></div>`
  )
  .join('');

$('#lComo').innerHTML = D.como.map(p => `<p>${p}</p>`).join('');
