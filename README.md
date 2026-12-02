# ComeAí — Backend Mobile

API em Next.js com App Router, Prisma 7 e PostgreSQL 17, preparada para apresentação no Postman. São 24 combinações de método e URL: 16 operações dos CRUDs de restaurantes, itens, clientes e endereços, mais oito de pedidos e rastreamento recebidas de outro integrante. Duas das novas rotas são aliases de rastreamento.

## Executar

Requisitos: Node.js 24 ou superior, npm e Docker Desktop em execução.

Na primeira instalação:

```powershell
npm ci
Copy-Item .env.example .env.local
# Defina a mesma senha em POSTGRES_PASSWORD e na DATABASE_URL.
npm run db:up
npm run db:setup
npm run dev
```

Se o `.env.local` já existe e o banco já foi preparado, execute somente:

```powershell
npm run db:up
npm run dev
```

A base da API é `http://localhost:3000/api`. O endereço `/` retorna 404, pois o projeto contém somente endpoints.

O PostgreSQL do Compose fica em `127.0.0.1:55432`, banco `comeai_db`, usuário `comeai`. A senha fica no `.env.local`, ignorado pelo Git. O volume Docker existente é preservado.

`db:setup` aplica as migrações e executa o seed com quatro restaurantes e três pizzas. O seed verifica os registros existentes antes de criar, permitindo executar novamente. Clientes e endereços são cadastrados pela API.

Para produção:

```powershell
npm run build
npm start
```

Para parar o banco, preservando os dados:

```powershell
npm run db:down
```

## Apresentar no Postman

1. Com o Next e o PostgreSQL em execução, importe [postman/ComeAi.postman_collection.json](postman/ComeAi.postman_collection.json) no Postman.
2. A variável da coleção `baseUrl` já contém `http://localhost:3000/api`.
3. Execute as requisições de **01 a 24**, individualmente ou pelo Collection Runner.
4. Os cadastros salvam automaticamente `restauranteId`, `itemId`, `clienteId` e `enderecoId` para as próximas requisições. O e-mail do cliente é gerado a cada apresentação.
5. Nos grupos 01 a 16, as exclusões finais removem os registros criados pela própria sequência. O grupo 17 a 24 termina com o pedido entregue, mantido no histórico, pois não existe DELETE de pedido. Para repetir, comece pelo cadastro de cada grupo.

A coleção verifica os status HTTP e os principais resultados. Para executar o mesmo arquivo pelo terminal, com a API ligada:

```powershell
npm run test:postman
```

Para outra porta:

```powershell
npm run test:postman -- --env-var baseUrl=http://localhost:3001/api
```

## Endpoints

| Método | Caminho | Operação |
| --- | --- | --- |
| GET | `/api/restaurantes` | Listar restaurantes |
| POST | `/api/restaurantes` | Cadastrar restaurante |
| PATCH | `/api/restaurantes/:restauranteId` | Atualizar restaurante |
| DELETE | `/api/restaurantes/:restauranteId` | Excluir restaurante sem itens |
| GET | `/api/restaurantes/:restauranteId/itens` | Consultar restaurante e cardápio |
| POST | `/api/restaurantes/:restauranteId/itens` | Cadastrar item |
| PATCH | `/api/restaurantes/:restauranteId/itens/:id` | Atualizar item |
| DELETE | `/api/restaurantes/:restauranteId/itens/:id` | Excluir item |
| GET | `/api/clientes` | Listar clientes |
| POST | `/api/clientes` | Cadastrar cliente |
| PATCH | `/api/clientes/:clienteId` | Atualizar cliente |
| DELETE | `/api/clientes/:clienteId` | Excluir cliente sem endereços |
| GET | `/api/clientes/:clienteId/enderecos` | Consultar cliente e endereços |
| POST | `/api/clientes/:clienteId/enderecos` | Cadastrar endereço |
| PATCH | `/api/clientes/:clienteId/enderecos/:id` | Atualizar endereço |
| DELETE | `/api/clientes/:clienteId/enderecos/:id` | Excluir endereço |
| GET | `/api/pedidos` | Listar pedidos com filtros por status e cliente |
| POST | `/api/pedidos` | Criar pedido, itens e rastreamento |
| GET | `/api/pedidos/:id` | Consultar pedido |
| PATCH | `/api/pedidos/:id` | Atualizar status/pagamento ou cancelar |
| GET | `/api/pedidos/:id/rastreamento` | Consultar acompanhamento |
| PATCH | `/api/pedidos/:id/rastreamento` | Atualizar acompanhamento |
| GET | `/api/rastreamento/:pedidoId` | Alias da consulta de rastreamento |
| PATCH | `/api/rastreamento/:pedidoId` | Alias da atualização de rastreamento |

