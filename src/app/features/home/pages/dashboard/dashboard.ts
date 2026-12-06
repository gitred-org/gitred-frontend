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

/** Painel autenticado com atalhos para as principais áreas do GitRed. */
@Component({
  // Componentes e diretivas disponíveis no template standalone.
  imports: [HlmCardImports, NgIcon, RouterLink],
  // Os ícones ficam registrados no escopo deste componente.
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
  /** Serviço usado para descobrir qual perfil pertence à sessão atual. */
  private readonly usersService = inject(UsersService);

  /** Login atual; null enquanto os dados ainda não chegaram ou não estão disponíveis. */
  protected readonly currentUsername = signal<string | null>(null);

  /** Erro opcional da consulta de usuário, exibido junto aos atalhos. */
  protected readonly profileError = signal<string | null>(null);

  /**
   * Atalhos derivados do usuário atual.
   * O spread (`...`) combina a lista base com o atalho de perfil quando há login.
   */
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
      // Codifica o login para que caracteres especiais sejam seguros no segmento da URL.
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

  /**
   * Carrega o usuário ao criar o painel para decidir se o atalho de perfil aparece.
   * takeUntilDestroyed encerra a inscrição quando o componente é destruído.
   */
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
