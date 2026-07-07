-- =====================================================================
--  BANCO DE DADOS - Sistema de Almoço (Supabase)
--  Cole TODO este conteúdo no "SQL Editor" do Supabase e clique em RUN.
-- =====================================================================

-- Tabela do cardápio (misturas de cada dia)
create table if not exists public.cardapio (
  id         bigint generated always as identity primary key,
  data       date not null unique,
  mistura    text not null default '',
  obs        text not null default '',
  updated_at timestamptz not null default now()
);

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
alter table public.cardapio enable row level security;
alter table public.pedidos  enable row level security;

drop policy if exists "cardapio_publico" on public.cardapio;
create policy "cardapio_publico" on public.cardapio
  for all using (true) with check (true);

drop policy if exists "pedidos_publico" on public.pedidos;
create policy "pedidos_publico" on public.pedidos
  for all using (true) with check (true);

-- ---------------------------------------------------------------------
-- Tempo real: faz as duas telas se atualizarem sozinhas.
-- ---------------------------------------------------------------------
alter publication supabase_realtime add table public.cardapio;
alter publication supabase_realtime add table public.pedidos;
