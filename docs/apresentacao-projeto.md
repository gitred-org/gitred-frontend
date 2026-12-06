# GitRed — documentação e apresentação do projeto

> **Disciplina:** Programação para a Internet  
> **Trabalho:** Projeto final  
> **Sistema documentado:** GitRed — frontend Angular e backend BFF

Este documento apresenta o GitRed para quem ainda não conhece o projeto. Ele
explica o propósito do software, o caminho percorrido por uma operação, as
principais funcionalidades e como localizar cada parte no código. A descrição
representa a implementação atual dos repositórios; não inclui funcionalidades
que ainda não estão presentes no código.

## 1. Resumo do projeto

O GitRed é uma aplicação web que oferece uma interface própria para acessar
recursos de uma instância Forgejo. Uma pessoa pode autenticar-se, procurar
repositórios e usuários, consultar perfis e conteúdo de repositórios e criar um
repositório.

O sistema é composto por três partes:

1. **Frontend GitRed** — aplicação Angular executada no navegador. Apresenta as
   telas e coleta as ações da pessoa.
2. **Backend GitRed** — serviço Python com FastAPI. Gerencia o fluxo OAuth,
   mantém a sessão e encaminha chamadas autenticadas.
3. **Forgejo** — serviço externo de hospedagem de código. É a origem dos dados e
   quem realiza as operações sobre usuários e repositórios.

O GitRed não armazena os repositórios em seu próprio frontend ou backend. O
Forgejo é responsável por esses dados; o GitRed atua como interface e
intermediário de acesso.

### Explicação curta para apresentação

> O GitRed é uma interface web para explorar recursos do Forgejo. O frontend
> apresenta as páginas e envia as solicitações; o backend autentica a pessoa e
> encaminha as operações para o Forgejo, que mantém os dados dos repositórios e
> usuários.

## 2. Arquitetura em uma imagem

```text
┌─────────────────────┐
│ Pessoa              │
│ navegador            │
└──────────┬──────────┘
           │ usa as páginas
           ▼
┌─────────────────────┐
│ Frontend GitRed     │
│ Angular             │
│                     │
│ páginas, formulários│
│ e navegação         │
└──────────┬──────────┘
           │ /auth/* e /api/*
           ▼
┌─────────────────────┐
│ Backend GitRed      │
│ FastAPI (BFF)       │
│                     │
│ OAuth, sessão e     │
│ proxy da API        │
└──────────┬──────────┘
           │ API Forgejo autenticada
           ▼
┌─────────────────────┐
│ Forgejo             │
│ usuários, projetos  │
│ e arquivos Git      │
└─────────────────────┘
```

**BFF** significa *Backend for Frontend*: um backend feito para intermediar as
necessidades de um frontend específico. Neste projeto, ele permite que o
navegador inicie a autenticação no Forgejo e faça chamadas à API sem conter o
segredo OAuth da aplicação.

## 3. O que a pessoa pode fazer

O escopo funcional encontrado no frontend inclui:

- entrar por meio do fluxo de autenticação OAuth do Forgejo;
- abrir um painel com atalhos para repositórios e perfil;
- listar repositórios públicos e repositórios da conta autenticada;
- buscar repositórios e usuários;
- criar um repositório, informando nome, descrição e visibilidade;
- abrir o perfil de um usuário e ver dados básicos e parte de seus repositórios
  públicos;
- consultar os detalhes de um repositório, trocar a branch, navegar por pastas,
  visualizar arquivos de texto e copiar comandos Git;
- encerrar a sessão.

Há também uma rota de apoio chamada `/test-api`, usada para testar uma chamada
autenticada. Ela é uma ferramenta auxiliar, não o fluxo principal de uso.

O código atual não implementa uma interface completa de issues, pull requests,
revisões ou edição de arquivos. A apresentação deve se limitar às funções
listadas acima.

## 4. Como funciona o login

O login usa OAuth 2.0 com o Forgejo. O frontend não recebe a senha da pessoa nem
usa o segredo OAuth do backend.

### Fluxo em etapas

1. A pessoa inicia o login e o navegador acessa `GET /auth/login` no backend.
2. O backend cria um valor aleatório de `state`, guarda-o em um cookie e
   redireciona o navegador para a autorização OAuth do Forgejo.
