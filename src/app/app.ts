
import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { HlmSidebarWrapper } from '@spartan-ng/helm/sidebar';
import { SystemThemeService } from './core/theme/system-theme.service';
import { SideNavigation } from './core/layout/navigation/navigation';
import { Navbar } from './core/layout/header/header';

@Component({
  imports: [RouterOutlet, HlmSidebarWrapper, SideNavigation, Navbar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly systemTheme = inject(SystemThemeService);
  private readonly router = inject(Router);

  readonly showLayout = signal(false);

  constructor() {
    this.systemTheme.initialize();

    this.updateLayout();

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.updateLayout());
  }

  private updateLayout(): void {
    const currentUrl = this.router.url.split('?')[0];

    this.showLayout.set(
      currentUrl !== '/' && currentUrl !== '/login'
    );
  }
}
