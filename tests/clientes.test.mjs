import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const enderecoExemplo = { rua: "Rua do Teste", numero: "123", bairro: "Centro", cidade: "Patos", uf: "pb" };

function request(path, method = "GET", data) {
  return fetch(new URL(`/api/clientes${path}`, base), {
    method,
    headers: { "Content-Type": "application/json" },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    signal: AbortSignal.timeout(15_000),
  });
}

test("CRUD de clientes e endereços com PostgreSQL real", async (t) => {
  const clientesCriados = [];
  const enderecosCriados = [];
  let clienteId;
  let outroClienteId;
  let enderecoId;
  const email = `teste-${randomUUID()}@exemplo.com`;
  const outroEmail = `teste-${randomUUID()}@exemplo.com`;

  t.after(async () => {
    for (const endereco of enderecosCriados) {
      await request(`/${endereco.clienteId}/enderecos/${endereco.id}`, "DELETE");
    }
    for (const id of clientesCriados) await request(`/${id}`, "DELETE");
  });

  await t.test("POST cadastra clientes e devolve IDs numéricos", async () => {
    for (const valor of [email, outroEmail]) {
      const response = await request("", "POST", { nome: "Cliente temporário do teste", email: valor, telefone: "83998765432" });
      assert.equal(response.status, 201);
      const cliente = await response.json();
      clientesCriados.push(cliente.id);
      assert.equal(typeof cliente.id, "number");
      assert.equal(cliente.email, valor);
    }
    [clienteId, outroClienteId] = clientesCriados;
  });
  assert.ok(clienteId && outroClienteId, "Os cadastros são necessários para os próximos testes.");

  await t.test("GET lista os clientes cadastrados em ordem de ID", async () => {
    const response = await request("");
    assert.equal(response.status, 200);
    const clientes = await response.json();
    assert.ok(Array.isArray(clientes));
    assert.equal(clientes.find((cliente) => cliente.id === clienteId).email, email);
    assert.deepEqual(clientes.map((cliente) => cliente.id), clientes.map((cliente) => cliente.id).sort((a, b) => a - b));
  });

  await t.test("PATCH atualiza parcialmente o cliente e persiste o telefone", async () => {
    const response = await request(`/${clienteId}`, "PATCH", { telefone: "83999998888" });
    assert.equal(response.status, 200);
    const cliente = await response.json();
    assert.equal(cliente.telefone, "83999998888");
    assert.equal(cliente.email, email);
    const clientes = await (await request("")).json();
    assert.equal(clientes.find((item) => item.id === clienteId).telefone, "83999998888");
  });

  await t.test("e-mail repetido retorna 409 no cadastro e na atualização", async () => {
    const cadastro = await request("", "POST", { nome: "Duplicado", email, telefone: "83998765432" });
    assert.equal(cadastro.status, 409);
    assert.match((await cadastro.json()).erro, /e-mail/);
    const atualizacao = await request(`/${outroClienteId}`, "PATCH", { email });
    assert.equal(atualizacao.status, 409);
    const clientes = await (await request("")).json();
    assert.equal(clientes.find((item) => item.id === outroClienteId).email, outroEmail);
  });

  await t.test("GET de endereços retorna cliente com lista inicialmente vazia", async () => {
    const response = await request(`/${clienteId}/enderecos`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.cliente.id, clienteId);
    assert.deepEqual(body.enderecos, []);
  });

  await t.test("POST vincula endereço ao cliente e normaliza a UF", async () => {
    const response = await request(`/${clienteId}/enderecos`, "POST", enderecoExemplo);
    assert.equal(response.status, 201);
    const endereco = await response.json();
    enderecoId = endereco.id;
    enderecosCriados.push({ clienteId, id: enderecoId });
    assert.equal(endereco.clienteId, clienteId);
    assert.equal(endereco.uf, "PB");
  });
  assert.ok(enderecoId, "O endereço é necessário para os próximos testes.");

  await t.test("GET inclui o endereço cadastrado", async () => {
    const body = await (await request(`/${clienteId}/enderecos`)).json();
    assert.equal(body.enderecos.length, 1);
    assert.equal(body.enderecos[0].id, enderecoId);
  });

  await t.test("PATCH altera endereço preservando o vínculo e os demais campos", async () => {
    const response = await request(`/${clienteId}/enderecos/${enderecoId}`, "PATCH", { numero: "456", uf: "pe" });
    assert.equal(response.status, 200);
    const endereco = await response.json();
    assert.equal(endereco.numero, "456");
    assert.equal(endereco.uf, "PE");
    assert.equal(endereco.rua, enderecoExemplo.rua);
    assert.equal(endereco.clienteId, clienteId);
  });

  await t.test("endereço de outro cliente retorna 404 ao editar ou excluir", async () => {
    const path = `/${outroClienteId}/enderecos/${enderecoId}`;
    assert.equal((await request(path, "PATCH", { numero: "Não alterar" })).status, 404);
    assert.equal((await request(path, "DELETE")).status, 404);
    const body = await (await request(`/${clienteId}/enderecos`)).json();
    assert.equal(body.enderecos[0].numero, "456");
  });

  await t.test("DELETE de cliente com endereço retorna 409", async () => {
    const response = await request(`/${clienteId}`, "DELETE");
    assert.equal(response.status, 409);
    assert.match((await response.json()).erro, /endereços/);
  });

  await t.test("dados inválidos, campos desconhecidos e PATCH vazio retornam 400", async () => {
    for (const data of [{ nome: "", email, telefone: "83998765432" }, { nome: "Teste", email: "invalido", telefone: "83998765432" }]) {
      assert.equal((await request("", "POST", data)).status, 400);
    }
    assert.equal((await request(`/${clienteId}`, "PATCH", {})).status, 400);
    assert.equal((await request(`/${clienteId}`, "PATCH", { campoInventado: true })).status, 400);
    assert.equal((await request(`/${clienteId}/enderecos`, "POST", { ...enderecoExemplo, uf: "P" })).status, 400);
    assert.equal((await request(`/${clienteId}/enderecos/${enderecoId}`, "PATCH", {})).status, 400);
    assert.equal((await request(`/${clienteId}/enderecos/${enderecoId}`, "PATCH", { clienteId: outroClienteId })).status, 400);
  });

  await t.test("JSON malformado retorna 400", async () => {
    const response = await fetch(new URL("/api/clientes", base), { method: "POST", headers: { "Content-Type": "application/json" }, body: "{" });
    assert.equal(response.status, 400);
    assert.match((await response.json()).erro, /JSON/);
  });

  await t.test("IDs inválidos retornam 400 antes de consultar o banco", async () => {
    for (const id of ["0", "-1", "abc", "2147483648", "01"]) {
      assert.equal((await request(`/${id}`, "DELETE")).status, 400);
      assert.equal((await request(`/${id}/enderecos`)).status, 400);
      assert.equal((await request(`/${clienteId}/enderecos/${id}`, "DELETE")).status, 400);
    }
  });

  await t.test("cliente inexistente retorna 404 inclusive no cadastro de endereço", async () => {
    const id = 2147483647;
    assert.equal((await request(`/${id}/enderecos`)).status, 404);
    assert.equal((await request(`/${id}/enderecos`, "POST", enderecoExemplo)).status, 404);
    assert.equal((await request(`/${id}`, "PATCH", { nome: "Ausente" })).status, 404);
    assert.equal((await request(`/${id}`, "DELETE")).status, 404);
  });

  await t.test("DELETE remove endereço com 204 e operações posteriores retornam 404", async () => {
    const path = `/${clienteId}/enderecos/${enderecoId}`;
    const response = await request(path, "DELETE");
    assert.equal(response.status, 204);
    assert.equal(await response.text(), "");
    assert.equal((await request(path, "DELETE")).status, 404);
    assert.equal((await request(path, "PATCH", { numero: "Ausente" })).status, 404);
  });

  await t.test("DELETE remove cliente sem endereços e retorna 204 sem corpo", async () => {
    const response = await request(`/${clienteId}`, "DELETE");
    assert.equal(response.status, 204);
    assert.equal(await response.text(), "");
    assert.equal((await request(`/${clienteId}`, "DELETE")).status, 404);
    assert.equal((await request(`/${clienteId}/enderecos`)).status, 404);
  });
});
