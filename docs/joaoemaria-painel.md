# Painel de estoque da João & Maria: como ligar no Supabase

O painel fica em `usetheatrum.com.br/joaoemaria/painel/` (e, no site final, em
`<domínio>/painel/`). Sem Supabase ele funciona em **demonstração**: grava só no aparelho
de quem usa, e o site aberto no mesmo aparelho mostra o resultado. Para valer para todo mundo,
siga os passos abaixo (uns 15 minutos, plano gratuito, sem cartão).

## A regra do estoque

Peça com estoque 0 some do site sozinha. A regra está no próprio banco: a chave pública
(a que vai no site) só consegue ler peça com `estoque > 0` e `ativo = true`. Mesmo que alguém
mexa no JavaScript, o banco não entrega a peça esgotada. Quando a loja aumenta o estoque no
painel, a peça volta.

## 1. Criar o projeto

1. Entre em <https://supabase.com> e crie uma conta (pode ser com o GitHub).
2. **New project**. Nome: `joao-e-maria`. Região: **South America (São Paulo)**. Guarde a
   senha do banco num lugar seguro (não vai para o site).
3. Espere o projeto ficar pronto (1 a 2 minutos).

## 2. Criar a tabela, as regras e o espaço das fotos

Abra **SQL Editor**, cole tudo abaixo e clique em **Run**. Pode rodar de novo sem estragar nada.

```sql
-- Quem pode mexer no painel: os e-mails desta tabela
create table if not exists public.donos (email text primary key);
alter table public.donos enable row level security;
revoke all on public.donos from anon, authenticated;

create or replace function public.e_dono() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.donos
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.e_dono() from public;
grant execute on function public.e_dono() to anon, authenticated;

-- Peças
create table if not exists public.pecas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 2 and 80),
  categoria text not null check (categoria in ('moveis', 'mesa', 'decoracao')),
  material text check (material is null or char_length(material) <= 120),
  valor numeric(10, 2) check (valor is null or valor >= 0),
  estoque integer not null default 0 check (estoque >= 0),
  natal boolean not null default false,
  ideia text check (ideia is null or ideia in ('ceia', 'casa', 'lembranca')),
  foto text,
  ordem integer not null default 0,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.pecas enable row level security;
grant select on public.pecas to anon;
grant select, insert, update, delete on public.pecas to authenticated;

drop policy if exists "site ve so o que tem estoque" on public.pecas;
create policy "site ve so o que tem estoque" on public.pecas
  for select to anon using (ativo and estoque > 0);
drop policy if exists "donos veem tudo" on public.pecas;
create policy "donos veem tudo" on public.pecas
  for select to authenticated using (public.e_dono() or (ativo and estoque > 0));
drop policy if exists "donos cadastram" on public.pecas;
create policy "donos cadastram" on public.pecas
  for insert to authenticated with check (public.e_dono());
drop policy if exists "donos editam" on public.pecas;
create policy "donos editam" on public.pecas
  for update to authenticated using (public.e_dono()) with check (public.e_dono());
drop policy if exists "donos apagam" on public.pecas;
create policy "donos apagam" on public.pecas
  for delete to authenticated using (public.e_dono());

create or replace function public.toca_pecas() returns trigger language plpgsql as $$
begin new.atualizado_em = now(); return new; end $$;
drop trigger if exists pecas_toca on public.pecas;
create trigger pecas_toca before update on public.pecas
  for each row execute function public.toca_pecas();

-- Fotos: leitura pública, envio só pelos donos (até 2 MB; o painel já reduz antes)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pecas', 'pecas', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "donos sobem fotos" on storage.objects;
create policy "donos sobem fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'pecas' and public.e_dono());
drop policy if exists "donos trocam fotos" on storage.objects;
create policy "donos trocam fotos" on storage.objects
  for update to authenticated using (bucket_id = 'pecas' and public.e_dono());
drop policy if exists "donos apagam fotos" on storage.objects;
create policy "donos apagam fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'pecas' and public.e_dono());

-- As 12 peças fotografadas na loja (estoque 1 de exemplo: a loja ajusta no painel)
insert into public.pecas (nome, categoria, material, estoque, natal, ideia, foto, ordem)
select * from (values
  ('Estante de ferro e madeira', 'moveis', 'estrutura de ferro · prateleiras de madeira', 1, false, null, 'assets/pecas/estante-480.webp', 1),
  ('Aparador de ferro com prateleiras', 'moveis', 'ferro preto · tampo e base de madeira', 1, false, null, 'assets/pecas/carrinho-aparador-480.webp', 2),
  ('Mesa de jantar madeira e ferro', 'moveis', 'tampo de madeira · pés de ferro', 1, true, null, 'assets/pecas/mesa-natal-480.webp', 3),
  ('Cestos de palha para pão', 'mesa', 'fibra trançada', 1, true, 'ceia', 'assets/pecas/cestos-palha-320.webp', 4),
  ('Porta-vinho com suporte de taça', 'mesa', 'madeira · lugar para a garrafa e a taça', 1, true, 'ceia', 'assets/pecas/porta-vinho-320.webp', 5),
  ('Tábua decorada com margaridas', 'mesa', 'madeira com margaridas', 1, false, 'casa', 'assets/pecas/tabua-margaridas-320.webp', 6),
  ('Garrafas de madeira e bandeja', 'mesa', 'garrafas de madeira · bandeja com alças', 1, false, 'casa', 'assets/pecas/garrafas-bandeja-480.webp', 7),
  ('Porta-tábuas com placa de coração', 'decoracao', 'madeira e tela de ferro · placa "É preciso paz pra poder sorrir"', 1, true, 'casa', 'assets/pecas/cesta-coracao-480.webp', 8),
  ('Blocos "família"', 'decoracao', 'madeira pintada de branco', 1, true, 'lembranca', 'assets/pecas/blocos-familia-320.webp', 9),
  ('Castiçal de ferro para três velas', 'decoracao', 'metal escuro · três velas', 1, true, 'ceia', 'assets/pecas/castical-480.webp', 10),
  ('Vasos verde-oliva', 'decoracao', 'dois tamanhos', 1, false, 'lembranca', 'assets/pecas/vasos-verdes-320.webp', 11),
  ('Vasos gota pretos', 'decoracao', 'acabamento preto fosco', 1, false, null, 'assets/pecas/vasos-pretos-320.webp', 12)
) as v(nome, categoria, material, estoque, natal, ideia, foto, ordem)
where not exists (select 1 from public.pecas);
```