3. Após a autorização, o Forgejo retorna o navegador para
   `GET /auth/callback`, com um código de autorização e o `state`.
4. O backend compara o `state`, troca o código por tokens OAuth e consulta a
   identidade da pessoa no Forgejo.
5. O backend guarda os dados da sessão em um cookie cifrado e `HttpOnly`, e
   redireciona o navegador de volta ao frontend.
6. O frontend chama `POST /auth/access-token` enviando o cookie da sessão. O
   backend responde com um token Bearer GitRed de curta duração.
7. O frontend usa esse Bearer nas chamadas a `/api/...`.
8. Ao sair, o frontend chama `POST /auth/logout`; o backend apaga os cookies e o
   frontend limpa o token guardado localmente.

### Onde esse fluxo aparece no código

**No frontend:**

- `src/app/core/auth/login/login.ts` redireciona para `/auth/login`.
- `src/app/core/auth/session.service.ts` verifica a sessão, solicita e mantém em
  cache o Bearer de curta duração, e executa o logout.
- `src/app/core/auth/access-token.interceptor.ts` acrescenta o cabeçalho Bearer
  às chamadas que começam com `/api`.
- `src/app/core/auth/auth.guard.ts` protege as rotas privadas e encaminha a
  pessoa sem sessão para a tela de entrada.

**No backend:**

- `src/gitred_backend/auth/auth.py` implementa início do OAuth, callback,
  emissão do Bearer GitRed e logout.
- `src/gitred_backend/crypto.py` cifra e valida os cookies e tokens.
- `src/gitred_backend/deps.py` lê a sessão e trata a renovação OAuth quando o
  backend precisa emitir um novo token GitRed.

### Como o frontend protege e usa o token

`SessionService` guarda o token Bearer e sua expiração no `localStorage` do
navegador. O token emitido pelo backend tem validade de 240 segundos; o frontend
considera o cache vencido 15 segundos antes da expiração para evitar usar um
token quase vencido.

O interceptor só altera requisições para `/api`. Se houver token, adiciona
`Authorization: Bearer ...`. Ao receber uma resposta `401`, limpa o token em
cache e propaga o erro para a página que iniciou a operação. Requisições de
autenticação usam os cookies com `withCredentials`.

O cookie de sessão do backend tem atributo `HttpOnly` e é cifrado pelo backend.
Em uma implantação HTTPS, as opções de cookie e a chave Fernet devem ser
configuradas adequadamente. Segredos OAuth e chaves privadas devem ficar na
configuração segura do ambiente, não no código ou neste documento.

## 5. Como uma chamada chega ao Forgejo

Considere a abertura dos detalhes de um repositório:

1. A rota Angular identifica `owner` e `repo` na URL.
2. O componente `RepoView` chama `RepositoriesService` para obter detalhes,
   branches e conteúdo da branch selecionada.
3. O serviço envia uma requisição HTTP para uma rota relativa, por exemplo
   `/api/repos/{owner}/{repo}`.
4. O interceptor do Angular inclui o Bearer GitRed.
5. O backend valida e decifra esse Bearer para recuperar a sessão OAuth.
6. O backend traduz alguns caminhos GitRed para caminhos da API Forgejo e
   encaminha a requisição com o token OAuth da pessoa.
7. O Forgejo responde; o backend devolve o resultado ao frontend.
8. O componente atualiza o estado da tela, por exemplo com a lista de arquivos
   ou uma mensagem de erro.

O frontend usa caminhos como `/api/me` e `/api/repos`. O backend possui aliases
para alguns desses caminhos, por exemplo:

| Caminho recebido pelo backend | Caminho consultado no Forgejo |
| --- | --- |
| `/api/me` | `/api/v1/user` |
| `/api/repos` | `/api/v1/user/repos` |
| `/api/repositories/search` | `/api/v1/repos/search` |

O backend também oferece uma rota específica de busca de usuários. Para as
demais operações, a rota proxy encaminha métodos HTTP como `GET`, `POST`,
`PUT`, `PATCH` e `DELETE`, sujeitos às permissões do token da pessoa no Forgejo.

