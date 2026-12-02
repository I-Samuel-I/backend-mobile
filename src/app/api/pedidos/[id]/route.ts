import { getPrisma } from "@/lib/prisma";
import { jsonResponse, optionsResponse } from "@/lib/cors";
import { buscarPedidoPorIdentificador } from "@/lib/rastreamento";
import {
  FORMAS_PAGAMENTO_VALIDAS,
  MAPA_ETAPAS,
  type AtualizacaoPedido,
  type AtualizacaoRastreamento,
  type EventoRastreamento,
} from "@/lib/regrasPedido";

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const pedido = await buscarPedidoPorIdentificador(id);

    if (!pedido) {
      return jsonResponse({ erro: "Pedido não encontrado." }, 404);
    }

    return jsonResponse(pedido, 200);
  } catch (error) {
    console.error("Erro ao buscar pedido:", error);
    return jsonResponse({ erro: "Erro interno ao buscar pedido." }, 500);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse({ erro: "Envie um objeto JSON válido." }, 400);
    }
    const pedido = await buscarPedidoPorIdentificador(id);

    if (!pedido) {
      return jsonResponse({ erro: "Pedido não encontrado." }, 404);
    }

    const { status, forma_pagamento } = body;

    if (status === undefined && forma_pagamento === undefined) {
      return jsonResponse(
        { erro: "Informe 'status' ou 'forma_pagamento' para atualizar o pedido." },
        400
      );
    }

    if (pedido.status === "cancelado") {
      return jsonResponse(
        { erro: "Este pedido já está cancelado e não pode ser alterado." },
        400
      );
    }

    if (pedido.status === "entregue") {
      return jsonResponse(
        { erro: "Este pedido já foi entregue e não pode ser alterado." },
        400
      );
    }

    const dadosPedido: AtualizacaoPedido = {};
    let dadosRastreamento: AtualizacaoRastreamento | null = null;
    let eventoNovo: EventoRastreamento | null = null;

    if (forma_pagamento !== undefined) {
      const formaNormalizada = String(forma_pagamento).trim().toLowerCase();
      if (!FORMAS_PAGAMENTO_VALIDAS.includes(formaNormalizada)) {
        return jsonResponse(
          {
            erro: `Forma de pagamento inválida. Utilize: ${FORMAS_PAGAMENTO_VALIDAS.join(", ")}.`,
          },
          400
        );
      }
      if (pedido.status !== "confirmado") {
        return jsonResponse(
          {
            erro: "A forma de pagamento só pode ser alterada enquanto o pedido está no status 'confirmado'.",
          },
          400
        );
      }
      dadosPedido.forma_pagamento = formaNormalizada;
    }

    if (status !== undefined) {
      const statusNormalizado = String(status).trim().toLowerCase();

      if (statusNormalizado === "cancelado") {
        if (pedido.status === "em_rota") {
          return jsonResponse(
            {
              erro: "Não é possível cancelar um pedido que já está em rota de entrega.",
            },
            400
          );
        }

        dadosPedido.status = "cancelado";
        dadosRastreamento = {
          status_atual: "cancelado",
          status_label: "Pedido Cancelado",
          pontualidade: "Cancelado",
          localizacao_texto: "Pedido cancelado",
          tempo_restante: "Cancelado",
          eta_entregador_texto: "-",
        };
        eventoNovo = {
          status: "cancelado",
          titulo: "Cancelado",
          descricao: "Pedido cancelado",
        };
      } else {
        const novaEtapa = Object.hasOwn(MAPA_ETAPAS, statusNormalizado) ? MAPA_ETAPAS[statusNormalizado] : undefined;
        if (!novaEtapa) {
          return jsonResponse(
            {
              erro: "Status inválido. Use: confirmado, preparando, em_rota, entregue ou cancelado.",
            },
            400
          );
        }

        const etapaAtual = MAPA_ETAPAS[pedido.status];
        if (etapaAtual && novaEtapa.ordem < etapaAtual.ordem) {
          return jsonResponse(
            {
              erro: `Transição inválida: não é permitido voltar de "${etapaAtual.status}" para "${novaEtapa.status}".`,
            },
            400
          );
        }

        if (novaEtapa.status !== pedido.status) {
          dadosPedido.status = novaEtapa.status;
          dadosRastreamento = {
            status_atual: novaEtapa.status,
            status_label: novaEtapa.label,
            progresso_percentual: novaEtapa.progresso,
            localizacao_texto: novaEtapa.localizacaoPadrao,
            eta_entregador_texto: novaEtapa.etaPadrao,
            tempo_restante: novaEtapa.tempoRestantePadrao,
          };
          eventoNovo = {
            status: novaEtapa.status,
            titulo: novaEtapa.titulo,
            descricao: novaEtapa.localizacaoPadrao,
          };
        }
      }
    }

    await getPrisma().$transaction(async (tx) => {
      if (Object.keys(dadosPedido).length > 0) {
        await tx.pedido.update({
          where: { id: pedido.id },
          data: dadosPedido,
        });
      }

      if (dadosRastreamento && pedido.rastreamento) {
        await tx.rastreamento.update({
          where: { id: pedido.rastreamento.id },
          data: dadosRastreamento,
        });
      }

      if (eventoNovo && pedido.rastreamento) {
        await tx.rastreamentoEvento.create({
          data: {
            rastreamento_id: pedido.rastreamento.id,
            ...eventoNovo,
          },
        });
      }
    });

    const pedidoAtualizado = await buscarPedidoPorIdentificador(pedido.id);
    return jsonResponse(pedidoAtualizado, 200);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return jsonResponse({ erro: "Corpo da requisição JSON inválido." }, 400);
    }
    console.error("Erro ao atualizar pedido:", error);
    return jsonResponse({ erro: "Erro interno ao atualizar pedido." }, 500);
  }
}
