import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormField, form, pattern, required, submit } from '@angular/forms/signals';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';
import { firstValueFrom } from 'rxjs';
import { RepositoryCreateResponse } from '../../../../core/services/repositories/repositories.interface';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';

@Component({
  imports: [
    FormField,
    HlmAlertImports,
    HlmButtonImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmFieldImports,
    HlmInputImports,
    HlmTextareaImports,
  ],
  selector: 'app-repo-create',
  styleUrl: './repo-create.css',
  templateUrl: './repo-create.html',
})
export class RepoCreate {
  private readonly repositoriesService = inject(RepositoriesService);

  protected readonly repositoryModel = signal({
    name: '',
    description: '',
    private: false,
  });
  protected readonly repositoryForm = form(this.repositoryModel, (path) => {
    required(path.name, { message: 'Informe o nome do repositório.' });
    pattern(path.name, /\S/, { message: 'Informe um nome que não seja apenas espaços.' });
  });
  protected readonly isCreating = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly createdRepository = signal<RepositoryCreateResponse | null>(null);

  protected setPrivate(isPrivate: boolean): void {
    this.repositoryModel.update((repository) => ({ ...repository, private: isPrivate }));
  }

  protected onSubmit(): void {
    this.errorMessage.set('');
    this.createdRepository.set(null);

    submit(this.repositoryForm, async () => {
      const repository = this.repositoryModel();
      this.isCreating.set(true);

      try {
        const createdRepository = await firstValueFrom(
          this.repositoriesService.repositorieCreate({
            name: repository.name.trim(),
            ...(repository.description.trim()
              ? { description: repository.description.trim() }
              : {}),
            private: repository.private,
          }),
        );
        this.createdRepository.set(createdRepository);
      } catch (error: unknown) {
        this.errorMessage.set(this.getErrorMessage(error));
      } finally {
        this.isCreating.set(false);
      }
    });
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const responseBody: unknown = error.error;
      if (typeof responseBody === 'string') return responseBody;

      if (typeof responseBody === 'object' && responseBody !== null) {
        if ('message' in responseBody && typeof responseBody.message === 'string') {
          return responseBody.message;
        }
        if ('detail' in responseBody && typeof responseBody.detail === 'string') {
          return responseBody.detail;
        }
      }
    }

    return 'Não foi possível criar o repositório. Tente novamente.';
  }

  private formatHtmlUrl(html_url: string): string {
    return html_url.replace("http://localhost:3000/", "http://localhost:4200/repositories/")
  }
}
