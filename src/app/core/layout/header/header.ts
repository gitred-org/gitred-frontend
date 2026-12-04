import { Component, computed, inject } from '@angular/core';
import { HlmSidebarService, HlmSidebarTrigger } from '@spartan-ng/helm/sidebar';
import { Search } from '../../../features/home/search/search';

@Component({
  imports: [HlmSidebarTrigger, Search],
  selector: 'app-navbar',
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Navbar {
  private readonly sidebar = inject(HlmSidebarService);

  protected readonly sidebarExpanded = computed(() =>
    this.sidebar.isMobile() ? this.sidebar.openMobile() : this.sidebar.open(),
  );
  protected readonly sidebarOverlaysNavbar = computed(
    () => !this.sidebar.isMobile() && this.sidebar.open(),
  );
}
