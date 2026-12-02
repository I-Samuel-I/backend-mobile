import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { itemSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ restauranteId: string }> };
const restauranteAusente = { status: 404, mensagem: "Restaurante não encontrado." };

export async function GET(_request: Request, { params }: Contexto) {
  // O restauranteId da URL define qual cardápio vou consultar.
  const id = lerId((await params).restauranteId);
  if (id === null) return erro(400, "ID de restaurante inválido.");

  try {
    // Busco o restaurante e, com include, trago os itens dele junto.
    const cardapio = await getPrisma().restaurante.findUnique({
      where: { id },
      include: { itens: { orderBy: { id: "asc" } } },
    });
    if (!cardapio) return erro(restauranteAusente.status, restauranteAusente.mensagem);

    // Organizo o JSON em dados do restaurante e lista de itens.
    const { itens, ...restaurante } = cardapio;
    return Response.json({ restaurante, itens });
  } catch (falha) {
    return erroDeBanco(falha);
  }
}

export async function POST(request: Request, { params }: Contexto) {
  const restauranteId = lerId((await params).restauranteId);
  if (restauranteId === null) return erro(400, "ID de restaurante inválido.");

  // Confiro os dados do item, como nome, categoria e preço em centavos.
  const { dados, resposta } = await lerDados(request, itemSchema);
  if (resposta) return resposta;

  try {
    // O restauranteId liga esse novo item ao restaurante informado na URL.
    const item = await getPrisma().itemCardapio.create({ data: { ...dados, restauranteId } });
    return Response.json(item, { status: 201 });
  } catch (falha) {
    // Não dá para cadastrar um item em um restaurante que não existe.
    return erroDeBanco(falha, { P2003: restauranteAusente });
  }
}
