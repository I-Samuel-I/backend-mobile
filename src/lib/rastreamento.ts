import { getPrisma } from "./prisma";
import { jsonResponse } from "./cors";
import { formatarRespostaRastreamento, MAPA_ETAPAS, type AtualizacaoRastreamento, type EtapaRastreamento, type PedidoDetalhado } from "./regrasPedido";
import type { Prisma } from "@/generated/prisma/client";

// Dá para buscar pelo id do banco ou pelo número do pedido, como #8492.
export async function buscarPedidoPorIdentificador(identificador: string | number): Promise<PedidoDetalhado | null> {
  const idNumerico = Number(identificador);
  const includeRelacoes = {
    itens: true,
    rastreamento: {
      include: {
        eventos: {
          orderBy: { registrado_em: "asc" },
        },
      },
    },
  } as const satisfies Prisma.PedidoInclude;

  // Se veio um número inteiro válido, tento primeiro pelo id do banco.
  if (Number.isInteger(idNumerico) && idNumerico > 0 && idNumerico <= 2_147_483_647) {
    const porId = await getPrisma().pedido.findUnique({
      where: { id: idNumerico },
      include: includeRelacoes,
    });
    if (porId) return porId;
  }

  // Se não achei pelo id, procuro pelo número do pedido com o # na frente.
  const numeroFormatado = String(identificador).startsWith("#")
    ? String(identificador)
    : `#${identificador}`;

  return getPrisma().pedido.findUnique({
    where: { numero_pedido: numeroFormatado },
    include: includeRelacoes,
  });
}

export async function handleGetRastreamento(pedidoId: string | number) {
  try {
    const pedido = await buscarPedidoPorIdentificador(pedidoId);

    if (!pedido || !pedido.rastreamento) {
      return jsonResponse(
        { erro: "Rastreamento não encontrado para o pedido informado." },
        404
      );
    }

    // A função junta etapas, itens e eventos no formato da resposta da API.
    return jsonResponse(formatarRespostaRastreamento(pedido), 200);
  } catch (error) {
    console.error("Erro ao consultar rastreamento:", error);
    return jsonResponse(
      { erro: "Erro interno ao consultar rastreamento do pedido." },
      500
    );
  }
}

