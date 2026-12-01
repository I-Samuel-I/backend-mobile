import { erroDeBanco, lerDados } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { restauranteSchema } from "@/lib/validacao";

export async function GET() {
  try {
    const restaurantes = await getPrisma().restaurante.findMany({ orderBy: { id: "asc" } });
    return Response.json(restaurantes);
  } catch (falha) {
    return erroDeBanco(falha);
  }
}

export async function POST(request: Request) {
  const { dados, resposta } = await lerDados(request, restauranteSchema);
  if (resposta) return resposta;

  try {
    const restaurante = await getPrisma().restaurante.create({ data: dados });
    return Response.json(restaurante, { status: 201 });
  } catch (falha) {
    return erroDeBanco(falha);
  }
}
