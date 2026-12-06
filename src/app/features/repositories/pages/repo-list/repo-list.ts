import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { finalize, forkJoin } from 'rxjs';
import { RepositorySummary } from '../../../../core/services/repositories/repositories.interface';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';

/** Lista repositórios da conta atual e repositórios públicos do Forgejo. */
@Component({
  // Componentes, diretivas e pipe usados para exibir cartões e estados da página.
  imports: [
    DatePipe,
    RouterLink,
    HlmAlertImports,
    HlmAvatarImports,
    HlmButtonImports,
    HlmCardImports,
    HlmEmptyImports,
    HlmSkeletonImports,
  ],
  selector: 'app-repo-list',
  styleUrl: './repo-list.css',
  templateUrl: './repo-list.html',
})
export class RepoList {
  /** Referência ao ciclo de vida usada para encerrar as chamadas ao destruir a página. */
  private readonly destroyRef = inject(DestroyRef);

  /** Serviço que consulta as listas de repositórios. */
  private readonly repositoriesService = inject(RepositoriesService);

  /** Tamanho de página esperado nas chamadas de listagem. */
  private readonly pageSize = 50;

  /** Repositórios pertencentes à conta autenticada. */
  protected readonly userRepositories = signal<RepositorySummary[]>([]);

  /** Repositórios públicos disponíveis para exploração. */
  protected readonly publicRepositories = signal<RepositorySummary[]>([]);

  /** Carregamento conjunto da primeira página das duas listas. */
  protected readonly loading = signal(true);

  /** Estado de carregamento de páginas adicionais da conta atual. */
  protected readonly loadingMoreUser = signal(false);

  /** Estado de carregamento de páginas adicionais públicas. */
  protected readonly loadingMorePublic = signal(false);

  /** Erro do carregamento inicial, apresentado em lugar das listas. */
  protected readonly errorMessage = signal('');

  /** Erro específico ao solicitar mais repositórios da conta. */
  protected readonly userLoadMoreError = signal('');

  /** Erro específico ao solicitar mais repositórios públicos. */
  protected readonly publicLoadMoreError = signal('');

  /** Indica se a resposta pública sugere a existência de outra página. */
  protected readonly hasMorePublic = signal(false);

  /** Indica se a resposta da conta sugere a existência de outra página. */
  protected readonly hasMoreUser = signal(false);

  /** Número da última página pública carregada. */
  protected readonly publicPage = signal(1);

  /** Número da última página da conta carregada. */
  protected readonly userPage = signal(1);

  /** Inicia simultaneamente o carregamento das listas pública e pessoal. */
  constructor() {
    this.loadInitialRepositories();
  }

  /** Solicita a página seguinte dos repositórios da conta autenticada. */
  protected loadMoreUser(): void {
    // Evita chamadas duplicadas e não solicita páginas depois da última conhecida.
    if (this.loadingMoreUser() || !this.hasMoreUser()) return;

    const nextPage = this.userPage() + 1;
    this.loadingMoreUser.set(true);
    this.userLoadMoreError.set('');

    this.repositoriesService
      .repositorieListUser(nextPage)
      .pipe(
        // Encerra a inscrição se a página for destruída e limpa o indicador em qualquer resultado.
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loadingMoreUser.set(false)),
      )
      .subscribe({
        next: (repositories) => {
          this.userPage.set(nextPage);
          this.userRepositories.update((current) =>
            this.mergeRepositories(current, repositories),
          );
          this.hasMoreUser.set(repositories.length === this.pageSize);
        },
        error: (error: unknown) => {
          this.userLoadMoreError.set(this.getErrorMessage(error));
        },
      });
  }

  /** Solicita a página seguinte da busca de repositórios públicos. */
  protected loadMorePublic(): void {
    if (this.loadingMorePublic() || !this.hasMorePublic()) return;

    const nextPage = this.publicPage() + 1;
    this.loadingMorePublic.set(true);
    this.publicLoadMoreError.set('');

    this.repositoriesService
      .repositorieListPublic(nextPage)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loadingMorePublic.set(false)),
      )
      .subscribe({
        next: (response) => {
          // Mantém a lista pública sem resultados privados, mesmo que a busca retorne algum.
          const repositories = response.data.filter((repository) => !repository.private);
          this.publicPage.set(nextPage);
          this.publicRepositories.update((current) =>
            this.mergeRepositories(current, repositories),
          );
          this.hasMorePublic.set(response.data.length === this.pageSize);
        },
        error: (error: unknown) => {
          this.publicLoadMoreError.set(this.getErrorMessage(error));
        },
      });
  }

  /** Carrega a primeira página pública e a primeira página pessoal em paralelo. */
  private loadInitialRepositories(): void {
    // forkJoin espera as duas chamadas HTTP concluírem e entrega um único objeto de resultados.
    forkJoin({
      publicResult: this.repositoriesService.repositorieListPublic(1),
      userResult: this.repositoriesService.repositorieListUser(1),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        // finalize é executado tanto quando as chamadas concluem quanto quando falham.
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: ({ publicResult, userResult }) => {
          this.publicRepositories.set(publicResult.data.filter((repo) => !repo.private));
          this.userRepositories.set(userResult);
          this.hasMorePublic.set(publicResult.data.length === this.pageSize);
          this.hasMoreUser.set(userResult.length === this.pageSize);
        },
        error: (error: unknown) => {
          this.errorMessage.set(this.getErrorMessage(error));
        },
      });
  }

  /**
   * Combina uma página nova com os itens já carregados sem duplicar repositórios.
   *
   * @param current Itens que já estão na tela.
   * @param additions Itens recebidos na página seguinte.
   * @returns Lista combinada, identificada por full_name sem diferenciar caixa.
   */
  private mergeRepositories(
    current: RepositorySummary[],
    additions: RepositorySummary[],
  ): RepositorySummary[] {
    // Map usa full_name em minúsculas como chave; set substitui duplicatas mantendo um item.
    const repositories = new Map(
      current.map((repository) => [repository.full_name.toLowerCase(), repository]),
    );
    for (const repository of additions) {
      repositories.set(repository.full_name.toLowerCase(), repository);
    }
    return [...repositories.values()];
  }

  /**
   * Usa a mensagem devolvida pelo backend quando conhecida e um fallback nos demais casos.
   *
   * @param error Erro recebido na requisição HTTP.
   * @returns Texto apropriado para exibição na interface.
   */
  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const responseBody: unknown = error.error;
      if (typeof responseBody === 'object' && responseBody !== null) {
        if ('message' in responseBody && typeof responseBody.message === 'string') {
          return responseBody.message;
        }
        if ('detail' in responseBody && typeof responseBody.detail === 'string') {
          return responseBody.detail;
        }
      }
    }

    return 'Não foi possível carregar os repositórios. Verifique sua conexão e tente novamente.';
  }
}
