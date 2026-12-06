import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { SessionService } from './session.service';

/**
 * Anexa o token de acesso GitRed às requisições da API e limpa a sessão local
 * quando a API responde que a autenticação não é válida.
 *
 * @param request Requisição HTTP que está prestes a ser enviada.
 * @param next Próximo handler da cadeia de interceptors, que envia a requisição.
 * @returns Observable da resposta HTTP ou do erro produzido pelo handler.
 */
export const accessTokenInterceptor: HttpInterceptorFn = (request, next) => {
  // Chamadas de autenticação e outros caminhos não pertencentes à API não usam este Bearer.
  if (!request.url.startsWith('/api')) {
    return next(request);
  }

  // HttpInterceptorFn executa em contexto de injeção, portanto pode usar inject() aqui.
  const session = inject(SessionService);
  return session.getAccessToken().pipe(
    // Aguarda o token antes de enviar a chamada protegida.
    switchMap((token) => {
      // clone() preserva a requisição original; sem token, ela segue sem Authorization.
      const authenticatedRequest = token
        ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
        : request;

      return next(authenticatedRequest).pipe(
        // catchError observa falhas HTTP sem convertê-las em sucesso.
        catchError((error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            // A resposta 401 invalida o token local; o erro continua sendo propagado abaixo.
            session.clearAccessToken();
          }
          return throwError(() => error);
        }),
      );
    }),
  );
};
