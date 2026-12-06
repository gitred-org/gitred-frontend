# Feature Home

## Para que serve

A feature `home` reúne os pontos de entrada para as principais áreas do GitRed:
o painel inicial, a busca geral e o menu que leva à criação de repositórios.
Ela organiza a navegação entre funcionalidades, mas não implementa a listagem
ou a criação de repositórios em si.

## Como a pessoa usa

### Painel inicial

A rota `/dashboard` apresenta uma mensagem de boas-vindas e atalhos para:

- explorar repositórios;
- criar um repositório;
- abrir o próprio perfil, quando o login da sessão puder ser carregado.

Ao abrir o painel, o componente consulta o usuário autenticado. Essa consulta
serve para montar o link do perfil; se falhar, os outros atalhos continuam
disponíveis e a página mostra uma mensagem informativa.

### Busca geral

O campo de busca pode ser usado no cabeçalho. A pessoa informa um termo e
pressiona Enter ou seleciona **Buscar**. O componente remove espaços no começo
e no fim; se o termo ficar vazio, não navega. Caso contrário, abre
`/search?q=termo`.

A página de resultados combina duas seções:

1. resultados de repositórios;
2. resultados de usuários.

As duas seções leem o mesmo parâmetro `q` da URL e fazem suas próprias
requisições. Assim, a busca é apresentada em uma única página, sem misturar os
formatos de resultado. Quando o termo muda, cada seção atualiza os dados e
mostra o estado adequado: inicial, carregando, erro, sem resultados ou lista de
resultados.

### Menu de criação

O menu de criação do cabeçalho oferece um atalho para
`/repositories/create`. Ele apenas encaminha a pessoa para o formulário; a
funcionalidade de criação está documentada na feature
[Repositories](../repositories/README.md).

## Como o código se organiza

| Caminho | Responsabilidade |
| --- | --- |
| `create/` | Menu de criação reutilizado no cabeçalho. |
| `pages/dashboard/` | Painel inicial e atalhos baseados no usuário atual. |
| `search/search.ts` | Recebe o termo e navega para a URL de resultados. |
| `search/search-results.ts` | Compõe os resultados de repositórios e usuários. |

O campo de busca não consulta a API diretamente. Ele grava o termo na URL, e
os componentes de resultados observam esse parâmetro e chamam os serviços
específicos de cada domínio. Isso permite compartilhar ou recarregar uma busca
usando o próprio endereço da página.

## Relação com rotas e outras áreas

As páginas principais desta feature são declaradas em
[`app.routes.ts`](../../app.routes.ts). As rotas do painel e da busca exigem
autenticação. O cabeçalho que contém a busca e o menu é parte do layout
compartilhado, enquanto as telas de resultados são compostas por componentes de
`repositories` e `users`.

Para entender a busca de repositórios, consulte
[Repositories](../repositories/README.md); para a seção de usuários e seus
perfis, consulte [Users](../users/README.md).
