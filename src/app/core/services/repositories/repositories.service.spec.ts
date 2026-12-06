import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RepositoriesService } from './repositories.service';

describe('RepositoriesService', () => {
  let service: RepositoriesService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RepositoriesService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('creates a repository for the authenticated user', () => {
    const repository = { name: 'my-repo', description: 'Example', private: true };

    service.repositorieCreate(repository).subscribe();

    const request = httpTestingController.expectOne('/api/repos');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(repository);
    request.flush({
      id: 1,
      name: repository.name,
      full_name: 'user/my-repo',
      description: repository.description,
      html_url: 'https://forgejo.example/user/my-repo',
      private: repository.private,
    });
  });

  it('lists public repositories with privacy and pagination filters', () => {
    service.repositorieListPublic(3).subscribe();

    const request = httpTestingController.expectOne(
      (candidate) => candidate.url === '/api/repositories/search',
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('is_private')).toBe('false');
    expect(request.request.params.get('page')).toBe('3');
    expect(request.request.params.get('limit')).toBe('50');
    request.flush({ data: [] });
  });

  it('lists repositories belonging to the authenticated user', () => {
    service.repositorieListUser(2).subscribe();

    const request = httpTestingController.expectOne(
      (candidate) =>
        candidate.url === '/api/repos' &&
        candidate.params.get('page') === '2' &&
        candidate.params.get('limit') === '50',
    );
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('lists public repositories for a Forgejo user', () => {
    service.repositorieListByUser('octo cat', 1, 6).subscribe();

    const request = httpTestingController.expectOne(
      (candidate) =>
        candidate.url === '/api/users/octo%20cat/repos' &&
        candidate.params.get('page') === '1' &&
        candidate.params.get('limit') === '6',
    );
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });
});
