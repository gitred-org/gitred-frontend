# Core Services

## Para que servem

A área `core/services` centraliza as chamadas HTTP de usuários e repositórios,
além dos tipos TypeScript usados para representar os dados. Dessa forma, os
componentes das features decidem quando buscar ou enviar informações, enquanto
os serviços conhecem os endpoints e os parâmetros da API.

As chamadas são feitas pelo `HttpClient` para rotas relativas `/api/...`.
Como o interceptor de autenticação está registrado globalmente, as chamadas
que exigem sessão recebem o Bearer sem que cada serviço precise montá-lo.
O backend do GitRed recebe essas chamadas e as encaminha ao Forgejo.

```text
Componente da feature
      ↓ chama método do serviço
UsersService ou RepositoriesService
      ↓ HttpClient em /api/...
Interceptor de autenticação
      ↓
Backend GitRed → API do Forgejo
```

## Serviço de usuários

`users/users.service.ts` contém `UsersService`, com operações para:

| Método | Requisição | Uso |
| --- | --- | --- |
| `userSearch(query)` | `GET /api/users/search?q=...` | Encontrar usuários pelo termo informado. |
| `userGet(username)` | `GET /api/users/{username}` | Carregar o perfil de um login. |
| `userGetCurrent()` | `GET /api/me` | Consultar a pessoa autenticada. |

O termo de busca e o login são codificados para serem enviados com segurança
como partes da URL. O serviço retorna observables do `HttpClient`; componentes
podem então decidir como apresentar carregamento, resultados e erros.

`users/users.interface.ts` define os formatos esperados para resultados de
busca e perfil. As páginas de busca, perfil, painel e navegação consomem esses
métodos em diferentes fluxos.

## Serviço de repositórios

`repositories/repositories.service.ts` contém `RepositoriesService`, que
agrupa operações de pesquisa, listagem, criação e leitura de repositórios:

| Método | Requisição | Uso |
| --- | --- | --- |
| `repositorieSearch(query)` | `GET /api/repositories/search?q=...` | Buscar repositórios pelo termo. |
| `repositorieListPublic(page)` | `GET /api/repositories/search` com filtros de visibilidade e paginação | Listar projetos públicos por atualização. |
| `repositorieListUser(page)` | `GET /api/repos` com paginação | Listar repositórios da conta atual. |
| `repositorieListByUser(username, page, limit)` | `GET /api/users/{username}/repos` | Listar repositórios de uma conta. |
| `repositorieCreate(repository)` | `POST /api/repos` | Criar um repositório. |
| `repositorieGet(owner, repository)` | `GET /api/repos/{owner}/{repository}` | Obter detalhes e metadados. |
| `repositorieContents(owner, repository, path, ref)` | `GET /api/repos/.../contents/...` | Listar o conteúdo de uma pasta em uma branch. |
| `repositoriesBranches(owner, repository)` | `GET /api/repos/{owner}/{repository}/branches` | Obter branches disponíveis. |
| `repositorieRawFile(owner, repository, path, ref)` | `GET /api/repos/.../raw/...` | Obter o conteúdo de um arquivo como texto. |

O tamanho padrão das páginas de listagem é 50 itens. Nos caminhos, proprietário,
repositório e cada segmento de arquivo são codificados individualmente; isso
preserva as barras que separam pastas sem deixar caracteres especiais
interpretados como parte da URL.

`repositories/repositories.interface.ts` descreve resumos, respostas de busca,
dados de criação, detalhes, branches e itens de conteúdo. Esses tipos ajudam a
verificar o uso dos dados durante a compilação, mas não validam o JSON recebido
em tempo de execução.

## Erros e responsabilidades

Os serviços não transformam falhas HTTP em resultados de sucesso nem decidem
qual mensagem deve aparecer na tela. Erros continuam no observable e são
tratados pela feature que iniciou a operação. Por exemplo, uma página pode
mostrar uma mensagem específica e manter outros dados já carregados.

Os serviços também não controlam estado visual como `loading`, nem sabem qual
rota deve ser aberta depois de uma resposta. Essa separação mantém os mesmos
endpoints reutilizáveis por diferentes componentes.

Para ver como as features consomem os serviços, consulte os guias de
[Repositories](../../features/repositories/README.md),
[Users](../../features/users/README.md) e [Home](../../features/home/README.md).
O interceptor que autentica as chamadas está explicado em
[Auth](../auth/README.md).
