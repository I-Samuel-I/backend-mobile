import { config } from "dotenv";

// Prisma CLI e seed usam os mesmos arquivos de ambiente do Next.
// O ambiente do processo tem prioridade; .env.local precede .env.
config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });
