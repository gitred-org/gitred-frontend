import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { UserProfileResponse, UserSearchResponse } from './users.interface';

/**
 * Centraliza as requisições HTTP relacionadas a busca e consulta de usuários.
 *
 * Os tipos passados a HttpClient documentam o formato esperado da resposta,
 * mas não validam o JSON em tempo de execução.
 */
@Service()
export class UsersService {
  /** Cliente Angular usado para enviar requisições ao backend GitRed. */
  private readonly http = inject(HttpClient);

  /**
   * Pesquisa usuários pelo texto informado.
   *
   * @param query Termo enviado como parâmetro `q` da busca.
   * @returns Observable com os usuários encontrados.
   */
  userSearch(query: string) {
    return this.http.get<UserSearchResponse>(
      `/api/users/search?q=${encodeURIComponent(query)}`,
    );
  }

  /**
   * Busca o perfil público de um usuário pelo login.
   *
   * @param username Login do usuário no Forgejo.
   * @returns Observable com os dados do perfil.
   */
  userGet(username: string) {
    return this.http.get<UserProfileResponse>(
      `/api/users/${encodeURIComponent(username)}`,
    );
  }

  /**
   * Busca os dados da pessoa autenticada na sessão atual.
   *
   * @returns Observable com o perfil da pessoa atual.
   */
  userGetCurrent() {
    return this.http.get<UserProfileResponse>('/api/me');
  }
}
