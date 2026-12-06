# Features, layout e serviços

Este documento explica como as funcionalidades do frontend são divididas e
como o código percorre o caminho entre uma tela e os dados da API. O foco está
nas pastas `src/app/features`, `src/app/core/layout` e
`src/app/core/services`.

## Visão do fluxo

Uma página normalmente não conversa com o Forgejo diretamente. O componente
controla a interação e o estado visual, um serviço executa a chamada HTTP, e o
backend do GitRed encaminha a solicitação à API do Forgejo.

```text
Componente da página
  ├─ lê parâmetros da rota e interações da pessoa
  ├─ mantém estado da tela (carregando, dados, erros)
  └─ chama um serviço
       ↓
Serviço de dados
  └─ faz uma requisição HTTP para /api/...
       ↓
Interceptor global de autenticação
  └─ acrescenta o token quando a chamada é para /api
       ↓
Backend GitRed → API do Forgejo
```

O componente recebe a resposta do serviço e atualiza os dados que o template
mostra. O `accessTokenInterceptor` é configurado globalmente em
`src/app/app.config.ts`; detalhes sobre ele e sobre a sessão estão em
[Core Auth](../src/app/core/auth/README.md).

## Como o código está dividido

```text
src/app/
├── features/
│   ├── home/
│   ├── repositories/
│   └── users/
├── core/
│   ├── layout/
│   └── services/
└── app.routes.ts
```

- **`features`** contém páginas e componentes ligados às funcionalidades que a
  pessoa usa.
- **`core/layout`** contém elementos de interface compartilhados entre páginas,
  como o cabeçalho e a navegação lateral.
- **`core/services`** concentra as chamadas HTTP e os tipos de dados usados
  pelas áreas de usuários e repositórios.
- **`app.routes.ts`** conecta os endereços do navegador às páginas. As rotas
  protegidas passam pelos guards de autenticação.

Para uma explicação focada no propósito e no fluxo de cada feature, consulte:

- [Home](../src/app/features/home/README.md)
- [Repositories](../src/app/features/repositories/README.md)
- [Users](../src/app/features/users/README.md)

Para as responsabilidades compartilhadas da aplicação, consulte:

- [Auth](../src/app/core/auth/README.md)
- [Layout](../src/app/core/layout/README.md)
- [Services](../src/app/core/services/README.md)
- [Theme](../src/app/core/theme/README.md)

As telas são componentes Angular. Em geral, o arquivo `.ts` contém o estado e
as ações, e o `.html` descreve o que aparece para cada estado. Signals guardam
valores que a tela precisa observar; RxJS organiza operações assíncronas, como
requisições HTTP e mudanças nos parâmetros da rota.

## Feature `home`

### Painel

`features/home/pages/dashboard` é a tela inicial depois do login. O componente
consulta o usuário atual por `UsersService.userGetCurrent()` e usa o nome
recebido para montar um atalho ao perfil. Também apresenta atalhos para explorar
repositórios e criar um novo. Se a consulta de perfil falhar, a tela registra o
erro e apresenta uma mensagem associada ao atalho.

### Busca geral

O cabeçalho usa `features/home/search` para receber um termo. Ao pressionar
Enter ou o botão de busca, o componente remove espaços no começo e no fim; se
restar algum conteúdo, navega para `/search?q=...`.

`features/home/search/search-results` reúne dois componentes:

- `features/repositories/pages/repo-search`, que busca repositórios;
- `features/users/pages/user-search`, que busca usuários.

Cada um observa o parâmetro `q` da URL e chama o serviço correspondente quando
há um termo. Os dois resultados aparecem na mesma página. Se o termo mudar, a
busca anterior pode ser substituída pela nova; a tela também informa os estados
de carregamento, vazio e erro.

### Menu de criação

`features/home/create` implementa o menu de criação usado pelo cabeçalho. Ele
fornece as opções de interface para iniciar ações de criação; a criação do
repositório em si é realizada pela página descrita na seção de repositórios.

