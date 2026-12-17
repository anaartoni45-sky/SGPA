/* Exemplo do aviso por e-mail: o mesmo texto do sininho, montado como o e-mail que a versão final vai mandar.
   O corpo usa tabelas e estilos na linha porque é assim que os programas de e-mail (Outlook, Gmail) mostram certo. */
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LINK = 'https://sgpa.seudominio.com.br/#p-';
const DE = 'SGPA · Avisos <avisos@seudominio.com.br>';
const TOM = {
  amarelo: { faixa: '#f5b400', chipBg: '#fff3c9', chip: '#795400' },
  vermelho: { faixa: '#c81e14', chipBg: '#c81e14', chip: '#ffffff' },
  azul: { faixa: '#1d58b5', chipBg: '#e8eefa', chip: '#1d58b5' },
  verde: { faixa: '#0b7352', chipBg: '#e3f4ec', chip: '#0b7352' },
  laranja: { faixa: '#c2541a', chipBg: '#fdeadf', chip: '#9a3f0f' },
  roxo: { faixa: '#4b2fc0', chipBg: '#eeebfc', chip: '#4b2fc0' },
  cinza: { faixa: '#5b6570', chipBg: '#eceef1', chip: '#4f5863' }
};
const ANT = { cod: 'ANT-044', nome: 'Antena 1,5 m banda Ku – OS 4123', resp: 'Carla Mendes', setor: 'Antenas', prio: 'Alta', local: 'SCA', data: '18/12/2026 (sexta)', pct: 72, prazo: 'Faltam 3 dias' };
const EST = { cod: 'EST-061', nome: 'Torre autoportante 30 m – OS 4130', resp: 'Carla Mendes', setor: 'Estruturas', prio: 'Média', local: 'CIC', data: '22/01/2027 (sexta)', pct: 0, prazo: 'Faltam 38 dias' };
const AGR = { cod: 'AGR-027', nome: 'Secador de grãos 20 t/h – OS 4118', resp: 'Juliana Prado', setor: 'Agro', prio: 'Alta', local: 'SCA', data: '17/12/2026 (quinta)', pct: 100, prazo: 'Em aprovação' };
const CARLA = 'carla.mendes@exemplo.com.br';
const ADMIN = 'admin@exemplo.com.br';
const RESP = 'Você recebeu este aviso porque é responsável por este projeto.';
const TIPOS = [
  { g: 'Para o responsável', id: 'entrega', nome: 'Lembrete de entrega', tom: 'amarelo', p: ANT, chip: 'Faltam 3 dias', quando: 'terça, 15/12/2026, 07:00', para: CARLA, tit: 'Faltam 3 dias para a entrega', txt: `${ANT.cod} · ${ANT.nome} tem data programada para 18/12/2026 e está com 72% feito.`, pe: RESP },
  { g: 'Para o responsável', id: 'hoje', nome: 'A entrega é hoje', tom: 'amarelo', p: { ...ANT, data: '15/12/2026 (terça)', pct: 91, prazo: 'Vence hoje' }, chip: 'Vence hoje', quando: 'terça, 15/12/2026, 07:00', para: CARLA, tit: 'A entrega é hoje', txt: `${ANT.cod} · ${ANT.nome} tem data programada para 15/12/2026 e está com 91% feito.`, pe: RESP },
  { g: 'Para o responsável', id: 'atraso', nome: 'Projeto em atraso', tom: 'vermelho', p: { ...ANT, data: '11/12/2026 (sexta)', pct: 84, prazo: '4 dias de atraso' }, chip: 'Em atraso', quando: 'terça, 15/12/2026, 07:00', para: CARLA, tit: 'Projeto em atraso', txt: `${ANT.cod} · ${ANT.nome} passou da data programada (11/12/2026).`, pe: RESP },
  { g: 'Para o responsável', id: 'resp', nome: 'Novo projeto para você', tom: 'azul', p: EST, chip: 'Novo', quando: 'terça, 15/12/2026, 10:42', para: CARLA, tit: 'Novo projeto para você', txt: `${EST.cod} · ${EST.nome}: Sérgio Almeida colocou você como responsável.`, pe: RESP },
  { g: 'Para o responsável', id: 'aprovado', nome: 'Conclusão aprovada', tom: 'verde', p: { ...AGR, resp: 'Juliana Prado', prazo: 'Entregue no prazo' }, chip: 'Concluído', quando: 'terça, 15/12/2026, 14:18', para: 'juliana.prado@exemplo.com.br', tit: 'Conclusão aprovada', txt: `${AGR.cod} · ${AGR.nome} foi aprovado e está em Concluídos.`, pe: RESP },
  { g: 'Para o responsável', id: 'reprovado', nome: 'Conclusão reprovada', tom: 'laranja', p: { ...AGR, prazo: 'Em correção' }, chip: 'Em correção', quando: 'terça, 15/12/2026, 14:18', para: 'juliana.prado@exemplo.com.br', tit: 'Conclusão reprovada', txt: `${AGR.cod} · ${AGR.nome}: Faltou conferir as medidas finais com o desenho.`, motivo: 'Faltou conferir as medidas finais com o desenho.', pe: RESP },
  { g: 'Para o responsável', id: 'semdata', nome: 'Projeto sem data', tom: 'cinza', p: { ...EST, data: 'sem data programada', prazo: 'Sem data' }, chip: 'Sem data', quando: 'terça, 15/12/2026, 07:00', para: CARLA, tit: 'Projeto sem data programada', txt: `${EST.cod} · ${EST.nome} continua sem data. Defina a data programada assim que puder.`, pe: RESP },
  { g: 'Para o responsável', id: 'parado', nome: 'Projeto parado', tom: 'cinza', p: { ...ANT, pct: 40, data: '08/01/2027 (sexta)', prazo: 'Faltam 24 dias' }, chip: 'Sem avanço', quando: 'terça, 15/12/2026, 07:00', para: CARLA, tit: 'Sem avanço há 15 dias', txt: `${ANT.cod} · ${ANT.nome} está com o mesmo percentual há 15 dias. Se ele está parado, coloque em stand by.`, pe: RESP },
  { g: 'Para o responsável', id: 'standby', nome: 'Stand by longo', tom: 'cinza', p: { ...EST, pct: 25, prazo: 'Parado há 92 dias', data: 'congelado em 12 dias' }, chip: 'Stand by', quando: 'terça, 15/12/2026, 07:00', para: CARLA, tit: 'Stand by há 92 dias: o projeto continua?', txt: `${EST.cod} · ${EST.nome} está parado há 92 dias. Abra o projeto e diga se ele continua ou se deve ir para Cancelados.`, pe: RESP },
  { g: 'Para o responsável', id: 'cancelado', nome: 'Projeto cancelado', tom: 'cinza', p: { ...EST, prazo: 'Cancelado' }, chip: 'Cancelado', quando: 'terça, 15/12/2026, 11:05', para: CARLA, tit: 'Projeto cancelado', txt: `${EST.cod} · ${EST.nome}: Rafael Souza cancelou. Motivo: Cliente desistiu do pedido.`, motivo: 'Cliente desistiu do pedido.', pe: RESP },
  { g: 'Para o responsável', id: 'reativado', nome: 'Projeto reativado', tom: 'azul', p: { ...EST, data: '29/01/2027 (sexta)', prazo: 'Faltam 45 dias' }, chip: 'Reativado', quando: 'terça, 15/12/2026, 15:30', para: CARLA, tit: 'Projeto reativado', txt: `${EST.cod} · ${EST.nome} voltou para a lista de projetos em aberto.`, pe: RESP },
  { g: 'Para o administrador', id: 'aprovacao', nome: 'Aguardando aprovação', tom: 'roxo', p: AGR, chip: 'Aguardando aprovação', quando: 'terça, 15/12/2026, 13:57', para: ADMIN, tit: 'Projeto aguardando aprovação', txt: `${AGR.cod} · ${AGR.nome}: Juliana Prado marcou como concluído.`, botao: 'Abrir e aprovar', pe: 'Você recebeu este aviso porque aprova as conclusões de projeto.' },
  { g: 'Opcional', id: 'resumo', nome: 'Resumo do dia (um e-mail só)', resumo: true, tom: 'azul', quando: 'terça, 15/12/2026, 07:00', para: CARLA }
];

