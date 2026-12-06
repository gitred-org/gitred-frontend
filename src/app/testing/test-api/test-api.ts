import { HttpErrorResponse } from '@angular/common/http';
import { JsonPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { HlmButtonImports } from '../../../../libs/ui/button/src';
import { ForgejoApiService, type ForgejoUser } from '../../core/auth/forgejo-api.service';

@Component({
  imports: [JsonPipe, ...HlmButtonImports],
  selector: 'app-test-api',
  template: `
    <button hlmBtn type="button" [disabled]="loading()" (click)="loadUser()">
      {{ loading() ? 'Consultando...' : 'Consultar usuário Forgejo' }}
    </button>
    @if (error(); as errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    }
    @if (user(); as currentUser) {
      <pre>{{ currentUser | json }}</pre>
    }
  `,
})
export class TestApi {
  private readonly forgejoApi = inject(ForgejoApiService);

  protected readonly loading = signal(false);
  protected readonly user = signal<ForgejoUser | null>(null);
  protected readonly error = signal<string | null>(null);

  protected loadUser(): void {
    this.loading.set(true);
    this.error.set(null);
    this.user.set(null);

    this.forgejoApi
      .getCurrentUser()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (user) => this.user.set(user),
        error: (error: unknown) => {
          this.error.set(
            error instanceof HttpErrorResponse
              ? `Falha na consulta (${error.status}): ${error.message}`
              : 'Falha inesperada ao consultar o usuário Forgejo.',
          );
        },
      });
  }
}