## 6. Organização do frontend

O frontend é uma SPA (*Single Page Application*): o navegador carrega a
aplicação Angular e o Router troca as páginas conforme a URL, sem recarregar o
documento inteiro a cada navegação.

```text
src/app/
├── app.ts                    # componente raiz e composição do layout
├── app.config.ts             # configuração global do Angular e HTTP
├── app.routes.ts             # URLs, guards e carregamento das páginas
├── core/
│   ├── auth/                 # login, sessão, guards e interceptor
│   ├── layout/               # cabeçalho e navegação
│   ├── services/             # acesso a usuários e repositórios
│   └── theme/                # tema do sistema
├── features/
│   ├── home/                 # painel, busca e menu de criação
│   ├── repositories/         # lista, busca, criação e detalhes
│   └── users/                # busca e perfis
└── testing/
    └── test-api/             # página auxiliar para testar a API
```

### Papel dos arquivos de uma página

Uma página normalmente separa:

- **arquivo `.ts`**: classe do componente, dependências, estado, chamadas a
  serviços e ações;
- **arquivo `.html`**: template que apresenta dados, formulários e estados;
- **arquivo `.css`**: estilos específicos da página, quando necessário;
- **arquivo `.spec.ts`**: testes da unidade correspondente, quando existentes.

O Angular compila o template e a classe do componente em uma unidade de
interface. A pasta `features` agrupa essa unidade e os componentes relacionados
à função do produto. Recursos que várias páginas usam ficam em `core`.

### Rotas e controle de acesso

As rotas estão centralizadas em `src/app/app.routes.ts`. As páginas protegidas
usam `authGuard`; a rota de entrada usa `guestGuard`. As rotas importam páginas
com `loadComponent`, carregando cada componente quando a navegação precisa
dele.

| URL | Página associada |
| --- | --- |
| `/` | Tela de entrada |
| `/dashboard` | Painel |
| `/repo-list` | Lista de repositórios |
| `/repositories/create` | Formulário de criação |
| `/search?q=termo` | Resultados de busca |
| `/users/:username` | Perfil do usuário |
| `/repositories/:owner/:repo` | Detalhes do repositório |
| `/test-api` | Teste auxiliar da API |

**Detalhe importante da busca:** `/repositories/search` e `/users/search`
também carregam `SearchResults`. Essa página contém as duas seções de busca:
`RepoSearch` e `UserSearch`. Portanto, na implementação atual, as rotas não
abrem páginas independentes para cada tipo de busca.

## 7. Funcionalidades e seus fluxos de código

### 7.1 Painel e busca geral

**Painel:** `features/home/pages/dashboard` chama
`UsersService.userGetCurrent()` para obter o login da pessoa e montar um atalho
para o próprio perfil. Também mostra atalhos para explorar e criar
repositórios.

**Busca:** o cabeçalho contém `features/home/search`. Ao pressionar Enter ou o
botão, o componente remove espaços ao redor do texto e navega para
`/search?q=...`. `SearchResults` compõe `RepoSearch` e `UserSearch`; ambos
observam o parâmetro de consulta e atualizam seus resultados.

RxJS `switchMap` liga as mudanças do termo às chamadas: quando a consulta muda,
a tela passa a acompanhar a chamada do termo atual, em vez de manter resultados
de uma consulta anterior como se fossem atuais. Os componentes mantêm estados
de carregamento, consulta vazia, erro e resultado.

O menu `features/home/create`, incluído no cabeçalho, oferece a navegação para
uma ação de criação. A criação do repositório é executada pela página própria,
não pelo menu.

### 7.2 Lista de repositórios

`features/repositories/pages/repo-list` carrega em paralelo:

- repositórios públicos, ordenados por atualização;
- repositórios da pessoa autenticada.

As listas são paginadas em lotes de até 50 itens. A página tem estados separados
para carregamento inicial, carregamento de páginas adicionais e erros. Quando
combina itens de páginas, remove duplicatas pela propriedade `full_name`,
ignorando diferenças entre maiúsculas e minúsculas.

### 7.3 Criação de repositório

