import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { lucidePlus, lucideChevronDown } from '@ng-icons/lucide';
import { provideIcons, NgIcon } from '@ng-icons/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';

/** Menu do cabeçalho que encaminha a pessoa para ações de criação. */
@Component({
  // Registra no template suas dependências de interface.
  imports: [NgIcon, RouterLink, HlmButtonImports, HlmDropdownMenuImports],
  selector: 'app-create',
  // Disponibiliza os ícones que o menu usa por seus nomes no template.
  providers: [provideIcons({ lucidePlus, lucideChevronDown })],
  styleUrl: './create.css',
  templateUrl: './create.html',
})
export class CreateMenu {}
