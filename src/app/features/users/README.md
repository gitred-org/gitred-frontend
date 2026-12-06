# Feature Users

## Para que serve

A feature `users` permite encontrar contas no Forgejo e consultar um perfil
público. Ela exibe informações devolvidas pela API, mas não oferece ações de
edição de perfil, seguir usuários ou administrar contas.

## Funcionalidades

### Buscar usuários

A busca de usuários aparece como uma seção da página de busca geral. A pessoa
informa um termo no campo do cabeçalho e a URL recebe esse valor como parâmetro
`q`, por exemplo, `/search?q=ana`.

O componente observa o parâmetro, remove espaços nas extremidades e consulta o
serviço de usuários. Se o termo mudar, os resultados anteriores são limpos e
a seção mostra o novo estado de carregamento. A interface distingue:

- estado inicial, antes de uma busca;
- carregamento;
- erro na consulta;
- busca concluída sem resultados;
- lista de usuários encontrados.

Cada cartão pode apresentar avatar, nome, login, descrição, localização, site
pessoal e contagens de seguidores, pessoas seguidas e repositórios estrelados.
O nome exibido no cartão — nome completo ou login — leva à página do perfil.
Sites pessoais são abertos em outra aba.

### Consultar um perfil

A rota `/users/:username` abre o perfil do login indicado na URL. A página
solicita os dados do usuário e, em paralelo, até seis repositórios associados
àquela conta.

O perfil é o dado principal: se a consulta falhar, a página apresenta um erro
principal. A lista de repositórios é complementar; se apenas ela falhar, o
perfil continua visível e a mensagem de erro fica restrita à seção de
repositórios.

Quando os dados estão disponíveis, o perfil apresenta avatar, nome, login,
e-mail quando informado, data de criação, seguidores e pessoas seguidas. Os
repositórios carregados aparecem como cartões que levam às respectivas páginas
de detalhes.

## Como o código se organiza

| Caminho | Responsabilidade |
| --- | --- |
| `pages/user-search/` | Seção de usuários na página de resultados de busca. |
| `pages/user-profile/` | Carregamento e apresentação de um perfil e seus repositórios. |

Os componentes chamam `UsersService` para buscar usuários e dados de perfil.
Para obter a lista de repositórios do perfil, usam `RepositoriesService`.
Esses serviços e seus tipos de resposta estão em
[`core/services/users`](../../core/services/users/) e
[`core/services/repositories`](../../core/services/repositories/).

## Rotas e relação com outras features

As rotas são declaradas em [`app.routes.ts`](../../app.routes.ts). A rota do
perfil é `/users/:username` e exige autenticação. A busca de usuários é
carregada junto à busca de repositórios na página `/search`; a composição da
página está descrita em [Home](../home/README.md).

Para detalhes sobre os cartões e a navegação de repositórios do perfil,
consulte [Repositories](../repositories/README.md).
