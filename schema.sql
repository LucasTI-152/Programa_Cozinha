-- =====================================================================
--  BANCO DE DADOS - Sistema de Almoço (Supabase)
--  Cole TODO este conteúdo no "SQL Editor" do Supabase e clique em RUN.
--  Pode rodar quantas vezes quiser: é seguro reexecutar.
-- =====================================================================

-- Tabela do cardápio (misturas de cada dia)
create table if not exists public.cardapio (
  id         bigint generated always as identity primary key,
  data       date not null unique,
  mistura    text not null default '',
  obs        text not null default '',
  updated_at timestamptz not null default now()
);

-- Tabela de funcionários cadastrados (nome + setor)
create table if not exists public.funcionarios (
  id         bigint generated always as identity primary key,
  nome       text not null,
  setor      text not null default '',
  created_at timestamptz not null default now(),
  unique (nome, setor)
);

create index if not exists funcionarios_setor_idx on public.funcionarios (setor);

-- Tabela dos pedidos dos funcionários
create table if not exists public.pedidos (
  id         bigint generated always as identity primary key,
  nome       text not null,
  setor      text not null default '',
  opcao      text not null default 'mistura',  -- 'mistura' ou 'ovo'
  data       date not null,
  created_at timestamptz not null default now()
);

create index if not exists pedidos_data_idx on public.pedidos (data);

-- ---------------------------------------------------------------------
-- Segurança: libera acesso público (é um sistema interno, sem login).
-- ---------------------------------------------------------------------
alter table public.cardapio     enable row level security;
alter table public.funcionarios enable row level security;
alter table public.pedidos      enable row level security;

drop policy if exists "cardapio_publico" on public.cardapio;
create policy "cardapio_publico" on public.cardapio
  for all using (true) with check (true);

drop policy if exists "funcionarios_publico" on public.funcionarios;
create policy "funcionarios_publico" on public.funcionarios
  for all using (true) with check (true);

drop policy if exists "pedidos_publico" on public.pedidos;
create policy "pedidos_publico" on public.pedidos
  for all using (true) with check (true);

-- ---------------------------------------------------------------------
-- Tempo real: faz as telas se atualizarem sozinhas.
-- (o bloco abaixo evita erro caso a tabela já esteja no realtime)
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['cardapio','funcionarios','pedidos'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
