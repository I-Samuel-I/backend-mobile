import { getPrisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { jsonResponse, optionsResponse } from "@/lib/cors";
import {
  arredondarMoeda,
  calcularDescontoCupom,
  FORMAS_PAGAMENTO_VALIDAS,
  gerarCodigoEntrega,
  gerarNumeroPedido,
  gerarPrevisaoEntrega,
  MAPA_ETAPAS,
  resolverItemCardapio,
  resolverNomeRestaurante,
  TAXA_ENTREGA_PADRAO,
} from "@/lib/regrasPedido";

export async function OPTIONS() {
  // O navegador pode perguntar quais métodos essa rota aceita antes de chamar a API.
  return optionsResponse();
}

export async function GET(request: Request) {
  try {
    // Esses filtros vêm depois do ? na URL, como ?status=confirmado.
    const { searchParams } = new URL(request.url);
    const statusFiltro = searchParams.get("status");
    const clienteFiltro = searchParams.get("cliente_id");

    // Só adiciono na busca os filtros que foram informados.
    const where: Prisma.PedidoWhereInput = {};
    if (statusFiltro) where.status = statusFiltro;
    if (clienteFiltro) where.cliente_id = String(clienteFiltro);

    // Trago os pedidos mais recentes primeiro, junto com itens e histórico da entrega.
    const pedidos = await getPrisma().pedido.findMany({
      where,
      orderBy: { criado_em: "desc" },
      include: {
        itens: true,
        rastreamento: {
          include: {
            eventos: {
              orderBy: { registrado_em: "asc" },
            },
          },
        },
      },
    });

    return jsonResponse(
      {
        total_registros: pedidos.length,
        pedidos,
      },
      200
    );
  } catch (error) {
    console.error("Erro ao listar pedidos:", error);
    return jsonResponse({ erro: "Erro interno ao listar pedidos." }, 500);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // O corpo precisa ser um objeto, porque vou pegar os campos pelo nome.
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse({ erro: "Envie um objeto JSON válido." }, 400);
    }

    const {
      cliente_id,
      restaurante_id,
      endereco_id,
      itens,
      forma_pagamento,
      cupom_codigo,
      destino_resumo,
      cidade,
    } = body;

    // Esses três campos são obrigatórios para identificar os dados do pedido.
    if (!cliente_id || !restaurante_id || !endereco_id) {
      return jsonResponse(
        {
          erro: "Os campos cliente_id, restaurante_id e endereco_id são obrigatórios.",
        },
        400
      );
    }

    // Aceito só as formas de pagamento que estão definidas nas regras.
    if (!forma_pagamento || !FORMAS_PAGAMENTO_VALIDAS.includes(String(forma_pagamento).toLowerCase())) {
      return jsonResponse(
        {
          erro: `Forma de pagamento inválida. Utilize: ${FORMAS_PAGAMENTO_VALIDAS.join(", ")}.`,
        },
        400
      );
    }

    if (!Array.isArray(itens) || itens.length === 0) {
      return jsonResponse(
        { erro: "O pedido deve conter ao menos um item na lista 'itens'." },
        400
      );
    }

    const itensProcessados = [];
    let subtotalCalculado = 0;

    // Confiro cada item e somo os valores para montar o subtotal do pedido.
    for (let i = 0; i < itens.length; i++) {
      const item = itens[i];
      if (!item || item.item_cardapio_id === undefined || item.item_cardapio_id === null || String(item.item_cardapio_id).trim() === "") {
        return jsonResponse(
          { erro: `O item na posição ${i} precisa informar item_cardapio_id.` },
          400
        );
      }

      // A quantidade precisa ser inteira, positiva e caber no campo do banco.
      const quantidade = Number(item.quantidade);
      if (!Number.isInteger(quantidade) || quantidade <= 0 || quantidade > 2_147_483_647) {
        return jsonResponse(
          { erro: `A quantidade do item "${item.item_cardapio_id}" deve ser um número inteiro maior que zero.` },
          400
        );
      }

      // O preço vem do catálogo de referência em regrasPedido, não do JSON recebido.
      const dadosServidor = resolverItemCardapio(item.item_cardapio_id);
      const subtotalItem = arredondarMoeda(dadosServidor.preco * quantidade);
      subtotalCalculado = arredondarMoeda(subtotalCalculado + subtotalItem);

      itensProcessados.push({
        item_cardapio_id: String(item.item_cardapio_id),
        nome_item: dadosServidor.nome,
        quantidade,
        preco_unitario: dadosServidor.preco,
        subtotal_item: subtotalItem,
        observacao: item.observacao ? String(item.observacao).trim() : null,
      });
    }

    // Sem cupom o desconto é zero; se o código for inválido, paro o cadastro.
    const resultadoCupom = calcularDescontoCupom(cupom_codigo);
    if (!resultadoCupom.valido) {
      return jsonResponse({ erro: resultadoCupom.erro }, 400);
    }

    // Aqui os valores são em reais: subtotal + entrega - desconto, sem ficar negativo.
    const taxaEntrega = TAXA_ENTREGA_PADRAO;
    const desconto = resultadoCupom.desconto;
    const totalCalculado = arredondarMoeda(
      Math.max(0, subtotalCalculado + taxaEntrega - desconto)
    );

    // Se o número sorteado já existir, tento gerar outro antes de salvar.
    let numeroPedido = gerarNumeroPedido();
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      const jaExiste = await getPrisma().pedido.findUnique({
        where: { numero_pedido: numeroPedido },
        select: { id: true },
      });
      if (!jaExiste) break;
      numeroPedido = gerarNumeroPedido();
    }

    const codigoEntrega = gerarCodigoEntrega();
    const etapaInicial = MAPA_ETAPAS.confirmado;
    const nomeRestaurante = resolverNomeRestaurante(restaurante_id);

    // Crio o pedido, os itens e o primeiro registro de rastreamento juntos no banco.
    const pedidoCriado = await getPrisma().pedido.create({
      data: {
        numero_pedido: numeroPedido,
        codigo_entrega: codigoEntrega,
        cliente_id: String(cliente_id),
        restaurante_id: String(restaurante_id),
        endereco_id: String(endereco_id),
        forma_pagamento: String(forma_pagamento).toLowerCase(),
        cupom_codigo: resultadoCupom.codigo,
        subtotal: subtotalCalculado,
        taxa_entrega: taxaEntrega,
        desconto,
        total: totalCalculado,
        status: etapaInicial.status,
        itens: {
          create: itensProcessados,
        },
        rastreamento: {
          create: {
            status_atual: etapaInicial.status,
            status_label: etapaInicial.label,
            pontualidade: "No horário",
            progresso_percentual: etapaInicial.progresso,
            previsao_entrega: gerarPrevisaoEntrega(),
            tempo_restante: etapaInicial.tempoRestantePadrao,
            origem_nome: nomeRestaurante,
            destino_resumo: destino_resumo
              ? String(destino_resumo).trim()
              : "Centro, Apto 102",
            localizacao_texto: etapaInicial.localizacaoPadrao,
            cidade: cidade ? String(cidade).trim() : "Catolé do Rocha - PB",
            eta_entregador_texto: etapaInicial.etaPadrao,
            eventos: {
              create: {
                status: etapaInicial.status,
                titulo: etapaInicial.titulo,
                descricao: etapaInicial.localizacaoPadrao,
              },
            },
          },
        },
      },
      include: {
        itens: true,
        rastreamento: {
          include: {
            eventos: {
              orderBy: { registrado_em: "asc" },
            },
          },
        },
      },
    });

    return jsonResponse(pedidoCriado, 201);
  } catch (error) {
    // JSON mal escrito é erro da requisição, então devolvo 400 em vez de 500.
    if (error instanceof SyntaxError) {
      return jsonResponse({ erro: "Corpo da requisição JSON inválido." }, 400);
    }
    console.error("Erro ao cadastrar pedido:", error);
    return jsonResponse({ erro: "Erro interno ao cadastrar pedido." }, 500);
  }
}
