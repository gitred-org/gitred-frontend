
import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { HlmSidebarWrapper } from '@spartan-ng/helm/sidebar';
import { SystemThemeService } from './core/theme/system-theme.service';
import { SideNavigation } from './core/layout/navigation/navigation';
import { Navbar } from './core/layout/header/header';

/** Componente raiz que compõe o layout global e a página da rota atual. */
@Component({
  // Componentes e diretivas disponíveis no template raiz.
  imports: [RouterOutlet, HlmSidebarWrapper, SideNavigation, Navbar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  /** Inicializa a preferência de tema do sistema. */
  private readonly systemTheme = inject(SystemThemeService);

  /** Router usado para acompanhar qual rota está aberta. */
  private readonly router = inject(Router);

  /** Controla se o template mostra o cabeçalho e a navegação compartilhados. */
  readonly showLayout = signal(false);

  /**
   * Inicializa o tema e o layout, e recalcula o layout ao concluir navegações.
   * NavigationEnd evita atualizar a estrutura durante transições incompletas.
   */
  constructor() {
    this.systemTheme.initialize();

    this.updateLayout();

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.updateLayout());
  }

  /**
   * Oculta o shell autenticado nas páginas de entrada.
   * Remove a query string antes de comparar o caminho da rota.
   */
  private updateLayout(): void {
    const currentUrl = this.router.url.split('?')[0];

    // As demais páginas usam o cabeçalho e a navegação lateral compartilhados.
    this.showLayout.set(
      currentUrl !== '/' && currentUrl !== '/login'
    );
  }
}
