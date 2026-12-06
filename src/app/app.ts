import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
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

  constructor() {
    this.systemTheme.initialize();
  }
}
