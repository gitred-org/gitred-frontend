import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';

/**
 * Sincroniza a classe `dark` do documento com a preferência de cores do sistema.
 * A classe é aplicada no elemento raiz do HTML para que os estilos globais e os
 * componentes filhos possam reagir ao tema.
 */
@Injectable({ providedIn: 'root' })
export class SystemThemeService {
  /** DOCUMENT abstrai o documento atual e evita acessar globalmente `document`. */
  private readonly document = inject(DOCUMENT);

  /** Permite remover o listener quando o injector que possui este serviço é destruído. */
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Lê a preferência inicial do sistema e acompanha mudanças posteriores.
   *
   * Se a aplicação estiver em um ambiente sem janela de navegador ou sem
   * `matchMedia`, encerra sem acessar APIs indisponíveis (por exemplo, em SSR).
   */
  initialize(): void {
    const browserWindow = this.document.defaultView;
    if (!browserWindow || typeof browserWindow.matchMedia !== 'function') return;

    // matchMedia consulta a media query do sistema e emite eventos quando ela muda.
    const mediaQuery = browserWindow.matchMedia('(prefers-color-scheme: dark)');

    // A arrow function fecha sobre mediaQuery e aplica o estado atual ao elemento raiz.
    const applyTheme = () =>
      this.document.documentElement.classList.toggle('dark', mediaQuery.matches);

    // Aplica o tema imediatamente para evitar esperar pela primeira mudança do sistema.
    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);

    // Registra a limpeza junto ao ciclo de vida do Angular para evitar listener pendurado.
    this.destroyRef.onDestroy(() => mediaQuery.removeEventListener('change', applyTheme));
  }
}
