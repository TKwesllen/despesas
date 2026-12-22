-- =====================================================================
-- Minhas Despesas - estrutura do banco (Supabase / Postgres)
-- Rode este script UMA VEZ em: Supabase > SQL Editor > New query > Run
-- =====================================================================

-- Despesas fixas (Dízimo, Cartão, Academia...). Editáveis pelo app.
create table if not exists public.despesas_fixas (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome         text not null check (length(trim(nome)) > 0),
  valor_padrao numeric(12,2) check (valor_padrao is null or valor_padrao >= 0),
  percentual   numeric(5,2) check (percentual is null or (percentual > 0 and percentual <= 100)), -- ex.: dízimo 10 = 10% das entradas
  ordem        int  not null default 0,
  ativo        boolean not null default true,   -- "excluir" no app só arquiva, para não perder o histórico
  criado_em    timestamptz not null default now()
);

-- Todos os lançamentos do mês:
--   fixa     = valor de uma despesa fixa naquele mês
--   variavel = gasto do dia a dia (pizza, lanche...)
--   receita  = salário e ganhos extras
--   guardado = dinheiro que você guardou no mês
create table if not exists public.lancamentos (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data       date not null default current_date,
  tipo       text not null check (tipo in ('fixa','variavel','receita','guardado')),
  descricao  text not null check (length(trim(descricao)) > 0),
  valor      numeric(12,2) not null check (valor >= 0),
  fixa_id    uuid references public.despesas_fixas(id) on delete set null,
  grupo      uuid,  -- liga as parcelas de uma mesma compra parcelada
  criado_em  timestamptz not null default now()
);
alter table public.lancamentos add column if not exists grupo uuid;
create index if not exists lancamentos_grupo_idx on public.lancamentos (grupo) where grupo is not null;

alter table public.despesas_fixas add column if not exists percentual numeric(5,2)
  check (percentual is null or (percentual > 0 and percentual <= 100));

create index if not exists lancamentos_user_data_idx on public.lancamentos (user_id, data);
create index if not exists despesas_fixas_user_idx   on public.despesas_fixas (user_id);

-- ---------------------------------------------------------------------
-- Segurança: cada usuário só enxerga e altera as próprias linhas.
-- SEM ISSO qualquer pessoa com a chave pública leria seus dados.
-- ---------------------------------------------------------------------
alter table public.despesas_fixas enable row level security;
alter table public.lancamentos    enable row level security;

drop policy if exists "fixas_do_dono" on public.despesas_fixas;
create policy "fixas_do_dono" on public.despesas_fixas
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "lancamentos_do_dono" on public.lancamentos;
create policy "lancamentos_do_dono" on public.lancamentos
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Visitante sem login não acessa nada.
revoke all on public.despesas_fixas from anon;
revoke all on public.lancamentos    from anon;
grant select, insert, update, delete on public.despesas_fixas to authenticated;
grant select, insert, update, delete on public.lancamentos    to authenticated;

-- ---------------------------------------------------------------------
-- (Opcional) função leve usada pelo "manter ativo" do GitHub Actions,
-- para o Supabase gratuito não pausar o projeto por inatividade.
-- ---------------------------------------------------------------------
create or replace function public.ping() returns text
language sql stable set search_path = '' as $$ select 'ok'::text $$;
grant execute on function public.ping() to anon, authenticated;

-- Uso do banco para a tela de Ajustes (só para usuário logado)
create or replace function public.uso_banco() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'banco', pg_database_size(current_database()),
    'lancamentos', pg_total_relation_size('public.lancamentos'),
    'fixas', pg_total_relation_size('public.despesas_fixas')
  );
$$;
revoke execute on function public.uso_banco() from public, anon;
grant execute on function public.uso_banco() to authenticated;
