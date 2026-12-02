import { erroDeBanco, lerDados } from "@/lib/http";
import { getPrisma } from "@/lib/prisma";
import { restauranteSchema } from "@/lib/validacao";

export async function GET() {
  try {
    // Busco todos os restaurantes em ordem crescente de id.
    const restaurantes = await getPrisma().restaurante.findMany({ orderBy: { id: "asc" } });
    return Response.json(restaurantes);
  } catch (falha) {
    return erroDeBanco(falha);
  }
}

export async function POST(request: Request) {
  // O schema confere os campos do JSON antes de cadastrar.
  const { dados, resposta } = await lerDados(request, restauranteSchema);
  // Se veio uma resposta de erro, devolvo ela e paro a função.
  if (resposta) return resposta;

  try {
    // Salvo os dados validados e devolvo o restaurante que o banco criou.
    const restaurante = await getPrisma().restaurante.create({ data: dados });
    return Response.json(restaurante, { status: 201 });
  } catch (falha) {
    return erroDeBanco(falha);
  }
}
