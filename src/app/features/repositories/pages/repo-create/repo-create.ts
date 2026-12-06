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

/** Formulário de criação de um repositório no Forgejo. */
@Component({
  // Controles Spartan e diretiva Signal Forms usados pelo template.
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
  /** Serviço que envia a solicitação de criação ao backend. */
  private readonly repositoriesService = inject(RepositoriesService);

  /** Modelo editável do formulário; signals permitem que a tela reaja às mudanças. */
  protected readonly repositoryModel = signal({
    name: '',
    description: '',
    private: false,
  });

  /**
   * Signal Form derivado do modelo.
   * `required` exige o nome e `pattern(/\S/)` exige ao menos um caractere não branco.
   */
  protected readonly repositoryForm = form(this.repositoryModel, (path) => {
    required(path.name, { message: 'Informe o nome do repositório.' });
    pattern(path.name, /\S/, { message: 'Informe um nome que não seja apenas espaços.' });
  });

  /** Indica que a solicitação de criação está em andamento. */
  protected readonly isCreating = signal(false);

  /** Mensagem de erro da última tentativa, se houver. */
  protected readonly errorMessage = signal('');

  /** Repositório devolvido após sucesso; null enquanto não há resultado para mostrar. */
  protected readonly createdRepository = signal<RepositoryCreateResponse | null>(null);

  /**
   * Atualiza apenas a visibilidade no modelo, preservando as outras propriedades.
   *
   * @param isPrivate true cria um repositório privado; false cria um público.
   */
  protected setPrivate(isPrivate: boolean): void {
    // O spread (`...repository`) copia os campos atuais antes de substituir private.
    this.repositoryModel.update((repository) => ({ ...repository, private: isPrivate }));
  }

  /** Valida o formulário e envia os dados ao serviço quando ele estiver válido. */
  protected onSubmit(): void {
    this.errorMessage.set('');
    this.createdRepository.set(null);

    // submit integra o callback assíncrono com o estado de validação do Signal Form.
    submit(this.repositoryForm, async () => {
      const repository = this.repositoryModel();
      this.isCreating.set(true);

      try {
        // firstValueFrom converte o Observable HTTP em Promise para uso com async/await.
        const createdRepository = await firstValueFrom(
          this.repositoriesService.repositorieCreate({
            name: repository.name.trim(),
            // Spread condicional omite description quando o campo está vazio.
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
        // finally roda tanto no sucesso quanto no erro e sempre libera o botão.
        this.isCreating.set(false);
      }
    });
  }

  /**
   * Extrai uma mensagem legível das respostas conhecidas do backend.
   *
   * @param error Erro recebido durante a chamada HTTP.
   * @returns Mensagem do backend ou texto genérico de fallback.
   */
  private getErrorMessage(error: unknown): string {
    // O narrowing por instanceof permite acessar as propriedades específicas do erro HTTP.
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

  /**
   * Adapta a URL local devolvida pelo Forgejo para a rota de detalhes do frontend.
   *
   * @param html_url URL HTML devolvida na resposta de criação.
   * @returns URL modificada para o endereço local do frontend.
   */
  private formatHtmlUrl(html_url: string): string {
    // Esta substituição é específica do ambiente local e depende das portas configuradas.
    return html_url.replace("http://localhost:3000/", "http://localhost:4200/repositories/")
  }
}
