# SancaFlow API

API REST em Node.js e Express, separada do aplicativo Expo. O aplicativo Expo consome as rotas versionadas desta API. Persistência em PostgreSQL; senhas com bcrypt; autenticação JWT; validação com Zod; consultas parametrizadas; autorização por perfil e proprietário; cabeçalhos de segurança e limite de tentativas de autenticação.

## Requisitos e inicialização

- Node.js 20 ou superior
- PostgreSQL 14 ou superior

```bash
cd API
cp .env.example .env
# Configure DATABASE_URL e JWT_SECRET em .env antes de iniciar
npm ci
npm run dev
```

### Configurar o Supabase

1. Abra o projeto no [Supabase Dashboard](https://supabase.com/dashboard) e clique em **Connect**.
2. Copie a connection string de **Session pooler** para um backend persistente em uma rede IPv4. Se seu servidor tiver conectividade IPv6, também pode usar a conexão direta.
3. Cole a URL completa em `DATABASE_URL`. Use a string fornecida pelo painel; o usuário e o host do pooler têm formatos próprios.
4. Mantenha `DATABASE_SSL=true`. Codifique caracteres reservados da senha na URL (como `@`, `#`, `?` e espaços).
5. Gere um segredo exclusivo para JWT com `openssl rand -base64 48` e coloque o resultado em `JWT_SECRET`.

A configuração da API usa o driver PostgreSQL (`pg`), então ela precisa de `DATABASE_URL`; não precisa de `SUPABASE_URL`, `anon key` ou `service_role key`. A connection string contém a senha do banco: mantenha-a apenas no backend, nunca no app Expo, no Git ou em logs. Para referências de host, usuário e modos de conexão, use a documentação de [conexão PostgreSQL do Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres).

Na inicialização, a API cria as tabelas e índices definidos em `database/schema.sql`. `CORS_ORIGIN` aceita uma ou mais origens separadas por vírgula. Em produção, substitua todos os valores de exemplo e permita somente as origens reais do cliente.

## Segurança e operação

- `ALLOW_INSTITUTION_SIGNUP=false` por padrão. Contas institucionais podem publicar e remover conteúdo; habilite o cadastro público somente depois de estabelecer verificação de identidade institucional.
- `TRUST_PROXY_HOPS=0` por padrão. Configure para a quantidade exata de proxies confiáveis quando estiver atrás de um balanceador; não use um valor amplo sem controlar a rede de entrada.
- `API_RATE_LIMIT_MAX=300` limita requisições por IP a cada 15 minutos. Rotas de autenticação têm um limite adicional mais restrito. O contador padrão fica em memória; instalações com várias réplicas devem usar um armazenamento compartilhado para coordenar limites.
- `GET /health` verifica se o processo está ativo. `GET /health/ready` também consulta o PostgreSQL e retorna erro se o banco não estiver disponível.
- Respostas de erro 5xx são genéricas; detalhes internos ficam somente nos logs do servidor.

Para executar verificações HTTP contra uma instância em execução, rode `npm run smoke`. A URL padrão é `http://localhost:3000`; configure `API_URL` para apontar a outro endereço. O roteiro verifica liveness, prontidão do banco, JSON inválido, rota inexistente, cadastro institucional desabilitado e intervalo de datas inválido.

A API escuta em `http://localhost:3000`; `GET /health` verifica disponibilidade. Rotas versionadas usam `/api/v1` e retornam JSON. Rotas privadas recebem `Authorization: Bearer <token>`.

## Recursos e rotas

| Recurso | Rotas |
| --- | --- |
| Cadastro e sessão | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me` |
| Recuperação de senha | `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password` (envio SMTP) |
| Perfil e preferências | `GET /api/v1/users/me`, `PATCH /api/v1/users/me`, `PUT /api/v1/users/me/interests` |
| Categorias do front | `GET /api/v1/categories` |
| Atividades e locais | `GET /api/v1/activities`, `GET /api/v1/activities/:id`, CRUD institucional; listagem retorna participantes e média/quantidade de avaliações |
| Painel institucional | `GET /api/v1/institution/dashboard` (métricas, atividades por categoria e próximas atividades) |
| Inscrições | `GET /api/v1/me/enrollments`, `POST /api/v1/:activityId/enrollments`, `DELETE /api/v1/:activityId/enrollments/me` |
| Avaliações | `GET /api/v1/:activityId/reviews`, `PUT /api/v1/:activityId/review`, `DELETE /api/v1/:activityId/review` |

Cadastro escolhe `role: "participant"` ou `role: "institution"`. Apenas instituições autenticadas podem criar, editar ou excluir atividades, e cada instituição só altera as próprias. Participantes gerenciam suas inscrições, avaliações e interesses.

A listagem de atividades aceita `page`, `limit` (máximo 100), `category`, `type`, `search`, `dateFrom`, `dateTo` e `ownerId`. Exemplos de `type`: `Atividades`, `Instituições`, `Parques`. Uma inscrição repetida é reativada em vez de duplicada. O limite opcional de vagas é verificado sob bloqueio transacional.

## Exemplos

Cadastro de participante:

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "Marrony Oliveira",
  "email": "marrony@example.com",
  "password": "uma-senha-forte",
  "role": "participant",
  "phone": "+55 11 99999-9999"
}
```

Criação de atividade (token institucional):

```http
POST /api/v1/activities
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Treino de basquete",
  "category": "basquete",
  "date": "2026-12-10",
  "time": "19:00 – 20:30",
  "address": "Rua Amazonas, 18",
  "description": "Treino aberto para iniciantes",
  "capacity": 24
}
```

Formato de sucesso: `{ "data": ... }`. Listagens incluem `data` e `pagination`. Erros usam `{ "error": { "code": "...", "message": "..." } }`. Validação retorna HTTP 422; não autenticado 401; sem permissão 403; recurso ausente 404; conflito 409.

## Recuperação de senha

A API persiste tokens de uso único com validade de 30 minutos, invalida tokens anteriores e envia o link via SMTP. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` e `PASSWORD_RESET_URL` no `.env`; em produção essa configuração é obrigatória. Aponte `PASSWORD_RESET_URL` para a rota web `/forgot-password` do app. A tela lê `token` da URL e chama `POST /api/v1/auth/reset-password`. O endpoint não revela se um e-mail existe nem devolve o token na resposta. Sem SMTP, a API em desenvolvimento responde `503 PASSWORD_RESET_UNAVAILABLE`.

`GET /api/v1/activities` e `GET /api/v1/activities/:id` incluem `participants`, `reviewCount` e `averageRating`. Avaliações podem ser listadas de forma paginada em `GET /api/v1/:activityId/reviews`. O painel institucional calcula contagens a partir dos registros persistidos, sem depender de métricas demonstrativas do cliente.

## Correspondência com o protótipo

As propriedades cobrem os dados visíveis em `src/data/mock.ts`, incluindo categoria, instituição, tipo, data, horário, endereço, agenda, coordenadas, participantes e descrição. `imageUrl` é uma URL opcional: os assets locais do Expo podem continuar sendo resolvidos no cliente pelo próximo dev. O endpoint de perfil armazena interesses e preferências; inscrições e avaliações passam a ser registros no servidor.
