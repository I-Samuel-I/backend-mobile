# APIs de restaurantes e itens do cardápio

As quatro rotas, com oito operações HTTP, e os três módulos auxiliares foram reaproveitados do projeto ComeAi-Final. Foram preservadas as validações, consultas Prisma, relação entre restaurante e item e tradução de erros do banco.

## Arquivos

| Arquivo | Responsabilidade |
| --- | --- |
| `src/app/api/restaurantes/route.ts` | GET de restaurantes e POST de cadastro |
| `src/app/api/restaurantes/[restauranteId]/route.ts` | PATCH e DELETE de restaurante |
| `src/app/api/restaurantes/[restauranteId]/itens/route.ts` | GET do restaurante com cardápio e POST de item |
| `src/app/api/restaurantes/[restauranteId]/itens/[id]/route.ts` | PATCH e DELETE de item vinculado ao restaurante |
| `src/lib/http.ts` | Respostas de erro, leitura de IDs e validação do JSON |
| `src/lib/prisma.ts` | Cliente Prisma compartilhado |
| `src/lib/validacao.ts` | Schemas de cadastro e atualização |
| `prisma/schema.prisma` | Modelos, índice e relação com exclusão restrita |
| `prisma/migrations/20261129201847_init/migration.sql` | Migração original |
| `prisma/seed.ts` | Quatro restaurantes e três pizzas iniciais |

A única alteração nos modelos originais foi o caminho de saída do cliente gerado, para `src/generated/prisma`. Clientes e endereços foram acrescentados em outra migração. O seed usa `src/lib/ambiente.ts` para carregar a mesma configuração de ambiente da CLI.

## Regras

- IDs devem ser inteiros positivos dentro do limite PostgreSQL; inválidos retornam 400.
- Campos desconhecidos, PATCH vazio, JSON inválido e preços negativos ou fracionários retornam 400.
- Restaurante ou item inexistente retorna 404.
- Editar ou excluir item pelo ID de outro restaurante retorna 404.
- Restaurante com itens não pode ser excluído: retorna 409. O banco aplica `onDelete: Restrict`.
- Cadastro retorna 201; exclusão bem-sucedida retorna 204 sem corpo.
- Preços são inteiros em centavos.

## Exemplos

`POST /api/restaurantes`:

```json
{
  "nome": "Meu restaurante",
  "descricao": "Comida caseira",
  "endereco": "Rua Exemplo, 123",
  "aberto": true,
  "taxaEntregaCentavos": 500,
  "entregaMinutos": "25–40 min"
}
```

Use o ID retornado em `POST /api/restaurantes/:restauranteId/itens`:

```json
{
  "nome": "Pizza de Calabresa",
  "descricao": "Molho, mussarela e calabresa",
  "categoria": "Pizzas tradicionais",
  "precoCentavos": 3890,
  "disponivel": true
}
```

`GET /api/restaurantes/:restauranteId/itens` retorna `{ restaurante, itens }`. Os erros usam `{ erro, detalhes? }`.

Importe `postman/ComeAi.postman_collection.json` para apresentar os oito endpoints deste grupo nas requisições 01 a 08. Com o servidor em execução, `npm run test:crud` testa essas operações e os casos de erro com registros temporários próprios.