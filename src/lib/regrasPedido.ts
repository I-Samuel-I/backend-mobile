import type { Pedido, Prisma, Rastreamento, RastreamentoEvento } from "@/generated/prisma/client";

export type PedidoDetalhado = Prisma.PedidoGetPayload<{
  include: { itens: true; rastreamento: { include: { eventos: true } } };
}>;
export type AtualizacaoPedido = Partial<Pick<Pedido, "status" | "forma_pagamento">>;
export type AtualizacaoRastreamento = Partial<Omit<Rastreamento, "id" | "pedido_id" | "atualizado_em">>;
export type EventoRastreamento = Pick<RastreamentoEvento, "status" | "titulo" | "descricao">;
export type EtapaRastreamento = {
  status: string;
  titulo: string;
  label: string;
  progresso: number;
  ordem: number;
  localizacaoPadrao: string;
  etaPadrao: string;
  tempoRestantePadrao: string;
};

export const FORMAS_PAGAMENTO_VALIDAS = ["pix", "cartao", "entrega"];

export const TAXA_ENTREGA_PADRAO = 5.0;

// Por enquanto, o pedido usa os preços dessa lista em reais, sem consultar o CRUD de itens.
const CATALOGO_REFERENCIA: Record<string, { nome: string; preco: number }> = {
  calabresa: { nome: "Pizza de Calabresa", preco: 44.9 },
  "1": { nome: "Pizza de Calabresa", preco: 44.9 },
  portuguesa: { nome: "Pizza Portuguesa", preco: 42.0 },
  "2": { nome: "Pizza Portuguesa", preco: 42.0 },
  "quatro-queijos": { nome: "Pizza Quatro Queijos", preco: 45.0 },
  "3": { nome: "Pizza Quatro Queijos", preco: 45.0 },
  "coca-cola-lata": { nome: "Coca-Cola Lata 350ml", preco: 6.0 },
  "4": { nome: "Coca-Cola Lata 350ml", preco: 6.0 },
  "guarana-lata": { nome: "Guaraná Lata 350ml", preco: 6.0 },
  "5": { nome: "Guaraná Lata 350ml", preco: 6.0 },
};

// O valor de cada cupom é um desconto fixo em reais, não uma porcentagem.
const CUPONS_VALIDOS: Record<string, number> = {
  COMEAI5: 5.0,
  PRIMEIRACOMPRA: 6.0,
  COMEAI10: 10.0,
};

const RESTAURANTES_REFERENCIA: Record<string, string> = {
  "pizzaria-do-ze": "Pizzaria do Zé",
  "1": "Pizzaria do Zé",
  "burger-real": "Burger Real & Grill",
  "2": "Burger Real & Grill",
  "acai-do-vale": "Açaí do Vale & Sobremesas",
  "3": "Açaí do Vale & Sobremesas",
  "tacos-do-santiago": "Tacos do Santiago",
  "4": "Tacos do Santiago",
};

// A ordem das etapas ajuda a impedir que o pedido volte para um status anterior.
export const ETAPAS_RASTREAMENTO: EtapaRastreamento[] = [
  {
    status: "confirmado",
    titulo: "Confirmado",
    label: "Pedido Confirmado",
    progresso: 25,
    ordem: 1,
    localizacaoPadrao: "Pedido confirmado no restaurante",
    etaPadrao: "25-35 min",
    tempoRestantePadrao: "~35 min",
  },
  {
    status: "preparando",
    titulo: "Preparando",
    label: "Em Preparo",
    progresso: 50,
    ordem: 2,
    localizacaoPadrao: "Restaurante preparando seu pedido",
    etaPadrao: "15-25 min",
    tempoRestantePadrao: "~25 min",
  },
  {
    status: "em_rota",
    titulo: "Em rota",
    label: "Saiu para Entrega",
    progresso: 75,
    ordem: 3,
    localizacaoPadrao: "Em deslocamento no Centro",
    etaPadrao: "5-8 min",
    tempoRestantePadrao: "~10 min",
  },
  {
    status: "entregue",
    titulo: "Entregue",
    label: "Pedido Entregue",
    progresso: 100,
    ordem: 4,
    localizacaoPadrao: "Entregue no endereço de destino",
    etaPadrao: "0 min",
    tempoRestantePadrao: "Entregue",
  },
];

// Assim consigo achar a etapa pelo nome do status, como MAPA_ETAPAS.preparando.
export const MAPA_ETAPAS: Record<string, EtapaRastreamento> = Object.fromEntries(
  ETAPAS_RASTREAMENTO.map((etapa) => [etapa.status, etapa])
);

export function arredondarMoeda(valor: number) {
  // Deixo o resultado com até duas casas decimais para os cálculos em reais.
  return Math.round(valor * 100) / 100;
}

export function resolverItemCardapio(itemCardapioId: unknown) {
  const chave = String(itemCardapioId).trim().toLowerCase();
  const encontrado = Object.hasOwn(CATALOGO_REFERENCIA, chave) ? CATALOGO_REFERENCIA[chave] : undefined;

  if (encontrado) {
    return encontrado;
  }

  // Se o item não estiver na lista, essa regra usa o nome genérico e o preço de 30 reais.
  return {
    nome: `Item #${itemCardapioId}`,
    preco: 30.0,
  };
}

