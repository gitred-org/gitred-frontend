import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBookMarked,
  lucideCode,
  lucideUser,
} from '@ng-icons/lucide';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { UsersService } from '../../../../core/services/users/users.service';

@Component({
  imports: [HlmCardImports, NgIcon, RouterLink],
  providers: [
    provideIcons({
      lucideBookMarked,
      lucideCode,
      lucideUser,
    }),
  ],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly usersService = inject(UsersService);

  protected readonly currentUsername = signal<string | null>(null);
  protected readonly profileError = signal<string | null>(null);
  protected readonly shortcuts = computed(() => {
    const shortcuts = [
      {
        title: 'Explorar repositórios',
        description: 'Descubra projetos públicos hospedados no GitRed.',
        icon: 'lucideBookMarked',
        route: '/repo-list',
      },
      {
        title: 'Criar repositório',
        description: 'Comece um novo projeto e compartilhe seu código.',
        icon: 'lucideCode',
        route: '/repositories/create',
      },
    ];
    const username = this.currentUsername();

    return username
      ? [
          ...shortcuts,
          {
            title: 'Meu perfil',
            description: 'Acesse suas informações e atividade.',
            icon: 'lucideUser',
            route: `/users/${encodeURIComponent(username)}`,
          },
        ]
      : shortcuts;
  });

  constructor() {
    this.usersService
      .userGetCurrent()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (user) => this.currentUsername.set(user.login),
        error: (error: unknown) => {
          this.profileError.set('Não foi possível carregar o atalho para seu perfil.');
          console.error('Could not load current user profile for dashboard', error);
        },
      });
  }
}
