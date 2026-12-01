import "../src/server/config/load-env";
import { createPrismaClient } from "../src/lib/prisma";

const prisma = createPrismaClient();

const restaurantes = [
  {
    nome: "Pizzaria do Zé",
    descricao: "Pizzas artesanais • Forno a lenha • Calzones",
    endereco: "Rua das Pizzas, 726 • Centro, Patos - PB",
    nota: 4.8,
    totalAvaliacoes: 1200,
    entregaMinutos: "25–40 min",
    taxaEntregaCentavos: 500,
    distancia: "850 m",
    destaque: "Cupom R$ 10 OFF",
    imagem: "pizzaria-do-ze",
  },
  {
    nome: "Burger Real & Grill",
    descricao: "Hambúrgueres artesanais • Batatas • Combos",
    nota: 4.9,
    totalAvaliacoes: 840,
    entregaMinutos: "20–35 min",
    distancia: "1,4 km",
    destaque: "Entrega grátis",
    imagem: "burger-real",
  },
  {
    nome: "Açaí do Vale & Sobremesas",
    descricao: "Açaí puro • Sobremesas geladas • Taças",
    nota: 4.7,
    totalAvaliacoes: 620,
    entregaMinutos: "15–30 min",
    taxaEntregaCentavos: 350,
    distancia: "900 m",
    destaque: "Entrega rápida",
    imagem: "acai-do-vale",
  },
  {
    nome: "Tacos do Santiago",
    descricao: "Ingredientes mexicanos • Tacos tradicionais • Receita familiar",
    nota: 4.8,
    totalAvaliacoes: 670,
    entregaMinutos: "15–25 min",
    taxaEntregaCentavos: 450,
    distancia: "1,1 km",
    destaque: "Entrega rápida",
    imagem: "tacos-do-santiago",
  },
];

const pizzas = [
  {
    nome: "Pizza de Calabresa",
    descricao: "Molho especial de tomate da casa, queijo mussarela, fatias crocantes de calabresa.",
    precoCentavos: 3890,
    imagem: "calabresa",
  },
  {
    nome: "Pizza Portuguesa",
    descricao: "Presunto cozido no vapor, ovos, cebola fresca, ervilha, azeitonas pretas e mussarela.",
    precoCentavos: 4200,
    imagem: "portuguesa",
  },
  {
    nome: "Pizza Quatro Queijos",
    descricao: "Gorgonzola, parmesão ralado, provolone defumado e mussarela.",
    precoCentavos: 4500,
    imagem: "quatro-queijos",
  },
];

async function popularBanco() {
  await prisma.$transaction(async (tx) => {
    for (const dados of restaurantes) {
      const existente = await tx.restaurante.findFirst({ where: { imagem: dados.imagem } });
      const restaurante = existente ?? await tx.restaurante.create({ data: dados });
      if (dados.imagem !== "pizzaria-do-ze") continue;

      for (const pizza of pizzas) {
        const existente = await tx.itemCardapio.findFirst({
          where: { restauranteId: restaurante.id, imagem: pizza.imagem },
        });
        if (!existente) {
          await tx.itemCardapio.create({
            data: { ...pizza, restauranteId: restaurante.id, categoria: "Pizzas tradicionais" },
          });
        }
      }
    }
  });
}

popularBanco()
  .catch((falha: unknown) => {
    console.error(falha);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
