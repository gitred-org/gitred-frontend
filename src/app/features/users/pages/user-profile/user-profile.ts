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

@Component({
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
  private readonly route = inject(ActivatedRoute);
  private readonly usersService = inject(UsersService);
  private readonly repositoriesService = inject(RepositoriesService);

  protected readonly user = signal<UserProfileResponse | null>(null);
  protected readonly repositories = signal<RepositorySummary[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');
  protected readonly repositoryError = signal('');

  constructor() {
    this.route.paramMap
      .pipe(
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
