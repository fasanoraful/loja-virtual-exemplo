# Loja Virtual Exemplo

Projeto de e-commerce demonstrativo feito com Vite, React, TypeScript e Supabase.

## Recursos
- Catalogo de produtos e categorias
- Carrinho e checkout por etapas
- Autenticacao e area da conta
- Painel admin para produtos, categorias, pedidos e configuracoes
- Pagamentos via funcoes do Supabase (Stripe, MercadoPago, PagSeguro)
- Calculo de frete via funcao serverless

## Tecnologias
- Vite
- React
- TypeScript
- React Router
- Tailwind CSS
- shadcn-ui
- Supabase

## Requisitos
- Node.js 18+ (ou 20+)
- npm (ou bun)

## Configuracao
1. Instale as dependencias:
   `npm install`
2. Configure as variaveis de ambiente em `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SUPABASE_PROJECT_ID` (opcional para o CLI)
3. Rode o app:
   `npm run dev`

## Scripts
- `dev`: servidor de desenvolvimento
- `build`: build de producao
- `build:dev`: build em modo development
- `preview`: preview do build
- `lint`: ESLint
- `test`: Vitest
- `test:watch`: Vitest em watch

## Supabase
- Migrations em `supabase/migrations`
- Edge Functions em `supabase/functions`
- Para rodar localmente, use o Supabase CLI (opcional)

## Estrutura
- `src/`: app React
- `public/`: assets estaticos
- `supabase/`: configuracao, migrations e funcoes
