import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBookMarked,
  lucideCircleDot,
  lucideCode,
  lucideGitPullRequest,
  lucideSearch,
} from '@ng-icons/lucide';
import { HlmCardImports } from '@spartan-ng/helm/card';

@Component({
  imports: [HlmCardImports, NgIcon, RouterLink],
  providers: [
    provideIcons({
      lucideBookMarked,
      lucideCircleDot,
      lucideCode,
      lucideGitPullRequest,
      lucideSearch,
    }),
  ],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  protected readonly shortcuts = [
    {
      title: 'Explorar repositórios',
      description: 'Descubra projetos públicos hospedados no GitRed.',
      icon: 'lucideBookMarked',
      route: '/repo-list',
    },
    {
      title: 'Criar repositório',
      description: 'Comece um novo projeto e compartilhe seu código.',
      icon: 'lucideCode',
      route: '/repositories/create',
    }
  ] as const;
}
