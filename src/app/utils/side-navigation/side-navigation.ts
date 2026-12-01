import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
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

@Component({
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
  ],
  selector: 'app-side-navigation',
  templateUrl: './side-navigation.html',
})
export class SideNavigation {
  private readonly router = inject(Router);
  private readonly sidebar = inject(HlmSidebarService);
  private readonly session = inject(SessionService);

  protected readonly signingOut = signal(false);
  protected readonly logoutError = signal<string | null>(null);

  protected logout(): void {
    if (this.signingOut()) return;

    this.signingOut.set(true);
    this.logoutError.set(null);
    this.session.logout().subscribe({
      next: () => {
        this.signingOut.set(false);
        this.sidebar.setOpenMobile(false);
        void this.router.navigateByUrl('/');
      },
      error: (error: unknown) => {
        this.signingOut.set(false);
        this.logoutError.set('Não foi possível encerrar a sessão. Tente novamente.');
        console.error('Could not log out', error);
      },
    });
  }
}
