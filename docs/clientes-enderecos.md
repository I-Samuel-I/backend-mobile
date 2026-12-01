# CRUDs de clientes e endereços de entrega

Estas duas funcionalidades acrescentam oito operações HTTP ao backend. Elas usam o mesmo padrão dos CRUDs de restaurantes e itens: validação Zod, acesso ao PostgreSQL pelo Prisma e tratamento dos erros do banco.

## Onde está cada arquivo

| Arquivo | Responsabilidade |
| --- | --- |
| `prisma/schema.prisma` | Modelos Cliente e Endereco, e-mail único e relação entre cliente e endereços |
| `prisma/migrations/20261201171520_clientes_enderecos/migration.sql` | Tabelas, índice, restrição de e-mail e chave estrangeira |
| `src/lib/validacao.ts` | Validações de cadastro e atualização |
| `src/app/api/clientes/route.ts` | Listar e cadastrar clientes |
| `src/app/api/clientes/[clienteId]/route.ts` | Atualizar e excluir cliente |
| `src/app/api/clientes/[clienteId]/enderecos/route.ts` | Consultar cliente e endereços; cadastrar endereço |
| `src/app/api/clientes/[clienteId]/enderecos/[id]/route.ts` | Atualizar e excluir endereço do cliente indicado |
| `src/lib/prisma.ts` | Conexão Prisma compartilhada |
| `src/lib/http.ts` | IDs, JSON e tradução dos erros Prisma |
| `tests/clientes.test.mjs` | Testes HTTP dos dois CRUDs |

## Endpoints

Base local: `http://localhost:3000`.

| Método | Caminho | Operação |
| --- | --- | --- |
| GET | `/api/clientes` | Listar clientes por ID |
| POST | `/api/clientes` | Cadastrar cliente |
| PATCH | `/api/clientes/:clienteId` | Atualizar os campos enviados |
| DELETE | `/api/clientes/:clienteId` | Excluir cliente sem endereços |
| GET | `/api/clientes/:clienteId/enderecos` | Consultar cliente e seus endereços |
| POST | `/api/clientes/:clienteId/enderecos` | Cadastrar endereço para o cliente |
| PATCH | `/api/clientes/:clienteId/enderecos/:id` | Atualizar endereço desse cliente |
| DELETE | `/api/clientes/:clienteId/enderecos/:id` | Excluir endereço desse cliente |

`GET /api/clientes` retorna um array. A consulta de endereços retorna `{ cliente, enderecos }`. Cadastro retorna 201; atualização retorna 200; exclusão retorna 204 sem corpo. Erros seguem `{ erro, detalhes? }`.

## Exemplos para o Postman

`POST /api/clientes`, em Body → raw → JSON:

```json
{
  "nome": "Maria Exemplo",
  "email": "maria@exemplo.com",
  "telefone": "83998765432"
}
```

Use o ID retornado como `:clienteId` em `POST /api/clientes/:clienteId/enderecos`:

```json
{
  "rua": "Rua das Flores",
  "numero": "123",
  "bairro": "Centro",
  "cidade": "Patos",
  "uf": "PB"
}
```

O `clienteId` vem da URL. No corpo, envie apenas os campos do endereço. Use o ID retornado como `:id` para editar ou excluir esse endereço.

Para atualizar o cliente, envie apenas os campos desejados em `PATCH /api/clientes/:clienteId`:

```json
{
  "telefone": "83999998888"
}
```

Para atualizar um endereço em `PATCH /api/clientes/:clienteId/enderecos/:id`:

```json
{
  "numero": "456"
}
```

## Regras

- Campos obrigatórios e limites ficam em `validacao.ts`; campos desconhecidos são rejeitados.
- PATCH aceita alterações parciais e rejeita corpo vazio.
- JSON ou IDs inválidos retornam 400.
- E-mail repetido no cadastro ou na atualização retorna 409.
- Cliente inexistente retorna 404.
- Endereço inexistente ou vinculado a outro cliente retorna 404.
- A UF é convertida para maiúsculas.
- Cliente com endereços não pode ser excluído: retorna 409. Exclua os endereços antes.

O backend apresenta operações de cadastro de dados, sem autenticação.

## Apresentar e testar

Importe `postman/ComeAi.postman_collection.json`. As requisições 09 a 16 demonstram clientes e endereços, salvando IDs automaticamente e gerando um e-mail novo para cada execução.

Com Next e PostgreSQL em execução:

```powershell
npm run test:clientes
```

Os testes usam e-mails aleatórios e removem somente seus próprios cadastros. `npm test` roda todas as suítes; `npm run test:postman` executa a coleção. Os comandos de instalação e configuração ficam no README.