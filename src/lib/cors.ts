import { NextResponse } from "next/server";

// Esses cabeçalhos dizem ao navegador de quais origens ele pode chamar a API.
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": process.env.CORS_ORIGIN || "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export function jsonResponse(data: unknown, status = 200) {
  // Devolvo o JSON já com os cabeçalhos de CORS para não repetir nas rotas.
  return NextResponse.json(data, {
    status,
    headers: CORS_HEADERS,
  });
}

export function optionsResponse() {
  // OPTIONS só precisa informar as permissões, por isso não mando um corpo.
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}
