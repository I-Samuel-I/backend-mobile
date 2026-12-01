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

test("API está disponível e informa a fonte dos dados", async () => {
  const response = await get("/api/health");
  assert.equal(response.status, 200);
  const { data } = await response.json();
  assert.equal(data.status, "ok");
  assert.ok(["mock", "database"].includes(data.dataSource));
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("catálogo mantém os quatro restaurantes do mobile", async () => {
  const response = await get("/api/restaurantes");
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.ok(data.length >= 4);
  assert.equal(data.find((item) => item.id === pizzaId).nome, "Pizzaria do Zé");
});

test("rotas antigas em inglês foram removidas", async () => {
  for (const path of ["/api/restaurants", `/api/restaurants/${pizzaId}`, `/api/restaurants/${pizzaId}/menu`]) {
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

test("perfil de exemplo é identificado como demonstração", async () => {
  const response = await get("/api/demo/profile");
  assert.equal(response.status, 200);
  const { data } = await response.json();
  assert.equal(data.demo, true);
  assert.equal(data.profile.name, "João Victor Silva");
});

test("login valida JSON e credenciais antes da integração", async () => {
  const post = (body) => fetch(new URL("/api/auth/login", base), {
    method: "POST", headers: { "Content-Type": "application/json" }, body,
  });
  const invalidJson = await post("{");
  assert.equal(invalidJson.status, 400);
  assert.equal((await invalidJson.json()).error.code, "INVALID_JSON");
  const invalidInput = await post(JSON.stringify({ email: "invalido", password: "" }));
  assert.equal(invalidInput.status, 400);
  assert.equal((await invalidInput.json()).error.code, "VALIDATION_ERROR");
  const valid = await post(JSON.stringify({ email: "teste@exemplo.com", password: "senha-teste" }));
  assert.equal(valid.status, 501);
  assert.equal((await valid.json()).error.code, "AUTH_NOT_CONFIGURED");
  assert.equal(valid.headers.get("set-cookie"), null);
});

test("telas principais e imagens estão disponíveis", async () => {
  for (const path of ["/", "/login", "/home", "/perfil", "/register", "/restaurante", `/restaurante/${burgerId}`, "/assets/LogoSemBG.png", "/assets/pizzaria/calabresa.png"]) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    await response.arrayBuffer();
  }
  const missing = await get("/restaurante/inexistente");
  assert.equal(missing.status, 404);
});
