# Core Auth

## Para que serve

A área `core/auth` conecta a interface do GitRed ao fluxo de autenticação
mantido pelo backend. O frontend inicia o login, confirma se há uma sessão,
obtém um token de acesso para as chamadas da API e protege as rotas que exigem
autenticação.

O frontend não recebe a senha do Forgejo. O navegador inicia o fluxo pelo
endpoint do backend `/auth/login`; o backend coordena a autenticação e mantém
a sessão do navegador. Quando o frontend precisa acessar a API, solicita ao
backend um access token.

## Fluxo de autenticação

```text
Pessoa seleciona "Entrar com Forgejo"
        ↓
Frontend abre /auth/login
        ↓
Backend conduz a autenticação e mantém a sessão do navegador
        ↓
Guard confirma a sessão em POST /auth/access-token
        ↓
SessionService mantém o token e sua expiração no navegador
        ↓
Interceptor envia Authorization: Bearer ... nas chamadas /api
        ↓
Backend GitRed encaminha a solicitação à API do Forgejo
```

### Entrar

A página inicial (`/`) é apresentada pelo componente `Login`. Seu botão faz
uma navegação completa do navegador para `/auth/login`; isso permite que o
backend redirecione a pessoa durante o fluxo de autenticação.

### Manter e verificar a sessão

`SessionService` centraliza as operações da sessão:

- `verifySession()` sempre pede ao backend um token novo. Os guards usam essa
  verificação para decidir se uma rota pode ser aberta.
- `getAccessToken()` reutiliza um token em cache que ainda esteja válido ou
  solicita outro ao backend.
- `logout()` solicita o encerramento da sessão ao backend e só limpa o cache
  local quando a chamada conclui com sucesso.
- `clearAccessToken()` remove o token local. É chamado no logout bem-sucedido e
  quando uma chamada da API recebe `401`.

O token e seu horário de expiração ficam no `localStorage`. O frontend deixa
de reutilizá-lo quando está vencido ou a 15 segundos (ou menos) da expiração.
Solicitações simultâneas por um token compartilham a mesma chamada ao backend.
Uma resposta `401` ao solicitar o token representa ausência de sessão; outros
erros são propagados para quem chamou o serviço.

### Proteger as rotas

`authGuard` confirma a sessão antes de permitir uma rota protegida. Sem token,
ou se a verificação falhar, encaminha a navegação à página inicial.
`guestGuard` faz o inverso na rota de entrada: se já existe uma sessão válida,
encaminha a pessoa para `/repo-list`; se não, permite mostrar o login.

As rotas e seus guards estão declarados em
[`app.routes.ts`](../../app.routes.ts).

### Autenticar chamadas da API

`accessTokenInterceptor` é registrado no `HttpClient` global em
[`app.config.ts`](../../app.config.ts). Ele atua nas requisições cuja URL
começa com `/api`: obtém um token e, quando disponível, acrescenta o cabeçalho
`Authorization: Bearer <token>`. Chamadas como `/auth/login`,
`/auth/access-token` e `/auth/logout` seguem sem esse cabeçalho.

Se a API devolver `401`, o interceptor limpa o token local e continua
propagando o erro. Assim, a tela que iniciou a chamada ainda pode apresentar
seu próprio estado de falha.

### Encerrar a sessão

A opção **Sair** da navegação chama `SessionService.logout()`. Quando o backend
confirma o logout, a interface limpa o login exibido, fecha o menu móvel e
volta para `/`. Se a chamada falhar, mostra uma mensagem e não apresenta o
logout como concluído.

## Arquivos principais

| Caminho | Responsabilidade |
| --- | --- |
| `login/` | Tela de entrada e início do fluxo de autenticação do backend. |
| `session.service.ts` | Verificação, cache e remoção do token; logout. |
| `auth.guard.ts` | Permite ou redireciona navegações conforme a sessão. |
| `access-token.interceptor.ts` | Acrescenta o Bearer às chamadas `/api` e reage a `401`. |
| `forgejo-api.service.ts` | Chamada tipada a `GET /api/user`, usada pela tela de teste da API. |

O `SessionService` usa `withCredentials: true` nas chamadas de obtenção de
token e logout para que o navegador envie o cookie de sessão ao backend. O
Bearer é usado nas chamadas `/api`; ele não substitui o cookie que mantém a
sessão no backend.

## Onde a autenticação é usada

- As rotas de páginas de funcionalidades exigem `authGuard`.
- A rota `/` usa `guestGuard` e apresenta o login quando não há sessão.
- O interceptor é aplicado ao `HttpClient` da aplicação, e não precisa ser
  chamado manualmente pelas features.
- `ForgejoApiService` é consumido pela área de teste da API para consultar o
  usuário autenticado.

Para entender a navegação que oferece as ações de entrar e sair, consulte
[Layout](../layout/README.md). Para ver como o interceptor acompanha as
requisições de dados, consulte [Services](../services/README.md).
