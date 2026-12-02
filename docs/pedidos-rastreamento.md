# Pedidos e rastreamento

Integração do backend recebido em `D:\NAVEGADOR\ComeAI-main\ComeAI-main\backend`. O projeto permanece apenas com APIs; telas e serviços do aplicativo mobile recebido não foram copiados.

## Endpoints recebidos

| Método | Caminho | Operação |
| --- | --- | --- |
| GET | `/api/pedidos` | Listar pedidos com filtros opcionais `status` e `cliente_id` |
| POST | `/api/pedidos` | Criar pedido, itens, rastreamento e primeiro evento |
| GET | `/api/pedidos/:id` | Consultar pedido por ID ou número |
| PATCH | `/api/pedidos/:id` | Atualizar status/pagamento ou cancelar |
| GET | `/api/pedidos/:id/rastreamento` | Consultar acompanhamento formatado |
| PATCH | `/api/pedidos/:id/rastreamento` | Atualizar etapa ou informações da entrega |
| GET | `/api/rastreamento/:pedidoId` | Caminho alternativo para consultar rastreamento |
| PATCH | `/api/rastreamento/:pedidoId` | Caminho alternativo para atualizar rastreamento |

São oito combinações de método e URL, incluindo os dois aliases. As duas formas de rastreamento chamam as mesmas funções e alteram os mesmos registros. Os handlers também preservam o método OPTIONS para CORS. Não existe DELETE de pedido ou rastreamento.

## Arquivos

| Origem | Destino |
| --- | --- |
| `app/api/pedidos/route.js` | `src/app/api/pedidos/route.ts` |
| `app/api/pedidos/[id]/route.js` | `src/app/api/pedidos/[id]/route.ts` |
| `app/api/pedidos/[id]/rastreamento/route.js` | `src/app/api/pedidos/[id]/rastreamento/route.ts` |
| `app/api/rastreamento/[pedidoId]/route.js` | `src/app/api/rastreamento/[pedidoId]/route.ts` |
| `lib/regrasPedido.js` | `src/lib/regrasPedido.ts` |
| `lib/rastreamento.js` | `src/lib/rastreamento.ts` |
| `lib/cors.js` | `src/lib/cors.ts` |

A conexão própria do projeto recebido foi substituída pelo `getPrisma()` de `src/lib/prisma.ts`, compartilhado com as APIs existentes. Foram acrescentadas tipagens TypeScript, e os quatro modelos foram incluídos no schema atual. A migração PostgreSQL está em `prisma/migrations/20261202043246_pedidos_rastreamento/migration.sql`; a migração SQLite recebida não foi aplicada ao PostgreSQL.

Adaptações de compatibilidade: IDs/quantidades respeitam o limite de Int do PostgreSQL; corpos JSON sem objeto são rejeitados com 400; a previsão de 30 a 45 minutos usa explicitamente o fuso `America/Fortaleza` para não depender do horário configurado no servidor.

As consultas às tabelas de referência consideram somente as chaves declaradas, evitando interpretar nomes herdados de objetos JavaScript como etapas, itens ou restaurantes. As regras e os valores para as chaves válidas permanecem os mesmos.

## Modelos e fluxo

`Pedido` possui vários `ItemPedido` e um `Rastreamento`. Cada rastreamento possui vários `RastreamentoEvento`. A criação usa escrita aninhada do Prisma para salvar todos juntos. Alterações de etapa usam transação para atualizar pedido, rastreamento e histórico.

Os nomes de campos da origem foram preservados, incluindo `cliente_id`, `restaurante_id`, `endereco_id`, `numero_pedido`, `codigo_entrega`, `preco_unitario` e `status_atual`. As tabelas seguem os nomes `pedidos`, `itens_pedido`, `rastreamentos` e `rastreamento_eventos`.

## Lógica de preços preservada

Pedidos usam valores decimais **em reais**, como na origem. Os CRUDs anteriores de cardápio continuam usando `precoCentavos` inteiro. Não misture as unidades.

O pedido calcula os valores no servidor a partir do catálogo de referência em `regrasPedido.ts`. Nome e preço enviados pelo consumidor não substituem o catálogo. Essa tabela é independente dos registros de `ItemCardapio` do outro CRUD, conforme o código recebido.