export function calcularDescontoCupom(cupomCodigo: unknown) {
  // O cupom é opcional. Não enviar um código deixa o desconto em zero.
  if (!cupomCodigo || String(cupomCodigo).trim() === "") {
    return { valido: true, codigo: null, desconto: 0 };
  }

  // Removo espaços das pontas e comparo o código em letras maiúsculas.
  const codigoNormalizado = String(cupomCodigo).trim().toUpperCase();
  const valorDesconto = CUPONS_VALIDOS[codigoNormalizado];

  if (valorDesconto === undefined) {
    return {
      valido: false,
      codigo: codigoNormalizado,
      desconto: 0,
      erro: `Cupom "${codigoNormalizado}" inválido. Cupons aceitos: ${Object.keys(CUPONS_VALIDOS).join(", ")}.`,
    };
  }

  return {
    valido: true,
    codigo: codigoNormalizado,
    desconto: valorDesconto,
  };
}

export function resolverNomeRestaurante(restauranteId: unknown) {
  const chave = String(restauranteId).trim().toLowerCase();
  return Object.hasOwn(RESTAURANTES_REFERENCIA, chave) ? RESTAURANTES_REFERENCIA[chave] : `Restaurante #${restauranteId}`;
}

export function gerarCodigoEntrega() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function gerarNumeroPedido() {
  return `#${Math.floor(1000 + Math.random() * 9000)}`;
}

export function gerarPrevisaoEntrega() {
  // A previsão inicial fica entre 30 e 45 minutos a partir de agora.
  const agora = new Date();
  const inicio = new Date(agora.getTime() + 30 * 60 * 1000);
  const fim = new Date(agora.getTime() + 45 * 60 * 1000);

  // Uso o horário de Fortaleza para a resposta não depender do fuso do servidor.
  const formatarHora = (data: Date) => new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Fortaleza", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(data);

  return `${formatarHora(inicio)} - ${formatarHora(fim)}`;
}

export function formatarRespostaRastreamento(pedido: PedidoDetalhado) {
  const rastreamento = pedido.rastreamento;
  const eventos = rastreamento?.eventos || [];
  const etapaAtual = MAPA_ETAPAS[rastreamento?.status_atual ?? ""] || ETAPAS_RASTREAMENTO[0];

  // Guardo o primeiro horário registrado para cada status no histórico.
  const horarioPorStatus: Record<string, Date> = {};
  for (const ev of eventos) {
    if (!horarioPorStatus[ev.status]) {
      horarioPorStatus[ev.status] = ev.registrado_em;
    }
  }

  // Marco quais etapas já passaram e qual é a atual para montar o JSON do rastreamento.
  const etapas = ETAPAS_RASTREAMENTO.map((etapa) => {
    const cancelado = pedido.status === "cancelado";
    const concluida = !cancelado && etapa.ordem < etapaAtual.ordem;
    const atual = !cancelado && etapa.ordem === etapaAtual.ordem;

    return {
      status: etapa.status,
      titulo: etapa.titulo,
      progresso: etapa.progresso,
      concluida: pedido.status === "entregue" ? true : concluida,
      atual,
      registrado_em: horarioPorStatus[etapa.status] || null,
    };
  });

  return {
    pedido_id: pedido.id,
    numero_pedido: pedido.numero_pedido,
    codigo_entrega: pedido.codigo_entrega,
    status_atual: rastreamento?.status_atual || pedido.status,
    status_label: rastreamento?.status_label || (pedido.status === "cancelado" ? "Pedido Cancelado" : etapaAtual.label),
    pontualidade: rastreamento?.pontualidade || "No horário",
    progresso_percentual: rastreamento?.progresso_percentual ?? etapaAtual.progresso,
    etapas,
    previsao_entrega: rastreamento?.previsao_entrega || "",
    tempo_restante: rastreamento?.tempo_restante || "",
    origem_nome: rastreamento?.origem_nome || resolverNomeRestaurante(pedido.restaurante_id),
    destino_resumo: rastreamento?.destino_resumo || `Endereço #${pedido.endereco_id}`,
    localizacao_texto: rastreamento?.localizacao_texto || "",
    cidade: rastreamento?.cidade || "Catolé do Rocha - PB",
    eta_entregador_texto: rastreamento?.eta_entregador_texto || "",
    resumo_itens: pedido.itens.map((item) => ({
      id: item.id,
      item_cardapio_id: item.item_cardapio_id,
      nome: item.nome_item,
      quantidade: item.quantidade,
      preco_unitario: item.preco_unitario,
      subtotal_item: item.subtotal_item,
      observacao: item.observacao,
    })),
    subtotal: pedido.subtotal,
    taxa_entrega: pedido.taxa_entrega,
    desconto: pedido.desconto,
    cupom_codigo: pedido.cupom_codigo,
    forma_pagamento: pedido.forma_pagamento,
    total: pedido.total,
    eventos: eventos.map((ev) => ({
      id: ev.id,
      status: ev.status,
      titulo: ev.titulo,
      descricao: ev.descricao,
      registrado_em: ev.registrado_em,
    })),
  };
}