## 3. Criar o login da loja

1. **Authentication → Sign In / Providers → Email**: desligue **Allow new users to sign up**
   (só quem você cadastrar entra) e salve.
2. **Authentication → Users → Add user → Create new user**: o e-mail da Elaine e uma senha.
   Marque **Auto Confirm User**. Repita para cada funcionário que vai usar o painel.
3. Volte ao **SQL Editor** e ponha esses e-mails na lista de donos:

```sql
insert into public.donos (email) values
  ('joaoemaria.atelier2020@gmail.com')  -- troque/acrescente os e-mails cadastrados no passo 2
on conflict do nothing;
```

Para tirar alguém: `delete from public.donos where email = '...';` e apague o usuário em
**Authentication → Users**.

## 4. Ligar o site

Em **Project Settings → API Keys** (ou **Data API**), copie:

- **Project URL** (algo como `https://abcdefgh.supabase.co`)
- a chave **anon / public** (começa com `eyJ...` ou `sb_publishable_...`)

Cole no `joaoemaria/js/config.js`:

```js
supabase: { url: 'https://abcdefgh.supabase.co', chave: 'eyJ...' },
```

Suba o `?v=` do `config.js` no `index.html` e no `painel/index.html`, faça o commit e o push.
A chave **service_role / secret** nunca vai para o site nem para o repositório: com ela,
qualquer pessoa passaria por cima das regras.

## 5. Conferir

1. Abra o site: as 12 peças aparecem.
2. Abra `/painel/`, entre com o e-mail da loja, baixe o estoque de uma peça para 0.
3. Recarregue o site (de outro aparelho, de preferência): a peça sumiu. Volte para 1: ela
   reaparece.
4. Cadastre uma peça nova com foto pelo celular: ela aparece primeiro na vitrine.

## Limites do plano gratuito (conferir no site do Supabase)

- Projeto parado por 7 dias sem acesso é pausado; uma visita ao painel por semana evita isso,
  ou o plano pago.
- Banco e fotos têm limite de espaço; as fotos saem do painel com até 1000 px, em WebP.

## O que o painel faz

- Entrar com e-mail e senha (só os e-mails da tabela `donos` conseguem gravar).
- Ver quantas peças estão no site, esgotadas e escondidas; buscar e filtrar.
- Mudar o estoque com − e + direto na lista (grava sozinho meio segundo depois).
- Cadastrar e editar peça: foto (câmera ou galeria), nome, categoria, descrição curta,
  valor (vazio vira "Consulte o valor"), estoque, Especial de Natal, ideia de presente e
  "Mostrar no site".
- Apagar peça (com confirmação). A foto antiga sai do Storage quando é trocada.
