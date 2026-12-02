-- CreateTable
CREATE TABLE "pedidos" (
    "id" SERIAL NOT NULL,
    "numero_pedido" TEXT NOT NULL,
    "codigo_entrega" TEXT NOT NULL,
    "cliente_id" TEXT NOT NULL,
    "restaurante_id" TEXT NOT NULL,
    "endereco_id" TEXT NOT NULL,
    "forma_pagamento" TEXT NOT NULL,
    "cupom_codigo" TEXT,
    "subtotal" DOUBLE PRECISION NOT NULL,
    "taxa_entrega" DOUBLE PRECISION NOT NULL,
    "desconto" DOUBLE PRECISION NOT NULL,
    "total" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'confirmado',
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pedidos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itens_pedido" (
    "id" SERIAL NOT NULL,
    "pedido_id" INTEGER NOT NULL,
    "item_cardapio_id" TEXT NOT NULL,
    "nome_item" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "preco_unitario" DOUBLE PRECISION NOT NULL,
    "subtotal_item" DOUBLE PRECISION NOT NULL,
    "observacao" TEXT,

    CONSTRAINT "itens_pedido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rastreamentos" (
    "id" SERIAL NOT NULL,
    "pedido_id" INTEGER NOT NULL,
    "status_atual" TEXT NOT NULL DEFAULT 'confirmado',
    "status_label" TEXT NOT NULL DEFAULT 'Pedido Confirmado',
    "pontualidade" TEXT NOT NULL DEFAULT 'No horário',
    "progresso_percentual" INTEGER NOT NULL DEFAULT 25,
    "previsao_entrega" TEXT NOT NULL,
    "tempo_restante" TEXT NOT NULL,
    "origem_nome" TEXT NOT NULL,
    "destino_resumo" TEXT NOT NULL,
    "localizacao_texto" TEXT NOT NULL,
    "cidade" TEXT NOT NULL DEFAULT 'Catolé do Rocha - PB',
    "eta_entregador_texto" TEXT NOT NULL,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rastreamentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rastreamento_eventos" (
    "id" SERIAL NOT NULL,
    "rastreamento_id" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,
    "registrado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rastreamento_eventos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_numero_pedido_key" ON "pedidos"("numero_pedido");

-- CreateIndex
CREATE UNIQUE INDEX "rastreamentos_pedido_id_key" ON "rastreamentos"("pedido_id");

-- AddForeignKey
ALTER TABLE "itens_pedido" ADD CONSTRAINT "itens_pedido_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rastreamentos" ADD CONSTRAINT "rastreamentos_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rastreamento_eventos" ADD CONSTRAINT "rastreamento_eventos_rastreamento_id_fkey" FOREIGN KEY ("rastreamento_id") REFERENCES "rastreamentos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
