# SGPA · Gestão de Projetos e Atividades (demonstração)

Esta é a versão de demonstração do módulo de **Projetos**. O módulo de Atividades vem depois.
Não precisa instalar nada e não usa banco de dados: tudo fica salvo só no navegador de quem usa.

## Como abrir

1. Descompacte o zip numa pasta.
2. Dê dois cliques em `index.html` (abre no Chrome ou no Edge).
3. Na tela de entrar, clique num dos acessos rápidos ou digite um destes usuários. A senha de todos é `1234`.

| Usuário    | Perfil                                      |
|------------|---------------------------------------------|
| admin      | Geral: vê tudo, aprova, cria logins e configura |
| carla      | Projetos                                    |
| rafael     | Projetos                                    |
| juliana    | Projetos                                    |
| bruno      | Projetos                                    |
| agro       | Atividades (vê o resumo de Agro)            |
| estruturas | Atividades (vê o resumo de Estruturas)      |

Para voltar aos dados de exemplo: clique no seu nome (canto de cima) e em "Restaurar dados de exemplo".

O acesso vale só enquanto o sistema está aberto: atualizar a página (F5) mantém a pessoa dentro, mas ao fechar
a aba ou o navegador é preciso entrar de novo. Assim, num computador usado por várias pessoas, ninguém entra
com o acesso de outra.

## Atalhos

- `Ctrl + K` (ou `/`): busca rápida de projeto, tela ou ação, de qualquer lugar.
- Ícone de lua ou sol na barra de cima: tema escuro ou claro. No menu do seu nome dá para deixar automático.
- Seta "Voltar para…" no topo das telas abertas por um clique (um projeto, um indicador do Início, um aviso):
  volta para a tela de onde a pessoa veio, no mesmo ponto da página e com os mesmos filtros e abas.
  O voltar do navegador (ou o botão de voltar do mouse) faz o mesmo. Telas abertas pelo menu lateral não têm seta.
- No Início, clicar num pedaço das barras de **Setores** ou de **Em aberto por responsável** mostra, logo abaixo
  do gráfico, a lista dos projetos daquele pedaço. Clicar de novo (ou em Fechar) esconde a lista.

## Cores

O vermelho forte fica reservado para **atraso**: o projeto atrasado aparece com faixa vermelha à esquerda,
fundo avermelhado e o selo "Em atraso", nos cartões, nas tabelas e nas filas. A prioridade usa tons de cinza
(Alta é a mais escura), para não se confundir com atraso.

## Avisos

No sininho (e por e-mail, simulado nesta demonstração) o responsável recebe: o lembrete quando faltam 3 dias
para a entrega, o aviso de atraso, o lembrete de projeto sem data, a sugestão de stand by e o resultado da
aprovação. Os dias de cada alerta podem ser mudados em Configurações, no quadro Alertas.
Nesta demonstração os avisos são criados quando alguém abre o sistema; com servidor, eles saem sozinhos todo dia.

## Teste de 15 dias e 4 horas

O arquivo `teste.html` (menu da pessoa, no canto de cima, em **Relatório do teste de 15 dias**) mostra o resultado
de um teste acelerado: 18 pessoas usando o sistema ao mesmo tempo, cada uma na sua aba, por 15 dias e 4 horas de
relógio (com Natal e recesso), cadastrando projetos, anexando planilhas, marcando caixas, concluindo e aprovando.
Tem um "filme" hora a hora com a foto da tela de cada dia, os gráficos, a velocidade de cada tela e o que o teste
encontrou. Os dados ficam em `teste/dados.js` e as fotos em `teste/quadros/`. Os nomes são fictícios.

O teste achou um problema que já foi corrigido: se alguém salvava enquanto outra pessoa estava com uma janela
aberta (concluir, aprovar, editar, stand by...), o que essa pessoa confirmava se perdia. Agora a janela usa o
projeto como ele está na hora de confirmar e avisa quando outra pessoa já decidiu.

## Teste de 30 dias com banco de dados

O arquivo `teste-banco.html` (menu da pessoa, em **Relatório do teste com banco (30 dias)**) mostra o teste com
banco de dados: um PostgreSQL configurado como o plano grátis do Supabase, 20 pessoas, cada uma no seu navegador
(como computadores separados), por 30 dias seguidos, das 8h às 14h. Cada clique grava só o que mudou e as outras
pessoas recebem a mudança na hora. O relatório tem dois vídeos (um dia de trabalho de uma pessoa, no pior dia do
teste, e os 30 dias acelerados), o consumo comparado com os limites do plano grátis, a velocidade de cada tela e o
que o teste encontrou. Os dados ficam em `teste-banco/dados.js`. Os vídeos ficam em `teste-banco/` no link e são
entregues à parte, fora do zip, para o zip não ficar pesado.

