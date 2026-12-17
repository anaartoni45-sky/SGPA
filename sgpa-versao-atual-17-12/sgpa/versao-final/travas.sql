-- Travas que o teste com banco mostrou serem necessárias na versão final (PostgreSQL / Supabase).
-- Escritas para uma tabela "projetos" com as colunas setor, numero e status.

-- 1) Número do projeto: quem dá o número é o banco, um setor de cada vez.
--    Duas pessoas cadastrando juntas nunca recebem o mesmo número.
create table if not exists numeracao (setor text primary key, ultimo int not null);

-- Chamar só na hora de salvar o projeto novo: cada chamada gasta um número. A prévia do formulário conta no
-- próprio computador (no teste, chamar o banco na prévia fazia os números pularem de 2 em 2).
create or replace function proximo_numero(p_setor text) returns int
language sql as $$
  insert into numeracao as n (setor, ultimo)
    values (p_setor, coalesce((select max(numero) from projetos where setor = p_setor), 0) + 1)
  on conflict (setor) do update set ultimo = n.ultimo + 1
  returning ultimo;
$$;

-- e a trava final: o banco recusa dois projetos com o mesmo número no mesmo setor
alter table projetos add constraint projetos_numero_unico unique (setor, numero);

-- 2) Decisão: aprovar ou reprovar só vale se o projeto ainda estiver aguardando aprovação.
--    Quem decidir depois recebe 'já decidido' e a tela avisa que outra pessoa decidiu antes.
create or replace function decidir(p_id uuid, p_aprovar boolean, p_motivo text default '')
returns text language plpgsql as $$
begin
  update projetos
     set status = case when p_aprovar then 'Concluído' else 'Em correção' end,
         motivo = coalesce(p_motivo, '')
   where id = p_id and status = 'Aguardando aprovação';
  if not found then
    return 'já decidido';
  end if;
  return 'ok';
end $$;

-- 3) Abrir o sistema sem baixar tudo: cada tabela guarda quando a linha mudou, e o que é apagado fica
--    registrado. Ao abrir, o sistema pede só o que mudou desde a última vez (atualizado > última visita).
create table if not exists apagados (tabela text not null, id text not null, em timestamptz not null default now());
-- em cada tabela: coluna "atualizado timestamptz default now()" e um gatilho que atualiza a coluna em cada mudança
