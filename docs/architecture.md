src/
├── app/
│   ├── app.ts                         // Componente raiz da aplicação.
│   ├── app.config.ts                  // Providers globais do Angular.
│   ├── app.routes.ts                  // Rotas principais e lazy loading.
│   │
│   ├── core/                          // Infraestrutura global, usada pela aplicação toda.
│   │   ├── auth/                      // Login, sessão e controle de acesso.
│   │   ├── http/                      // Configuração HTTP e interceptors.
│   │   ├── guards/                    // Proteção de rotas autenticadas.
│   │   ├── layout/                    // Estrutura visual global da aplicação.
│   │   │   ├── app-shell/             // Layout principal após autenticação.
│   │   │   ├── header/                // Barra superior.
│   │   │   └── navigation/            // Navegação lateral ou principal.
│   │   └── config/                    // Configurações globais e tokens.
│   │
│   ├── shared/                        // Peças reutilizáveis sem regra de negócio.
│   │   ├── ui/                        // Botões, diálogos, avatares e outros elementos.
│   │   ├── forms/                     // Controles e validadores reutilizáveis.
│   │   ├── pipes/                     // Pipes compartilhados.
│   │   ├── directives/                // Diretivas compartilhadas.
│   │   └── utils/                     // Funções utilitárias genéricas.
│   │
│   ├── features/                      // Funcionalidades independentes do produto.
│   │   ├── home/                      // Página inicial e atividade do usuário.
│   │   ├── repositories/              // Repositórios, busca e detalhes.
│   │   │   ├── pages/                 // Páginas roteáveis da feature.
│   │   │   ├── components/            // Componentes próprios dos repositórios.
│   │   │   ├── data-access/           // Chamadas à API e acesso a dados.
│   │   │   ├── models/                // Tipos e modelos do domínio.
│   │   │   └── repositories.routes.ts // Rotas lazy-loaded da feature.
│   │   ├── issues/                    // Issues, filtros, comentários e labels.
│   │   ├── pull-requests/             // Pull requests, diffs e revisões.
│   │   ├── code/                      // Navegação de arquivos e visualização de código.
│   │   ├── profile/                   // Perfil, organizações e contribuições.
│   │   ├── notifications/             // Notificações e preferências.
│   │   ├── settings/                  // Configurações de conta e preferências.
│   │   └── theme/                     // Configurações de cores e temas.
│   │
│   └── testing/                       // Utilitários de teste compartilhados.
│
├── assets/                            // Imagens, ícones e arquivos estáticos.
├── environments/                      // Configurações por ambiente de build.
├── index.html                         // Documento HTML inicial.
└── styles.scss                        // Estilos globais e tokens de design.