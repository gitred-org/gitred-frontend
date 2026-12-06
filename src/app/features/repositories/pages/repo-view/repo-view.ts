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

@Component({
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
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly repositoriesService = inject(RepositoriesService);

  protected readonly owner = signal('');
  protected readonly repositoryName = signal('');
  protected readonly repository = signal<RepositoryDetails | null>(null);
  protected readonly entries = signal<RepositoryContentEntry[]>([]);
  protected readonly currentPath = signal('');
  protected readonly selectedFile = signal<RepositoryContentEntry | null>(null);
  protected readonly fileContents = signal('');
  protected readonly loading = signal(true);
  protected readonly directoryLoading = signal(false);
  protected readonly fileLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly directoryError = signal('');
  protected readonly fileError = signal('');
  protected readonly selectedBranch = signal('');
  protected readonly branches = signal<RepositoryBranches[]>([]);

  protected readonly sortedEntries = computed(() =>
    [...this.entries()].sort((left, right) => {
      const directoryOrder = Number(left.type !== 'dir') - Number(right.type !== 'dir');
      return directoryOrder || left.name.localeCompare(right.name);
    }),
  );
  protected readonly pathSegments = computed(() =>
    this.currentPath() ? this.currentPath().split('/') : [],
  );
  protected readonly cloneUrl = computed(() => this.repository()?.clone_url ?? '');
  protected readonly cloneCommand = computed(() => `git clone ${this.cloneUrl()}`);
  protected readonly defaultBranch = computed(
    () => this.repository()?.default_branch || 'main',
  );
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
  protected readonly pushCommands = computed(() =>
    [
      `git remote add origin ${this.cloneUrl()}`,
      `git push -u origin ${this.defaultBranch()}`,
    ].join('\n'),
  );

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => ({
          owner: params.get('owner') ?? '',
          repository: params.get('repo') ?? '',
        })),
        distinctUntilChanged(
          (previous, current) =>
            previous.owner === current.owner && previous.repository === current.repository,
        ),
        tap(({ owner, repository }) => {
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
        switchMap(({ owner, repository }) =>
          forkJoin({
            details: this.repositoriesService.repositorieGet(owner, repository),
            branches: this.repositoriesService.repositoriesBranches(owner, repository),
          }).pipe(
            tap(({ details, branches }) => {
              this.repository.set(details);
              this.branches.set(branches);
              this.selectedBranch.set(details.default_branch);
            }),
            switchMap(({ details }): Observable<RepositoryContentEntry[]> => {
              if (details.empty) return of([]);
              return this.repositoriesService
                .repositorieContents(owner, repository, '', details.default_branch)
                .pipe(map((contents) => this.requireDirectory(contents)));
            }),
            catchError((error: unknown) => {
              this.errorMessage.set(this.getErrorMessage(error));
              return of(null);
            }),
            finalize(() => this.loading.set(false)),
          )
        ),
        takeUntilDestroyed(),
      )
      .subscribe((contents) => {
        if (contents) this.entries.set(contents);
      });
  }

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

  protected navigateTo(path: string): void {
    this.loadDirectory(path);
  }

  protected breadcrumbPath(index: number): string {
    return this.pathSegments().slice(0, index + 1).join('/');
  }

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
          if (contents.includes('\u0000')) {
            this.fileError.set('Este arquivo binário não pode ser exibido como texto.');
            return;
          }
          this.fileContents.set(contents);
        },
        error: (error: unknown) => this.fileError.set(this.getErrorMessage(error)),
      });
  }

  protected closeFile(): void {
    this.selectedFile.set(null);
    this.fileContents.set('');
    this.fileError.set('');
  }

  protected formatSize(size: number): string {
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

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

  private requireDirectory(
    contents: RepositoryContentEntry[] | RepositoryContentEntry,
  ): RepositoryContentEntry[] {
    if (Array.isArray(contents)) return contents;
    throw new Error('A directory listing was expected from the repository API.');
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

    return 'Não foi possível carregar o repositório. Tente novamente.';
  }
}
