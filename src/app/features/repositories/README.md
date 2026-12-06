# Feature Repositories

## Para que serve

A feature `repositories` reúne as telas para descobrir, criar e consultar
repositórios hospedados no Forgejo. Os componentes cuidam da interação e dos
estados visuais; as chamadas HTTP e os formatos de resposta ficam nos serviços
compartilhados de `core`.

## Funcionalidades

### Explorar e listar repositórios

A rota `/repo-list` mostra duas listas separadas:

- **Meus repositórios:** repositórios associados à conta autenticada, públicos
  ou privados;
- **Repositórios públicos:** projetos públicos disponíveis para exploração.

As duas primeiras páginas são solicitadas em paralelo. Cada lista é carregada
em páginas de até 50 itens e tem seu próprio botão **Carregar mais** e estado
de erro de paginação. Ao combinar novas páginas, a tela evita duplicatas pelo
nome completo do repositório. A lista pública também filtra itens privados.

Os cartões mostram dados como proprietário, descrição, linguagem, estrelas,
forks e data de atualização. Selecionar o nome abre os detalhes do
repositório; selecionar o proprietário abre o perfil correspondente.

### Criar um repositório

A rota `/repositories/create` apresenta um formulário com nome, descrição
opcional e opção de visibilidade privada. O nome é obrigatório e precisa
conter pelo menos um caractere que não seja espaço. Antes do envio, espaços
excedentes nas extremidades do nome e da descrição são removidos.

Durante o envio, o botão indica que a criação está em andamento e impede
submissões simultâneas. Em caso de sucesso, a página mostra o nome completo do
repositório e um link para abri-lo. Em caso de falha, apresenta uma mensagem
sem apagar os dados já preenchidos.

O menu **Criar Repositório** no cabeçalho é apenas um atalho para este
formulário. A criação propriamente dita é feita pelo serviço de repositórios,
que encaminha a solicitação ao backend do GitRed e ao Forgejo.

### Buscar repositórios

A busca de repositórios é uma das seções da busca geral. A pessoa digita um
termo no campo do cabeçalho; o termo aparece no parâmetro `q` da URL e esta
feature consulta o serviço de busca.

Os resultados são exibidos em cartões com informações do projeto e links para
o proprietário e para a página do repositório. A seção diferencia a ausência
de uma busca, o carregamento, a falha, uma busca sem resultados e uma busca
bem-sucedida. Ela acompanha mudanças do termo na URL, então uma nova busca
substitui os resultados anteriores.

### Consultar um repositório

A rota `/repositories/:owner/:repo` abre a página de detalhes. A tela obtém o
proprietário e o nome a partir da URL e carrega em paralelo os metadados do
repositório e suas branches. Depois, lista os arquivos da branch padrão.

Na página, a pessoa pode:

- consultar descrição, proprietário e comando `git clone`;
- selecionar outra branch e voltar à raiz dos arquivos;
- abrir pastas e navegar entre elas usando o breadcrumb;
- selecionar um arquivo de texto, ler seu conteúdo e copiá-lo;
- fechar o visualizador do arquivo;
- ver comandos de inicialização quando o repositório ainda está vazio.

Pastas aparecem antes dos arquivos. O carregamento de detalhes, pastas e
arquivos tem estados separados. Arquivos cujo conteúdo contém um caractere
nulo são tratados como provavelmente binários e não são apresentados no
visualizador de texto.

## Como o código se organiza

| Caminho | Responsabilidade |
| --- | --- |
| `pages/repo-list/` | Listas pessoal e pública, paginação e cartões. |
| `pages/repo-create/` | Formulário, validação e envio de criação. |
| `pages/repo-search/` | Seção de repositórios nos resultados da busca geral. |
| `pages/repo-view/` | Detalhes, branches, navegação de diretórios e arquivos. |

Os componentes usam `RepositoriesService` para obter e alterar dados. As
interfaces das respostas e dos parâmetros ficam junto ao serviço, em
[`core/services/repositories`](../../core/services/repositories/). A feature
não acessa o Forgejo diretamente: as chamadas passam pela API do backend do
GitRed.

## Rotas e autenticação

As rotas são configuradas em [`app.routes.ts`](../../app.routes.ts). As páginas
da lista, criação e detalhes exigem autenticação. A busca também é exibida
somente em uma rota protegida; ela faz parte da página conjunta descrita na
feature [Home](../home/README.md).

## Limites atuais

- O perfil de outro usuário mostra uma amostra de até seis repositórios; essa
  lista pertence à feature [Users](../users/README.md).
- As listas da página `/repo-list` usam paginação por páginas de 50 itens.
- As rotas `/repositories/search` e `/users/search` também carregam a página
  conjunta de resultados; a busca geral é iniciada pelo cabeçalho em `/search`.
