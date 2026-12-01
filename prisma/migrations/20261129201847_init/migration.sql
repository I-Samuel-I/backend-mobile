-- CreateTable
CREATE TABLE "Restaurante" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL DEFAULT '',
    "endereco" TEXT NOT NULL DEFAULT '',
    "aberto" BOOLEAN NOT NULL DEFAULT true,
    "taxaEntregaCentavos" INTEGER NOT NULL DEFAULT 0,
    "entregaMinutos" TEXT,
    "distancia" TEXT,
    "nota" DOUBLE PRECISION,
    "totalAvaliacoes" INTEGER,
    "destaque" TEXT,
    "imagem" TEXT,

    CONSTRAINT "Restaurante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItemCardapio" (
    "id" SERIAL NOT NULL,
    "restauranteId" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL DEFAULT '',
    "categoria" TEXT NOT NULL,
    "precoCentavos" INTEGER NOT NULL,
    "disponivel" BOOLEAN NOT NULL DEFAULT true,
    "imagem" TEXT,

    CONSTRAINT "ItemCardapio_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ItemCardapio_restauranteId_idx" ON "ItemCardapio"("restauranteId");

-- AddForeignKey
ALTER TABLE "ItemCardapio" ADD CONSTRAINT "ItemCardapio_restauranteId_fkey" FOREIGN KEY ("restauranteId") REFERENCES "Restaurante"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
