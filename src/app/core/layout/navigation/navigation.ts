import { Component, inject, signal, OnInit } from '@angular/core';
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
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideHome,
  lucideMicroscope,
  lucideLogOut,
  lucideLogIn,
  lucideBookMarked,
} from '@ng-icons/lucide';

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
    NgIcon,
  ],
  providers: [
    provideIcons({ lucideHome, lucideMicroscope, lucideLogOut, lucideLogIn, lucideBookMarked }),
  ],
  selector: 'app-navigation',
  templateUrl: './navigation.html',
  styleUrl: './navigation.css',
})
export class SideNavigation implements OnInit {
  private readonly router = inject(Router);
  private readonly sidebar = inject(HlmSidebarService);
  private readonly session = inject(SessionService);

  protected readonly signingOut = signal(false);
  protected readonly logoutError = signal<string | null>(null);

  protected readonly sessionActive = this.session.sessionActive;

  ngOnInit(): void {
    this.session.verifySession().subscribe({
      error: (error: unknown) => console.error('Could not verify authentication session', error),
    });
  }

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
