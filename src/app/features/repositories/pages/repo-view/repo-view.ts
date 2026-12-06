import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmBreadcrumbImports } from '@spartan-ng/helm/breadcrumb';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmCodeBlockImports } from '@spartan-ng/helm/code-block';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmNativeSelectImports } from '@spartan-ng/helm/native-select';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { catchError, distinctUntilChanged, finalize, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import {
  RepositoryBranches,
  RepositoryContentEntry,
  RepositoryDetails,
} from '../../../../core/services/repositories/repositories.interface';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';

/** Detalhes de um repositório, com navegação pelas branches, pastas e arquivos. */
@Component({
  // Componentes e diretivas visuais consumidos pelo template.
  imports: [
    RouterLink,
    HlmAlertImports,
    HlmButtonImports,
    HlmBreadcrumbImports,
    HlmCardImports,
    HlmCodeBlockImports,
    HlmEmptyImports,
    HlmNativeSelectImports,
    HlmSkeletonImports,
    HlmTableImports,
  ],
  selector: 'app-repo-view',
  styleUrl: './repo-view.css',
  templateUrl: './repo-view.html',
})
export class RepoView {
  /** Parâmetros owner/repo da rota atual. */
  private readonly route = inject(ActivatedRoute);

  /** Permite cancelar chamadas quando o componente é destruído. */
  private readonly destroyRef = inject(DestroyRef);

  /** Serviço que consulta os detalhes e o conteúdo do repositório. */
  private readonly repositoriesService = inject(RepositoriesService);

  /** Proprietário obtido da URL. */
  protected readonly owner = signal('');

  /** Nome do repositório obtido da URL. */
  protected readonly repositoryName = signal('');

  /** Metadados do repositório; null enquanto ainda não foram carregados. */
  protected readonly repository = signal<RepositoryDetails | null>(null);

  /** Itens da pasta que está sendo exibida. */
  protected readonly entries = signal<RepositoryContentEntry[]>([]);

  /** Caminho relativo da pasta atual; vazio representa a raiz do repositório. */
  protected readonly currentPath = signal('');

  /** Arquivo atualmente selecionado, ou null quando nenhum está aberto. */
  protected readonly selectedFile = signal<RepositoryContentEntry | null>(null);

  /** Texto carregado do arquivo selecionado. */
  protected readonly fileContents = signal('');

  /** Estado de carregamento dos dados iniciais do repositório. */
  protected readonly loading = signal(true);

  /** Estado independente para carregamento de pastas. */
  protected readonly directoryLoading = signal(false);

  /** Estado independente para carregamento de arquivos. */
  protected readonly fileLoading = signal(false);

  /** Erro ao carregar detalhes iniciais do repositório. */
  protected readonly errorMessage = signal('');

  /** Erro ao carregar conteúdo de uma pasta ou trocar de branch. */
  protected readonly directoryError = signal('');

  /** Erro ao carregar o arquivo selecionado. */
  protected readonly fileError = signal('');

  /** Branch selecionada para navegar no conteúdo. */
  protected readonly selectedBranch = signal('');

  /** Branches disponíveis para seleção. */
  protected readonly branches = signal<RepositoryBranches[]>([]);

  /**
   * Ordena uma cópia dos itens, colocando diretórios antes de arquivos.
   * A cópia evita alterar diretamente o array armazenado no signal.
   */
  protected readonly sortedEntries = computed(() =>
    [...this.entries()].sort((left, right) => {
      const directoryOrder = Number(left.type !== 'dir') - Number(right.type !== 'dir');
      return directoryOrder || left.name.localeCompare(right.name);
    }),
  );

  /** Divide o caminho atual em segmentos para construir o breadcrumb. */
  protected readonly pathSegments = computed(() =>
    this.currentPath() ? this.currentPath().split('/') : [],
  );

  /** URL Git de clone, ou string vazia antes dos detalhes. */
  protected readonly cloneUrl = computed(() => this.repository()?.clone_url ?? '');

  /** Comando pronto para copiar e clonar este repositório. */
  protected readonly cloneCommand = computed(() => `git clone ${this.cloneUrl()}`);

  /** Branch padrão, usando main como fallback antes do carregamento dos detalhes. */
  protected readonly defaultBranch = computed(
    () => this.repository()?.default_branch || 'main',
  );

  /** Sequência de comandos para inicializar e publicar o primeiro commit local. */
  protected readonly initializeCommands = computed(() =>
    [
      'touch README.md',
      'git init',
      `git switch -c ${this.defaultBranch()}`,
      'git add README.md',
      'git commit -m "first commit"',
      `git remote add origin ${this.cloneUrl()}`,
      `git push -u origin ${this.defaultBranch()}`,
    ].join('\n'),
  );

  /** Sequência de comandos para apontar uma origem e enviar um projeto existente. */
  protected readonly pushCommands = computed(() =>
    [
      `git remote add origin ${this.cloneUrl()}`,
      `git push -u origin ${this.defaultBranch()}`,
    ].join('\n'),
  );

  /**
   * Observa mudanças nos parâmetros da rota, carrega metadados e branches em
   * paralelo e, depois, carrega os arquivos da branch padrão.
   */
  constructor() {
    this.route.paramMap
      .pipe(
        // Lê os segmentos de URL e substitui parâmetros ausentes por strings vazias.
        map((params) => ({
          owner: params.get('owner') ?? '',
          repository: params.get('repo') ?? '',
        })),
        distinctUntilChanged(
          // Só considera uma navegação diferente quando proprietário ou nome mudam.
          (previous, current) =>
            previous.owner === current.owner && previous.repository === current.repository,
        ),
        tap(({ owner, repository }) => {
          // Descarta dados do repositório anterior antes de iniciar uma nova carga.
          this.owner.set(owner);
          this.repositoryName.set(repository);
          this.repository.set(null);
          this.branches.set([]);
          this.selectedBranch.set('');
          this.entries.set([]);
          this.currentPath.set('');
          this.selectedFile.set(null);
          this.errorMessage.set('');
          this.directoryError.set('');
          this.fileError.set('');
          this.loading.set(true);
        }),
        // Ao mudar a rota, acompanha somente o fluxo do repositório mais recente.
        switchMap(({ owner, repository }) =>
          // forkJoin executa as duas consultas HTTP independentes em paralelo.
          forkJoin({
            details: this.repositoriesService.repositorieGet(owner, repository),
            branches: this.repositoriesService.repositoriesBranches(owner, repository),
          }).pipe(
            // A branch padrão é selecionada depois que os detalhes e branches chegam.
            tap(({ details, branches }) => {
              this.repository.set(details);
              this.branches.set(branches);
              this.selectedBranch.set(details.default_branch);
            }),
            // Repositórios vazios não precisam de uma chamada para listar arquivos.
            switchMap(({ details }): Observable<RepositoryContentEntry[]> => {
              if (details.empty) return of([]);
              return this.repositoriesService
                .repositorieContents(owner, repository, '', details.default_branch)
                .pipe(map((contents) => this.requireDirectory(contents)));
            }),
            // Converte falha inicial em estado de erro da página.
            catchError((error: unknown) => {
              this.errorMessage.set(this.getErrorMessage(error));
              return of(null);
            }),
            // finalize também roda em falha e garante que o indicador seja desligado.
            finalize(() => this.loading.set(false)),
          )
        ),
        // Encerra a inscrição do fluxo da rota quando o componente é removido.
        takeUntilDestroyed(),
      )
      .subscribe((contents) => {
        if (contents) this.entries.set(contents);
      });
  }

  /**
   * Seleciona outra branch e recarrega o conteúdo da raiz do repositório.
   *
   * @param branch Nome da branch selecionada.
   */
  protected setContentByBranch(branch: string): void {
    const repository = this.repository();
    if (!repository || !branch || branch === this.selectedBranch()) return;

    this.selectedBranch.set(branch);
    this.currentPath.set('');
    this.entries.set([]);
    this.selectedFile.set(null);
    this.directoryError.set('');
    this.fileError.set('');
    this.loading.set(true);

    this.repositoriesService
      .repositorieContents(this.owner(), this.repositoryName(), '', branch)
      .pipe(
        map((contents) => this.requireDirectory(contents)),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (contents) => this.entries.set(contents),
        error: (error: unknown) => this.directoryError.set(this.getErrorMessage(error)),
      });
  }

  /** Navega para uma pasta chamando o carregador de diretório. */
  protected navigateTo(path: string): void {
    this.loadDirectory(path);
  }

  /**
   * Monta o caminho até um item do breadcrumb.
   *
   * @param index Índice do segmento selecionado.
   * @returns Caminho relativo formado pelos segmentos anteriores e pelo selecionado.
   */
  protected breadcrumbPath(index: number): string {
    return this.pathSegments().slice(0, index + 1).join('/');
  }

  /**
   * Abre uma pasta ou busca o conteúdo de um arquivo, dependendo do tipo do item.
   *
   * @param entry Item selecionado na lista atual.
   */
  protected openEntry(entry: RepositoryContentEntry): void {
    if (entry.type === 'dir') {
      this.loadDirectory(entry.path);
      return;
    }

    const repository = this.repository();
    if (!repository) return;

    this.selectedFile.set(entry);
    this.fileContents.set('');
    this.fileError.set('');
    this.fileLoading.set(true);

    this.repositoriesService
      .repositorieRawFile(
        this.owner(),
        this.repositoryName(),
        entry.path,
        this.selectedBranch() || repository.default_branch,
      )
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.fileLoading.set(false)),
      )
      .subscribe({
        next: (contents) => {
          // O caractere NUL é usado como detecção simples de provável conteúdo binário.
          if (contents.includes('\u0000')) {
            this.fileError.set('Este arquivo binário não pode ser exibido como texto.');
            return;
          }
          this.fileContents.set(contents);
        },
        error: (error: unknown) => this.fileError.set(this.getErrorMessage(error)),
      });
  }

  /** Fecha a visualização do arquivo e limpa seus dados temporários. */
  protected closeFile(): void {
    this.selectedFile.set(null);
    this.fileContents.set('');
    this.fileError.set('');
  }

  /**
   * Converte bytes em uma unidade legível para a tabela de arquivos.
   *
   * @param size Tamanho recebido da API, em bytes.
   * @returns Tamanho formatado em B, KB ou MB.
   */
  protected formatSize(size: number): string {
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  /**
   * Busca os itens de uma pasta na branch selecionada.
   *
   * @param path Caminho relativo; string vazia representa a raiz.
   */
  private loadDirectory(path: string): void {
    const repository = this.repository();
    if (!repository) return;

    this.currentPath.set(path);
    this.entries.set([]);
    this.selectedFile.set(null);
    this.directoryError.set('');
    this.directoryLoading.set(true);

    this.repositoriesService
      .repositorieContents(
        this.owner(),
        this.repositoryName(),
        path,
        this.selectedBranch() || repository.default_branch,
      )
      .pipe(
        map((contents) => this.requireDirectory(contents)),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.directoryLoading.set(false)),
      )
      .subscribe({
        next: (contents) => this.entries.set(contents),
        error: (error: unknown) => this.directoryError.set(this.getErrorMessage(error)),
      });
  }

  /**
   * Valida que a resposta da API é uma lista de itens de pasta.
   *
   * @param contents Array ou item único devolvido pelo endpoint.
   * @returns Array quando a resposta representa uma listagem.
   * @throws Error se a API devolver um único item onde se esperava uma lista.
   */
  private requireDirectory(
    contents: RepositoryContentEntry[] | RepositoryContentEntry,
  ): RepositoryContentEntry[] {
    if (Array.isArray(contents)) return contents;
    throw new Error('A directory listing was expected from the repository API.');
  }

  /**
   * Usa uma mensagem conhecida da API ou um texto genérico para a interface.
   *
   * @param error Erro desconhecido recebido na chamada.
   * @returns Mensagem de erro apropriada para exibição.
   */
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

    return 'Não foi possível carregar o repositório. Tente novamente.';
  }
}
