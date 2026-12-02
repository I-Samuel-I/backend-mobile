import { z } from "zod";

// Reaproveito essas regras nos campos de preço em centavos e quantidade de avaliações.
const valorInteiro = z.number().int().min(0).max(2_147_483_647);
const textoOpcional = z.string().trim().max(100).nullable().optional();

// Cada schema define os campos aceitos no cadastro. strictObject rejeita campos extras.
export const restauranteSchema = z.strictObject({
  nome: z.string().trim().min(1).max(120),
  descricao: z.string().trim().max(500).optional(),
  endereco: z.string().trim().max(250).optional(),
  aberto: z.boolean().optional(),
  taxaEntregaCentavos: valorInteiro.optional(),
  entregaMinutos: textoOpcional,
  distancia: textoOpcional,
  nota: z.number().min(0).max(5).nullable().optional(),
  totalAvaliacoes: valorInteiro.nullable().optional(),
  destaque: textoOpcional,
  imagem: textoOpcional,
});

export const itemSchema = z.strictObject({
  nome: z.string().trim().min(1).max(120),
  descricao: z.string().trim().max(500).optional(),
  categoria: z.string().trim().min(1).max(100),
  precoCentavos: valorInteiro,
  disponivel: z.boolean().optional(),
  imagem: textoOpcional,
});


export const clienteSchema = z.strictObject({
  nome: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  telefone: z.string().trim().min(8).max(20),
});

export const enderecoSchema = z.strictObject({
  rua: z.string().trim().min(1).max(120),
  numero: z.string().trim().min(1).max(20),
  bairro: z.string().trim().min(1).max(100),
  cidade: z.string().trim().min(1).max(100),
  uf: z.string().trim().length(2).toUpperCase(),
});

// Evito aceitar um PATCH com o objeto vazio, sem nada para atualizar.
const temCampos = (dados: object) => Object.keys(dados).length > 0;

// partial deixa os campos opcionais; refine exige que pelo menos um seja enviado.
export const atualizacaoRestauranteSchema = restauranteSchema.partial().refine(temCampos, "Informe ao menos um campo.");
export const atualizacaoItemSchema = itemSchema.partial().refine(temCampos, "Informe ao menos um campo.");

export const atualizacaoClienteSchema = clienteSchema
  .partial()
  .refine(temCampos, "Informe ao menos um campo.");

export const atualizacaoEnderecoSchema = enderecoSchema
  .partial()
  .refine(temCampos, "Informe ao menos um campo.");