const linhaInfo = (rot, val) =>
  `<tr><td style="padding:7px 0;color:#5b6570;font-size:13px;width:140px;vertical-align:top">${rot}</td><td style="padding:7px 0;color:#0d0f12;font-size:14px">${val}</td></tr>`;
const chip = (t, tom) =>
  `<span style="display:inline-block;background:${TOM[tom].chipBg};color:${TOM[tom].chip};font-weight:bold;font-size:12px;padding:3px 9px;border-radius:99px">${esc(t)}</span>`;
const barra = pct =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="width:160px;display:inline-table;vertical-align:middle"><tr><td style="background:#e2e6ea;border-radius:4px;height:8px;padding:0"><div style="width:${pct}%;height:8px;background:${pct >= 100 ? '#0aac23' : '#257de0'};border-radius:4px"></div></td></tr></table> <b style="margin-left:6px">${pct}%</b>`;
const botao = (t, href) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 4px"><tr><td style="background:#0d0f12;border-radius:9px"><a href="${href}" style="display:inline-block;padding:12px 22px;color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px">${esc(t)}</a></td></tr></table>`;
function moldura(tom, miolo, pe) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f3f5f7;font-family:Arial,Helvetica,sans-serif;color:#0d0f12">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5f7;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e6ea">
<tr><td style="height:5px;background:${TOM[tom].faixa};font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:20px 28px 0">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
  <td style="background:#0d0f12;color:#fff;font-weight:bold;font-size:12px;letter-spacing:.5px;padding:6px 8px;border-radius:7px">SGPA</td>
  <td style="padding-left:10px;font-size:13px;color:#5b6570">Projetos e Atividades</td></tr></table>
