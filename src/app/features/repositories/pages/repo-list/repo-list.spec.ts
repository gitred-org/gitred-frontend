import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { RepositorySummary } from '../../../../core/services/repositories/repositories.interface';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';
import { RepoList } from './repo-list';

describe('RepoList', () => {
  let component: RepoList;
  let fixture: ComponentFixture<RepoList>;
  const publicRepository: RepositorySummary = {
    id: 1,
    name: 'public-repo',
    full_name: 'forgejo/public-repo',
    description: 'Public repository',
    html_url: 'https://forgejo.example/forgejo/public-repo',
    avatar_url: '',
    private: false,
    language: 'TypeScript',
    stars_count: 1,
    forks_count: 0,
    updated_at: '2026-12-01T00:00:00Z',
    topics: [],
    owner: { login: 'forgejo', avatar_url: '', html_url: 'https://forgejo.example/forgejo' },
  };
  const privateRepository: RepositorySummary = {
    ...publicRepository,
    id: 2,
    name: 'private-repo',
    full_name: 'ana/private-repo',
    description: 'Private repository',
    private: true,
    owner: { login: 'ana', avatar_url: '', html_url: 'https://forgejo.example/ana' },
  };

  beforeEach(async () => {
    const repositoriesService = {
      repositorieListPublic: () => of({ data: [publicRepository] }),
      repositorieListUser: () => of([publicRepository, privateRepository]),
    };

    await TestBed.configureTestingModule({
      imports: [RepoList],
      providers: [
        provideRouter([]),
        { provide: RepositoriesService, useValue: repositoriesService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RepoList);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('separates the authenticated user’s repositories from the site-wide public list', () => {
    const host = fixture.nativeElement as HTMLElement;
    const userSection = host.querySelector('[aria-labelledby="my-repositories-heading"]');
    const publicSection = host.querySelector('[aria-labelledby="public-repositories-heading"]');

    expect(userSection?.textContent).toContain('public-repo');
    expect(userSection?.textContent).toContain('private-repo');
    expect(userSection?.textContent).toContain('Privado');
    expect(publicSection?.textContent).toContain('public-repo');
    expect(publicSection?.textContent).not.toContain('private-repo');
    expect(publicSection?.querySelector('a[href="/users/forgejo"]')).not.toBeNull();
  });
});
