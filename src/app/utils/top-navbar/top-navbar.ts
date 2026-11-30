import { Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSidebarService, HlmSidebarTrigger } from '@spartan-ng/helm/sidebar';
import { SessionService } from '../../auth/session.service';

@Component({
  imports: [RouterLink, HlmButton, HlmSidebarTrigger],
  selector: 'app-top-navbar',
  templateUrl: './top-navbar.html',
})
export class TopNavbar implements OnInit {
  private readonly sidebar = inject(HlmSidebarService);
  private readonly session = inject(SessionService);

  protected readonly sidebarExpanded = computed(() =>
    this.sidebar.isMobile() ? this.sidebar.openMobile() : this.sidebar.open(),
  );
  protected readonly sidebarOverlaysNavbar = computed(
    () => !this.sidebar.isMobile() && this.sidebar.open(),
  );
  protected readonly sessionActive = this.session.sessionActive;

  ngOnInit(): void {
    this.session.verifySession().subscribe({
      error: (error: unknown) => console.error('Could not verify authentication session', error),
    });
  }
}
