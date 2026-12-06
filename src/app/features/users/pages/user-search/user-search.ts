import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { catchError, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { UserSearchResponse } from '../../../../core/services/users/users.interface';
import { UsersService } from '../../../../core/services/users/users.service';

/** Seção de resultados de usuários na página de busca geral. */
@Component({
  // Navegação e elementos visuais usados para apresentar cartões e estados da busca.
  imports: [RouterLink, HlmAvatarImports, HlmCardImports, HlmEmptyImports, HlmSkeletonImports],
  selector: 'app-user-search',
  styleUrl: './user-search.css',
  templateUrl: './user-search.html',
})
export class UserSearch {
  /** Rota atual, observada para acompanhar o parâmetro de consulta q. */
  private readonly route = inject(ActivatedRoute);

  /** Serviço de busca de usuários. */
  private readonly usersService = inject(UsersService);

  /** Termo normalizado exibido no cabeçalho da seção. */
  protected readonly query = signal('');

  /** Usuários devolvidos pela API. */
  protected readonly users = signal<UserSearchResponse['data']>([]);

  /** Estado de carregamento da consulta atual. */
  protected readonly loading = signal(false);

  /** Distingue a tela inicial de uma busca realizada sem resultados. */
  protected readonly hasSearched = signal(false);

  /** Mensagem opcional para uma falha da busca. */
  protected readonly errorMessage = signal<string | null>(null);

  /** Observa mudanças em q e busca os usuários correspondentes ao termo. */
  constructor() {
    this.route.queryParamMap
      .pipe(
        // ?. trata q ausente; ?? garante que o estado seja sempre uma string.
        map((params) => params.get('q')?.trim() ?? ''),
        distinctUntilChanged(),
        tap((query) => {
          this.query.set(query);
          this.hasSearched.set(Boolean(query));
          this.users.set([]);
          this.errorMessage.set(null);
          this.loading.set(Boolean(query));
        }),
        // switchMap acompanha o termo mais recente; termo vazio não inicia uma chamada HTTP.
        switchMap((query) =>
          query
            ? this.usersService.userSearch(query).pipe(
                catchError(() => {
                  this.errorMessage.set('Não foi possível buscar os usuários. Tente novamente.');
                  return of(null);
                }),
              )
            : of(null),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((response) => {
        if (response) this.users.set(response.data);
        this.loading.set(false);
      });
  }
}