Os IDs são números retornados pelo cadastro. Não use números fixos para registros novos.

## Lógica e respostas

Fluxo: `requisição HTTP → rota → validação → Prisma → PostgreSQL → resposta JSON`.

As listagens retornam arrays diretamente. As consultas de filhos retornam `{ restaurante, itens }` ou `{ cliente, enderecos }`. Falhas usam `{ erro, detalhes? }`.

| Status | Significado |
| --- | --- |
| 200 | Consulta ou atualização concluída |
| 201 | Registro criado |
| 204 | Registro excluído, sem corpo na resposta |
| 400 | JSON, ID ou campos inválidos |
| 404 | Registro inexistente ou filho vinculado a outro registro |
| 409 | E-mail repetido ou exclusão de pai com filhos |
| 500 | Falha inesperada |

Restaurante com itens e cliente com endereços não podem ser excluídos antes dos respectivos filhos. Atualização/exclusão de item ou endereço exige o ID do filho e o ID do pai correspondente. PATCH aceita alterações parciais e rejeita corpo vazio. Preços usam inteiros em centavos; a UF é convertida para maiúsculas.

O campo `imagem` armazena uma chave textual opcional do catálogo original. O backend não hospeda arquivos de imagem. A API segue o escopo dos CRUDs, sem autenticação.

Pedidos preservam o contrato recebido: retornam objetos com itens e rastreamento; a listagem usa `{ total_registros, pedidos }`. O rastreamento retorna etapas, eventos, localização, previsão e resumo do pedido. Os valores de pedidos são em **reais**, calculados por catálogo de referência, taxa e cupons do integrante; os itens do CRUD anterior usam **centavos**. Identificadores de cliente/restaurante/endereço/item nos pedidos são referências textuais, sem validação contra os outros CRUDs. Veja os detalhes e as adaptações em [docs/pedidos-rastreamento.md](docs/pedidos-rastreamento.md).

## Arquivos

```text
src/
  app/api/
    restaurantes/             # Restaurantes e itens: oito operações
    clientes/                 # Clientes e endereços: oito operações
    pedidos/                  # Pedidos e rastreamento principal
    rastreamento/             # Dois aliases recebidos
  lib/
    prisma.ts                 # Instância Prisma e conexão PostgreSQL
    validacao.ts              # Schemas Zod para cadastro e atualização
    http.ts                   # IDs, leitura de JSON e erros do banco
    ambiente.ts               # Ambiente do Prisma CLI e do seed
    regrasPedido.ts           # Preços, cupons, etapas e formatação recebidos
    rastreamento.ts           # Busca, histórico e atualização recebidos
    cors.ts                   # JSON e OPTIONS das novas rotas
prisma/
  schema.prisma               # Oito modelos e relacionamentos
  migrations/                 # Histórico SQL
  seed.ts                     # Dados iniciais do catálogo
postman/
  ComeAi.postman_collection.json
```

Os detalhes das rotas originais ficam em [docs/integracao-api.md](docs/integracao-api.md). A explicação dos novos CRUDs fica em [docs/clientes-enderecos.md](docs/clientes-enderecos.md). Pedidos e rastreamento estão explicados em [docs/pedidos-rastreamento.md](docs/pedidos-rastreamento.md).

## Verificar

```powershell
npm run check
npm run build
```

Com a API e o banco em execução:

```powershell
npm test
npm run test:postman
```

Os testes criam e removem somente seus próprios registros temporários. Para usar outra porta nos testes Node, defina `TEST_BASE_URL`, por exemplo `http://localhost:3001`.

O projeto mantém as dependências React exigidas pelo Next.js para seu funcionamento, mesmo contendo apenas Route Handlers.
