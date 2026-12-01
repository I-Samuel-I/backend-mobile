import test, { before } from "node:test";
import assert from "node:assert/strict";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const get = (path) => fetch(new URL(path, base));
let pizzaId;
let burgerId;

before(async () => {
  const response = await get("/api/restaurantes");
  assert.equal(response.status, 200);
  const restaurantes = await response.json();
  pizzaId = restaurantes.find((item) => item.imagem === "pizzaria-do-ze")?.id;
  burgerId = restaurantes.find((item) => item.imagem === "burger-real")?.id;
  assert.ok(pizzaId, "Execute o seed para cadastrar a Pizzaria do Zé.");
  assert.ok(burgerId, "Execute o seed para cadastrar o Burger Real.");
});

test("catálogo mantém os quatro restaurantes do mobile", async () => {
  const response = await get("/api/restaurantes");
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.ok(data.length >= 4);
  assert.equal(data.find((item) => item.id === pizzaId).nome, "Pizzaria do Zé");
});

test("rotas de frontend, demonstração e APIs antigas foram removidas", async () => {
  for (const path of ["/", "/home", "/login", "/perfil", "/register", "/restaurante", "/api/auth/login", "/api/health", "/api/demo/profile", "/api/restaurants", `/api/restaurants/${pizzaId}/menu`]) {
    const response = await get(path);
    assert.equal(response.status, 404, path);
    await response.arrayBuffer();
  }
});

test("detalhe e cardápio preservam os dados e preços", async () => {
  const response = await get(`/api/restaurantes/${pizzaId}/itens`);
  assert.equal(response.status, 200);
  const { restaurante, itens } = await response.json();
  assert.equal(restaurante.nota, 4.8);
  assert.equal(itens.length, 3);
  assert.deepEqual(itens.map((item) => item.precoCentavos), [3890, 4200, 4500]);
});

test("restaurante sem cardápio retorna lista vazia, sem copiar as pizzas", async () => {
  const response = await get(`/api/restaurantes/${burgerId}/itens`);
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).itens, []);
});

test("ID inexistente retorna 404 e ID inválido retorna 400", async () => {
  const inexistente = await get("/api/restaurantes/2147483647/itens");
  assert.equal(inexistente.status, 404);
  assert.equal((await inexistente.json()).erro, "Restaurante não encontrado.");
  const invalido = await get("/api/restaurantes/inexistente/itens");
  assert.equal(invalido.status, 400);
  assert.equal((await invalido.json()).erro, "ID de restaurante inválido.");
});
