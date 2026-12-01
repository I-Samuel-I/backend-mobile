# CRUDs de clientes e endereços de entrega

O projeto tem quatro funcionalidades com CRUD: restaurantes, itens de cardápio, clientes e endereços. São 16 operações HTTP, oito recebidas do colega e oito novas, seguindo o mesmo padrão de Prisma, validação e tratamento de erros.

## Onde está cada arquivo

| Arquivo | Responsabilidade |
| --- | --- |
| `prisma/schema.prisma` | Modelos `Cliente` e `Endereco`, e-mail único e relação entre cliente e endereços |
| `prisma/migrations/20261201171520_clientes_enderecos/migration.sql` | Criação das tabelas, índice, restrição de e-mail e chave estrangeira |
| `src/lib/validacao.ts` | Validações de cadastro e atualização de clientes e endereços |
| `src/app/api/clientes/route.ts` | Listagem e cadastro de clientes |
| `src/app/api/clientes/[clienteId]/route.ts` | Atualização e exclusão de cliente |
| `src/app/api/clientes/[clienteId]/enderecos/route.ts` | Consulta do cliente e seus endereços; cadastro de endereço |
| `src/app/api/clientes/[clienteId]/enderecos/[id]/route.ts` | Atualização e exclusão de endereço do cliente indicado |
| `src/lib/prisma.ts` | Conexão Prisma compartilhada com os CRUDs existentes |
| `src/lib/http.ts` | Leitura de IDs, validação de JSON e tradução dos erros Prisma |
| `tests/clientes.test.mjs` | Testes HTTP das oito operações e de suas regras |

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

`GET /api/clientes` retorna um array diretamente. A consulta de endereços retorna `{ cliente, enderecos }`. Cadastro retorna 201 com o registro criado; atualização retorna 200; exclusão retorna 204 sem corpo. Erros seguem `{ erro, detalhes? }`, como no código recebido.

## Exemplos para o Postman

Cadastre um cliente com `POST /api/clientes`, usando Body → raw → JSON:

```json
{
  "nome": "Maria Exemplo",
  "email": "maria@exemplo.com",
  "telefone": "83998765432"
}
```

Anote o `id` retornado e use-o como `:clienteId`. Para cadastrar endereço em `POST /api/clientes/:clienteId/enderecos`:

```json
{
  "rua": "Rua das Flores",
  "numero": "123",
  "bairro": "Centro",
  "cidade": "Patos",
  "uf": "PB"
}
```

O `clienteId` vem da URL. No corpo, envie apenas os campos do endereço. Use o `id` retornado como `:id` para editar ou excluir esse endereço.

Exemplo de atualização de cliente, em `PATCH /api/clientes/:clienteId`:

```json
{
  "telefone": "83999998888"
}
```

Exemplo de atualização de endereço, em `PATCH /api/clientes/:clienteId/enderecos/:id`:

```json
{
  "numero": "456"
}
```

## Regras

- Campos obrigatórios e limites ficam em `validacao.ts`; campos desconhecidos são rejeitados.
- PATCH permite alterar parte dos campos, mas rejeita corpo vazio.
- JSON ou IDs inválidos retornam 400.
- E-mail repetido no cadastro ou na atualização retorna 409.
- Cliente inexistente retorna 404.
- Endereço inexistente ou pertencente a outro cliente retorna 404.
- A UF é convertida para maiúsculas.
- Cliente com endereços não pode ser excluído: retorna 409. Exclua os endereços antes.

Os cadastros são operações de dados, separadas da autenticação. As telas de login e perfil continuam demonstrativas, e não foram criadas telas novas para esses CRUDs.

## Preparar e testar

Em um checkout novo, configure `.env.local` seguindo o README e execute:

```powershell
npm ci
npm run db:up
npm run db:setup
npm run dev
```

`db:setup` aplica as migrações de todas as tabelas e o seed de restaurantes/cardápio. Os clientes e endereços são cadastrados pela API.

Com Next e PostgreSQL em execução, rode em outro terminal:

```powershell
npm run test:clientes
```

Para rodar todas as suítes, use `npm test`. Para outra porta, defina `TEST_BASE_URL`. Os testes de clientes criam cadastros próprios com e-mails aleatórios e removem somente esses registros ao terminar.