## Exemplo do aviso por e-mail

O arquivo `exemplo-email.html` (menu da pessoa, em **Exemplo do aviso por e-mail**, ou em Configurações, na parte
de Alertas) mostra como cada aviso vai chegar por e-mail na versão final, no computador e no celular, e explica
como o envio vai funcionar. Nesta demonstração nenhum e-mail é enviado de verdade.

## Segundo teste de 30 dias

Depois das correções, os 30 dias foram rodados de novo, do zero, com o mesmo banco, as mesmas 20 pessoas e o mesmo
jeito de trabalhar. Comparado com o primeiro: gravar um clique ficou 7,7 vezes mais rápido (95% em até 130 ms), as
filas abriram até 8 vezes mais rápido, o tráfego do mês caiu de 1,57 GB para 0,38 GB (8% do plano grátis), nenhum
número de projeto se repetiu, nenhuma alteração se perdeu e as 10 conferências dos dados deram certo. O relatório
(`teste-banco.html`) tem a seção "Segundo teste de 30 dias" e os gráficos com os dois testes juntos.

## Correções depois do teste com banco

O teste com banco mostrou alguns pontos ruins. Todos foram corrigidos e testados de novo (o relatório mostra o antes e
o depois):

- **Marcar peça e trocar de tela travavam em computador simples.** Agora o sistema acha listas e peças por índice
  (sem varrer tudo), grava depois que a pessoa para de clicar (de uma vez só) e, quando a tela é atualizada, muda só o
  pedaço que mudou (`trocar` em `06-estrutura-da-tela.js`).
- **Filas da Usinagem e da Ferramentaria pesadas.** Cada projeto mostra as primeiras 12 peças e o botão "Mostrar mais";
  a lista em ordem mostra 100 de cada vez; o navegador só desenha os blocos que estão à vista.
- **Clique que se perdia quando chegava mudança de outra pessoa.** Como a tela não é mais recriada inteira, o botão
  continua o mesmo; e a atualização espera a pessoa soltar o botão do mouse.
- **Número de projeto repetido.** Na versão com banco, quem dá o número é o banco (`proxNumero` em `03-regras.js`
  usa `numeroDoBanco` quando ele existe), com uma trava que não aceita número repetido. A prévia do número no
  formulário (`numeroPrevisto`) só conta no computador: pedir ao banco gastaria um número cada vez que o formulário
  abre (no reteste, os números pulavam de 2 em 2).
- **Dois administradores decidindo o mesmo projeto.** O banco só aceita a decisão se o projeto ainda estiver
  aguardando; quem chega depois recebe o aviso de que outra pessoa já decidiu.
- **Abrir o sistema baixava tudo.** O computador guarda uma cópia e, ao abrir, busca só o que mudou desde a última vez.
- **Sem cópia de segurança.** Em Configurações há "Baixar cópia agora" e "Restaurar de uma cópia". Na versão final, a
  rotina diária da pasta `versao-final` faz a cópia sozinha.
- **Duas abas abertas podiam apagar o trabalho dos outros (achado no reteste).** Sem banco, quando uma aba grava, as
  outras abas do mesmo navegador recarregam os dados dela (evento `storage` em `16-eventos-e-inicializacao.js`), para
  ficarem iguais. Com banco isso não pode acontecer: a aba que recebia os dados da outra achava que projetos novos de
  outras pessoas tinham sido apagados e mandava isso ao banco (no teste com duas abas, 5 de 36 projetos sumiram). Na
  versão com banco, cada aba recebe as mudanças pelo próprio banco e ignora o que outra aba grava no navegador.
- **Espaço do navegador.** O navegador guarda até 5 MB por site, e os dados do mês de teste já ocupavam 3,3 MB. Na
  versão com banco, os dados chegam ao sistema direto do banco (`dadosDoBanco` em `load()`, no
  `02-dados-e-armazenamento.js`), então o sistema abre certo mesmo quando a cópia do computador não cabe; ela só não é
  atualizada e o sistema baixa tudo ao abrir.

