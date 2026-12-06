import { Component, computed, inject } from '@angular/core';
import { HlmSidebarService, HlmSidebarTrigger } from '@spartan-ng/helm/sidebar';
// Componentes de funcionalidade exibidos como ações no cabeçalho.
import { Search } from '../../../features/home/search/search';
import { CreateMenu } from '../../../features/home/create/create';

@Component({
  // Dependências visuais e componentes filhos que o template pode usar.
  imports: [HlmSidebarTrigger, Search, CreateMenu],
  selector: 'app-navbar',
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Navbar {
  // inject() obtém o serviço compartilhado que controla a barra lateral.
  private readonly sidebar = inject(HlmSidebarService);

  /**
   * Estado expandido da barra lateral para leitores de tela.
   * Em telas móveis, considera o painel móvel; em telas maiores, o estado normal.
   */
  protected readonly sidebarExpanded = computed(() =>
    this.sidebar.isMobile() ? this.sidebar.openMobile() : this.sidebar.open(),
  );

  /**
   * Indica se, em uma tela não móvel, a barra lateral aberta se sobrepõe ao cabeçalho.
   * O valor derivado é recalculado quando os signals usados nesta expressão mudam.
   */
  protected readonly sidebarOverlaysNavbar = computed(
    () => !this.sidebar.isMobile() && this.sidebar.open(),
  );
}
