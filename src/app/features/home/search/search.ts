import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmButtonGroupImports } from '@spartan-ng/helm/button-group';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';

/** Campo de busca do cabeçalho, reutilizado em todas as telas com layout principal. */
@Component({
  // Controles Spartan usados pelo template do campo.
  imports: [HlmButtonImports, HlmButtonGroupImports, HlmFieldImports, HlmInputImports],
  selector: 'app-search',
  templateUrl: './search.html',
})
export class Search {
  /** Router usado para representar a busca nos parâmetros da URL. */
  private readonly router = inject(Router);

  /**
   * Normaliza o termo e navega até a página de resultados.
   *
   * @param query Texto digitado no campo de busca.
   */
  search(query: string) {
    const searchTerm = query.trim();
    // Impede uma navegação para uma busca sem termo.
    if (!searchTerm) return;

    // queryParams transforma q em parâmetro de consulta (por exemplo, /search?q=git).
    // void indica que a Promise de navegação não é aguardada por este método.
    void this.router.navigate(['/search'], {
      queryParams: { q: searchTerm },
    });
  }
}
