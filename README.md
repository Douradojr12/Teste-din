# Garfo Leve

**Saudável no ponto do seu paladar.** Plataforma de assinatura de receitas fitness personalizadas: o usuário conta do que gosta, o que não pode comer e quanto tempo tem, e recebe receitas compatíveis com o seu perfil, com nutrição calculada pela TACO, planejamento semanal e lista de compras.

## O que já funciona

| Área | Situação |
| --- | --- |
| Landing page, planos, FAQ, termos e privacidade (LGPD) | Pronta. Os depoimentos aparecem marcados como **exemplos ilustrativos**. |
| Cadastro, login, recuperação e troca de senha | Pronta (Supabase Auth). |
| Assinatura via Mercado Pago (checkout hospedado e webhooks) | Pronta. Precisa de credenciais para operar (veja abaixo). |
| Onboarding em 7 etapas e página de preferências | Pronta. |
| Catálogo com 102 receitas reais e filtros avançados | Pronto. Os valores nutricionais são calculados a partir dos ingredientes. |
| Motor de recomendação com explicação da compatibilidade | Pronto. Alergias, restrições e ingredientes marcados como "evitar" **bloqueiam** a receita. |
| Página da receita, porções ajustáveis, modo cozinha com timers, avaliações | Pronta. |
| Painel, favoritos, histórico, "Surpreenda-me", comparador, "Tenho em casa" | Prontos. |
| Planejamento semanal (preenchimento automático) e lista de compras com custo | Pronto. |
| Assistente de receitas | Funciona sem IA (busca no catálogo). Com `AI_API_KEY`, a IA só redige o texto. |
| Painel administrativo | Pronto: métricas reais, receitas (com upload de foto), ingredientes e preços, categorias, planos, destaques, usuários, assinaturas, pagamentos e avaliações. |

## Arquitetura

- **Next.js 16** (App Router, Server Actions, `src/proxy.ts` para proteger rotas) e **Tailwind CSS 4**.
- **Supabase**: Postgres com RLS em todas as tabelas, Auth e Storage (bucket `recipe-images`).
  - `has_active_subscription()` decide o acesso premium no banco.
  - `is_admin()` protege o painel.
- **Regras de negócio puras** em `src/lib/domain/`: recomendação, nutrição, lista de compras, filtros e busca do assistente. Essas regras são cobertas por testes.
- **Conteúdo versionado** em `content/`:
  - `content/ingredients.ts`: ingredientes, com o número da TACO, preço por kg, alérgenos e restrições;
  - `content/recipes/*.ts`: as receitas.

  `npm run seed:build` valida tudo e gera `supabase/seed.sql`. Os dados da TACO 4ª edição (NEPA/Unicamp) estão em `data/taco/`.

### Regras de segurança implementadas

- **Pagamento:** o acesso premium só é liberado quando o Mercado Pago confirma a assinatura.
  - Isso acontece pelo webhook (com a assinatura HMAC validada) ou por uma consulta direta à API do Mercado Pago no servidor.
  - Clicar em "pagar" não libera nada.
  - Os webhooks são idempotentes (tabela `webhook_events`).
- **Cartão:** nenhum dado de cartão passa pelo site; o checkout é hospedado pelo Mercado Pago.
- **Chaves:** as chaves secretas ficam só no servidor (`src/lib/env.ts` importa `server-only`).
- **IA:** a IA nunca inventa valores nutricionais.
  - Ela recebe só as receitas encontradas no catálogo, com os números já calculados.
  - Se falhar, a resposta determinística é usada.
- **Alergias:** são aplicadas no motor de recomendação. É o mesmo motor usado no painel, no catálogo, no planejamento, no assistente e no "Surpreenda-me".

## Como rodar localmente

Requisitos: Node 22+ e Docker (para o Supabase local).

Instale as dependências:

```bash
npm install
```

Suba o Supabase local:

```bash
npm run db:start
```

Gere o seed e recrie o banco:

```bash
npm run db:reset
```

Crie o arquivo de ambiente e preencha com os valores mostrados por `npx supabase status`:

```bash
cp .env.example .env.local
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Outros comandos:

| Comando | O que faz |
| --- | --- |
| `npm test` | Testes unitários (Vitest): alergias em todo o catálogo, restrições, nutrição, lista de compras, filtros, assistente, assinatura de webhook. |
| `npm run typecheck` / `npm run lint` / `npm run build` | Verificações. |
| `npm run mock:mp` | **Simulador de testes** do Mercado Pago em `http://localhost:4010` (veja abaixo). |

### Testar o pagamento sem credenciais (simulador)

Use o simulador só em desenvolvimento. Ele imita a API de assinaturas, mostra uma página de checkout com os botões "aprovar" e "recusar", envia webhooks assinados para o site e redireciona de volta. Coloque no `.env.local`:

