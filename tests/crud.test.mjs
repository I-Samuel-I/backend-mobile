import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";

function request(path, method = "GET", data) {
  return fetch(new URL(`/api/restaurantes${path}`, base), {
    method,
    headers: { "Content-Type": "application/json" },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    signal: AbortSignal.timeout(15_000),
  });
}

// Cria registros próprios e remove somente esses IDs, inclusive após falhas.
test("oito endpoints do colega com PostgreSQL real", async (t) => {
  let restaurantId;
  let itemId;
  let otherRestaurantId;
  const marker = `Teste integração ${randomUUID()}`;

  t.after(async () => {
    if (itemId && restaurantId) await request(`/${restaurantId}/itens/${itemId}`, "DELETE");
    if (restaurantId) await request(`/${restaurantId}`, "DELETE");
  });

  await t.test("GET lista restaurantes com o contrato original, sem envelope", async () => {
    const response = await request("");
    assert.equal(response.status, 200);
    const restaurants = await response.json();
    assert.ok(Array.isArray(restaurants));
    assert.ok(restaurants.some((item) => item.imagem === "pizzaria-do-ze"));
    otherRestaurantId = restaurants[0].id;
    assert.equal(response.headers.get("access-control-allow-origin"), "*");
  });

  await t.test("POST cria restaurante com padrões e ID numérico", async () => {
    const response = await request("", "POST", { nome: marker, descricao: "Restaurante temporário do teste", imagem: "burger-real" });
    assert.equal(response.status, 201);
    const restaurant = await response.json();
    restaurantId = restaurant.id;
    assert.equal(typeof restaurantId, "number");
    assert.equal(restaurant.nome, marker);
    assert.equal(restaurant.aberto, true);
    assert.equal(restaurant.taxaEntregaCentavos, 0);
  });
  assert.ok(restaurantId, "O cadastro é necessário para os próximos testes.");

  await t.test("PATCH atualiza restaurante e persiste no banco", async () => {
    const response = await request(`/${restaurantId}`, "PATCH", { endereco: "Rua do Teste, 123", aberto: false, taxaEntregaCentavos: 250 });
    assert.equal(response.status, 200);
    const restaurant = await response.json();
    assert.equal(restaurant.aberto, false);
    assert.equal(restaurant.taxaEntregaCentavos, 250);
    const listed = await (await request("")).json();
    assert.equal(listed.find((item) => item.id === restaurantId).endereco, "Rua do Teste, 123");
  });

  await t.test("GET cardápio retorna restaurante e lista de itens", async () => {
    const response = await request(`/${restaurantId}/itens`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.restaurante.id, restaurantId);
    assert.deepEqual(body.itens, []);
  });

  await t.test("POST cadastra item com preço em centavos", async () => {
    const response = await request(`/${restaurantId}/itens`, "POST", { nome: "Item temporário", categoria: "Categoria do colega", precoCentavos: 1234, imagem: "calabresa" });
    assert.equal(response.status, 201);
    const item = await response.json();
    itemId = item.id;
    assert.equal(item.restauranteId, restaurantId);
    assert.equal(item.precoCentavos, 1234);
    assert.equal(item.disponivel, true);
  });
  assert.ok(itemId, "O item é necessário para os próximos testes.");

  await t.test("GET inclui o item na ordem e categoria cadastradas", async () => {
    const body = await (await request(`/${restaurantId}/itens`)).json();
    assert.equal(body.itens.length, 1);
    assert.equal(body.itens[0].id, itemId);
    assert.equal(body.itens[0].categoria, "Categoria do colega");
  });

  await t.test("PATCH atualiza item e preserva a disponibilidade", async () => {
    const response = await request(`/${restaurantId}/itens/${itemId}`, "PATCH", { precoCentavos: 1599, disponivel: false });
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.precoCentavos, 1599);
    assert.equal(body.disponivel, false);
  });

  await t.test("a interface Next lê as alterações do mesmo banco", async () => {
    const response = await request(`/${restaurantId}/itens`);
    assert.equal(response.status, 200);
    const { restaurante, itens } = await response.json();
    assert.equal(restaurante.aberto, false);
    assert.equal(restaurante.endereco, "Rua do Teste, 123");
    assert.equal(itens[0].precoCentavos, 1599);
    assert.equal(itens[0].disponivel, false);
    assert.equal(itens[0].categoria, "Categoria do colega");
    const page = await fetch(new URL(`/restaurante/${restaurantId}`, base));
    assert.equal(page.status, 200);
    const html = await page.text();
    assert.ok(html.includes("Indisponível"));
    assert.ok(html.includes("Fechado"));
    assert.ok(html.includes("Categoria do colega"));
  });

  await t.test("preços negativos ou fracionários e campos desconhecidos retornam 400", async () => {
    for (const precoCentavos of [-1, 12.5]) {
      const response = await request(`/${restaurantId}/itens`, "POST", { nome: "Inválido", categoria: "Teste", precoCentavos });
      assert.equal(response.status, 400);
      assert.equal((await response.json()).erro, "Dados inválidos.");
    }
    assert.equal((await request(`/${restaurantId}`, "PATCH", {})).status, 400);
    assert.equal((await request(`/${restaurantId}`, "PATCH", { campoInventado: true })).status, 400);
  });

  await t.test("item de outro restaurante retorna 404 ao editar ou excluir", async () => {
    assert.equal((await request(`/${otherRestaurantId}/itens/${itemId}`, "PATCH", { nome: "Não alterar" })).status, 404);
    assert.equal((await request(`/${otherRestaurantId}/itens/${itemId}`, "DELETE")).status, 404);
    const body = await (await request(`/${restaurantId}/itens`)).json();
    assert.equal(body.itens[0].nome, "Item temporário");
  });

  await t.test("DELETE impede excluir restaurante com itens (409)", async () => {
    const response = await request(`/${restaurantId}`, "DELETE");
    assert.equal(response.status, 409);
    assert.match((await response.json()).erro, /Exclua os itens/);
  });

  await t.test("IDs inválidos e JSON malformado retornam 400", async () => {
    for (const id of ["0", "-1", "abc", "2147483648", "01"]) {
      assert.equal((await request(`/${id}`, "DELETE")).status, 400);
    }
    const response = await fetch(new URL("/api/restaurantes", base), { method: "POST", headers: { "Content-Type": "application/json" }, body: "{" });
    assert.equal(response.status, 400);
  });

  await t.test("DELETE remove o item e retorna 204 sem corpo", async () => {
    const response = await request(`/${restaurantId}/itens/${itemId}`, "DELETE");
    assert.equal(response.status, 204);
    assert.equal(await response.text(), "");
    assert.equal((await request(`/${restaurantId}/itens/${itemId}`, "PATCH", { nome: "Ausente" })).status, 404);
  });

  await t.test("DELETE remove restaurante vazio e retorna 204", async () => {
    assert.equal((await request(`/${restaurantId}`, "DELETE")).status, 204);
    assert.equal((await request(`/${restaurantId}/itens`)).status, 404);
    assert.equal((await request(`/${restaurantId}`, "PATCH", { nome: "Ausente" })).status, 404);
  });

  await t.test("POST de item em restaurante excluído retorna 404", async () => {
    const response = await request(`/${restaurantId}/itens`, "POST", { nome: "Órfão", categoria: "Teste", precoCentavos: 100 });
    assert.equal(response.status, 404);
  });
});
