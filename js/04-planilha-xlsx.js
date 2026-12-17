/* LEITURA DE PLANILHAS (.xlsx)
   Abre o arquivo do Excel direto no navegador, sem programa extra, e devolve as linhas de cada aba. */
'use strict';

async function abrirZip(buf) {
  const u8 = new Uint8Array(buf),
    dv = new DataView(buf),
    td = new TextDecoder();
  let e = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--)
    if (dv.getUint32(i, true) === 0x06054b50) {
      e = i;
      break;
    }
  if (e < 0) throw falha('O arquivo está corrompido ou não é uma planilha .xlsx.');
  const ent = {},
    n = dv.getUint16(e + 10, true);
  for (
    let k = 0, p = dv.getUint32(e + 16, true);
    k < n && p + 46 <= u8.length && dv.getUint32(p, true) === 0x02014b50;
    k++
  ) {
    const nl = dv.getUint16(p + 28, true);
    ent[td.decode(u8.subarray(p + 46, p + 46 + nl)).toLowerCase()] = {
      m: dv.getUint16(p + 10, true),
      cs: dv.getUint32(p + 20, true),
      off: dv.getUint32(p + 42, true)
    };
    p += 46 + nl + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
  }
  return async nome => {
    const f = ent[nome.toLowerCase()];
    if (!f) return null;
    const ini = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true),
      dados = u8.subarray(ini, ini + f.cs);
    if (f.m === 0) return td.decode(dados);
    if (f.m !== 8)
      throw falha(
        'Esta planilha usa uma compactação que o sistema não lê. Abra no Excel e salve de novo como .xlsx.'
      );
    if (typeof DecompressionStream === 'undefined')
      throw falha(
        'Este navegador não consegue ler planilhas. Use o Chrome, o Edge ou o Firefox atualizados.'
      );
    return td.decode(
      await new Response(
        new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      ).arrayBuffer()
    );
  };
}
const colN = ref => {
  let n = 0;
  for (const ch of ref) {
    const k = ch.charCodeAt(0);
    if (k < 65 || k > 90) break;
    n = n * 26 + k - 64;
  }
  return n;
};
const dataExcel = (n, d1904) => {
  const d = new Date(Date.UTC(1899, 11, 30) + Math.round((n + (d1904 ? 1462 : 0)) * 864e5));
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
};
async function lerXlsx(file) {
  const buf = await file.arrayBuffer(),
    u8 = new Uint8Array(buf);
  if (u8[0] === 0xd0 && u8[1] === 0xcf)
    throw falha(
      'Este arquivo é do Excel antigo (.xls) ou está protegido por senha. Abra no Excel, salve como .xlsx e anexe de novo.'
    );
  if (u8[0] !== 0x50 || u8[1] !== 0x4b) throw falha('Este arquivo não é uma planilha .xlsx.');
  const zip = await abrirZip(buf),
    dp = new DOMParser();
  const xml = async n => {
    const t = await zip(n);
    return t == null ? null : dp.parseFromString(t, 'application/xml');
  };
  const T = (d, n) => (d ? [...d.getElementsByTagNameNS('*', n)] : []);
  const sob = (el, n) => (el ? [...el.children].filter(c => c.localName === n) : []);
  const wb = await xml('xl/workbook.xml');
  if (!wb) throw falha('Este arquivo não é uma planilha .xlsx.');
  const ss = T(await xml('xl/sharedStrings.xml'), 'si').map(si =>
    T(si, 't')
      .filter(t => t.parentNode.localName !== 'rPh')
      .map(t => t.textContent)
      .join('')
  );
  const st = await xml('xl/styles.xml'),
    fmt = {};
  T(st, 'numFmt').forEach(x => (fmt[x.getAttribute('numFmtId')] = x.getAttribute('formatCode') || ''));
  const fills = sob(T(st, 'fills')[0], 'fill').map(f => {
    const pf = sob(f, 'patternFill')[0],
      c = pf && pf.getAttribute('patternType') === 'solid' && sob(pf, 'fgColor')[0];
    if (!c) return '';
    const rgb = c.getAttribute('rgb'),
      th = c.getAttribute('theme'),
      ix = c.getAttribute('indexed');
    return rgb
      ? 'rgb' + rgb.slice(-6).toUpperCase()
      : th != null
        ? `th${th}:${(+c.getAttribute('tint') || 0).toFixed(2)}`
        : ix != null
          ? 'ix' + ix
          : '';
  });
  const ehData = id =>
    fmt[id] != null
      ? /[dy]/i.test(fmt[id].replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''))
      : (id >= 14 && id <= 22) || (id >= 45 && id <= 47);
  const xfs = sob(T(st, 'cellXfs')[0], 'xf').map(x => ({
    f: fills[+x.getAttribute('fillId') || 0] || '',
    d: ehData(+x.getAttribute('numFmtId') || 0)
  }));
  const d1904 = T(wb, 'workbookPr').some(w => /^(1|true)$/.test(w.getAttribute('date1904') || ''));
  const rel = {};
  T(await xml('xl/_rels/workbook.xml.rels'), 'Relationship').forEach(
    r => (rel[r.getAttribute('Id')] = r.getAttribute('Target') || '')
  );
  const caminho = t => {
    const o = [];
    for (const s of (t.startsWith('/') ? t.slice(1) : 'xl/' + t).split('/')) {
      if (s === '..') o.pop();
      else if (s && s !== '.') o.push(s);
    }
    return o.join('/');
  };
  const abas = [];
  for (const sh of T(wb, 'sheet')) {
    if (/hidden/i.test(sh.getAttribute('state') || '')) continue;
    const rid =
      sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') ||
      sh.getAttribute('r:id');
    const doc = rel[rid] ? await xml(caminho(rel[rid])) : null;
    if (!doc) continue;
    const cel = new Map();
    let maxR = 0,
      maxC = 0,
      r = 0;
    for (const row of T(doc, 'row')) {
      r = +row.getAttribute('r') || r + 1;
      let c = 0;
      for (const x of sob(row, 'c')) {
        const ref = x.getAttribute('r');
        c = ref ? colN(ref) : c + 1;
        const t = x.getAttribute('t') || 'n',
          xf = xfs[+x.getAttribute('s') || 0] || {},
          vv = sob(x, 'v')[0],
          raw = vv ? vv.textContent : '';
        let v;
        if (t === 's') v = ss[+raw] ?? '';
        else if (t === 'inlineStr')
          v = T(x, 't')
            .map(n => n.textContent)
            .join('');
        else if (t === 'b') v = raw === '1' || raw === 'true';
        else if (t === 'str' || t === 'd') v = raw;
        else if (t === 'e' || raw === '') v = '';
        else {
          v = +raw;
          if (xf.d && isFinite(v)) v = dataExcel(v, d1904);
        }
        cel.set(r * 16384 + c, { v, f: xf.f || '' });
        if (v !== '') {
          if (r > maxR) maxR = r;
          if (c > maxC) maxC = c;
        }
      }
    }
    abas.push({ nome: sh.getAttribute('name') || 'Planilha', cel, maxR, maxC });
  }
  return abas;
}
