/* UTILIDADES E CONSTANTES
   Funções pequenas usadas em todo o sistema (datas, textos, números) e as listas fixas do negócio:
   setores, situações, perfis. O nome do sistema (SGPA) também fica aqui, em MARCA. */
'use strict';

// nomes do que fica guardado no navegador
const KEY = 'sca-projetos-demo-v1'; // dados da demonstração (localStorage)
const KSES = 'sca-projetos-sessao-v1'; // quem entrou, só nesta aba (sessionStorage)
const KPREF = 'sca-projetos-pref-v1'; // preferências de cada pessoa
const KTEMA = 'sca-projetos-tema'; // tema claro, escuro ou automático
// nome do sistema: troque aqui e ele muda no login, no menu e no título da aba
const MARCA = { sigla: 'SGPA', nome: 'Projetos e Atividades', sub: 'Versão de demonstração' };
const TITULO = MARCA.sigla;
const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches; // pessoa pediu menos movimento no sistema
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v =>
  String(v ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const pad = n => String(n).padStart(2, '0');
const hojeD = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoje = () => iso(hojeD());
const rel = n => {
  const d = hojeD();
  d.setDate(d.getDate() + n);
  return iso(d);
};
const pd = s => {
  if (!s) return null;
  const [y, m, d] = String(s).split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};
const fd = s => {
  const d = pd(s);
  return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : '—';
};
const fdc = s => {
  const d = pd(s);
  return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}` : '—';
};
const fdt = t => {
  if (!t) return '—';
  const d = new Date(t);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const isoTs = t => iso(new Date(t));
const dif = (a, b) => Math.round((pd(a) - pd(b)) / 864e5);
const tsRel = (n, h = 9, m = 0) => {
  const d = hojeD();
  d.setDate(d.getDate() + n);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};
const uid = () =>
  crypto && crypto.randomUUID
    ? crypto.randomUUID()
    : 'x' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const nz = s =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim();
const pctTxt = v => (v == null || isNaN(v) ? '—' : Math.round(v * 100) + '%');
const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const dias = n => plural(n, 'dia', 'dias');
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MESES_L = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro'
];
const iniciais = n =>
  String(n || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
const falha = m => Object.assign(new Error(m), { amigavel: true });
// há quanto tempo: "agora mesmo", "há 5 min", "há 2 horas", "ontem", "há 3 dias", "há 2 meses"
const quando = t => {
  const min = Math.floor((Date.now() - t) / 6e4);
  if (min < 1) return 'agora mesmo';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${plural(h, 'hora', 'horas')}`;
  const d = dif(hoje(), isoTs(t));
  if (d <= 1) return 'ontem';
  if (d < 60) return `há ${d} dias`;
  return `há ${plural(Math.floor(d / 30), 'mês', 'meses')}`;
};
// o mesmo, num <time> que se atualiza sozinho a cada meio minuto (data e hora completas ao passar o mouse)
const quandoEl = t =>
  `<time data-t="${t}" datetime="${new Date(t).toISOString()}" title="${fdt(t).replace(' ', ' às ')}">${quando(t)}</time>`;
// tamanho de arquivo: 820 bytes, 42 KB, 1,3 MB
const tamanho = n =>
  n < 1024
    ? `${n} bytes`
    : n < 1048576
      ? `${Math.round(n / 1024)} KB`
      : `${(n / 1048576).toFixed(1).replace('.', ',')} MB`;
// texto todo em maiúsculas vira frase ("Molde injeção absorsor"), mantendo siglas e códigos
const PEQ = new Set([
  'DE',
  'DA',
  'DO',
  'DAS',
  'DOS',
  'E',
  'EM',
  'COM',
  'SEM',
  'POR',
  'PARA',
  'A',
  'O',
  'AS',
  'OS',
  'NA',
  'NO',
  'NAS',
  'NOS',
  'UM',
  'UMA'
]);
function frase(s) {
  s = String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s || /[a-zß-ÿ]/.test(s)) return s;
  const r = s
    .split(' ')
    .map(w =>
      /\d/.test(w) || (w.replace(/[^A-ZÀ-Þ]/g, '').length <= 3 && !PEQ.has(nz(w))) ? w : w.toLowerCase()
    )
    .join(' ');
  return r.charAt(0).toUpperCase() + r.slice(1);
}

const SETORES = ['Antenas', 'Estruturas', 'Agro', 'Powertech'];
const SIG = { Antenas: 'ANT', Estruturas: 'EST', Agro: 'AGR', Powertech: 'PWT' };
const LADOS = ['Agro', 'Estruturas'];
const NI = 'Não iniciado',
  AND = 'Em andamento',
  SB = 'Stand by',
  AG = 'Aguardando aprovação',
  COR = 'Em correção',
  CON = 'Concluído',
  CAN = 'Cancelado';
const STATUS = [NI, AND, SB, AG, COR, CON, CAN];
const ABERTOS = [NI, AND, SB, AG, COR];
const ATIVOS = [NI, AND, COR]; // contam prazo e podem atrasar
const STC = { [NI]: 'ni', [AND]: 'and', [SB]: 'sb', [AG]: 'ag', [COR]: 'cor', [CON]: 'con', [CAN]: 'can' };
const STCOR = {
  [NI]: 'var(--s-ni)',
  [AND]: 'var(--s-and)',
  [SB]: 'var(--s-sb)',
  [AG]: 'var(--s-ag)',
  [COR]: 'var(--s-cor)',
  [CON]: 'var(--s-con)',
  [CAN]: 'var(--s-can)'
};
const STESC = { [SB]: true, [COR]: true }; // segmentos claros pedem texto escuro
const PERFIS = { geral: 'Geral', projetos: 'Projetos', atividades: 'Atividades' };
const PRIO_PRESETS = { nivel: ['Alta', 'Média', 'Baixa'], numero: ['1', '2', '3', '4', '5'] };
