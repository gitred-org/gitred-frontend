# Autenticação da aplicação

Este documento descreve os componentes de autenticação implementados em `src/app/auth`.

## Visão geral

O frontend não troca diretamente usuário e senha com a API do Forgejo. Ele utiliza um BFF (Backend For Frontend) por meio das rotas relativas `/auth/*`:

1. O navegador inicia o login em `/auth/login`.
2. O backend estabelece uma sessão autenticada no navegador, normalmente por cookie.
3. `SessionService` obtém um access token por meio de `/auth/access-token`.
4. `accessTokenInterceptor` adiciona esse token às requisições iniciadas com `/api`.
5. `ForgejoApiService` realiza chamadas tipadas à API do Forgejo pelo frontend.

O interceptor também evita requisições autenticadas sem um token válido e limpa o estado local quando o backend devolve `401`.

```text
Navegador
   |
   | cookie da sessão
   v
/auth/access-token ----> SessionService ----> localStorage
                                                 |
                                                 v
/api/* <--- accessTokenInterceptor <--- Bearer access token
                                                 |
                                                 v
                                         ForgejoApiService
```

## `SessionService`

Arquivo: `src/app/auth/session.service.ts`

`SessionService` centraliza a obtenção, validação local, armazenamento e remoção do access token da sessão.

### Dependências

- `HttpClient`: executa as chamadas ao BFF.
- `DOCUMENT`: obtém o `localStorage` associado ao navegador.

### Estado

```ts
readonly sessionActive = this._sessionActive.asReadonly();
```

`sessionActive` é um signal somente leitura que pode assumir três valores:

| Valor | Significado |
| --- | --- |
| `null` | Estado ainda não resolvido |
| `true` | Existe token válido em cache ou o BFF confirmou uma sessão |
| `false` | Não existe sessão ou o usuário encerrou o login |

Exemplo de consumo em um componente:

```ts
readonly sessionActive = inject(SessionService).sessionActive;

if (this.sessionActive() === true) {
  // Usuário autenticado
}
```

### Métodos públicos

#### `verifySession()`

```ts
verifySession(): Observable<string | null>
```

Sempre solicita um novo token ao BFF por meio de `POST /auth/access-token`.

Use este método quando o estado da sessão precisa ser confirmado, por exemplo na inicialização da aplicação ou da tela de login.

Comportamento:

- `Bearer` válido: armazena o token e retorna o access token.
- `401`: limpa o token armazenado e retorna `null`.
- Outro erro HTTP ou erro inesperado: propaga o erro e mantém `sessionActive` como `null`.

#### `getAccessToken()`

```ts
getAccessToken(): Observable<string | null>
```

Retorna o token válido encontrado no `localStorage`. Caso não exista um token válido, solicita um novo ao BFF.

O interceptor usa este método antes de fazer uma requisição a `/api`.

O token local é considerado inválido quando:

- não existe token;
- não existe data de expiração;
- a data de expiração não é numérica;
- restam 15 segundos ou menos até a expiração.

O limite de 15 segundos é representado por `EXPIRY_SKEW_MS`.

#### `clearAccessToken()`

```ts
clearAccessToken(): void
```

Remove o access token e sua data de expiração do `localStorage` e define `sessionActive` como `false`.

#### `logout()`

```ts
logout(): Observable<void>
```

Executa `POST /auth/logout` com `withCredentials: true`.

Quando o logout é concluído com sucesso:

1. remove o token local;
2. define `sessionActive` como `false`;
3. converte a resposta em `Observable<void>`.

Se o logout falhar, o token local não é removido pelo fluxo normal.

### Armazenamento

Os dados são armazenados no `localStorage` do navegador com as seguintes chaves:

| Chave | Conteúdo |
| --- | --- |
| `gitred_access_token` | Access token |
| `gitred_access_token_expires_at` | Timestamp de expiração em milissegundos |

A expiração é calculada pelo frontend com base no campo `expires_in`, informado pelo BFF em segundos:

```ts
Date.now() + expiresInSeconds * 1000
```

## `ForgejoApiService`

Arquivo: `src/app/auth/forgejo-api.service.ts`

`ForgejoApiService` concentra chamadas HTTP relacionadas à autenticação e ao usuário atual no Forgejo.

### Interface `ForgejoUser`

```ts
export interface ForgejoUser {
  id: number;
  login: string;
  username?: string;
}
```

### `getCurrentUser()`

```ts
getCurrentUser(): Observable<ForgejoUser>
```

Executa `GET /api/user` e desserializa a resposta como `ForgejoUser`.

Exemplo:

```ts
const forgejoApi = inject(ForgejoApiService);

forgejoApi.getCurrentUser().subscribe({
  next: (user) => console.log(user.login),
  error: (error) => console.error(error),
});
```

A requisição passa pelo `accessTokenInterceptor`, que adiciona o cabeçalho `Authorization: Bearer <token>` quando houver uma sessão válida.

## `accessTokenInterceptor`

Arquivo: `src/app/auth/access-token.interceptor.ts`

Este interceptor funcional do Angular é registrado em `src/app/app.config.ts` por meio de `withInterceptors`.

```ts
provideHttpClient(withInterceptors([accessTokenInterceptor]))
```

### Funcionamento

Para requisições cuja URL não começa com `/api`, o interceptor apenas encaminha a requisição original.

Para URLs iniciadas por `/api`, o fluxo é:

1. `SessionService.getAccessToken()` é chamado.
2. Quando existe token, o interceptor cria uma cópia da requisição com:

```http
Authorization: Bearer <access-token>
```

3. Quando não existe token, a requisição original é enviada sem esse cabeçalho.
4. Se o backend responder `401`, o interceptor chama `SessionService.clearAccessToken()`.

O `401` é propagado para o código do componente, permitindo que a operação exibindo a falha mantenha seu próprio tratamento.

## Tela de login

Arquivo: `src/app/auth/login/login.ts`

A classe `Login` verifica a sessão ao ser inicializada:

- sucessos atualizam o estado da sessão por meio de `SessionService`;
- erros inesperados são registrados no console.

O método protegido `login()` redireciona o navegador para `/auth/login`, iniciando o fluxo OAuth ou de autenticação implementado pelo backend.

## Integrações existentes

### Barra superior

`src/app/utils/top-navbar/top-navbar.ts` verifica a sessão em `ngOnInit` e usa `sessionActive` para decidir se o botão de acesso deve ser mostrado.

### Navegação lateral

`src/app/utils/side-navigation/side-navigation.ts` utiliza `SessionService.logout()` e, após sucesso:

- fecha a barra lateral móvel;
- navega para `/`;
- limpa o estado do token por meio do próprio service.

Em caso de falha, mantém o token local e mostra uma mensagem reutilizável na interface.

### Tela de teste da API

`src/app/test-api/test-api.ts` utiliza `ForgejoApiService.getCurrentUser()` para consultar o usuário autenticado.

## Requisições e cookies

As chamadas que usam o cookie da sessão devem habilitar `withCredentials: true`:

- `POST /auth/access-token`;
- `POST /auth/logout`.

As requisições autenticadas da API recebem o access token no cabeçalho HTTP.

## Testes

Os testes de sessão estão em `src/app/auth/session.service.spec.ts` e cobrem:

- obtenção e armazenamento do token;
- resposta `401` sem sessão válida;
- erro inesperado da solicitação de token;
- logout bem-sucedido;
- anexo do Bearer token;
- limpeza do token após `401`.

Eles configuram `HttpClient` com o mesmo interceptor usado pela aplicação e podem ser executados por:

```bash
npm test
```
