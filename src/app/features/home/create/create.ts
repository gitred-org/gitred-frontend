import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { lucidePlus, lucideChevronDown } from '@ng-icons/lucide';
import { provideIcons, NgIcon } from '@ng-icons/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';

@Component({
  imports: [NgIcon, RouterLink, HlmButtonImports, HlmDropdownMenuImports],
  selector: 'app-create',
  providers: [provideIcons({ lucidePlus, lucideChevronDown })],
  styleUrl: './create.css',
  templateUrl: './create.html',
})
export class CreateMenu {}
