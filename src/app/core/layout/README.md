# Core Layout

## Para que serve

A área `core/layout` fornece a estrutura visual compartilhada pelas páginas
autenticadas: a navegação lateral e a barra superior. O componente raiz `App`
decide quando essa estrutura aparece e coloca a página selecionada pelo
Angular Router dentro do layout.

## Estrutura visual

```text
App
├── Navegação lateral (SideNavigation)
└── Área principal
    ├── Barra superior (Navbar)
    │   ├── controle da navegação
    │   ├── menu de criação
    │   └── campo de busca
    └── Página ativa (RouterOutlet)
```

`App` inclui os componentes do layout somente quando a rota atual não é `/` nem
`/login`. Na tela de entrada, o conteúdo é exibido diretamente, sem barra
superior ou navegação lateral. A condição é atualizada após eventos de
navegação do Router.

## Barra superior

`header/` implementa `Navbar`. Ela apresenta:

- um botão que abre e fecha a navegação lateral, com estado acessível por
  `aria-expanded`;
- o menu de criação, importado da feature `home`;
- o campo de busca geral, também importado de `home`.

Em telas maiores, a barra lateral pode sobrepor parte do cabeçalho. Signals
computados observam o estado do menu e ajustam as margens e o espaçamento do
cabeçalho quando isso acontece. Em telas móveis, o estado do painel móvel é
considerado separadamente.

## Navegação lateral

`navigation/` implementa `SideNavigation`. Ela oferece links para o painel e a
lista de repositórios. Quando consegue carregar o login da pessoa autenticada,
também mostra um link para o perfil.

Ao inicializar, o componente confirma a sessão por meio de `SessionService`.
Se houver token, consulta o usuário atual pelo `UsersService` para montar o
link de perfil. Se não houver sessão, oferece a ação **Entrar**; com sessão
ativa, oferece **Sair**.

Ao selecionar um link em um dispositivo móvel, a navegação fecha o painel. O
link da página atual recebe estado ativo para que a pessoa saiba onde está. O
logout desabilita o botão enquanto a requisição está em andamento e mostra uma
mensagem se falhar.

## Arquivos principais

| Caminho | Responsabilidade |
| --- | --- |
| `header/` | Barra superior, controle da sidebar, busca e menu de criação. |
| `navigation/` | Links principais, perfil e ações de autenticação. |
| [`app.ts`](../../app.ts) | Controla a presença do layout e inicializa o serviço de tema. |
| [`app.html`](../../app.html) | Compõe sidebar, cabeçalho e `RouterOutlet`. |

As rotas definem qual página aparece no `RouterOutlet`; o layout não carrega
por conta própria os dados específicos de cada feature. Para a lógica de
sessão usada pela navegação, consulte [Auth](../auth/README.md). Para busca e
criação, consulte [Home](../../features/home/README.md).
