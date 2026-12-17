/* LISTA DE MATERIAL
   Acha as colunas da planilha pelo nome (peça, desenho, quantidade, etapas) e monta a lista
   com as caixas de marcar de cada projeto. */
'use strict';

// Colunas conhecidas (o cabeçalho é achado pelo nome, em qualquer linha e coluna)
const CAB = [
  ['qtd', /^(QTD|QTDE|QUANT|QNT)/],
  ['desenho', /^(DESENHO|N.? ?(DO )?DESENHO|COD(IGO)?\.? (DO )?DESENHO|DWG)/],
  ['comercial', /COMERCIAL/],
  ['peca', /^(PECAS?|DENOMINACAO|DESCRICAO( DA PECA)?$|NOME|ITEM)/],
  ['aco', /^(DESCRICAO DO (ACO|MATERIAL)|ACO|MATERIAL)/],
  ['tt', /^(TRAT|TT$)/],
  ['diam', /^(DIAM|Ø)/],
  ['esp', /^ESP/],
  ['larg', /^LARG/],
  ['comp', /^(COMP\.?( |\(|$)|COMPRIMENTO)/],
  ['bs', /^(CODIGO|COD\.?) ?(BS|BRASIL ?SAT)/],
  ['dim', /^DIMENS/],
  ['rc', /^RC\b/],
  ['of', /^OF\b/],
  ['obs', /^OBS/],
  ['pct', /^%|PROGRESS|PORCENT/]
];
const ETAPAS = [
  ['corte', 'Corte', /^CORTE/],
  ['usi', 'Usinagem', /^USI/],
  ['ajustagem', 'Ajustagem', /^AJUSTAGEM/],
  ['ajuste', 'Ajuste', /^AJUSTE/],
  ['bancada', 'Bancada', /^BANCADA/],
  ['montagem', 'Montagem', /^MONTAGEM/],
  ['retifica', 'Retífica', /^RETIFICA/],
  ['erosao', 'Erosão', /^EROSAO/],
  ['tempera', 'Têmpera', /^TEMPERA$/],
  ['polimento', 'Polimento', /^POLIMENTO/],
  ['solda', 'Solda', /^SOLDA/],
  ['pintura', 'Pintura', /^PINTURA/],
  ['ok', 'Feito', /^(FEITO|OK|CONCLUIDO|PRONTO|CHECK)$/]
];
const ETAPA_UNICA = [{ k: 'ok', n: 'Feito' }];
// Lê uma aba e devolve a lista. Dois modelos: (a) colunas de caixinha = etapas (ex.: corte, usi, ajustagem: cada peça vale etapas feitas ÷ etapas);
// (b) sem colunas de caixinha = uma caixa "Feito" por item.
function tabela(a, arquivo) {
  const K = (r, c) => a.cel.get(r * 16384 + c);
  const tx = x => {
    if (!x || typeof x.v === 'boolean') return '';
    let v = x.v;
    if (typeof v === 'number') v = Number.isInteger(v) ? String(v) : String(+v.toFixed(4)).replace('.', ',');
    v = String(v).replace(/\s+/g, ' ').trim();
    return /^([-–—]+|N\/?A)$/i.test(v) ? '' : v;
  };
  const marca = x => !!x && (x.v === true || /^(X|OK|SIM|S|1|✓|✔|☑)$/i.test(String(x.v).trim()));
  const conhecido = h => CAB.some(c => c[1].test(h)) || ETAPAS.some(c => c[2].test(h));
  let hr = 0,
    hs = 0;
  for (let r = 1; r <= Math.min(a.maxR, 40); r++) {
    let s = 0;
    for (let c = 1; c <= a.maxC; c++) {
      const h = nz(tx(K(r, c)));
      if (h && conhecido(h)) s++;
    }
    if (s > hs) {
      hs = s;
      hr = r;
    }
  }
  if (hs < 2) return null;
  const cols = [],
    et = [],
    usadas = new Set();
  for (let c = 1; c <= a.maxC; c++) {
    const h = tx(K(hr, c)),
      nh = nz(h);
    let bo = 0,
      ou = 0;
    for (let r = hr + 1; r <= a.maxR; r++) {
      const x = K(r, c);
      if (!x || x.v === '') continue;
      if (typeof x.v === 'boolean') bo++;
      else if (!marca(x) && tx(x)) ou++;
    }
    if (!h && !bo && !ou) continue;
    const ke = ETAPAS.find(x => x[2].test(nh));
    if ((bo && !ou) || (ke && !ou)) {
      let k = ke ? ke[0] : 'e' + c;
      if (et.some(e => e.k === k)) k += c;
      et.push({ k, n: ke ? ke[1] : frase(h) || 'Etapa ' + (et.length + 1), c });
      continue;
    }
    const kc = CAB.find(x => x[1].test(nh));
    if (kc && kc[0] === 'pct') continue;
    let k = kc ? kc[0] : h ? 'x' + c : 'obs';
    if (usadas.has(k)) k = 'x' + c;
    usadas.add(k);
    cols.push({ k, n: frase(h) || 'Obs.', c });
  }
  if (!cols.length) return null;
  const itens = [],
    vistos = {};
  for (let r = hr + 1; r <= a.maxR; r++) {
    const v = {};
    for (const x of cols) {
      const s = tx(K(r, x.c));
      if (s) v[x.k] = s;
    }
    const ks = Object.keys(v);
    if (!ks.length || ks.every(k => nz(v[k]) === nz(cols.find(x => x.k === k).n))) continue;
    if (/^TOTA(L|IS)\b/.test(nz(v[ks[0]]))) continue;
    let key = [v.desenho, v.peca, v.comercial].map(nz).join('|');
    if (key === '||') key = nz(ks.map(k => v[k]).join(' '));
    vistos[key] = (vistos[key] || 0) + 1;
    if (vistos[key] > 1) key += '#' + vistos[key];
    itens.push({ key, v, mk: et.filter(e => marca(K(r, e.c))).map(e => e.k) });
  }
  if (!itens.length) return null;
  const tit = [];
  for (let r = 1; r < hr; r++)
    for (let c = 1; c <= a.maxC; c++) {
      const x = K(r, c);
      if (!x || typeof x.v !== 'string') continue;
      const s = x.v.replace(/\s+/g, ' ').trim();
      if (s.length > 2 && !/^(LEGENDA|PROGRESSAO|PROGRESSO|DATA|REV)/.test(nz(s))) tit.push(s);
    }
  const nomeL = tit.find(s => /^LISTA/.test(nz(s))) || '',
    titulo = tit.find(s => !/^LISTA/.test(nz(s))) || '';
  const base = String(arquivo)
    .replace(/\.[^.]+$/, '')
    .replace(/^c[óoÓO]pia (de )?/i, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return {
    aba: a.nome,
    titulo: frase(titulo),
    nome: frase(nomeL) || base || 'Lista de material',
    cols: cols.map(({ k, n }) => ({ k, n })),
    etapas: et.length ? et.map(({ k, n }) => ({ k, n })) : ETAPA_UNICA.map(e => ({ ...e })),
    semEtapas: !et.length,
    itens,
    score: hs
  };
}
async function lerLista(file) {
  const tabs = (await lerXlsx(file))
    .map(a => tabela(a, file.name))
    .filter(Boolean)
    .sort((x, y) => y.score - x.score || y.itens.length - x.itens.length);
  if (!tabs.length)
    throw falha(
      'Não encontrei a tabela da lista nesta planilha. Ela precisa de uma linha de cabeçalho com colunas como QTD, DESENHO e DESCRIÇÃO.'
    );
  return { arquivo: file.name, abas: tabs };
}
// lista colada: um item por linha; "[x]", "✔" ou "(x)" no começo entram já marcados
function lerTexto(txt) {
  const out = [],
    vistos = {};
  for (let ln of String(txt).split(/\r?\n/)) {
    ln = ln.replace(/\t+/g, ' ').trim();
    if (!ln) continue;
    let mk = false;
    const m = ln.match(/^(?:[-*•]\s*)?(\[( |x|X|✓|✔)?\]|\(( |x|X)?\)|☐|☑|✅|✔|✓|❌)\s*/);
    if (m) {
      mk = /x|X|✓|✔|☑|✅/.test(m[1]);
      ln = ln.slice(m[0].length);
    }
    ln = ln.replace(/^(?:[-*•]|\d+[.)])\s+/, '').trim();
    if (!ln) continue;
    let key = nz(ln);
    vistos[key] = (vistos[key] || 0) + 1;
    if (vistos[key] > 1) key += '#' + vistos[key];
    out.push({ key, v: { item: ln }, mk: mk ? ['ok'] : [] });
  }
  return out;
}
function criarLista(pid, t, nome, arquivo, comMarcas, tipo) {
  const l = {
    id: uid(),
    pid,
    nome,
    arquivo: arquivo || '',
    aba: t.aba || '',
    tipo,
    cols: t.cols,
    etapas: t.etapas,
    criadoEm: Date.now(),
    criadoPor: ME.id
  };
  S.listas.push(l);
  t.itens.forEach((it, i) => {
    const mk = comMarcas ? it.mk.filter(k => l.etapas.some(e => e.k === k)) : [];
    S.itens.push({
      id: uid(),
      lid: l.id,
      pid,
      ordem: i,
      key: it.key,
      v: it.v,
      mk,
      por: mk.length ? ME.id : '',
      em: mk.length ? Date.now() : 0
    });
  });
  const p = pj(pid);
  recalcular(p);
  evento(
    pid,
    'lista',
    `Lista "${nome}" ${tipo === 'texto' ? 'criada' : 'anexada'} com ${plural(t.itens.length, 'item', 'itens')}${arquivo ? ' (' + arquivo + ')' : ''}.`
  );
  return l;
}
// compara a lista do sistema com uma nova versão da planilha
function comparar(l, t) {
  const at = itensDe(l.id),
    mapa = new Map(at.map(i => [i.key, i])),
    novos = [],
    mantidos = [];
  for (const it of t.itens) (mapa.has(it.key) ? mantidos : novos).push(it);
  const ks = new Set(t.itens.map(i => i.key));
  return { novos, mantidos, removidos: at.filter(i => !ks.has(i.key)) };
}
function atualizarLista(l, t, arquivo, comMarcas) {
  const at = new Map(itensDe(l.id).map(i => [i.key, i])),
    E = new Set(t.etapas.map(e => e.k));
  S.itens = S.itens.filter(i => i.lid !== l.id);
  l.cols = t.cols;
  l.etapas = t.etapas;
  l.arquivo = arquivo;
  l.aba = t.aba;
  t.itens.forEach((it, i) => {
    const old = at.get(it.key),
      mk = new Set((old ? old.mk : []).filter(k => E.has(k)));
    if (comMarcas) it.mk.forEach(k => E.has(k) && mk.add(k));
    S.itens.push({
      id: old ? old.id : uid(),
      lid: l.id,
      pid: l.pid,
      ordem: i,
      key: it.key,
      v: it.v,
      mk: [...mk],
      por: old ? old.por : mk.size ? ME.id : '',
      em: old ? old.em : mk.size ? Date.now() : 0
    });
  });
  recalcular(pj(l.pid));
}
