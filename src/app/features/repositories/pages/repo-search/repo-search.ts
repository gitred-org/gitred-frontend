import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { catchError, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { RepositorySearchResponse } from '../../../../core/services/repositories/repositories.interface';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';
import { provideIcons, NgIcon } from '@ng-icons/core';
import { lucideStar, lucideGitFork, lucideCalendarDays } from '@ng-icons/lucide';

/** Seção de resultados de repositórios dentro da página de busca geral. */
@Component({
  // Pipe de data, navegação, cartões, estados vazios e ícones usados no template.
  imports: [
    DatePipe,
    RouterLink,
    HlmAvatarImports,
    HlmCardImports,
    HlmEmptyImports,
    HlmSkeletonImports,
    NgIcon,
   
  ],
  providers: [provideIcons({ lucideStar, lucideGitFork, lucideCalendarDays })],
  selector: 'app-repo-search',
  styleUrl: './repo-search.css',
  templateUrl: './repo-search.html',
})
export class RepoSearch {
  /** Rota atual, usada para observar o parâmetro de consulta `q`. */
  private readonly route = inject(ActivatedRoute);

  /** Serviço de busca de repositórios. */
  private readonly repositoriesService = inject(RepositoriesService);

  /** Termo normalizado exibido no cabeçalho da seção. */
  protected readonly query = signal('');

  /** Itens retornados pelo endpoint de busca. */
  protected readonly repositories = signal<RepositorySearchResponse['data']>([]);

  /** Estado visual da chamada de busca. */
  protected readonly loading = signal(false);

  /** Distingue a tela inicial de uma busca já iniciada sem resultados. */
  protected readonly hasSearched = signal(false);

  /** Erro a exibir se a busca falhar. */
  protected readonly errorMessage = signal<string | null>(null);

  /** Observa mudanças em `q` e executa uma busca para cada termo diferente. */
  constructor() {
    this.route.queryParamMap
      .pipe(
        // ?. trata parâmetro ausente; ?? fornece string vazia como valor padrão.
        map((params) => params.get('q')?.trim() ?? ''),
        // Ignora emissões consecutivas com o mesmo termo normalizado.
        distinctUntilChanged(),
        tap((query) => {
          this.query.set(query);
          this.hasSearched.set(Boolean(query));
          this.repositories.set([]);
          this.errorMessage.set(null);
          this.loading.set(Boolean(query));
        }),
        // switchMap troca a busca anterior pela mais recente; termo vazio não chama a API.
        switchMap((query) =>
          query
            ? this.repositoriesService.repositorieSearch(query).pipe(
                catchError(() => {
                  this.errorMessage.set(
                    'Não foi possível buscar os repositórios. Tente novamente.',
                  );
                  return of(null);
                }),
              )
            : of(null),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((response) => {
        if (response) this.repositories.set(response.data);
        this.loading.set(false);
      });
  }
}
