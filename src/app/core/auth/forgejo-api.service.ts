import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

/** Campos básicos da conta Forgejo usados pelo frontend. */
export interface ForgejoUser {
  /** Identificador numérico da conta. */
  id: number;
  /** Login principal do usuário. */
  login: string;
  /** Login alternativo, quando incluído na resposta da API. */
  username?: string;
}

/**
 * Serviço para chamadas à API do Forgejo relacionadas à identidade atual.
 * As chamadas usam o prefixo `/api` e passam pelo interceptor de autenticação.
 */
@Service()
export class ForgejoApiService {
  /** Cliente HTTP obtido pelo sistema de injeção de dependências do Angular. */
  private readonly http = inject(HttpClient);

  /**
   * Obtém os dados da conta autenticada.
   *
   * @returns Observable que emite o usuário atual ou propaga uma falha HTTP.
   */
  getCurrentUser(): Observable<ForgejoUser> {
    return this.http.get<ForgejoUser>('/api/user');
  }
}