## Feature `repositories`

### Lista de repositórios

`features/repositories/pages/repo-list` carrega duas listas em paralelo:

1. repositórios públicos, ordenados pela API por atualização;
2. repositórios da pessoa autenticada.

O componente usa páginas de até 50 itens e mantém controles de carregamento
adicional para cada lista. Ao combinar novas páginas, evita duplicatas usando o
nome completo do repositório, sem diferenciar maiúsculas de minúsculas. Se uma
requisição falhar, a interface mantém uma mensagem de erro em vez de tratar a
falha como uma lista carregada com sucesso.

### Criação

`features/repositories/pages/repo-create` exibe um formulário com nome,
descrição opcional e opção de visibilidade privada. A validação exige um nome
que não esteja vazio nem seja composto somente por espaços. Antes de enviar, o
componente remove espaços excedentes das extremidades do nome e da descrição.

O envio chama `RepositoriesService.repositorieCreate()`, que faz um `POST` para
`/api/repos`. Enquanto aguarda, a tela desabilita o envio e mostra o estado de
criação; depois apresenta o resultado ou uma mensagem de erro.

### Busca de repositórios

`features/repositories/pages/repo-search` é responsável pela seção de
repositórios nos resultados da busca geral. Ele lê `q` da URL e chama
`RepositoriesService.repositorieSearch()`. A mudança do parâmetro limpa os
resultados anteriores, atualiza o carregamento e inicia a busca para o novo
termo.

### Detalhes e conteúdo

`features/repositories/pages/repo-view` recebe `owner` e `repo` pela rota
`/repositories/:owner/:repo`. Ao abrir ou trocar de repositório, busca em
paralelo os detalhes e as branches. Depois carrega o conteúdo da branch padrão.

Na página, a pessoa pode:

- trocar a branch selecionada;
- navegar por diretórios e voltar usando o caminho de navegação;
- abrir um arquivo de texto e copiar seu conteúdo;
- consultar o comando `git clone`;
- ver instruções de inicialização quando o repositório está vazio.

Diretórios são exibidos antes dos arquivos. Arquivos cujo conteúdo contém
caracteres nulos são tratados como binários e não são exibidos como texto. Os
carregamentos e erros de detalhes, diretórios e arquivos têm estados separados.

## Feature `users`

### Busca de usuários

`features/users/pages/user-search` fornece a seção de usuários na página de
resultados. Ela também observa o parâmetro `q`, chama
`UsersService.userSearch()` e controla os estados de busca, resultado vazio e
erro.

### Perfil

`features/users/pages/user-profile` recebe `username` pela rota
`/users/:username`. Para preencher a página, busca o perfil do usuário e até
seis repositórios desse usuário em paralelo.

O perfil é essencial para exibir a página; a lista de repositórios é
complementar. Por isso, se a lista falhar, o perfil ainda pode ser mostrado com
uma mensagem específica para os repositórios. A página exibe informações como
nome, login, avatar, data de criação, seguidores e repositórios públicos.

## Layout compartilhado

### Cabeçalho

`core/layout/header` compõe a barra superior. Ela reúne:

- o controle para abrir ou fechar a navegação lateral;
- o menu de criação (`features/home/create`);
- o campo de busca geral (`features/home/search`).

O componente também ajusta seu espaço quando a barra lateral aberta se sobrepõe
ao cabeçalho em telas maiores.

### Navegação lateral

`core/layout/navigation` apresenta links para o painel e a lista de
repositórios. Quando o nome do usuário atual está disponível, inclui também um
link para o perfil.

Ao iniciar, a navegação verifica a sessão. Se houver sessão válida, busca os
dados do usuário para montar o link do perfil. A opção de sair chama
`SessionService.logout()`; após sucesso, limpa o nome exibido, fecha a
navegação móvel e volta à rota inicial. Em caso de erro, mostra uma mensagem e
mantém a pessoa na aplicação.

