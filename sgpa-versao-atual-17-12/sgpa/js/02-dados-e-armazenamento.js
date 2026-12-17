/* DADOS DE EXEMPLO E ARMAZENAMENTO
   Cria os usuários e projetos de demonstração e salva tudo no navegador (localStorage).
   Na versão com banco de dados, load() e save() passam a ler e gravar no servidor. */
'use strict';

function vazio() {
  return {
    v: 1,
    usuarios: [],
    opcoes: {
      produtos: [],
      locais: ['SCA', 'CIC'],
      prioridades: [...PRIO_PRESETS.nivel],
      diasLembrete: 5,
      diasParado: 15,
      diasStandbyMax: 90,
      diasEntrega: 3 // lembrete quando a data programada está a poucos dias
    },
    projetos: [],
    listas: [],
    itens: [],
    eventos: [],
    notifs: []
  };
}
function demo() {
  const D = vazio();
  const U = (id, nome, usuario, perfil, lado, email) =>
    D.usuarios.push({
      id,
      nome,
      usuario,
      senha: '1234',
      perfil,
      lado,
      email,
      ativo: true,
      criadoEm: tsRel(-240)
    });
  U('u-admin', 'Administrador', 'admin', 'geral', '', 'admin@exemplo.com.br');
  U('u-carla', 'Carla Mendes', 'carla', 'projetos', '', 'carla.mendes@exemplo.com.br');
  U('u-rafael', 'Rafael Souza', 'rafael', 'projetos', '', 'rafael.souza@exemplo.com.br');
  U('u-bruno', 'Bruno Lima', 'bruno', 'projetos', '', '');
  U('u-juliana', 'Juliana Prado', 'juliana', 'projetos', '', 'juliana.prado@exemplo.com.br');
  U('u-agro', 'Equipe Agro', 'agro', 'atividades', 'Agro', '');
  U('u-estr', 'Equipe Estruturas', 'estruturas', 'atividades', 'Estruturas', '');
  D.opcoes.produtos = [
    'Antena 60 cm',
    'Antena 1,5 m',
    'Suporte de antena',
    'Torre autoportante',
    'Implemento agrícola',
    'Secador de grãos',
    'Gabinete outdoor',
    'Painel de energia',
    'Molde de injeção',
    'Dispositivo de montagem'
  ];

  const ev = (pid, quem, tipo, txt, em) => D.eventos.push({ id: uid(), pid, uid: quem, tipo, txt, em });
  const P = o => {
    const p = Object.assign(
      {
        id: uid(),
        setor: '',
        numero: 0,
        prioridade: 'Média',
        nome: '',
        produto: '',
        resp: '',
        local: 'SCA',
        data: '',
        semData: false,
        status: NI,
        pct: 0,
        pctManual: null,
        obs: '',
        sbDesde: '',
        sbDias: null,
        sbAntes: '',
        ultAvanco: '',
        lembSemData: '',
        alertaParado: '',
        alertaAtraso: '',
        enviadoEm: 0,
        enviadoPor: '',
        concluidoEm: 0,
        aprovadoPor: '',
        motivo: '',
        sbConfirmado: '',
        sbPergunta: '',
        canceladoEm: 0,
        canceladoPor: '',
        motivoCancel: '',
        criadoPor: 'u-admin',
        criadoEm: tsRel(-30),
        atualizadoEm: 0
      },
      o
    );
    if (!p.ultAvanco) p.ultAvanco = isoTs(p.criadoEm);
    D.projetos.push(p);
    ev(p.id, p.criadoPor, 'criado', 'Projeto cadastrado.', p.criadoEm);
    return p;
  };

  // projetos em aberto
  const molde = P({
    setor: 'Estruturas',
    prioridade: 'Alta',
    nome: 'Molde injeção absorsor',
    produto: 'Molde de injeção',
    resp: 'u-carla',
    local: 'SCA',
    data: rel(12),
    status: AND,
    criadoEm: tsRel(-41),
    criadoPor: 'u-carla',
    ultAvanco: rel(-2),
    obs: 'Cavidade e macho em aço SAE 1045. Postiços de eletroerosão em cobre eletrolítico.'
  });
  P({
    setor: 'Estruturas',
    prioridade: 'Média',
    nome: 'Reforço torre autoportante 30 m',
    produto: 'Torre autoportante',
    resp: 'u-rafael',
    local: 'CIC',
    data: rel(-6),
    status: AND,
    pctManual: 0.55,
    criadoEm: tsRel(-63),
    ultAvanco: rel(-4)
  });
  P({
    setor: 'Estruturas',
    prioridade: 'Baixa',
    nome: 'Suporte de fixação para telhado',
    produto: 'Suporte de antena',
    resp: 'u-bruno',
    local: 'SCA',
    data: rel(30),
    status: NI,
    criadoEm: tsRel(-5),
    criadoPor: 'u-bruno'
  });
  const disp = P({
    setor: 'Estruturas',
    prioridade: 'Média',
    nome: 'Dispositivo de solda da base de torre',
    produto: 'Dispositivo de montagem',
    resp: 'u-juliana',
    local: 'SCA',
    data: rel(5),
    status: SB,
    pctManual: 0.35,
    criadoEm: tsRel(-50),
    sbDesde: rel(-9),
    sbDias: 14,
    sbAntes: AND,
    ultAvanco: rel(-12),
    obs: 'Aguardando definição do cliente sobre a altura da base.'
  });
  ev(
    disp.id,
    'u-juliana',
    'standby',
    'Colocado em stand by. Motivo: aguardando definição do cliente sobre a altura da base.',
    tsRel(-9, 10, 12)
  );
  P({
    setor: 'Antenas',
    prioridade: 'Alta',
    nome: 'Antena 1,5 m nova carenagem',
    produto: 'Antena 1,5 m',
    resp: 'u-carla',
    local: 'SCA',
    data: rel(-3),
    status: AND,
    pctManual: 0.72,
    criadoEm: tsRel(-70),
    ultAvanco: rel(-1)
  });
  const estampo = P({
    setor: 'Antenas',
    prioridade: 'Média',
    nome: 'Ferramenta de estampo do refletor 60 cm',
    produto: 'Antena 60 cm',
    resp: 'u-rafael',
    local: 'SCA',
    data: rel(8),
    status: AND,
    criadoEm: tsRel(-33),
    criadoPor: 'u-rafael',
    ultAvanco: rel(-1)
  });
  P({
    setor: 'Antenas',
    prioridade: 'Baixa',
    nome: 'Gabarito de furação do braço',
    produto: 'Antena 60 cm',
    resp: 'u-bruno',
    local: 'CIC',
    data: rel(45),
    status: NI,
    criadoEm: tsRel(-3)
  });
  const tampa = P({
    setor: 'Antenas',
    prioridade: 'Alta',
    nome: 'Molde tampa do LNB',
    produto: 'Molde de injeção',
    resp: 'u-juliana',
    local: 'SCA',
    data: rel(2),
    status: AG,
    pctManual: 1,
    criadoEm: tsRel(-58),
    ultAvanco: rel(-1),
    enviadoEm: tsRel(-1, 16, 40),
    enviadoPor: 'u-juliana'
  });
  ev(tampa.id, 'u-juliana', 'enviado', 'Marcado como concluído e enviado para aprovação.', tampa.enviadoEm);
  P({
    setor: 'Antenas',
    prioridade: 'Média',
    nome: 'Matriz de dobra do braço do LNB',
    produto: 'Antena 1,5 m',
    resp: 'u-carla',
    local: 'SCA',
    data: rel(25),
    status: AND,
    pctManual: 0.3,
    criadoEm: tsRel(-21),
    ultAvanco: rel(-3)
  });
  P({
    setor: 'Agro',
    prioridade: 'Alta',
    nome: 'Plataforma do secador de grãos',
    produto: 'Secador de grãos',
    resp: 'u-carla',
    local: 'CIC',
    data: rel(-14),
    status: AND,
    pctManual: 0.4,
    criadoEm: tsRel(-80),
    ultAvanco: rel(-18),
    alertaAtraso: rel(-14)
  });
  P({
    setor: 'Agro',
    prioridade: 'Média',
    nome: 'Kit de adaptação da plantadeira',
    produto: 'Implemento agrícola',
    resp: 'u-rafael',
    local: 'CIC',
    data: '',
    semData: true,
    status: AND,
    pctManual: 0.2,
    criadoEm: tsRel(-26),
    ultAvanco: rel(-6),
    lembSemData: rel(-5)
  });
  const prot = P({
    setor: 'Agro',
    prioridade: 'Média',
    nome: 'Proteção de corrente do transportador',
    produto: 'Implemento agrícola',
    resp: 'u-juliana',
    local: 'SCA',
    data: rel(5),
    status: COR,
    pctManual: 1,
    criadoEm: tsRel(-44),
    ultAvanco: rel(-3),
    enviadoEm: tsRel(-3, 11),
    enviadoPor: 'u-juliana',
    motivo: 'Faltou a pintura final e a etiqueta de identificação na proteção.'
  });
  ev(prot.id, 'u-juliana', 'enviado', 'Marcado como concluído e enviado para aprovação.', tsRel(-3, 11));
  ev(
    prot.id,
    'u-admin',
    'reprovado',
    'Conclusão reprovada. Motivo: faltou a pintura final e a etiqueta de identificação na proteção.',
    tsRel(-2, 9, 30)
  );
  P({
    setor: 'Agro',
    prioridade: 'Baixa',
    nome: 'Suporte do sensor de umidade',
    produto: 'Secador de grãos',
    resp: 'u-bruno',
    local: 'SCA',
    data: rel(18),
    status: AND,
    pctManual: 0.15,
    criadoEm: tsRel(-12),
    ultAvanco: rel(-5)
  });
  const gab = P({
    setor: 'Powertech',
    prioridade: 'Alta',
    nome: 'Gabinete outdoor 2 portas',
    produto: 'Gabinete outdoor',
    resp: 'u-carla',
    local: 'SCA',
    data: rel(3),
    status: AND,
    criadoEm: tsRel(-36),
    ultAvanco: rel(0)
  });
  P({
    setor: 'Powertech',
    prioridade: 'Média',
    nome: 'Barramento do painel de energia',
    produto: 'Painel de energia',
    resp: 'u-rafael',
    local: 'CIC',
    data: rel(-9),
    status: AND,
    pctManual: 0.6,
    criadoEm: tsRel(-55),
    ultAvanco: rel(-7)
  });
  const base = P({
    setor: 'Powertech',
    prioridade: 'Baixa',
    nome: 'Base para banco de baterias',
    produto: 'Gabinete outdoor',
    resp: 'u-juliana',
    local: 'SCA',
    data: '',
    semData: true,
    status: SB,
    pctManual: 0.1,
    criadoEm: tsRel(-130),
    sbDesde: rel(-96),
    sbDias: null,
    sbAntes: AND,
    ultAvanco: rel(-99)
  });
  ev(
    base.id,
    'u-juliana',
    'standby',
    'Colocado em stand by. Motivo: projeto pausado pela engenharia.',
    tsRel(-96, 15)
  );
  const canc = P({
    setor: 'Powertech',
    prioridade: 'Baixa',
    nome: 'Rack para baterias de lítio',
    produto: 'Gabinete outdoor',
    resp: 'u-rafael',
    local: 'CIC',
    data: '',
    semData: true,
    status: CAN,
    pctManual: 0.25,
    criadoEm: tsRel(-210),
    sbDesde: rel(-118),
    ultAvanco: rel(-120),
    canceladoEm: tsRel(-20, 10, 5),
    canceladoPor: 'u-rafael',
    motivoCancel: 'O cliente desistiu do modelo com baterias de lítio.'
  });
  ev(
    canc.id,
    'u-rafael',
    'standby',
    'Colocado em stand by. Motivo: cliente reavaliando o modelo de bateria.',
    tsRel(-118, 14)
  );
  ev(
    canc.id,
    'u-rafael',
    'cancelado',
    'Projeto cancelado depois de 98 dias em stand by. Motivo: o cliente desistiu do modelo com baterias de lítio.',
    tsRel(-20, 10, 5)
  );
  P({
    setor: 'Powertech',
    prioridade: 'Média',
    nome: 'Chapa de montagem do inversor',
    produto: 'Painel de energia',
    resp: 'u-bruno',
    local: 'SCA',
    data: rel(10),
    status: NI,
    criadoEm: tsRel(-20)
  });

  // concluídos (últimos 14 meses)
  const C = [
    ['Antenas', 'Molde do conector F', 'Molde de injeção'],
    ['Estruturas', 'Torre 18 m para repetidora', 'Torre autoportante'],
    ['Agro', 'Rampa do silo secador', 'Secador de grãos'],
    ['Powertech', 'Porta com ventilação forçada', 'Gabinete outdoor'],
    ['Antenas', 'Refletor 60 cm com pintura epóxi', 'Antena 60 cm'],
    ['Estruturas', 'Mastro telescópico 6 m', 'Suporte de antena'],
    ['Agro', 'Engate rápido do distribuidor', 'Implemento agrícola'],
    ['Powertech', 'Suporte do retificador', 'Painel de energia'],
    ['Antenas', 'Braço do LNB reforçado', 'Antena 1,5 m'],
    ['Estruturas', 'Base de concreto pré-moldada', 'Torre autoportante'],
    ['Agro', 'Grelha do secador', 'Secador de grãos'],
    ['Powertech', 'Calha de cabos interna', 'Gabinete outdoor'],
    ['Antenas', 'Gabarito de montagem do refletor', 'Dispositivo de montagem'],
    ['Estruturas', 'Escada com guarda-corpo', 'Torre autoportante'],
    ['Agro', 'Proteção da polia', 'Implemento agrícola'],
    ['Powertech', 'Tampa do painel com visor', 'Painel de energia'],
    ['Antenas', 'Molde do suporte de parede', 'Molde de injeção'],
    ['Estruturas', 'Suporte de para-raios', 'Suporte de antena'],
    ['Agro', 'Chapa de desgaste do elevador', 'Secador de grãos'],
    ['Powertech', 'Gabinete compacto 1 porta', 'Gabinete outdoor'],
    ['Antenas', 'Antena 60 cm kit instalação', 'Antena 60 cm']
  ];
  const RS = ['u-carla', 'u-rafael', 'u-juliana', 'u-bruno'],
    FOLGA = [4, 0, -6, 2, 9, -12, 1, 3, -3, 5, 0, -8, 6, 2, -1, 7, 3, -4, 1, 0, 5];
  C.forEach(([setor, nome, produto], i) => {
    const atras = i < 2 ? [3, 8][i] : 5 + i * 19,
      conc = tsRel(-atras, 15, 20),
      resp = RS[i % 4];
    const p = P({
      setor,
      nome,
      produto,
      resp,
      prioridade: ['Alta', 'Média', 'Baixa'][i % 3],
      local: i % 3 === 1 ? 'CIC' : 'SCA',
      data: rel(-atras + FOLGA[i]),
      status: CON,
      pctManual: 1,
      criadoEm: tsRel(-atras - 45 - (i % 5) * 9),
      ultAvanco: rel(-atras - 1),
      enviadoEm: conc - 864e5,
      enviadoPor: resp,
      concluidoEm: conc,
      aprovadoPor: 'u-admin'
    });
    ev(p.id, resp, 'enviado', 'Marcado como concluído e enviado para aprovação.', p.enviadoEm);
    ev(p.id, 'u-admin', 'aprovado', 'Conclusão aprovada.', conc);
  });

  // listas de material
  const L = (pid, nome, arquivo, tipo, cols, etapas, linhas) => {
    const l = {
      id: uid(),
      pid,
      nome,
      arquivo,
      aba: '',
      tipo,
      cols,
      etapas,
      criadoEm: tsRel(-20),
      criadoPor: 'u-admin'
    };
    D.listas.push(l);
    linhas.forEach((ln, i) =>
      D.itens.push({
        id: uid(),
        lid: l.id,
        pid,
        ordem: i,
        key: ln.key || String(i),
        v: ln.v,
        mk: ln.mk,
        por: ln.mk.length ? 'u-carla' : '',
        em: ln.mk.length ? tsRel(-2) : 0
      })
    );
    ev(
      pid,
      'u-carla',
      'lista',
      `Lista "${nome}" anexada com ${plural(linhas.length, 'item', 'itens')}.`,
      tsRel(-20)
    );
  };
  const MD = [
    [1, '100', 'Cavidade', 'SAE 1045', '87975', '125x125x22', '', '173'],
    [1, '200', 'Macho', 'SAE 1045', '87119', '125x125x39', '', '174'],
    [4, '23', 'Coluna principal', 'Extrator Ø10x100', '91982', 'Ø16x45', 'DIN 1530A', '168'],
    [1, '17', 'Placa de encosto lado extração', 'SAE 1045', '87975', '300x300x20', 'CIC', ''],
    [1, '1', 'Placa de encosto lado injeção', 'SAE 1045', '87975', '300x300x20', 'CIC', ''],
    [1, '5', 'Calço', 'SAE 1045', '62931', '125x125x125', '', '172'],
    [1, '37', 'Anilha de injeção', 'SAE 1045', '88273', 'Ø120x15', '', '169'],
    [1, '1600', 'Trava segurança molde', 'SAE 1045', 'OAA01030', '47x22x6', '', '175'],
    [9, '200A', 'Postiço para eletroerosão', 'Barra cobre eletrolítico', '57171', '27x27x35', '', '']
  ];
  L(
    molde.id,
    'MD_0027 Lista de materiais',
    'MD_0027_Lista de Materiais.xlsx',
    'planilha',
    [
      { k: 'qtd', n: 'QNT' },
      { k: 'desenho', n: 'Desenho' },
      { k: 'peca', n: 'Descrição' },
      { k: 'aco', n: 'Material' },
      { k: 'bs', n: 'Código Brasil Sat' },
      { k: 'dim', n: 'Dimensão acabada' },
      { k: 'obs', n: 'Obs.' },
      { k: 'of', n: 'OF' }
    ],
    [
      { k: 'corte', n: 'Corte' },
      { k: 'usi', n: 'Usinagem' },
      { k: 'ajustagem', n: 'Ajustagem' }
    ],
    MD.map((r, i) => ({
      key: r[1] + '|' + nz(r[2]),
      v: {
        qtd: String(r[0]),
        desenho: r[1],
        peca: r[2],
        aco: r[3],
        bs: r[4],
        dim: r[5],
        obs: r[6],
        of: r[7]
      },
      mk: ['corte', ...(i < 5 ? ['usi'] : []), ...(i < 2 ? ['ajustagem'] : [])]
    }))
  );
  const AC = [
    ['2', 'Base inferior', 'SAE 1045', '310x260x40'],
    ['1', 'Punção do refletor', 'VC 131', 'Ø620x80'],
    ['1', 'Matriz do refletor', 'VC 131', 'Ø660x90'],
    ['4', 'Coluna guia', 'SAE 52100', 'Ø32x220'],
    ['4', 'Bucha guia', 'Bronze TM 23', 'Ø45x80'],
    ['1', 'Placa porta-punção', 'SAE 1045', '700x700x35'],
    ['1', 'Extrator', 'SAE 1045', 'Ø600x25'],
    ['8', 'Mola de compressão', 'Comprado', 'Ø40x100'],
    ['1', 'Anel de fixação', 'SAE 1020', 'Ø680x20'],
    ['2', 'Calço de altura', 'SAE 1020', '200x80x60']
  ];
  L(
    estampo.id,
    'Lista de aços S300',
    'S300 Lista de acos.xlsx',
    'planilha',
    [
      { k: 'qtd', n: 'Qtd' },
      { k: 'peca', n: 'Peça' },
      { k: 'aco', n: 'Material' },
      { k: 'dim', n: 'Dimensão' }
    ],
    [{ k: 'ok', n: 'Feito' }],
    AC.map((r, i) => ({
      key: nz(r[1]),
      v: { qtd: r[0], peca: r[1], aco: r[2], dim: r[3] },
      mk: i < 6 ? ['ok'] : []
    }))
  );
  const CK = [
    'Cortar chapas laterais e teto',
    'Dobrar laterais',
    'Soldar estrutura',
    'Tratamento e pintura',
    'Montar portas e dobradiças',
    'Instalar vedação',
    'Passar fiação de iluminação',
    'Teste de estanqueidade'
  ];
  L(
    gab.id,
    'Checklist de montagem',
    '',
    'texto',
    [{ k: 'item', n: 'Item' }],
    [{ k: 'ok', n: 'Feito' }],
    CK.map((t, i) => ({ key: nz(t), v: { item: t }, mk: i < 7 ? ['ok'] : [] }))
  );

  // listas com etapas (corte, usinagem, ajustagem) que alimentam as filas da Usinagem e da Ferramentaria
  const byN = n => D.projetos.find(p => p.nome === n);
  const ETP = [
    { k: 'corte', n: 'Corte' },
    { k: 'usi', n: 'Usinagem' },
    { k: 'ajustagem', n: 'Ajustagem' }
  ];
  const COLS = [
    { k: 'qtd', n: 'Qtd' },
    { k: 'desenho', n: 'Desenho' },
    { k: 'peca', n: 'Descrição' },
    { k: 'aco', n: 'Material' },
    { k: 'dim', n: 'Dimensão acabada' }
  ];
  const LS = (nomeP, arq, pecas, [nc, nu, na]) => {
    const p = byN(nomeP);
    p.pctManual = null;
    L(
      p.id,
      arq.replace(/\.xlsx$/, '').replace(/_/g, ' '),
      arq,
      'planilha',
      COLS,
      ETP,
      pecas.map((r, i) => ({
        key: r[1] + '|' + nz(r[2]),
        v: { qtd: String(r[0]), desenho: r[1], peca: r[2], aco: r[3], dim: r[4] },
        mk: [...(i < nc ? ['corte'] : []), ...(i < nu ? ['usi'] : []), ...(i < na ? ['ajustagem'] : [])]
      }))
    );
  };
  LS(
    'Antena 1,5 m nova carenagem',
    'MD_0031_Lista de Materiais.xlsx',
    [
      [1, '10', 'Molde da carenagem superior', 'SAE 1045', '420x380x60'],
      [1, '11', 'Molde da carenagem inferior', 'SAE 1045', '420x380x60'],
      [4, '12', 'Pino guia', 'SAE 52100', 'Ø20x90'],
      [4, '13', 'Bucha guia', 'Bronze TM 23', 'Ø32x60'],
      [2, '14', 'Placa de fixação', 'SAE 1020', '500x120x25'],
      [1, '15', 'Extrator central', 'SAE 1045', 'Ø40x160'],
      [2, '16', 'Calço lateral', 'SAE 1020', '120x60x40'],
      [1, '17', 'Postiço do logotipo', 'Barra cobre eletrolítico', '60x30x20']
    ],
    [8, 7, 2]
  );
  LS(
    'Plataforma do secador de grãos',
    'MD_0029_Lista de Materiais.xlsx',
    [
      [2, '1', 'Viga principal', 'Perfil U 6"', '3200 mm'],
      [4, '2', 'Travessa', 'Perfil U 4"', '1500 mm'],
      [8, '3', 'Chapa de piso', 'Chapa xadrez 1/4"', '1000x1500'],
      [2, '4', 'Guarda-corpo', 'Tubo 1 1/2"', '3200 mm'],
      [4, '5', 'Coluna de apoio', 'Tubo quadrado 100', '2400 mm'],
      [8, '6', 'Mão-francesa', 'Cantoneira 2"', '600 mm'],
      [1, '7', 'Escada marinheiro', 'Tubo 1"', '2600 mm']
    ],
    [5, 3, 1]
  );
  LS(
    'Barramento do painel de energia',
    'PE_0112_Barramento.xlsx',
    [
      [3, 'B1', 'Barra de fase', 'Cobre eletrolítico', '50x10x800'],
      [1, 'B2', 'Barra de neutro', 'Cobre eletrolítico', '50x10x800'],
      [1, 'B3', 'Barra de terra', 'Cobre eletrolítico', '30x5x800'],
      [6, 'B4', 'Isolador suporte', 'Poliéster', 'Ø40x60'],
      [2, 'B5', 'Cantoneira de fixação', 'SAE 1020', '50x50x5x400']
    ],
    [5, 4, 0]
  );
  LS(
    'Reforço torre autoportante 30 m',
    'TR_0458_Reforco.xlsx',
    [
      [6, 'R1', 'Diagonal de reforço', 'Cantoneira 3"', '2100 mm'],
      [6, 'R2', 'Chapa de ligação', 'ASTM A36 3/8"', '250x200'],
      [12, 'R3', 'Presilha', 'ASTM A36 1/4"', '120x80'],
      [3, 'R4', 'Montante de emenda', 'Cantoneira 4"', '900 mm'],
      [24, 'R5', 'Parafuso galvanizado', 'Comprado', 'M16x50'],
      [2, 'R6', 'Plataforma de descanso', 'Chapa xadrez 3/16"', '800x800']
    ],
    [6, 4, 0]
  );
  LS(
    'Matriz de dobra do braço do LNB',
    'MD_0035_Lista de Materiais.xlsx',
    [
      [1, '1', 'Matriz inferior', 'VC 131', '400x120x80'],
      [1, '2', 'Punção de dobra', 'VC 131', '400x60x90'],
      [1, '3', 'Base', 'SAE 1045', '450x200x40'],
      [2, '4', 'Guia lateral', 'SAE 1045', '200x40x30'],
      [2, '5', 'Batente', 'SAE 1020', '60x40x20'],
      [1, '6', 'Placa de fixação do punção', 'SAE 1045', '420x100x30']
    ],
    [3, 1, 0]
  );
  LS(
    'Kit de adaptação da plantadeira',
    'AG_0207_Kit adaptacao.xlsx',
    [
      [2, 'K1', 'Suporte do disco', 'ASTM A36 1/2"', '300x150'],
      [2, 'K2', 'Braço articulado', 'SAE 1045', 'Ø50x420'],
      [4, 'K3', 'Bucha', 'SAE 1045', 'Ø40x50'],
      [1, 'K4', 'Barra de acoplamento', 'Tubo 80x80', '1800 mm'],
      [2, 'K5', 'Chapa de reforço', 'ASTM A36 1/4"', '200x200']
    ],
    [2, 0, 0]
  );
  LS(
    'Suporte do sensor de umidade',
    'AG_0215_Suporte sensor.xlsx',
    [
      [1, 'S1', 'Base do sensor', 'Inox 304', '120x80x6'],
      [1, 'S2', 'Haste', 'Inox 304', 'Ø16x300'],
      [2, 'S3', 'Abraçadeira', 'Inox 304', '40x3'],
      [1, 'S4', 'Tampa de proteção', 'Inox 304', '100x100x2']
    ],
    [2, 0, 0]
  );
  LS(
    'Chapa de montagem do inversor',
    'PE_0120_Chapa inversor.xlsx',
    [
      [1, 'C1', 'Chapa de montagem', 'Aço galvanizado 2 mm', '600x400'],
      [4, 'C2', 'Espaçador', 'SAE 1020', 'Ø16x30'],
      [2, 'C3', 'Trilho DIN', 'Comprado', '35x400']
    ],
    [0, 0, 0]
  );
  LS(
    'Suporte de fixação para telhado',
    'ES_0333_Suporte telhado.xlsx',
    [
      [2, 'T1', 'Pé de apoio', 'ASTM A36 1/4"', '200x200'],
      [1, 'T2', 'Mastro', 'Tubo galvanizado 2"', '1500 mm'],
      [4, 'T3', 'Mão-francesa', 'Cantoneira 1 1/2"', '500 mm'],
      [8, 'T4', 'Chumbador', 'Comprado', 'M10']
    ],
    [0, 0, 0]
  );

  // numeração por setor na ordem de cadastro
  SETORES.forEach(s =>
    D.projetos
      .filter(p => p.setor === s)
      .sort((a, b) => a.criadoEm - b.criadoEm)
      .forEach((p, i) => (p.numero = i + 1))
  );
  // % de cada projeto
  D.projetos.forEach(p => {
    p.pct = pctCalc(D, p);
  });
  // avisos que já estavam no sininho
  const N = (para, pid, tipo, tit, txt, em, lida) => {
    const u = D.usuarios.find(x => x.id === para);
    D.notifs.push({ id: uid(), para, pid, tipo, tit, txt, em, lida: !!lida, email: u.email });
  };
  N(
    'u-admin',
    tampa.id,
    'aprovacao',
    'Projeto aguardando aprovação',
    `${cod(tampa)} · ${tampa.nome}: Juliana Prado marcou como concluído.`,
    tampa.enviadoEm
  );
  N(
    'u-juliana',
    prot.id,
    'reprovado',
    'Conclusão reprovada',
    `${cod(prot)} · ${prot.nome}: faltou a pintura final e a etiqueta de identificação na proteção.`,
    tsRel(-2, 9, 30)
  );
  N(
    'u-carla',
    molde.id,
    'resp',
    'Novo projeto para você',
    `${cod(molde)} · ${molde.nome}.`,
    molde.criadoEm,
    true
  );
  return D;
}
const cod = p => `${SIG[p.setor] || '???'}-${String(p.numero).padStart(3, '0')}`;
// % do projeto = média de todas as peças/itens das listas; cada peça vale (etapas marcadas ÷ etapas da lista). Sem lista: % informado à mão.
function pctCalc(D, p) {
  let n = 0,
    s = 0;
  const vivo = D === S; // nos dados do sistema usa os índices (bem mais rápido com muitos itens)
  for (const l of vivo ? listasDe(p.id) : D.listas.filter(x => x.pid === p.id)) {
    const E = l.etapas.length || 1;
    for (const it of vivo ? itensDe(l.id) : D.itens.filter(x => x.lid === l.id)) {
      n++;
      s += Math.min(it.mk.length, E) / E;
    }
  }
  return n ? s / n : (p.pctManual ?? 0);
}