</td></tr>
<tr><td style="padding:18px 28px 26px">${miolo}</td></tr>
<tr><td style="padding:16px 28px;background:#f6f8fa;border-top:1px solid #e2e6ea;font-size:12px;line-height:1.5;color:#5b6570">
${esc(pe)} O mesmo aviso está no sininho do sistema.<br>Para trocar o e-mail que recebe os avisos, fale com o administrador do sistema.</td></tr>
</table></td></tr></table></body></html>`;
}
function html(t) {
  if (t.resumo) return resumoHtml(t);
  const p = t.p;
  const miolo = `${chip(t.chip, t.tom)}
  <h1 style="font-size:22px;line-height:1.3;margin:12px 0 8px">${esc(t.tit)}</h1>
  <p style="font-size:15px;line-height:1.55;margin:0 0 18px;color:#2b3138">${esc(t.txt)}</p>
  ${t.motivo ? `<div style="border-left:3px solid ${TOM[t.tom].faixa};background:#f6f8fa;padding:10px 14px;margin:0 0 18px;font-size:14px"><span style="color:#5b6570;font-size:12px">Motivo</span><br>${esc(t.motivo)}</div>` : ''}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2e6ea;border-bottom:1px solid #e2e6ea">
  ${linhaInfo('Projeto', `<b style="font-family:'Courier New',monospace">${esc(p.cod)}</b> · ${esc(p.nome)}`)}
  ${linhaInfo('Responsável', esc(p.resp))}
  ${linhaInfo('Data programada', esc(p.data))}
  ${linhaInfo('Prazo', t.tom === 'vermelho' ? `<b style="color:#c81e14">${esc(p.prazo)}</b>` : esc(p.prazo))}
  ${linhaInfo('Andamento', barra(p.pct))}
  ${linhaInfo('Setor e local', `${esc(p.setor)} · ${esc(p.local)} · prioridade ${esc(p.prio)}`)}
  </table>
  ${botao(t.botao || 'Abrir o projeto', LINK + p.cod)}`;
  return moldura(t.tom, miolo, t.pe);
}
const RES = [
  ['Entregas chegando', 'amarelo', [['ANT-044', 'Antena 1,5 m banda Ku – OS 4123', 'Faltam 3 dias · 72% feito'], ['EST-058', 'Base de torre 20 m – OS 4127', 'Falta 1 dia · 95% feito']]],
  ['Em atraso', 'vermelho', [['PWT-019', 'Painel de energia 48 V – OS 4109', '4 dias de atraso · 84% feito']]],
  ['Novos para você', 'azul', [['EST-061', 'Torre autoportante 30 m – OS 4130', 'Sérgio Almeida colocou você como responsável']]],
  ['Pedem atenção', 'cinza', [['AGR-022', 'Carreta graneleira – OS 4101', 'Sem avanço há 15 dias']]]
];
function resumoHtml(t) {
  const miolo = `<h1 style="font-size:22px;line-height:1.3;margin:0 0 6px">Seu resumo de hoje</h1>
  <p style="font-size:15px;line-height:1.55;margin:0 0 16px;color:#2b3138">Bom dia, Carla. Estes são os avisos dos seus projetos desde ontem.</p>
  ${RES.map(
    ([g, tom, l]) => `<p style="margin:18px 0 6px">${chip(g, tom)}</p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${l
    .map(
      ([c, n, s]) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #e2e6ea"><a href="${LINK + c}" style="color:#0d0f12;text-decoration:none"><b style="font-family:'Courier New',monospace">${c}</b> · ${esc(n)}</a><br><span style="font-size:13px;color:${tom === 'vermelho' ? '#c81e14' : '#5b6570'}">${esc(s)}</span></td></tr>`
    )
    .join('')}</table>`
  ).join('')}
  ${botao('Abrir o sistema', 'https://sgpa.seudominio.com.br/')}`;
  return moldura('azul', miolo, 'Você escolheu receber os avisos num resumo por dia, às 7h, em vez de um e-mail por aviso.');
}
function texto(t) {
  if (t.resumo)
    return `Seu resumo de hoje\nBom dia, Carla. Estes são os avisos dos seus projetos desde ontem.\n\n${RES.map(([g, , l]) => `${g.toUpperCase()}\n${l.map(([c, n, s]) => `- ${c} · ${n}\n  ${s}`).join('\n')}`).join('\n\n')}\n\nAbrir o sistema: https://sgpa.seudominio.com.br/\n\n--\nVocê escolheu receber os avisos num resumo por dia, às 7h.`;
  const p = t.p;
  return `${t.tit}\n${t.txt}\n${t.motivo ? `\nMotivo: ${t.motivo}\n` : ''}\nProjeto: ${p.cod} · ${p.nome}\nResponsável: ${p.resp}\nData programada: ${p.data}\nPrazo: ${p.prazo}\nAndamento: ${p.pct}%\n\n${t.botao || 'Abrir o projeto'}: ${LINK + p.cod}\n\n--\n${t.pe} O mesmo aviso está no sininho do sistema.\nPara trocar o e-mail que recebe os avisos, fale com o administrador do sistema.`;
}
const assunto = t =>
  t.resumo ? '[SGPA] Seu resumo de hoje: 2 entregas chegando, 1 em atraso, 1 projeto novo' : `[SGPA] ${t.tit} · ${t.p.cod}`;

