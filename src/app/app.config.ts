import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { accessTokenInterceptor } from './core/auth/access-token.interceptor';
import { routes } from './app.routes';

/** Providers globais usados para iniciar roteamento, HTTP e tratamento de erros. */
export const appConfig: ApplicationConfig = {
  providers: [
    // Encaminha erros globais não tratados para os listeners do navegador.
    provideBrowserGlobalErrorListeners(),
    // Registra a tabela de rotas que associa URLs a páginas.
    provideRouter(routes),
    // Configura HttpClient com o interceptor que autentica chamadas /api.
    provideHttpClient(withInterceptors([accessTokenInterceptor])),
  ]
};