## Versão final no Supabase

A pasta `versao-final` tem o que o teste mostrou que a versão final precisa:

- `travas.sql`: número do projeto dado pelo banco (com trava de número único), decisão que só vale uma vez e o registro
  do que foi apagado (para abrir o sistema buscando só o que mudou).
- `rotina-diaria.yml`: rotina do GitHub Actions que todo dia faz uma cópia do banco e acessa o sistema, o que evita
  que o Supabase grátis pause o projeto depois de 7 dias sem uso. As instruções estão no começo do arquivo.

Regras que o teste mostrou para a parte do sistema que conversa com o banco:

- Cada aba recebe as mudanças pelo Realtime do Supabase; nunca troca os dados pelos que outra aba gravou no navegador.
- Apagar só quando a pessoa pediu (excluir projeto, tirar lista): nunca deduzir que algo foi apagado comparando cópias.
- A cópia do computador fica no IndexedDB (sem o limite de 5 MB do localStorage), com a hora da última busca; ao abrir,
  busca só o que mudou depois dessa hora (a coluna `atualizado` e a tabela `apagados` do `travas.sql`).
- "Restaurar dados de exemplo" sai da versão final (apagaria o banco de verdade), e restaurar uma cópia passa a ser
  restaurar o banco a partir da cópia diária, feito pelo administrador no Supabase.

## Onde fica cada coisa no código

O sistema é feito só com HTML, CSS e JavaScript. Cada parte fica num arquivo separado, carregados na ordem
em que aparecem no `index.html`. Para mexer em algo, abra o arquivo da parte e procure pelo texto que aparece na tela.

**Aparência (pasta `css`)**

| Arquivo | O que tem |
|---|---|
| `0-fontes.css` | As fontes IBM Plex embutidas (não precisa mexer; a licença está em `fontes/`) |
| `1-cores-e-base.css` | Cores do tema claro e escuro e a fonte. Para mudar uma cor no sistema todo, mude aqui (as do atraso são as `--late`). |
| `2-tela-de-entrar.css` | Tela de login (fundo, frase, painel de exemplo e cartão de entrar) |
| `3-estrutura.css` | Menu lateral, barra de cima, avisos, menu da pessoa |
| `4-componentes.css` | Botões, campos, cartões, tabelas, gráficos, mostrador do início |
| `5-telas.css` | Página do projeto, janelas, abas e seções por setor, filas |
| `6-movimento-e-busca.css` | Animações, busca rápida (Ctrl+K), mensagens rápidas |
| `7-celular-e-tablet.css` | Ajustes para telas pequenas |

**Funcionamento (pasta `js`)**

| Arquivo | O que tem |
|---|---|
| `01-utilidades.js` | Funções de data e texto, setores, situações, perfis e o **nome do sistema** (`MARCA`) |
| `02-dados-e-armazenamento.js` | Usuários e projetos de exemplo, e onde os dados são salvos |
| `03-regras.js` | Regras: quem pode o quê, prazo, atraso, stand by, conclusão, aprovação e avisos |
| `04-planilha-xlsx.js` | Leitura do arquivo do Excel |
| `05-lista-de-material.js` | Como as colunas da lista de material são reconhecidas |
| `06-estrutura-da-tela.js` | Menu, barra de cima, avisos, troca de tela, seta de voltar e janelas |
| `07-tela-de-entrar.js` | Login, entrar e sair, e o tema claro/escuro |
| `08-tela-inicio.js` | Tela Início |
| `09-tela-projetos.js` | Todos os projetos (filtros e seções por setor) |
| `10-tela-do-projeto.js` | Página de um projeto e a lista de material |
| `11-telas-aprovacoes-e-concluidos.js` | Aprovações, Concluídos e Cancelados |
| `12-telas-administracao.js` | Atividades (em breve), Usuários e Configurações |
| `13-janelas.js` | Janelas de novo projeto, stand by, concluir, aprovar etc. |
| `14-filas-usinagem-ferramentaria.js` | Filas da Usinagem e da Ferramentaria |
| `15-busca-rapida.js` | Busca com Ctrl+K |
| `16-eventos-e-inicializacao.js` | O que cada clique e tecla faz, e o início do sistema |

## Próximo passo

Para usar de verdade com várias pessoas ao mesmo tempo, os dados passam para um banco de dados
(as regras de `03-regras.js` vão para o servidor) e os avisos por e-mail passam a ser enviados de fato.
