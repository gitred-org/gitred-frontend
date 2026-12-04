import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmButtonGroupImports } from '@spartan-ng/helm/button-group';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';

@Component({
  imports: [HlmButtonImports, HlmButtonGroupImports, HlmFieldImports, HlmInputImports],
  selector: 'app-search',
  styleUrl: './search.css',
  templateUrl: './search.html',
})
export class Search {
  private readonly router = inject(Router);

  search(query: string) {
    const searchTerm = query.trim();
    if (!searchTerm) return;

    void this.router.navigate(['/search'], {
      queryParams: { q: searchTerm },
    });
  }
}
