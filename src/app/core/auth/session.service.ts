import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DOCUMENT, inject, Service, signal } from '@angular/core';
import { catchError, finalize, map, Observable, of, shareReplay, tap, throwError } from 'rxjs';

interface AccessTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

const ACCESS_TOKEN_KEY = 'gitred_access_token';
const ACCESS_TOKEN_EXPIRY_KEY = 'gitred_access_token_expires_at';
const EXPIRY_SKEW_MS = 15_000;

@Service()
export class SessionService {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);
  private readonly _sessionActive = signal<boolean | null>(null);
  private tokenRequest?: Observable<string | null>;

  readonly sessionActive = this._sessionActive.asReadonly();

  verifySession(): Observable<string | null> {
    return this.trackSession(this.requestAccessToken());
  }

  getAccessToken(): Observable<string | null> {
    const token = this.getCachedToken();
    return this.trackSession(token ? of(token) : this.requestAccessToken());
  }

  clearAccessToken(): void {
    this.clearCachedToken();
    this._sessionActive.set(false);
  }

  logout(): Observable<void> {
    return this.http.post<{ detail: string }>('/auth/logout', null, { withCredentials: true }).pipe(
      tap(() => this.clearAccessToken()),
      map(() => undefined),
    );
  }

  private trackSession(request: Observable<string | null>): Observable<string | null> {
    return request.pipe(tap((token) => this._sessionActive.set(token !== null)));
  }

  private requestAccessToken(): Observable<string | null> {
    if (this.tokenRequest) {
      return this.tokenRequest;
    }

    const request = this.http
      .post<AccessTokenResponse>('/auth/access-token', null, { withCredentials: true })
      .pipe(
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
        catchError((error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            this.clearAccessToken();
            return of(null);
          }

          return throwError(() => error);
        }),
        finalize(() => {
          if (this.tokenRequest === request) {
            this.tokenRequest = undefined;
          }
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );

    this.tokenRequest = request;
    return request;
  }

  private getCachedToken(): string | null {
    const storage = this.document.defaultView?.localStorage;
    const token = storage?.getItem(ACCESS_TOKEN_KEY);
    const expiresAt = Number(storage?.getItem(ACCESS_TOKEN_EXPIRY_KEY));

    if (!token || !Number.isFinite(expiresAt) || expiresAt <= Date.now() + EXPIRY_SKEW_MS) {
      this.clearCachedToken();
      return null;
    }

    return token;
  }

  private clearCachedToken(): void {
    const storage = this.document.defaultView?.localStorage;
    storage?.removeItem(ACCESS_TOKEN_KEY);
    storage?.removeItem(ACCESS_TOKEN_EXPIRY_KEY);
  }

  private storeAccessToken(token: string, expiresInSeconds: number): void {
    const storage = this.document.defaultView?.localStorage;
    if (!storage) {
      throw new Error('Browser localStorage is unavailable');
    }

    storage.setItem(ACCESS_TOKEN_KEY, token);
    storage.setItem(ACCESS_TOKEN_EXPIRY_KEY, String(Date.now() + expiresInSeconds * 1000));
  }
}
