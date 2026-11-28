# SancaFlow

Aplicação para descobrir e organizar atividades esportivas e de lazer em São Caetano do Sul. O repositório contém o aplicativo Expo e uma API REST em Node.js com PostgreSQL, configurável para usar o Supabase.

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `sancaflow/` | Aplicativo Expo e React Native |
| `API/` | API Express, autenticação, validação e schema PostgreSQL |
| `docker/` | Dockerfiles do app e da API |

O app ainda usa dados demonstrativos em algumas telas. A API pode ser executada separadamente enquanto a integração do cliente é desenvolvida.

## Requisitos

- Node.js 20 ou superior
- Uma instância PostgreSQL 14 ou superior; o [Supabase](https://supabase.com/) é compatível

## Executar a API

```bash
cd API
cp .env.example .env
```

Edite `API/.env` com os dados da conexão PostgreSQL e um segredo JWT. O arquivo `.env` é local e ignorado pelo Git. Não coloque senhas do banco, chaves JWT ou chaves privadas do Supabase no app Expo nem no repositório.

Depois:

```bash
npm ci
npm run dev
```

A API inicia em `http://localhost:3000`. Consulte o [guia da API](API/README.md) para configurar a connection string do Supabase, conhecer as rotas e executar o smoke test.

## Executar o aplicativo

```bash
cd sancaflow
npm ci
npx expo start
```

Para abrir a versão web:

```bash
npx expo start --web
```

## Docker

O `docker-compose.yml` atual inicia o aplicativo web na porta `8081`. A API é executada separadamente e requer o arquivo local `API/.env` com a conexão ao banco.

## Segurança

- Use `API/.env.example` como modelo e mantenha valores reais em arquivos `.env` locais ou nos secrets do provedor de deploy.
- O cadastro institucional fica desativado por padrão. Habilite-o somente quando houver verificação das instituições.
- O banco Supabase é acessado pelo backend. Nunca exponha a senha do banco ou a `service_role` no app cliente.
- A API cria tabelas e índices a partir de `API/database/schema.sql` ao iniciar.

## Smoke test da API

Com a API e o PostgreSQL disponíveis:

```bash
cd API
npm run smoke
```

Para apontar para outro endereço, use `API_URL`, por exemplo `API_URL=https://api.exemplo.com npm run smoke`.
