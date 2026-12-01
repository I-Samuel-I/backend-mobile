# ComeAí Web

Interface e backend no mesmo projeto Next.js, agora com as APIs recebidas do `ComeAi-Final`: Prisma 7 e PostgreSQL 17. As cinco telas, fontes, cores e imagens do ComeAI foram mantidas; restaurantes e cardápios passam a vir do banco.

A integração preserva o código e as regras do colega. Veja os arquivos copiados e as adaptações em [docs/integracao-api.md](docs/integracao-api.md). A pasta recebida e o aplicativo Expo em `../ComeAI` não são modificados.

Também estão disponíveis os CRUDs de **clientes** e **endereços de entrega**, com a localização dos arquivos e exemplos em [docs/clientes-enderecos.md](docs/clientes-enderecos.md). As quatro funcionalidades somam 16 operações HTTP.

## Rodar neste computador

Requisitos: Node.js 24 ou superior, npm e Docker Desktop em execução.

O `.env.local` deste projeto já foi criado com uma senha aleatória para o banco local. Não é necessário copiá-lo novamente.

```powershell
cd D:\faculdade\mobile\comeai-Web
npm run db:up
npm run dev
```

Abra `http://localhost:3000/home`. O banco fica em `127.0.0.1:55432`, com nome `comeai_db` e usuário `comeai`. A senha está no `.env.local`, que é ignorado pelo Git. Os dados permanecem no volume Docker `comeai-web_postgres_data`.

Na primeira execução em outra máquina:

```powershell
npm install
Copy-Item .env.example .env.local
# Troque a senha nas duas variáveis do .env.local antes de continuar.
npm run db:up
npm run db:setup
npm run dev
```

`db:setup` aplica as migrações de restaurantes, cardápio, clientes e endereços e executa o seed original, com quatro restaurantes e três pizzas. O seed pode ser executado novamente sem duplicar esses registros. Clientes e endereços são cadastrados pela API. O cliente Prisma é gerado automaticamente por `dev`, `build`, `typecheck` e `db:seed`.

Para parar apenas o banco, preservando o volume:

```powershell
npm run db:down
```

Para rodar uma versão de produção:

```powershell
npm run build
npm start
```

A hospedagem deve executar Next/Node e ter acesso a um PostgreSQL. Configure `DATA_SOURCE=database` e `DATABASE_URL` no ambiente do servidor e execute `npm run db:migrate` antes de usar o novo banco. O `compose.yaml` serve ao desenvolvimento local.

## APIs do colega

As URLs e os contratos originais, com nomes em português e IDs numéricos, foram preservados.

| Método | Caminho | Operação |
| --- | --- | --- |
| GET | `/api/restaurantes` | Listar restaurantes |
| POST | `/api/restaurantes` | Cadastrar restaurante |
| PATCH | `/api/restaurantes/:restauranteId` | Atualizar restaurante |
| DELETE | `/api/restaurantes/:restauranteId` | Excluir restaurante vazio |
| GET | `/api/restaurantes/:restauranteId/itens` | Consultar restaurante e cardápio |
| POST | `/api/restaurantes/:restauranteId/itens` | Cadastrar item |
| PATCH | `/api/restaurantes/:restauranteId/itens/:id` | Atualizar item |
| DELETE | `/api/restaurantes/:restauranteId/itens/:id` | Excluir item |

Essas rotas retornam os objetos diretamente, sem envelope. A consulta de cardápio retorna `{ restaurante, itens }`; falhas retornam `{ erro, detalhes? }`. Cadastro retorna 201 e exclusão retorna 204 sem corpo. Os preços ficam em centavos. O banco impede excluir restaurante com itens, e as rotas impedem editar/excluir item associado a outro restaurante.

Exemplo:

```powershell
Invoke-RestMethod 'http://localhost:3000/api/restaurantes'
```

Não use IDs fixos em cadastros novos: use os números devolvidos pela API. As telas também usam esses números nas URLs.

## APIs de clientes e endereços

| Método | Caminho | Operação |
| --- | --- | --- |
| GET | `/api/clientes` | Listar clientes |
| POST | `/api/clientes` | Cadastrar cliente |
| PATCH | `/api/clientes/:clienteId` | Atualizar cliente |
| DELETE | `/api/clientes/:clienteId` | Excluir cliente sem endereços |
| GET | `/api/clientes/:clienteId/enderecos` | Consultar cliente e seus endereços |
| POST | `/api/clientes/:clienteId/enderecos` | Cadastrar endereço |
| PATCH | `/api/clientes/:clienteId/enderecos/:id` | Atualizar endereço |
| DELETE | `/api/clientes/:clienteId/enderecos/:id` | Excluir endereço |