| Item/chave | Preço em reais |
| --- | --- |
| `calabresa` ou `1` | 44,90 |
| `portuguesa` ou `2` | 42,00 |
| `quatro-queijos` ou `3` | 45,00 |
| `coca-cola-lata` ou `4` | 6,00 |
| `guarana-lata` ou `5` | 6,00 |
| Chave fora da referência | 30,00, com nome `Item #CHAVE` |

A taxa padrão é R$ 5,00. Cupons aceitos: `COMEAI5` (R$ 5,00), `PRIMEIRACOMPRA` (R$ 6,00) e `COMEAI10` (R$ 10,00). O código do cupom é normalizado para maiúsculas. O total é `max(0, subtotal + taxa - desconto)`, arredondado para duas casas.

Os identificadores de cliente, restaurante, endereço e item são textos no pedido e continuam como referências informadas pelo consumidor; a origem não verifica sua existência nas tabelas dos outros CRUDs. As chaves estrangeiras existem entre pedido, itens do pedido, rastreamento e eventos. Essa distinção foi mantida para preservar o contrato e a lógica recebidos.

## Etapas e regras

| Status | Progresso |
| --- | --- |
| `confirmado` | 25% |
| `preparando` | 50% |
| `em_rota` | 75% |
| `entregue` | 100% |

É permitido avançar etapas; regressão é rejeitada com 400. Uma nova etapa cria evento no histórico. Repetir a mesma etapa não duplica eventos.

Pagamento aceita `pix`, `cartao` ou `entrega` e só pode ser alterado enquanto o pedido está confirmado. O PATCH do pedido rejeita alterações após entrega ou cancelamento. Para cancelar antes da saída, envie `status: "cancelado"` ao PATCH do pedido. Pedido em rota não pode ser cancelado. Rastreamento de pedido cancelado não pode ser atualizado. O PATCH de rastreamento de pedido entregue ainda aceita ajustes nos campos de entrega, mas não permite regressão de etapa, como na origem.

## Exemplo de cadastro

`POST /api/pedidos`:

```json
{
  "cliente_id": "cliente-apresentacao",
  "restaurante_id": "pizzaria-do-ze",
  "endereco_id": "endereco-apresentacao",
  "forma_pagamento": "pix",
  "cupom_codigo": "COMEAI5",
  "destino_resumo": "Rua das Flores, 123",
  "cidade": "Patos - PB",
  "itens": [
    { "item_cardapio_id": "calabresa", "quantidade": 2 },
    { "item_cardapio_id": "coca-cola-lata", "quantidade": 1 }
  ]
}
```

Esse exemplo gera subtotal 95,80, taxa 5,00, desconto 5,00 e total 95,80. A resposta inclui ID, número de pedido, código de entrega, itens e rastreamento inicial. Use o ID retornado nas próximas URLs.

`PATCH /api/pedidos/:id`:

```json
{ "status": "preparando" }
```

`PATCH /api/pedidos/:id/rastreamento` ou `/api/rastreamento/:pedidoId`:

```json
{
  "status": "em_rota",
  "localizacao_texto": "Entregador a caminho",
  "eta_entregador_texto": "5-8 min"
}
```

Para consultar pelo `numero_pedido`, codifique o caractere `#` como `%23` na URL, por exemplo `/api/pedidos/%238492`. Um identificador numérico procura primeiro pelo ID interno; se não encontrar, procura pelo número do pedido.

## Apresentação e testes

As requisições 17 a 24 de `postman/ComeAi.postman_collection.json` apresentam os oito endpoints novos. O cadastro salva `pedidoId` e `numeroPedido` e gera `clientePedido` para filtrar a listagem. A sequência termina com o pedido entregue; ele permanece no histórico, pois a API recebida não possui exclusão.

Com Next e PostgreSQL em execução:

```powershell
npm run test:pedidos
```

Os testes verificam cálculo no servidor, cupons, filtros, busca por número, progresso, histórico, cancelamento, transações, aliases, CORS e erros de entrada. Usam uma marca de cliente aleatória e fazem limpeza direta apenas dos pedidos de teste e seus filhos, sem criar endpoint DELETE.