```
MERCADOPAGO_API_BASE=http://localhost:4010
MERCADOPAGO_ACCESS_TOKEN=TEST-mock-token-local
MERCADOPAGO_WEBHOOK_SECRET=teste-local-123
```

Depois, inicie o simulador com o mesmo segredo:

```bash
MERCADOPAGO_WEBHOOK_SECRET=teste-local-123 npm run mock:mp
```

### Tornar um usuário administrador

No SQL Editor do Supabase:

```sql
update profiles set role = 'admin' where id = (select id from auth.users where email = 'voce@exemplo.com');
```

## Colocar em produção

1. **Supabase:**
   - Crie o projeto.
   - Rode as migrações (`npx supabase link` e depois `npx supabase db push`).
   - Carregue o `supabase/seed.sql` pelo SQL Editor.
   - Em *Authentication → URL Configuration*, defina:
     - a *Site URL*;
     - as Redirect URLs `https://SEU-DOMINIO/auth/confirm` e `https://SEU-DOMINIO/auth/callback`.
   - Configure um SMTP próprio para os e-mails de confirmação e de recuperação de senha.
   - Mantenha a senha mínima em 8 caracteres.
2. **Hospedagem** (por exemplo, a Vercel): configure as variáveis do `.env.example`.
3. **Mercado Pago:**
   - Crie uma aplicação em *Suas integrações* e copie o **Access Token** de produção para `MERCADOPAGO_ACCESS_TOKEN`.
   - Em *Webhooks*, cadastre:
     - URL: `https://SEU-DOMINIO/api/webhooks/mercadopago`;
     - eventos: **Planos e assinaturas** (`subscription_preapproval` e `subscription_authorized_payment`).
   - Copie a **assinatura secreta** para `MERCADOPAGO_WEBHOOK_SECRET`.
   - A URL de retorno é `https://SEU-DOMINIO/assinar/retorno`. Ela precisa ser pública e usar https.
   - Teste com contas de teste do Mercado Pago (comprador e vendedor) antes de vender.
   - Estornos e o direito de arrependimento de 7 dias (CDC) são feitos no painel do Mercado Pago.
4. **Atualizar receitas pelo seed:** depois de carregar um `supabase/seed.sql` novo no banco de produção, limpe o cache de dados da Vercel (`npx vercel cache purge --type data`). Senão o site continua mostrando o catálogo antigo por até 1 hora. Alterações feitas pelo painel admin já limpam o cache sozinhas.
5. **Assinaturas vencidas:** `expire_subscriptions()` roda quando o painel admin é aberto.
   - Para rodar todo dia, agende `select expire_subscriptions();` com o pg_cron do Supabase.
   - O acesso já é negado após o fim do período mesmo sem essa rotina, porque a verificação é feita pela data.
6. **IA (opcional):** defina `AI_API_KEY` com uma chave da API da Anthropic. O modelo padrão é `claude-opus-5-5` (`AI_MODEL`).

## Pendências que dependem de você

- **Fotos das receitas:**
  - 108 receitas têm uma imagem ilustrativa gerada por IA (`public/fotos/receitas/`), conferida contra a receita e marcada como tal abaixo da imagem.
  - As outras 13 usam a capa ilustrada do site: crepioca de frango, omelete, cuscuz com ovo, frango cremoso, frango desfiado, banana com pasta de amendoim, crepioca doce, bolo de caneca de banana, picolé de iogurte, crepioca de cenoura, frango em cubos com cenoura, frango grelhado com batata e cenoura e salada de frutas com laranja.
  - Ao enviar uma foto real, troque o texto do campo *Crédito* no admin.
  - Fotos reais podem ser enviadas por receita no painel admin (*Receitas → editar → Foto*).
  - Use fotos próprias ou de um banco com licença comercial; não use imagens sem licença.
- **Textos legais:** `/termos` e `/privacidade` são modelos e precisam ser revisados por um advogado.
  - Preencha a razão social, o CNPJ e o contato do encarregado (DPO).
- **Preços dos ingredientes:**
  - São estimativas de mercado e podem ser atualizados no painel admin (*Ingredientes*).
  - O custo das receitas é recalculado automaticamente.
- **Ingredientes sem dados na TACO:** estes usam outra fonte, indicada na página de cada receita.
  - **USDA FoodData Central:** macarrão integral, triguilho, grão-de-bico cozido, coentro, champignon, gengibre, tilápia, atum em água, leite desnatado e integral (a TACO não traz energia para leite fluido), cottage, pasta de amendoim, chia, cacau, gelatina, baunilha, mostarda, vinagre, canela, orégano, cúrcuma, páprica, cominho, curry, alecrim e hortelã.
  - **Média de rótulos:** tortilha integral, goma de tapioca e whey protein. Vale conferir esses três com os produtos que você indicar.
- **Avisos ao usuário:**
  - As informações nutricionais têm caráter informativo e não substituem um nutricionista.
  - O site não promete emagrecimento nem ganho de massa.