E-mail repetido retorna 409. Cliente com endereços não pode ser excluído: retorna 409. Endereço de outro cliente retorna 404 ao editar ou excluir. As respostas seguem o formato das APIs recebidas do colega. Veja os corpos JSON e o mapa de arquivos em [clientes-enderecos.md](docs/clientes-enderecos.md).

## Telas e ligação com o banco

| Rota | Tela |
| --- | --- |
| `/` | Boas-vindas |
| `/login` | Login visual e entrada como convidado |
| `/home` | Busca, categorias e restaurantes do banco |
| `/restaurante` | Abre a Pizzaria do Zé, ou o primeiro restaurante cadastrado |
| `/restaurante/[id]` | Cardápio do restaurante com ID numérico no modo banco |
| `/perfil` | Perfil de demonstração original |
| `/register` | Cadastro em breve |

A interface mantém a largura máxima de 600px e os componentes existentes. As telas de restaurante mostram os campos atuais do banco, incluindo aberto/fechado, endereço, preços e disponibilidade. Novas categorias de cardápio aparecem conforme os itens cadastrados. Recarregue a página para ver alterações feitas pelo Postman.

A sacola e os favoritos são locais à página; não há criação de pedidos. Somente a Pizzaria do Zé recebe produtos no seed, como no projeto do colega.

## Estrutura

```text
prisma/
  schema.prisma                  # Modelos dos quatro CRUDs
  migrations/                    # Migração original e clientes/endereços
  seed.ts                        # Dados iniciais do colega
prisma.config.ts
compose.yaml                     # PostgreSQL 17
src/
  app/api/restaurantes/           # Oito operações originais
  app/api/clientes/               # Oito operações de clientes e endereços
  components/                    # Telas e componentes do web
  generated/prisma/              # Gerado, não versionado
  lib/
    prisma.ts                    # Cliente Prisma do colega
    http.ts                      # Respostas/erros/IDs do colega
    validacao.ts                 # Validações do colega
    catalogo.ts                  # Adaptação dos dados para as telas existentes
  server/repositories/prisma.ts  # Consulta o mesmo banco das rotas originais
```

## Configuração

`DATA_SOURCE=database` usa o PostgreSQL local nas telas. As operações HTTP de restaurantes e cardápios ficam em `/api/restaurantes`, com os nomes e o formato de resposta do colega. O `.env.local` tem prioridade sobre `.env`; variáveis já definidas no processo têm prioridade sobre ambos. Prisma CLI, seed e Next carregam a mesma configuração.

`DATA_SOURCE=mock` permite usar as telas antigas sem banco. As novas rotas `/api/restaurantes` continuam usando o PostgreSQL, pois seu contrato original foi mantido.

As chaves de imagem são as do colega (`pizzaria-do-ze`, `burger-real`, `calabresa`, etc.). Não é necessário salvar URLs de imagens para usar os arquivos locais.

## Validação

```powershell
npm run check
npm run build
```

Com Next e PostgreSQL em execução, rode em outro terminal:

```powershell
npm run test:api
npm run test:crud
npm run test:clientes
```

`test:api` cobre as telas, as consultas em português e a remoção das rotas antigas. `test:crud` cobre os oito endpoints recebidos. `test:clientes` cobre os novos CRUDs, incluindo e-mail repetido, atualização parcial, endereços de outro cliente e exclusão com vínculo. As suítes criam e removem somente registros próprios do teste. Execute o seed antes dos testes de leitura. `npm test` roda as três suítes em sequência.

Para outra porta, defina `TEST_BASE_URL` no terminal de teste.

## Escopo mantido

O projeto implementa catálogo, clientes e endereços de entrega. As telas de login, cadastro de conta e perfil continuam demonstrativas; autenticação, pedidos e pagamentos são etapas separadas. Use **Continuar como Convidado** para navegar. Os CRUDs novos são acessados pela API e não receberam telas adicionais.

Referências oficiais para a configuração: [Prisma 7 com Next](https://www.prisma.io/docs/guides/v7/frameworks/nextjs) e [Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route).