`features/repositories/pages/repo-create` apresenta nome obrigatório,
descrição opcional e opção de repositório privado. A página usa formulários
Signal Forms do Angular e valida nome não vazio. Antes de enviar, remove espaços
em excesso das extremidades dos campos.

O componente chama `RepositoriesService.repositorieCreate()`, que faz um
`POST /api/repos`. Enquanto aguarda, desabilita o botão e mostra o estado de
criação. Ao final, exibe o repositório criado ou uma mensagem de erro.

### 7.4 Detalhes de repositório e arquivos

`features/repositories/pages/repo-view` obtém `owner` e `repo` dos parâmetros da
rota. Ao abrir um repositório, carrega detalhes e branches em paralelo. Em
seguida, carrega a lista de conteúdo da branch padrão.

A mesma página:

- permite trocar branch e navegar entre diretórios;
- mostra os diretórios antes dos arquivos;
- busca o conteúdo de um arquivo sob demanda;
- exibe arquivos textuais e identifica uma indicação simples de conteúdo
  binário para não o renderizar como texto;
- apresenta comando para clonar o repositório;
- mostra instruções para iniciar um repositório vazio.

O componente distingue erros e carregamentos de detalhes, pastas e arquivo
aberto. Assim, uma falha ao carregar o conteúdo de um arquivo pode ser exibida
sem confundir com uma falha ao carregar os detalhes do repositório.

### 7.5 Usuários e perfis

`features/users/pages/user-search` realiza a busca de usuários usando o
parâmetro `q` e `UsersService.userSearch()`.

`features/users/pages/user-profile` recebe o nome do usuário pela rota e
carrega o perfil junto com até seis repositórios. O perfil é a informação
principal; a falha ao carregar repositórios é tratada separadamente, para que
uma falha secundária não esconda o perfil que foi carregado com sucesso.

### 7.6 Cabeçalho e navegação

O componente raiz `App` inclui o cabeçalho (`core/layout/header`) e a navegação
lateral (`core/layout/navigation`). O layout é escondido nas rotas de entrada.

O cabeçalho oferece controle da barra lateral, busca geral e menu de criação.
A navegação lateral oferece links para início e repositórios e, quando
disponível, para o perfil da pessoa atual. Ela verifica a sessão e carrega o
login do usuário para montar esse link. Ao sair, chama
`SessionService.logout()`, limpa o estado visual, fecha o menu móvel e navega
para a rota inicial.

## 8. Serviços e modelos

Os serviços separam as chamadas HTTP da apresentação. Eles recebem ou retornam
valores tipados, definem endpoints e codificam parâmetros. Os componentes
decidem quando executar as chamadas e como mostrar o resultado.

### `RepositoriesService`

Arquivo: `core/services/repositories/repositories.service.ts`.

Reúne chamadas para:

- buscar e listar repositórios;
- listar repositórios de uma pessoa;
- criar um repositório;
- obter detalhes e branches;
- listar conteúdo de pastas;
- obter conteúdo textual de um arquivo.

`repositories.interface.ts` descreve os dados usados nessas operações, como
`RepositorySummary`, `RepositoryDetails`, `RepositoryContentEntry`,
`RepositoryCreateRequest` e `RepositoryBranches`.

### `UsersService`

Arquivo: `core/services/users/users.service.ts`.

Reúne três chamadas principais:

- busca de usuários (`/api/users/search`);
- perfil por login (`/api/users/{username}`);
- usuário autenticado (`/api/me`).

`users.interface.ts` contém os formatos `UserSearchResponse` e
`UserProfileResponse`.

As interfaces TypeScript ajudam a verificar o uso dos dados no código durante o
desenvolvimento. Elas não validam automaticamente o JSON recebido em tempo de
execução; essa responsabilidade de contrato e validação também pertence ao
backend e à API.

## 9. Backend GitRed

O backend está no repositório separado `gitred-backend`. É implementado em
Python com FastAPI e usa HTTPX para chamadas HTTP e Fernet para cifrar dados de
sessão e tokens.

