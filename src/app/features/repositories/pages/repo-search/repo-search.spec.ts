import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';
import { RepoSearch } from './repo-search';

describe('RepoSearch', () => {
  let component: RepoSearch;
  let fixture: ComponentFixture<RepoSearch>;

  beforeEach(async () => {
    const repositoriesService = {
      repositorieSearch: () =>
        of({
          data: [
            {
              id: 1,
              name: 'angular',
              full_name: 'frameworks/angular',
              description: 'A web framework',
              html_url: 'https://forgejo.example/frameworks/angular',
              avatar_url: '',
              private: false,
              language: 'TypeScript',
              stars_count: 12,
              forks_count: 3,
              updated_at: '2026-12-01T00:00:00Z',
              topics: ['web'],
              owner: {
                login: 'frameworks',
                avatar_url: '',
                html_url: 'https://forgejo.example/frameworks',
              },
            },
          ],
        }),
    };
    await TestBed.configureTestingModule({
      imports: [RepoSearch],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: of(convertToParamMap({ q: 'angular' })) },
        },
        { provide: RepositoriesService, useValue: repositoriesService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RepoSearch);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show repository search results', () => {
    expect(fixture.nativeElement.textContent).toContain('frameworks/angular');
    expect(fixture.nativeElement.textContent).toContain('A web framework');
    expect(fixture.nativeElement.querySelector('a[href="/users/frameworks"]')).not.toBeNull();
  });
});
