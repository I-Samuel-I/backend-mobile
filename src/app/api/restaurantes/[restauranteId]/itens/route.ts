import { erro, erroDeBanco, lerDados, lerId } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { itemSchema } from "@/lib/validacao";

type Contexto = { params: Promise<{ restauranteId: string }> };
const restauranteAusente = { status: 404, mensagem: "Restaurante não encontrado." };

export async function GET(_request: Request, { params }: Contexto) {
  const id = lerId((await params).restauranteId);
  if (id === null) return erro(400, "ID de restaurante inválido.");

  try {
    const cardapio = await getPrisma().restaurante.findUnique({
      where: { id },
      include: { itens: { orderBy: { id: "asc" } } },
    });
    if (!cardapio) return erro(restauranteAusente.status, restauranteAusente.mensagem);

    const { itens, ...restaurante } = cardapio;
    return Response.json({ restaurante, itens });
  } catch (falha) {
    return erroDeBanco(falha);
  }
}

export async function POST(request: Request, { params }: Contexto) {
  const restauranteId = lerId((await params).restauranteId);
  if (restauranteId === null) return erro(400, "ID de restaurante inválido.");

  const { dados, resposta } = await lerDados(request, itemSchema);
  if (resposta) return resposta;

  try {
    const item = await getPrisma().itemCardapio.create({ data: { ...dados, restauranteId } });
    return Response.json(item, { status: 201 });
  } catch (falha) {
    return erroDeBanco(falha, { P2003: restauranteAusente });
  }
}
