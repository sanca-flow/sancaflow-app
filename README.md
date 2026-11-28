# SancaFlow

Aplicação para descobrir e organizar atividades esportivas e de lazer em São Caetano do Sul. O repositório contém o aplicativo Expo e uma API REST em Node.js com PostgreSQL, configurável para usar o Supabase.

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `sancaflow/` | Aplicativo Expo e React Native |
| `API/` | API Express, autenticação, validação e schema PostgreSQL |
| `docker/` | Dockerfiles do app e da API |

O aplicativo usa a API REST para login, cadastro, catálogo, perfil, interesses, inscrições, avaliações e painel institucional.

## Requisitos

- Node.js 20 ou superior para a API. Para o Expo SDK 58, use Node.js 22.13+ na linha 22, 24.3+ na linha 24 ou 26+.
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
cp .env.example .env.local
npm ci
npx expo start
```

Defina `EXPO_PUBLIC_API_URL` em `sancaflow/.env.local`. Use `http://localhost:3000` na web local, `http://10.0.2.2:3000` no emulador Android ou o IP de rede da máquina que hospeda a API em um aparelho físico. Para a web, inclua a origem do app em `API/.env` na variável `CORS_ORIGIN`. Em produção, configure a URL HTTPS durante a compilação do frontend.

O token de sessão é guardado no SecureStore no celular e no armazenamento local na web. A sessão pode ser retomada até expirar ou até o usuário sair. O prazo padrão para novas sessões é de 30 dias. O cadastro institucional segue a configuração `ALLOW_INSTITUTION_SIGNUP` da API. Para recuperação de senha, configure SMTP no backend e `PASSWORD_RESET_URL` com a URL web da tela `/forgot-password`.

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
