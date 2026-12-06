import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  // Componentes e diretivas do Spartan usados no template da barra lateral.
  HlmSidebar,
  HlmSidebarContent,
  HlmSidebarFooter,
  HlmSidebarGroup,
  HlmSidebarGroupContent,
  HlmSidebarGroupLabel,
  HlmSidebarHeader,
  HlmSidebarMenu,
  HlmSidebarMenuButton,
  HlmSidebarMenuItem,
  HlmSidebarService,
} from '@spartan-ng/helm/sidebar';
import { SessionService } from '../../auth/session.service';
import { UsersService } from '../../services/users/users.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  // Ícones Lucide registrados abaixo para uso pelo nome no template.
  lucideHome,
  lucideMicroscope,
  lucideLogOut,
  lucideLogIn,
  lucideBookMarked,
  lucideUser,
} from '@ng-icons/lucide';

@Component({
  // Metadados do componente: dependências do template, seletor e arquivos de apresentação.
  // Imports disponibiliza no template os componentes, diretivas e links do Angular utilizados aqui.
  imports: [
    RouterLink,
    RouterLinkActive,
    HlmSidebar,
    HlmSidebarContent,
    HlmSidebarFooter,
    HlmSidebarGroup,
    HlmSidebarGroupContent,
    HlmSidebarGroupLabel,
    HlmSidebarHeader,
    HlmSidebarMenu,
    HlmSidebarMenuButton,
    HlmSidebarMenuItem,
    NgIcon,
  ],
  // Registra os ícones que o template solicita por meio de <ng-icon name="..."/>.
  providers: [
    provideIcons({
      lucideHome,
      lucideMicroscope,
      lucideLogOut,
      lucideLogIn,
      lucideBookMarked,
      lucideUser,
    }),
  ],
  selector: 'app-navigation',
  templateUrl: './navigation.html',
  styleUrl: './navigation.css',
})
// OnInit declara o contrato do ciclo de vida: Angular chamará ngOnInit após criar o componente.
export class SideNavigation implements OnInit {
  // inject() resolve dependências pelo sistema de DI do Angular.
  // private limita o uso à classe; readonly impede trocar a referência após inicializá-la.
  private readonly router = inject(Router);

  // Serviço do Spartan que controla a barra lateral, inclusive sua versão móvel.
  private readonly sidebar = inject(HlmSidebarService);

  // Centraliza a verificação de sessão, o estado de autenticação e o encerramento da sessão.
  private readonly session = inject(SessionService);

  // Consulta os dados da pessoa autenticada, usados para montar o link do perfil.
  private readonly usersService = inject(UsersService);

  // signal(false) cria estado reativo; o template lê o valor chamando signingOut()
  // e a classe o atualiza com .set(). Também impede envios duplicados.
  protected readonly signingOut = signal(false);

  // O tipo genérico aceita uma mensagem ou null quando não há erro para exibir.
  protected readonly logoutError = signal<string | null>(null);

  // O tipo string | null representa login carregado ou ausência de login/sessão.
  protected readonly currentUsername = signal<string | null>(null);

  // Reutiliza o signal somente leitura do serviço para escolher Entrar ou Sair no template.
  protected readonly sessionActive = this.session.sessionActive;

  /**
   * Confirma a sessão quando o componente é inicializado.
   * subscribe registra callbacks: next trata uma resposta e error trata uma falha HTTP.
   * Se houver sessão válida, busca o usuário para construir o link do perfil.
   */
  ngOnInit(): void {
    this.session.verifySession().subscribe({
      next: (token) => {
        if (token) {
          this.loadCurrentUser();
        } else {
          this.currentUsername.set(null);
        }
      },
      error: (error: unknown) => console.error('Could not verify authentication session', error),
    });
  }

  /**
   * Encerra a sessão e atualiza a navegação após a resposta do backend.
   * O estado signingOut evita iniciar mais de uma chamada simultaneamente.
   */
  protected logout(): void {
    if (this.signingOut()) return;

    this.signingOut.set(true);
    this.logoutError.set(null);
    this.session.logout().subscribe({
      next: () => {
        this.signingOut.set(false);
        this.currentUsername.set(null);
        // Em telas móveis, fecha o painel antes de voltar à rota inicial.
        this.sidebar.setOpenMobile(false);
        // A Promise de navegação não é necessária para a sequência do logout.
        void this.router.navigateByUrl('/');
      },
      error: (error: unknown) => {
        this.signingOut.set(false);
        this.logoutError.set('Não foi possível encerrar a sessão. Tente novamente.');
        console.error('Could not log out', error);
      },
    });
  }

  /** Busca o usuário autenticado para mostrar o atalho ao perfil na navegação. */
  private loadCurrentUser(): void {
    this.usersService.userGetCurrent().subscribe({
      next: (user) => this.currentUsername.set(user.login),
      error: (error: unknown) => console.error('Could not load current user profile', error),
    });
  }
}
