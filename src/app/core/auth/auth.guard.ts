
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { SessionService } from './session.service';

/**
 * Protege uma rota exigindo uma sessão válida.
 *
 * O Router aceita um booleano ou um UrlTree como resultado: true permite a
 * navegação; o UrlTree encaminha a pessoa para outra rota.
 */
export const authGuard: CanActivateFn = () => {
  // Guards são executados em contexto de injeção e podem obter serviços com inject().
  const sessionService = inject(SessionService);
  const router = inject(Router);

  return sessionService.verifySession().pipe(
    // map transforma o token recebido na decisão que o Router precisa.
    map((token) => {
      if (token) {
        return true;
      }

      return router.createUrlTree(['/']);
    }),
    // Uma falha ao confirmar a sessão também impede o acesso à rota protegida.
    catchError(() => of(router.createUrlTree(['/'])))
  );
};


/**
 * Permite acessar a tela de entrada somente quando não há uma sessão válida.
 * Uma pessoa autenticada é encaminhada à lista de repositórios.
 */
export const guestGuard: CanActivateFn = () => {
  const sessionService = inject(SessionService);
  const router = inject(Router);

  return sessionService.verifySession().pipe(
    // of() transforma o resultado síncrono em Observable para manter o contrato do fluxo.
    map((token) => {
      if (token) {
        return router.createUrlTree(['/repo-list']);
      }

      return true;
    }),
    // Se a verificação falhar, permite exibir a página de entrada.
    catchError(() => of(true))
  );
};