/* tela */
const ESTADO = { id: 'entrega', tela: 'pc', fmt: 'html' };
let g = '';
$('#tipos').innerHTML = TIPOS.map(t => {
  const cab = t.g !== g ? `<h3>${(g = t.g)}</h3>` : '';
  return `${cab}<button type="button" role="tab" id="tab-${t.id}" data-id="${t.id}" aria-selected="false" aria-controls="corpo">${esc(t.nome)}</button>`;
}).join('');
const ifr = $('#corpo');
ifr.addEventListener('load', () => {
  const b = ifr.contentDocument && ifr.contentDocument.documentElement;
  if (b) ifr.style.height = b.scrollHeight + 'px';
});
function mostrar() {
  const t = TIPOS.find(x => x.id === ESTADO.id);
  document.querySelectorAll('#tipos button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.id === t.id)));
  $('#assunto').textContent = assunto(t);
  $('#de').textContent = DE;
  $('#para').textContent = t.para;
  $('#quando').textContent = t.quando;
  $('#palco').classList.toggle('cel', ESTADO.tela === 'cel');
  $('#palco').hidden = ESTADO.fmt !== 'html';
  $('#texto').hidden = ESTADO.fmt !== 'txt';
  if (ESTADO.fmt === 'html') ifr.srcdoc = html(t);
  else $('#texto').textContent = texto(t);
}
$('#tipos').addEventListener('click', e => {
  const b = e.target.closest('button[data-id]');
  if (!b) return;
  ESTADO.id = b.dataset.id;
  mostrar();
});
$('#tipos').addEventListener('keydown', e => {
  if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
  e.preventDefault();
  const i = TIPOS.findIndex(x => x.id === ESTADO.id),
    n = TIPOS[(i + (e.key === 'ArrowDown' ? 1 : TIPOS.length - 1)) % TIPOS.length];
  ESTADO.id = n.id;
  mostrar();
  document.getElementById('tab-' + n.id).focus();
});
document.querySelectorAll('[data-tela],[data-fmt]').forEach(b =>
  b.addEventListener('click', () => {
    const k = b.dataset.tela ? 'tela' : 'fmt';
    ESTADO[k] = b.dataset[k];
    document.querySelectorAll(`[data-${k}]`).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    mostrar();
  })
);
mostrar();
