import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DOCUMENT, inject, Service, signal } from '@angular/core';
import { catchError, finalize, map, Observable, of, shareReplay, tap, throwError } from 'rxjs';

/** Formato que o endpoint BFF /auth/access-token devolve ao frontend. */
interface AccessTokenResponse {
  /** Bearer GitRed cifrado que deve ser enviado às rotas /api. */
  access_token: string;
  /** Validade do token em segundos. */
  expires_in: number;
  /** Esquema de autenticação esperado pelo interceptor. */
  token_type: string;
}

/** Chave do localStorage usada para guardar o Bearer de curta duração. */
const ACCESS_TOKEN_KEY = 'gitred_access_token';

/** Chave do localStorage usada para guardar o instante de expiração em milissegundos. */
const ACCESS_TOKEN_EXPIRY_KEY = 'gitred_access_token_expires_at';

/** Margem para parar de usar o token um pouco antes do instante de expiração. */
const EXPIRY_SKEW_MS = 15_000;

/**
 * Centraliza a verificação de sessão, o cache do token Bearer GitRed e o logout.
 * O estado null significa que a autenticação ainda não foi confirmada.
 */
@Service()
export class SessionService {
  /** Cliente Angular usado para solicitar tokens e encerrar a sessão no backend. */
  private readonly http = inject(HttpClient);

  /** Documento injetado para acessar localStorage sem depender do global document. */
  private readonly document = inject(DOCUMENT);

  /** Estado interno: null = pendente, true = autenticada e false = sem sessão. */
  private readonly _sessionActive = signal<boolean | null>(null);

  /**
   * Requisição de token em andamento, se houver.
   * Reutilizá-la evita chamadas simultâneas duplicadas ao endpoint BFF.
   */
  private tokenRequest?: Observable<string | null>;

  /** Exposição somente leitura do estado da sessão para componentes e guards. */
  readonly sessionActive = this._sessionActive.asReadonly();

  /**
   * Confirma a sessão no backend solicitando um token novo.
   *
   * Diferente de getAccessToken(), este método não confia no cache local.
   *
   * @returns Observable com o token ou null quando o backend responde 401.
   */
  verifySession(): Observable<string | null> {
    return this.trackSession(this.requestAccessToken());
  }

  /**
   * Obtém um token válido do cache ou solicita outro ao backend.
   *
   * @returns Observable com o token disponível ou null quando não há sessão.
   */
  getAccessToken(): Observable<string | null> {
    const token = this.getCachedToken();
    return this.trackSession(token ? of(token) : this.requestAccessToken());
  }

  /**
   * Remove credenciais do cache e marca o estado local como não autenticado.
   * Usado após logout e quando a API rejeita uma chamada com 401.
   */
  clearAccessToken(): void {
    this.clearCachedToken();
    this._sessionActive.set(false);
  }

  /**
   * Solicita ao backend o encerramento da sessão e, em caso de sucesso,
   * remove o token local.
   *
   * @returns Observable que completa sem valor ou propaga a falha HTTP.
   */
  logout(): Observable<void> {
    return this.http.post<{ detail: string }>('/auth/logout', null, { withCredentials: true }).pipe(
      // tap executa a limpeza como efeito colateral sem alterar a resposta HTTP.
      tap(() => this.clearAccessToken()),
      // map converte o corpo de confirmação em void para simplificar o contrato público.
      map(() => undefined),
    );
  }

  /**
   * Atualiza o signal de sessão com base no resultado de uma chamada assíncrona.
   *
   * @param request Observable que emite um token ou null.
   * @returns O mesmo fluxo de valores, com o estado atualizado por tap.
   */
  private trackSession(request: Observable<string | null>): Observable<string | null> {
    return request.pipe(tap((token) => this._sessionActive.set(token !== null)));
  }

  /**
   * Busca um Bearer no BFF, valida a resposta e a grava no cache local.
   * Enquanto a chamada estiver ativa, outros consumidores compartilham o mesmo fluxo.
   *
   * @returns Observable com o token, null para 401 ou erro para outras falhas.
   */
  private requestAccessToken(): Observable<string | null> {
    if (this.tokenRequest) {
      return this.tokenRequest;
    }

    const request = this.http
      .post<AccessTokenResponse>('/auth/access-token', null, { withCredentials: true })
      .pipe(
        // map valida o formato básico da resposta antes de persistir o token.
        map((response) => {
          if (
            typeof response.access_token !== 'string' ||
            response.access_token.length === 0 ||
            typeof response.expires_in !== 'number' ||
            response.expires_in <= 0 ||
            response.token_type !== 'Bearer'
          ) {
            throw new Error('The BFF returned an invalid access token response');
          }

          this.storeAccessToken(response.access_token, response.expires_in);
          return response.access_token;
        }),
        // Ausência de sessão é representada por null; outros erros continuam sendo erros.
        catchError((error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            this.clearAccessToken();
            return of(null);
          }

          return throwError(() => error);
        }),
        // finalize roda em sucesso, erro ou cancelamento; limpa a referência da chamada atual.
        finalize(() => {
          if (this.tokenRequest === request) {
            this.tokenRequest = undefined;
          }
        }),
        // Compartilha uma única chamada entre assinantes concorrentes e reproduz seu resultado.
        shareReplay({ bufferSize: 1, refCount: false }),
      );

    this.tokenRequest = request;
    return request;
  }

  /**
   * Lê e valida o token armazenado no navegador.
   *
   * @returns Token válido ou null quando ausente, inválido ou perto de expirar.
   */
  private getCachedToken(): string | null {
    // O encadeamento opcional protege ambientes sem janela, como renderização no servidor.
    const storage = this.document.defaultView?.localStorage;
    const token = storage?.getItem(ACCESS_TOKEN_KEY);
    const expiresAt = Number(storage?.getItem(ACCESS_TOKEN_EXPIRY_KEY));

    // Number.isFinite rejeita NaN/Infinity; o limite também invalida expiração ausente ou vencida.
    if (!token || !Number.isFinite(expiresAt) || expiresAt <= Date.now() + EXPIRY_SKEW_MS) {
      this.clearCachedToken();
      return null;
    }

    return token;
  }

  /** Remove token e expiração do localStorage, quando o navegador oferece esse armazenamento. */
  private clearCachedToken(): void {
    const storage = this.document.defaultView?.localStorage;
    storage?.removeItem(ACCESS_TOKEN_KEY);
    storage?.removeItem(ACCESS_TOKEN_EXPIRY_KEY);
  }

  /**
   * Armazena o token e calcula sua expiração usando o prazo recebido em segundos.
   *
   * @param token Bearer emitido pelo backend.
   * @param expiresInSeconds Validade do token, em segundos.
   * @throws Error quando localStorage não está disponível.
   */
  private storeAccessToken(token: string, expiresInSeconds: number): void {
    const storage = this.document.defaultView?.localStorage;
    if (!storage) {
      throw new Error('Browser localStorage is unavailable');
    }

    storage.setItem(ACCESS_TOKEN_KEY, token);
    // Converte segundos para milissegundos, unidade usada por Date.now().
    storage.setItem(ACCESS_TOKEN_EXPIRY_KEY, String(Date.now() + expiresInSeconds * 1000));
  }
}