export async function handlePatchRastreamento(request: Request, pedidoId: string | number) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse({ erro: "Envie um objeto JSON válido." }, 400);
    }
    const pedido = await buscarPedidoPorIdentificador(pedidoId);

    if (!pedido || !pedido.rastreamento) {
      return jsonResponse(
        { erro: "Rastreamento não encontrado para o pedido informado." },
        404
      );
    }

    // Pedido cancelado não pode continuar recebendo atualização de entrega.
    if (pedido.status === "cancelado") {
      return jsonResponse(
        { erro: "Não é possível atualizar o rastreamento de um pedido cancelado." },
        400
      );
    }

    const {
      status,
      localizacao_texto,
      eta_entregador_texto,
      pontualidade,
      previsao_entrega,
      tempo_restante,
    } = body;

    if (
      status === undefined &&
      localizacao_texto === undefined &&
      eta_entregador_texto === undefined &&
      pontualidade === undefined &&
      previsao_entrega === undefined &&
      tempo_restante === undefined
    ) {
      return jsonResponse(
        {
          erro: "Informe ao menos um campo para atualizar: status, localizacao_texto, eta_entregador_texto ou pontualidade.",
        },
        400
      );
    }

    // Monto as alterações antes de salvar, para validar tudo primeiro.
    const dadosRastreamento: AtualizacaoRastreamento = {};
    let novoStatusParaEvento: EtapaRastreamento | null = null;

    if (status !== undefined) {
      const statusNormalizado = String(status).trim().toLowerCase();
      const novaEtapa = Object.hasOwn(MAPA_ETAPAS, statusNormalizado) ? MAPA_ETAPAS[statusNormalizado] : undefined;

      if (!novaEtapa) {
        return jsonResponse(
          {
            erro: "Status inválido. Use: confirmado, preparando, em_rota ou entregue.",
          },
          400
        );
      }

      const etapaAtual = MAPA_ETAPAS[pedido.rastreamento.status_atual];

      if (pedido.rastreamento.status_atual === "entregue" && statusNormalizado !== "entregue") {
        return jsonResponse(
          { erro: "Este pedido já foi entregue e não pode ter o status alterado." },
          400
        );
      }

      // A entrega pode avançar de etapa, mas não pode voltar para uma anterior.
      if (etapaAtual && novaEtapa.ordem < etapaAtual.ordem) {
        return jsonResponse(
          {
            erro: `Transição inválida: não é permitido voltar de "${etapaAtual.status}" para "${novaEtapa.status}".`,
          },
          400
        );
      }

      // Se o status mudou, ajusto o progresso e uso os textos padrão quando não vierem no JSON.
      if (novaEtapa.status !== pedido.rastreamento.status_atual) {
        dadosRastreamento.status_atual = novaEtapa.status;
        dadosRastreamento.status_label = novaEtapa.label;
        dadosRastreamento.progresso_percentual = novaEtapa.progresso;
        dadosRastreamento.localizacao_texto =
          localizacao_texto !== undefined
            ? String(localizacao_texto).trim()
            : novaEtapa.localizacaoPadrao;
        dadosRastreamento.eta_entregador_texto =
          eta_entregador_texto !== undefined
            ? String(eta_entregador_texto).trim()
            : novaEtapa.etaPadrao;
        dadosRastreamento.tempo_restante =
          tempo_restante !== undefined
            ? String(tempo_restante).trim()
            : novaEtapa.tempoRestantePadrao;
        novoStatusParaEvento = novaEtapa;
      }
    }

    // Também posso mudar só esses detalhes da entrega, sem trocar o status.
    if (localizacao_texto !== undefined) {
      dadosRastreamento.localizacao_texto = String(localizacao_texto).trim();
    }
    if (eta_entregador_texto !== undefined) {
      dadosRastreamento.eta_entregador_texto = String(eta_entregador_texto).trim();
    }
    if (pontualidade !== undefined) {
      dadosRastreamento.pontualidade = String(pontualidade).trim();
    }
    if (previsao_entrega !== undefined) {
      dadosRastreamento.previsao_entrega = String(previsao_entrega).trim();
    }
    if (tempo_restante !== undefined) {
      dadosRastreamento.tempo_restante = String(tempo_restante).trim();
    }

    const rastreamentoId = pedido.rastreamento.id;
    // Salvo as mudanças juntas para o pedido e o rastreamento ficarem com o mesmo status.
    await getPrisma().$transaction(async (tx) => {
      await tx.rastreamento.update({
        where: { id: rastreamentoId },
        data: dadosRastreamento,
      });

      // Só registro um novo evento quando houve mudança de etapa.
      if (novoStatusParaEvento) {
        await tx.pedido.update({
          where: { id: pedido.id },
          data: { status: novoStatusParaEvento.status },
        });

        await tx.rastreamentoEvento.create({
          data: {
            rastreamento_id: rastreamentoId,
            status: novoStatusParaEvento.status,
            titulo: novoStatusParaEvento.titulo,
            descricao: dadosRastreamento.localizacao_texto || novoStatusParaEvento.localizacaoPadrao,
          },
        });
      }
    });

    const pedidoAtualizado = await buscarPedidoPorIdentificador(pedido.id);
    if (!pedidoAtualizado) return jsonResponse({ erro: "Pedido não encontrado." }, 404);
    return jsonResponse(formatarRespostaRastreamento(pedidoAtualizado), 200);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return jsonResponse({ erro: "Corpo da requisição JSON inválido." }, 400);
    }
    console.error("Erro ao atualizar rastreamento:", error);
    return jsonResponse(
      { erro: "Erro interno ao atualizar rastreamento do pedido." },
      500
    );
  }
}