| Área | Arquivo principal | Responsabilidade |
| --- | --- | --- |
| Aplicação | `main.py` | Cria o FastAPI, configura CORS, registra routers e expõe `/health`. |
| Configuração | `src/gitred_backend/config/config.py` | Lê URLs, credenciais e opções de cookie do ambiente ou `.env`. |
| OAuth | `src/gitred_backend/auth/auth.py` | Inicia login, processa callback, emite token e encerra sessão. |
| Sessão | `src/gitred_backend/deps.py` | Lê a sessão cifrada e renova credenciais quando necessário. |
| Criptografia | `src/gitred_backend/crypto.py` | Protege sessões e tokens e verifica sua validade. |
| Proxy API | `src/gitred_backend/routes.py` | Valida Bearer e encaminha chamadas sob `/api`. |
| Cliente Forgejo | `src/gitred_backend/forgejo.py` | Monta e executa as requisições ao Forgejo. |

O backend define CORS para a origem configurada em `FRONTEND_URL`. No
desenvolvimento do frontend, o Angular também usa `proxy.conf.json` para
encaminhar `/auth` e `/api` ao backend local em `http://localhost:8000`.

## 10. Tecnologias utilizadas

### Frontend

- **Angular 22** e **TypeScript 6**: estrutura da aplicação e implementação das
  telas.
- **Angular Router**: navegação por URL e proteção de rotas.
- **Angular HttpClient** e **RxJS**: chamadas HTTP e composição de operações
  assíncronas.
- **Angular Signals**: estado reativo local dos componentes.
- **Signal Forms**: formulário de criação do repositório.
- **Spartan UI**: componentes de interface; **Tailwind CSS** complementa a
  estilização.

### Backend e serviço de hospedagem

- **Python 3.14 ou superior** e **FastAPI**: API BFF.
- **HTTPX**: chamadas do backend ao Forgejo.
- **Pydantic Settings**: leitura da configuração.
- **Fernet/cryptography**: cifragem de sessão e token GitRed.
- **Forgejo**: API e serviço que mantém os dados dos usuários e repositórios.

## 11. Executar e validar o projeto

Para testar o fluxo completo, são necessários o Forgejo, o backend e o
frontend. Os endereços e credenciais precisam corresponder entre os serviços.
O frontend local encaminha `/auth` e `/api` para o backend na porta 8000, e a
configuração padrão do backend espera o Forgejo na porta 3000.

### Configuração do backend

No repositório `gitred-backend`, configure as variáveis de ambiente em `.env`
(ou no ambiente de execução). Os nomes usados pelo código incluem:

| Variável | Finalidade |
| --- | --- |
| `FORGEJO_URL` | URL base da API do Forgejo, por exemplo `http://localhost:3000/api/v1`. |
| `CLIENT_ID` e `CLIENT_SECRET` | Credenciais OAuth registradas no Forgejo. |
| `REDIRECT_URI` | Callback OAuth, por padrão `http://localhost:8000/auth/callback`. |
| `FRONTEND_URL` | Origem do frontend, por padrão `http://localhost:4200`. |
| `COOKIE_KEY` | Chave Fernet usada para cifrar sessões e tokens. |
| `COOKIE_SECURE` | Em produção HTTPS, deve ativar o atributo `Secure`. |
| `COOKIE_SAMESITE` | Política `SameSite` dos cookies. |

Não publique valores reais de `CLIENT_SECRET` ou `COOKIE_KEY` em documentação,
controle de versão ou apresentações.

Com as dependências Python instaladas e o ambiente configurado, o ponto de
entrada do backend é `main.py`; ele inicia o serviço em `http://localhost:8000`.
O backend declara Python `>=3.14` em `pyproject.toml`.

### Frontend

Na raiz do repositório `gitred-frontend`:

```bash
npm install
npm start
```

O script `start` executa o servidor Angular na porta 4200 e carrega a
configuração de proxy do `angular.json`. Outros comandos disponíveis:

```bash
npm test       # testes unitários configurados no projeto
npm run lint   # lint de TypeScript e templates
npm run build  # compilação da aplicação
```

Para validar somente o frontend, `npm run build` verifica se a aplicação
compila. Para testar funcionalidades que dependem de dados, também é necessário
que backend, Forgejo e configuração OAuth estejam funcionando.

## 12. Testes e qualidade