O cabeçalho e a navegação são incluídos pelo componente raiz `App`, em
`src/app/app.ts`. O layout não é exibido nas rotas de entrada (`/` e `/login`).

## Serviços e tipos de dados

Os serviços usam o `HttpClient` do Angular e retornam observables. Eles cuidam
do endereço da API, dos parâmetros e do tipo esperado da resposta; as páginas
decidem quando chamar o serviço e como apresentar o resultado.

### `RepositoriesService`

Arquivo: `core/services/repositories/repositories.service.ts`

Este serviço agrupa operações de repositório:

| Operação | Endpoint chamado |
| --- | --- |
| Buscar repositórios | `GET /api/repositories/search` |
| Listar repositórios públicos | `GET /api/repositories/search` com filtros e paginação |
| Listar repositórios da pessoa atual | `GET /api/repos` |
| Listar repositórios de um usuário | `GET /api/users/{username}/repos` |
| Criar repositório | `POST /api/repos` |
| Obter detalhes | `GET /api/repos/{owner}/{repo}` |
| Listar conteúdo de uma pasta | `GET /api/repos/{owner}/{repo}/contents/...` |
| Listar branches | `GET /api/repos/{owner}/{repo}/branches` |
| Obter conteúdo de arquivo | `GET /api/repos/{owner}/{repo}/raw/...` |

O serviço codifica parâmetros de caminho e consulta para que nomes e termos com
caracteres especiais sejam enviados corretamente. As interfaces relacionadas,
em `repositories.interface.ts`, descrevem estruturas como resumo, detalhes,
branch, conteúdo e dados de criação do repositório.

### `UsersService`

Arquivo: `core/services/users/users.service.ts`

Este serviço oferece três operações:

| Operação | Endpoint chamado |
| --- | --- |
| Buscar usuários | `GET /api/users/search` |
| Obter perfil pelo login | `GET /api/users/{username}` |
| Obter usuário autenticado | `GET /api/me` |

`users.interface.ts` define os formatos esperados para resultados de busca e
perfis.

As interfaces TypeScript ajudam o código a trabalhar com respostas estruturadas,
mas não substituem a validação do backend: elas não verificam por conta própria
o conteúdo recebido em tempo de execução.

## Rotas relacionadas a estas áreas

As rotas são declaradas centralmente em `src/app/app.routes.ts`. Entre as
principais:

| Rota | Página/componente |
| --- | --- |
| `/dashboard` | Painel |
| `/repo-list` | Lista de repositórios |
| `/repositories/create` | Formulário de criação |
| `/search` | Resultados de busca |
| `/repositories/search` | Também carrega os resultados de busca |
| `/users/search` | Também carrega os resultados de busca |
| `/users/:username` | Perfil do usuário |
| `/repositories/:owner/:repo` | Detalhes do repositório |

**Observação sobre a busca:** há rotas para `/repositories/search` e
`/users/search`, mas atualmente ambas carregam `SearchResults`, que apresenta a
busca de repositórios e de usuários juntas. Os componentes
`RepoSearch` e `UserSearch` são seções dessa página, não páginas isoladas nessa
configuração.

## Onde continuar lendo o código

- Para entender as telas, comece pelo arquivo `.ts` da página e depois leia o
  `.html` correspondente.
- Para descobrir de onde vêm os dados, procure a chamada ao serviço no
  componente e acompanhe o método em `core/services`.
- Para conferir a forma dos dados esperados, abra o arquivo `.interface.ts` da
  área.
- Para entender por que uma página exige login ou qual componente uma URL abre,
  consulte `src/app/app.routes.ts` e `src/app/core/auth/auth.guard.ts`.

Os testes ficam próximos das implementações, em arquivos `.spec.ts`, e cobrem
comportamentos de páginas e serviços.
