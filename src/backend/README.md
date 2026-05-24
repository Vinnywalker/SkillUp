# Backend SkillUp

Este backend usa Express para expor a API, Prisma para acessar o banco PostgreSQL, bcrypt para senha e JWT para login.

## Como pensar na estrutura

- `server.js`: liga o servidor na porta configurada.
- `app.js`: registra middlewares e rotas.
- `routes/`: define as URLs da API.
- `controllers/`: recebe a requisicao e devolve a resposta.
- `services/`: guarda regras de negocio e conversa com o banco.
- `prisma/schema.prisma`: descreve as tabelas do banco.

## Primeiro uso

1. Configure o `.env` com uma URL real do PostgreSQL.

```env
DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/plataforma_equipes"
JWT_SECRET="troque-por-uma-chave-grande"
PORT=3001
CORS_ORIGIN="http://localhost:3000"
```

2. Crie o banco `plataforma_equipes` no PostgreSQL.

3. Rode a migration:

```bash
npm run prisma:migrate -- --name init
```

4. Crie o usuario inicial:

```bash
npm run seed
```

O seed cria o login inicial:

```txt
usuario: admin
senha: admin123
```

## Rotas principais

- `GET /health`: testa se o servidor esta online.
- `POST /auth/login`: autentica e retorna um token.
- `GET /cargos`: lista cargos.
- `POST /cargos`: cria cargo.
- `PUT /cargos/:id`: atualiza cargo.
- `DELETE /cargos/:id`: remove cargo.
- `PATCH /cargos/:id/desatribuir`: remove um colaborador do cargo.
- `GET /colaboradores`: lista colaboradores.
- `POST /colaboradores`: cria colaborador.
- `PUT /colaboradores/:id`: atualiza colaborador.
- `DELETE /colaboradores/:id`: remove colaborador.
- `GET /logs`: lista movimentacoes.
- `GET /painel`: retorna metricas do painel.

As rotas de dados precisam do header:

```txt
Authorization: Bearer SEU_TOKEN
```