O frontend contém testes unitários próximos de componentes e serviços em
arquivos `*.spec.ts`. O script `npm test` executa o alvo de testes configurado
no Angular CLI. Há testes, por exemplo, para autenticação, busca e operações de
repositório.

Os testes ajudam a verificar comportamentos de unidades do frontend, mas não
substituem um teste integrado do fluxo inteiro. Uma validação manual do sistema
completo deve incluir login, uma operação autenticada, retorno de erro e
logout.

## 13. Escopo atual e possíveis evoluções

Os pontos abaixo distinguem o que existe hoje de melhorias possíveis; não são
descritos como funcionalidades já concluídas.

### Comportamentos e limites observados

- As rotas `/repositories/search` e `/users/search` carregam a mesma página
  composta de busca, que mostra as seções de repositórios e usuários juntas.
- O token Bearer GitRed tem vida curta. O frontend limpa seu cache ao receber
  `401`, mas o interceptor não repete automaticamente a chamada que falhou.
- O backend renova a sessão ao emitir um novo token GitRed quando necessário;
  o proxy HTTP genérico não implementa por si só uma renovação e repetição
  automática para qualquer resposta `401` do Forgejo.
- O link apresentado após a criação do repositório contém uma substituição de
  URL para endereços locais (`localhost`). Uma implantação em outro domínio
  precisa adaptar essa lógica.
- A aplicação depende do Forgejo e do backend para autenticação e dados; sem
  eles, recursos que consultam a API não funcionam como fluxo completo.

### Melhorias que podem ser consideradas

- configurar URLs por ambiente em vez de depender de endereços locais;
- decidir se as rotas de busca devem continuar combinadas ou abrir resultados
  separados;
- melhorar testes integrados entre frontend, backend e Forgejo;
- definir uma política explícita para falhas de rede, tokens vencidos e
  repetição segura de chamadas;
- ampliar gradualmente as áreas funcionais, se fizerem parte dos objetivos do
  produto.

## 14. Vocabulário essencial

| Termo | Significado neste projeto |
| --- | --- |
| **API** | Endpoints HTTP usados para solicitar ou alterar dados. |
| **BFF** | Backend intermediário adaptado às necessidades do frontend. |
| **Componente** | Unidade Angular que combina comportamento TypeScript e template. |
| **Endpoint** | Caminho específico de uma API, como `/api/me`. |
| **Forgejo** | Serviço de hospedagem de repositórios Git usado como origem dos dados. |
| **Guard** | Função do Router que permite, redireciona ou bloqueia uma navegação. |
| **Interceptor** | Código que observa ou modifica requisições HTTP; aqui, adiciona o Bearer. |
| **OAuth** | Protocolo usado para autorizar o GitRed a acessar a conta Forgejo. |
| **Observable** | Representação RxJS de um valor que pode chegar no futuro, como uma resposta HTTP. |
| **Rota** | Associação entre uma URL e o componente que a aplicação deve exibir. |
| **Service** | Classe Angular que concentra uma responsabilidade compartilhada, como acesso à API. |
| **Signal** | Valor reativo do Angular que notifica a interface quando muda. |
| **SPA** | Aplicação web que atualiza páginas no navegador sem recarregar todo o documento. |
| **Token Bearer** | Credencial enviada no cabeçalho HTTP para autorizar uma chamada. |

## 15. Roteiro sugerido para apresentação oral

1. **Apresente o propósito:** “O GitRed é uma interface web para acessar
   repositórios e usuários hospedados no Forgejo.”
2. **Mostre as três partes:** navegador/frontend, backend BFF e Forgejo; explique
   que o Forgejo continua sendo a origem dos dados.
3. **Demonstre o login:** explique que o OAuth acontece entre backend e
   Forgejo, e que o frontend usa uma sessão/token para chamar a API.
4. **Demonstre uma funcionalidade:** por exemplo, buscar um repositório, abrir
   uma branch e visualizar um arquivo.
5. **Aponte o caminho no código:** página em `features`, chamada HTTP em
   `core/services`, token no interceptor e encaminhamento no backend.
6. **Encerre com o escopo:** cite busca, perfis, criação e consulta de
   repositórios, e comente as melhorias futuras sem confundi-las com o que já
   está implementado.
