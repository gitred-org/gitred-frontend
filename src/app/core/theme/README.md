# Core Theme

## Para que serve

A área `core/theme` sincroniza a aparência do GitRed com a preferência de tema
do sistema operacional. Atualmente, o tema segue a configuração de cores do
sistema; esta área não oferece um controle manual de tema na interface.

## Como funciona

`SystemThemeService` consulta a media query
`prefers-color-scheme: dark`. Se o sistema estiver no modo escuro, o serviço
adiciona a classe `dark` ao elemento raiz do documento; se estiver no modo
claro, remove essa classe.

O serviço aplica o estado assim que é inicializado e registra um listener para
reagir a mudanças posteriores na preferência do sistema. Quando o ciclo de
vida do Angular que possui o serviço termina, o listener é removido.

O acesso ao documento e à janela é protegido: se o ambiente não oferecer
`window` ou `matchMedia`, o serviço não tenta usar essas APIs. Isso evita
depender diretamente de globais do navegador em ambientes onde elas não
existem.

## Onde é inicializado

O componente raiz [`App`](../../app.ts) injeta `SystemThemeService` e chama
`initialize()` ao ser construído. Assim, a classe `dark` é aplicada antes das
páginas internas serem usadas. Os estilos globais e os componentes podem
reagir a essa classe.

## Arquivo principal

| Caminho | Responsabilidade |
| --- | --- |
| `system-theme.service.ts` | Lê a preferência do sistema, aplica `dark` e limpa o listener. |

Para entender como o tema faz parte da estrutura visual, consulte
[Layout](../layout/README.md).
