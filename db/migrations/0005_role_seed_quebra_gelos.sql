-- Role do seed automático de quebra-gelos/utilitários pós-merge (CI) — mesmo
-- desenho de 0003 (pregacoes_seed), numa tabela só. Ver CLAUDE.md, "Requisitos
-- de segurança" item 2.
--
-- Escopo deliberadamente mínimo:
--   - só a tabela public.quebra_gelos (nada em pregacoes, nada em rascunhos)
--   - só SELECT/INSERT/UPDATE — sem DELETE, sem TRUNCATE
--     (SELECT é necessário: INSERT ... ON CONFLICT DO UPDATE checa a policy
--     de SELECT da linha existente quando RLS está habilitado)
--   - credencial usada apenas pelo workflow .github/workflows/seed-pregacoes.yml,
--     como secret DATABASE_URL_SEED_QG do GitHub Environment `seed-producao`
--     (restrito à main). Nunca nas env vars da Vercel, nunca em api/.
--
-- A senha NÃO fica neste arquivo: definida fora do repo, logo depois de
-- aplicar a migração (`alter role quebra_gelos_seed password '...'` numa
-- sessão psql com DATABASE_URL_ADMIN).
--
-- Aplicar direto via psql (db:schema reaplica todos os .sql e não é
-- idempotente — ver CLAUDE.md):
--   psql "$DATABASE_URL_ADMIN" -v ON_ERROR_STOP=1 -f db/migrations/0005_role_seed_quebra_gelos.sql

do $$
begin
  if not exists (select from pg_roles where rolname = 'quebra_gelos_seed') then
    create role quebra_gelos_seed login;
  end if;
end
$$;

grant usage on schema public to quebra_gelos_seed;
grant select, insert, update on public.quebra_gelos to quebra_gelos_seed;

create policy "Seed CI: leitura de quebra-gelos"
  on public.quebra_gelos
  for select
  to quebra_gelos_seed
  using (true);

create policy "Seed CI: inserção de quebra-gelos"
  on public.quebra_gelos
  for insert
  to quebra_gelos_seed
  with check (true);

create policy "Seed CI: atualização de quebra-gelos"
  on public.quebra_gelos
  for update
  to quebra_gelos_seed
  using (true)
  with check (true);
