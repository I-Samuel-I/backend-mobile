# Integração do código do ComeAi-Final

Origem: `D:\NAVEGADOR\ComeAi-Final\ComeAi-Final\api`.
Destino: `D:\faculdade\mobile\comeai-Web`.

As quatro rotas, com oito operações HTTP, e os três módulos auxiliares foram copiados do projeto recebido. A lógica de validação, consultas Prisma, vínculo entre restaurante e item e tradução de erros do banco foi mantida.

| Arquivo recebido | Arquivo integrado | Alteração |
| --- | --- | --- |
| `app/api/restaurantes/route.ts` | `src/app/api/restaurantes/route.ts` | Nenhuma |
| `app/api/restaurantes/[restauranteId]/route.ts` | `src/app/api/restaurantes/[restauranteId]/route.ts` | Nenhuma |
| `app/api/restaurantes/[restauranteId]/itens/route.ts` | `src/app/api/restaurantes/[restauranteId]/itens/route.ts` | Nenhuma |
| `app/api/restaurantes/[restauranteId]/itens/[id]/route.ts` | `src/app/api/restaurantes/[restauranteId]/itens/[id]/route.ts` | Nenhuma |
| `lib/http.ts` | `src/lib/http.ts` | Nenhuma |
| `lib/prisma.ts` | `src/lib/prisma.ts` | Nenhuma |
| `lib/validacao.ts` | `src/lib/validacao.ts` | Nenhuma |
| `prisma/schema.prisma` | `prisma/schema.prisma` | Apenas a saída do cliente para `src/generated/prisma` |
| `prisma/migrations/` | `prisma/migrations/` | Migração original mantida |
| `prisma/seed.ts` | `prisma/seed.ts` | Caminho do módulo Prisma e carregamento de `.env.local` |
| `prisma.config.ts` | `prisma.config.ts` | Carregamento de `.env.local` e `.env` |

Os modelos de banco não foram alterados; por isso não foi criada outra migração. O seed preserva a transação e a verificação de existência por chave de imagem, evitando duplicar os quatro restaurantes e as três pizzas ao ser executado novamente.

O cabeçalho CORS de leitura das rotas `/api/restaurantes` também foi incorporado ao `next.config.ts`, como no projeto recebido. As versões de Prisma, adaptador PostgreSQL, driver `pg` e `dotenv` seguem o `package.json` do colega. Next já estava na mesma versão.

## Ligação com as telas existentes

O schema recebido usa campos em português e IDs numéricos. A interface existente usava campos em inglês e IDs textuais. `src/lib/catalogo.ts` faz apenas a conversão para apresentação, sem renomear colunas ou alterar o contrato das rotas recebidas.

`src/server/repositories/prisma.ts` consulta o mesmo PostgreSQL das rotas originais. Assim, alterações feitas em `/api/restaurantes` aparecem nas telas após recarregá-las. As páginas do Next consultam os serviços diretamente no servidor; a API HTTP de restaurantes e cardápios usa somente os caminhos em português do colega.

As imagens continuam usando as chaves do catálogo recebido, como `pizzaria-do-ze`, `calabresa` e `portuguesa`. Chaves sem imagem local usam o logotipo como alternativa. O valor de `aberto`, a disponibilidade, o endereço, as categorias e os preços vêm do banco. Categorias do cardápio não ficam limitadas às pizzas iniciais.

## Regras preservadas

- IDs positivos dentro do limite de inteiro PostgreSQL; IDs inválidos retornam 400.
- Campos desconhecidos, alteração vazia, JSON inválido e preços negativos ou fracionários retornam 400.
- Restaurante ou item inexistente retorna 404.
- Alterar ou excluir um item pelo ID de outro restaurante retorna 404.
- Restaurante com itens não pode ser excluído: retorna 409, com a relação `onDelete: Restrict` no banco.
- Cadastro retorna 201; exclusão bem-sucedida retorna 204 sem corpo.
- Preços são armazenados como inteiros em centavos.

## Testar com o mesmo contrato

Com o banco e o Next em execução, `npm run test:crud` exercita os oito endpoints e os casos de erro. O teste cadastra um restaurante e um item temporários, usa somente esses IDs em operações de alteração/exclusão e faz limpeza ao terminar.

Exemplo de restaurante para cadastrar pelo Postman, em `POST http://localhost:3000/api/restaurantes`:

```json
{
  "nome": "Meu restaurante",
  "descricao": "Comida caseira",
  "endereco": "Rua Exemplo, 123",
  "aberto": true,
  "taxaEntregaCentavos": 500,
  "entregaMinutos": "25–40 min",
  "imagem": "pizzaria-do-ze"
}
```

Use o `id` retornado para cadastrar um item em `POST /api/restaurantes/ID/itens`:

```json
{
  "nome": "Pizza de Calabresa",
  "descricao": "Molho, mussarela e calabresa",
  "categoria": "Pizzas tradicionais",
  "precoCentavos": 3890,
  "disponivel": true,
  "imagem": "calabresa"
}
```

Essa API segue o escopo do código recebido: catálogo público, sem autenticação. A integração não adiciona contas, pedidos ou pagamentos. Login e perfil de demonstração do projeto web continuam separados do catálogo.
