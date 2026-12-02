import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";

function request(path, method = "GET", data) {
  return fetch(new URL(`/api${path}`, base), {
    method,
    headers: { "Content-Type": "application/json" },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    signal: AbortSignal.timeout(15_000),
  });
}

test("pedidos e rastreamento preservam a lógica recebida", async (t) => {
  const clienteTeste = `teste-pedidos-${randomUUID()}`;
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  let pedido;
  let cancelado;
  const body = {
    cliente_id: clienteTeste,
    restaurante_id: "pizzaria-do-ze",
    endereco_id: "endereco-da-demonstracao",
    forma_pagamento: "pix",
    cupom_codigo: "comeai5",
    subtotal: 0,
    total: 0,
    itens: [
      { item_cardapio_id: "calabresa", quantidade: 2, preco_unitario: 0, observacao: " Sem cebola " },
      { item_cardapio_id: "coca-cola-lata", quantidade: 1 },
    ],
  };

  // O código recebido não expõe DELETE de pedido. Limpa somente a marca única
  // desta execução; as relações do próprio schema removem os filhos em cascata.
  t.after(async () => {
    try {
      await pool.query('DELETE FROM "pedidos" WHERE "cliente_id" = $1', [clienteTeste]);
    } finally { await pool.end(); }
  });

  await t.test("POST calcula valores no servidor e cria itens, rastreamento e evento", async () => {
    const response = await request("/pedidos", "POST", body);
    assert.equal(response.status, 201);
    pedido = await response.json();
    assert.equal(pedido.subtotal, 95.8);
    assert.equal(pedido.taxa_entrega, 5);
    assert.equal(pedido.desconto, 5);
    assert.equal(pedido.total, 95.8);
    assert.equal(pedido.cupom_codigo, "COMEAI5");
    assert.equal(pedido.status, "confirmado");
    assert.match(pedido.numero_pedido, /^#\d{4}$/);
    assert.match(pedido.codigo_entrega, /^\d{4}$/);
    assert.equal(pedido.itens.length, 2);
    assert.equal(pedido.itens.find((item) => item.item_cardapio_id === "calabresa").preco_unitario, 44.9);
    assert.equal(pedido.itens.find((item) => item.item_cardapio_id === "calabresa").observacao, "Sem cebola");
    assert.equal(pedido.rastreamento.progresso_percentual, 25);
    assert.equal(pedido.rastreamento.eventos.length, 1);
    assert.match(pedido.rastreamento.previsao_entrega, /^\d{2}:\d{2} - \d{2}:\d{2}$/);
  });
  assert.ok(pedido?.id, "O cadastro é necessário para os próximos testes.");

  await t.test("nomes herdados de objetos não são aceitos como etapas", async () => {
    for (const status of ["constructor", "__proto__", "toString"]) {
      assert.equal((await request(`/pedidos/${pedido.id}`, "PATCH", { status })).status, 400);
      assert.equal((await request(`/rastreamento/${pedido.id}`, "PATCH", { status })).status, 400);
    }
  });

  await t.test("GET lista e filtra por cliente e status", async () => {
    const response = await request(`/pedidos?cliente_id=${encodeURIComponent(clienteTeste)}&status=confirmado`);
    assert.equal(response.status, 200);
    const lista = await response.json();
    assert.equal(lista.total_registros, 1);
    assert.equal(lista.pedidos[0].id, pedido.id);
    assert.equal(lista.pedidos[0].itens.length, 2);
    const vazio = await (await request(`/pedidos?cliente_id=${encodeURIComponent(clienteTeste)}&status=entregue`)).json();
    assert.equal(vazio.total_registros, 0);
  });

  await t.test("GET consulta por ID e por número de pedido codificado na URL", async () => {
    for (const id of [pedido.id, encodeURIComponent(pedido.numero_pedido)]) {
      const response = await request(`/pedidos/${id}`);
      assert.equal(response.status, 200);
      assert.equal((await response.json()).id, pedido.id);
    }
  });

  await t.test("os dois GETs de rastreamento retornam o mesmo acompanhamento", async () => {
    const principal = await (await request(`/pedidos/${pedido.id}/rastreamento`)).json();
    const alias = await (await request(`/rastreamento/${pedido.id}`)).json();
    assert.deepEqual(principal, alias);
    assert.equal(principal.pedido_id, pedido.id);
    assert.equal(principal.etapas.length, 4);
    assert.equal(principal.resumo_itens.length, 2);
    assert.equal(principal.total, 95.8);
    assert.equal(principal.origem_nome, "Pizzaria do Zé");
  });

  await t.test("PATCH permite alterar pagamento somente enquanto confirmado", async () => {
    const response = await request(`/pedidos/${pedido.id}`, "PATCH", { forma_pagamento: " CARTAO " });
    assert.equal(response.status, 200);
    const atualizado = await response.json();
    assert.equal(atualizado.forma_pagamento, "cartao");
    assert.equal(atualizado.rastreamento.eventos.length, 1);
  });

  await t.test("PATCH de pedido atualiza etapa e histórico juntos", async () => {
    const response = await request(`/pedidos/${pedido.id}`, "PATCH", { status: "preparando" });
    assert.equal(response.status, 200);
    const atualizado = await response.json();
    assert.equal(atualizado.status, "preparando");
    assert.equal(atualizado.rastreamento.status_atual, "preparando");
    assert.equal(atualizado.rastreamento.progresso_percentual, 50);
    assert.equal(atualizado.rastreamento.eventos.length, 2);
    assert.equal((await request(`/pedidos/${pedido.id}`, "PATCH", { forma_pagamento: "pix" })).status, 400);
  });

  await t.test("repetir a mesma etapa não duplica eventos; regressão é rejeitada", async () => {
    const response = await request(`/pedidos/${pedido.id}`, "PATCH", { status: "preparando" });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).rastreamento.eventos.length, 2);
    assert.equal((await request(`/pedidos/${pedido.id}`, "PATCH", { status: "confirmado" })).status, 400);
    assert.equal((await request(`/rastreamento/${pedido.id}`, "PATCH", { status: "confirmado" })).status, 400);
  });

  await t.test("PATCH principal altera localização e previsão sem criar etapa", async () => {
    const response = await request(`/pedidos/${pedido.id}/rastreamento`, "PATCH", {
      localizacao_texto: " Rua do Teste ", pontualidade: "No horário", previsao_entrega: "12:00 - 12:15", tempo_restante: "~15 min",
    });
    assert.equal(response.status, 200);
    const atualizado = await response.json();
    assert.equal(atualizado.localizacao_texto, "Rua do Teste");
    assert.equal(atualizado.previsao_entrega, "12:00 - 12:15");
    assert.equal(atualizado.eventos.length, 2);
  });

  await t.test("PATCH alternativo sincroniza pedido, rastreamento e terceiro evento", async () => {
    const response = await request(`/rastreamento/${pedido.id}`, "PATCH", { status: "em_rota", eta_entregador_texto: "5 min" });
    assert.equal(response.status, 200);
    const atualizado = await response.json();
    assert.equal(atualizado.status_atual, "em_rota");
    assert.equal(atualizado.progresso_percentual, 75);
    assert.equal(atualizado.eta_entregador_texto, "5 min");
    assert.equal(atualizado.eventos.length, 3);
    assert.equal((await (await request(`/pedidos/${pedido.id}`)).json()).status, "em_rota");
    assert.equal((await request(`/pedidos/${pedido.id}`, "PATCH", { status: "cancelado" })).status, 400);
  });

  await t.test("entrega chega a 100% e bloqueia alteração do pedido e regressão", async () => {
    const response = await request(`/rastreamento/${pedido.id}`, "PATCH", { status: "entregue" });
    assert.equal(response.status, 200);
    const atualizado = await response.json();
    assert.equal(atualizado.progresso_percentual, 100);
    assert.ok(atualizado.etapas.every((etapa) => etapa.concluida));
    assert.equal(atualizado.eventos.length, 4);
    assert.equal((await request(`/pedidos/${pedido.id}`, "PATCH", { status: "preparando" })).status, 400);
    assert.equal((await request(`/rastreamento/${pedido.id}`, "PATCH", { status: "em_rota" })).status, 400);
  });

  await t.test("cancelamento antes da saída atualiza pedido e rastreamento", async () => {
    const response = await request("/pedidos", "POST", {
      ...body, cupom_codigo: "COMEAI10", itens: [{ item_cardapio_id: "item-fora-da-referencia", quantidade: 1 }],
    });
    assert.equal(response.status, 201);
    cancelado = await response.json();
    assert.equal(cancelado.subtotal, 30);
    assert.equal(cancelado.total, 25);
    const atualizado = await request(`/pedidos/${cancelado.id}`, "PATCH", { status: "cancelado" });
    assert.equal(atualizado.status, 200);
    const dados = await atualizado.json();
    assert.equal(dados.status, "cancelado");
    assert.equal(dados.rastreamento.status_atual, "cancelado");
    assert.equal(dados.rastreamento.eventos.length, 2);
    assert.equal((await request(`/pedidos/${cancelado.id}`, "PATCH", { forma_pagamento: "pix" })).status, 400);
    assert.equal((await request(`/rastreamento/${cancelado.id}`, "PATCH", { localizacao_texto: "Não alterar" })).status, 400);
  });

  await t.test("referências herdadas usam o mesmo fallback de outras chaves desconhecidas", async () => {
    const response = await request("/pedidos", "POST", {
      ...body, restaurante_id: "constructor", cupom_codigo: null,
      itens: [{ item_cardapio_id: "constructor", quantidade: 1 }],
    });
    assert.equal(response.status, 201);
    const criado = await response.json();
    assert.equal(criado.subtotal, 30);
    assert.equal(criado.total, 35);
    assert.equal(criado.rastreamento.origem_nome, "Restaurante #constructor");
  });

  await t.test("cadastro rejeita dados obrigatórios, pagamento, quantidades e cupom inválidos", async () => {
    for (const dados of [
      {}, { ...body, forma_pagamento: "dinheiro" }, { ...body, itens: [] },
      { ...body, itens: [{ item_cardapio_id: "calabresa", quantidade: 0 }] },
      { ...body, itens: [{ item_cardapio_id: "calabresa", quantidade: 1.5 }] },
      { ...body, itens: [{ item_cardapio_id: "calabresa", quantidade: 2147483648 }] },
      { ...body, itens: [{ quantidade: 1 }] }, { ...body, cupom_codigo: "INVALIDO" },
    ]) {
      assert.equal((await request("/pedidos", "POST", dados)).status, 400);
    }
  });

  await t.test("JSON malformado e corpo sem objeto retornam 400", async () => {
    for (const path of ["/pedidos", `/pedidos/${pedido.id}`, `/rastreamento/${pedido.id}`]) {
      const method = path === "/pedidos" ? "POST" : "PATCH";
      const response = await fetch(new URL(`/api${path}`, base), { method, headers: { "Content-Type": "application/json" }, body: "{" });
      assert.equal(response.status, 400);
      assert.equal((await request(path, method, null)).status, 400);
      assert.equal((await request(path, method, [])).status, 400);
    }
  });

  await t.test("campos de atualização e status inválidos são rejeitados", async () => {
    for (const [path, dados] of [
      [`/pedidos/${pedido.id}`, {}], [`/pedidos/${pedido.id}`, { status: "desconhecido" }],
      [`/rastreamento/${pedido.id}`, {}], [`/rastreamento/${pedido.id}`, { status: "cancelado" }],
    ]) assert.equal((await request(path, "PATCH", dados)).status, 400);
  });

  await t.test("identificadores inexistentes retornam 404 nos dois caminhos", async () => {
    for (const path of ["/pedidos/2147483647", "/pedidos/2147483647/rastreamento", "/rastreamento/2147483647", "/pedidos/999999999999999"]) {
      assert.equal((await request(path)).status, 404);
      assert.equal((await request(path, "PATCH", { status: "preparando" })).status, 404);
    }
  });

  await t.test("OPTIONS mantém CORS e DELETE de pedido não é exposto", async () => {
    for (const path of ["/pedidos", `/pedidos/${pedido.id}`, `/pedidos/${pedido.id}/rastreamento`, `/rastreamento/${pedido.id}`]) {
      const response = await request(path, "OPTIONS");
      assert.equal(response.status, 204);
      assert.equal(response.headers.get("access-control-allow-origin"), "*");
    }
    assert.equal((await request(`/pedidos/${pedido.id}`, "DELETE")).status, 405);
  });
});