let S = null,
  ME = null;
function load() {
  // versão com banco: os dados chegam prontos do banco (não dependem do espaço do navegador)
  if (typeof window.dadosDoBanco === 'function') {
    const o = window.dadosDoBanco();
    if (o) return o;
  }
  try {
    const t = localStorage.getItem(KEY);
    if (t) {
      const o = JSON.parse(t);
      if (o && o.v === 1 && Array.isArray(o.projetos)) {
        if (!o.opcoes.diasStandbyMax) o.opcoes.diasStandbyMax = 90;
        if (!o.opcoes.diasEntrega) o.opcoes.diasEntrega = 3;
        return o;
      }
    }
  } catch (e) {}
  return demo();
}
// Guardar tudo a cada clique travava computadores simples (são vários MB de dados).
// Agora o clique só marca que há o que guardar; a gravação acontece logo depois, quando a pessoa para
// de clicar e o navegador está livre, e de uma vez só. Se a página for fechada antes, grava na hora.
const GRAVA = { t: 0, desde: 0 };
function save() {
  if (!GRAVA.desde) GRAVA.desde = Date.now();
  clearTimeout(GRAVA.t);
  // espera 400 ms sem cliques (no máximo 3 s com cliques seguidos) e aí grava quando o navegador estiver livre
  const ms = Math.max(0, Math.min(400, 3000 - (Date.now() - GRAVA.desde)));
  GRAVA.t = setTimeout(
    () => (window.requestIdleCallback ? requestIdleCallback(gravarAgora, { timeout: 1000 }) : gravarAgora()),
    ms
  );
}
function gravarAgora() {
  clearTimeout(GRAVA.t);
  if (!GRAVA.desde) return;
  GRAVA.desde = 0;
  let ok = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {
    ok = false; // o navegador guarda até 5 MB por site; se não coube, a cópia antiga continua lá
  }
  if (typeof window.aoGravar === 'function') window.aoGravar(ok); // versão com banco: envia o que mudou
}
addEventListener('pagehide', gravarAgora);
addEventListener('visibilitychange', () => document.hidden && gravarAgora());
