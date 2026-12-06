import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Component, inject, signal } from '@angular/core';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { catchError, distinctUntilChanged, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { RepositorySummary } from '../../../../core/services/repositories/repositories.interface';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';
import { UserProfileResponse } from '../../../../core/services/users/users.interface';
import { UsersService } from '../../../../core/services/users/users.service';

/** Perfil público de usuário com uma amostra de seus repositórios. */
@Component({
  // Pipe de data, navegação e componentes visuais utilizados no template.
  imports: [
    DatePipe,
    RouterLink,
    HlmAlertImports,
    HlmAvatarImports,
    HlmCardImports,
    HlmEmptyImports,
    HlmSkeletonImports,
  ],
  selector: 'app-user-profile',
  styleUrl: './user-profile.css',
  templateUrl: './user-profile.html',
})
export class UserProfile {
  /** Parâmetro username da rota atual. */
  private readonly route = inject(ActivatedRoute);

  /** Serviço que obtém os dados do perfil. */
  private readonly usersService = inject(UsersService);

  /** Serviço que obtém repositórios associados ao perfil. */
  private readonly repositoriesService = inject(RepositoriesService);

  /** Perfil carregado; null enquanto está pendente ou indisponível. */
  protected readonly user = signal<UserProfileResponse | null>(null);

  /** Até seis repositórios públicos exibidos na página. */
  protected readonly repositories = signal<RepositorySummary[]>([]);

  /** Indica carregamento da consulta inicial do perfil. */
  protected readonly loading = signal(true);

  /** Erro que impede a exibição do próprio perfil. */
  protected readonly errorMessage = signal('');

  /** Erro independente da seção de repositórios. */
  protected readonly repositoryError = signal('');

  /**
   * Observa o parâmetro username e busca perfil e repositórios.
   * A lista é complementar: uma falha nela não precisa apagar um perfil carregado.
   */
  constructor() {
    this.route.paramMap
      .pipe(
        // ?. trata parâmetro ausente; ?? fornece string vazia como valor padrão.
        map((params) => params.get('username')?.trim() ?? ''),
        distinctUntilChanged(),
        tap(() => {
          this.loading.set(true);
          this.user.set(null);
          this.repositories.set([]);
          this.errorMessage.set('');
          this.repositoryError.set('');
        }),
        switchMap((username) => {
          if (!username) {
            this.errorMessage.set('O nome de usuário não foi informado.');
            return of(null);
          }

          // Falha na lista é tratada aqui para não interromper a chamada do perfil.
          const repositories = this.repositoriesService
            .repositorieListByUser(username, 1, 6)
            .pipe(
              catchError((error: unknown) => {
                this.repositoryError.set(
                  this.getErrorMessage(error, 'Não foi possível carregar os repositórios.'),
                );
                return of(null);
              }),
            );

          return forkJoin({
            user: this.usersService.userGet(username),
            repositories,
          }).pipe(
            // Esta captura trata falhas do perfil, que é o dado principal da página.
            catchError((error: unknown) => {
              this.errorMessage.set(
                this.getErrorMessage(error, 'Não foi possível carregar o perfil.'),
              );
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((result) => {
        this.loading.set(false);
        if (!result) return;

        this.user.set(result.user);
        if (result.repositories) this.repositories.set(result.repositories);
      });
  }

  /**
   * Extrai uma mensagem da resposta HTTP ou mantém o fallback fornecido.
   *
   * @param error Erro recebido ao carregar perfil ou repositórios.
   * @param fallback Mensagem usada quando a resposta não tem detalhe reconhecido.
   * @returns Mensagem adequada para a seção que falhou.
   */
  private getErrorMessage(error: unknown, fallback: string): string {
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

    return fallback;
  }
}
