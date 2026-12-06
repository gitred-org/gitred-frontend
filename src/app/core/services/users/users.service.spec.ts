import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UsersService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('gets a Forgejo user profile by encoded username', () => {
    service.userGet('octo cat').subscribe();

    const request = httpTestingController.expectOne('/api/users/octo%20cat');
    expect(request.request.method).toBe('GET');
    request.flush({
      id: 1,
      login: 'octo cat',
      full_name: 'Octo Cat',
      email: 'octo@example.com',
      avatar_url: '',
      html_url: 'https://forgejo.example/octo-cat',
      created: '2024-01-15T00:00:00Z',
      followers_count: 12,
      following_count: 5,
    });
  });

  it('gets the authenticated Forgejo user profile', () => {
    service.userGetCurrent().subscribe();

    const request = httpTestingController.expectOne('/api/me');
    expect(request.request.method).toBe('GET');
    request.flush({
      id: 1,
      login: 'octocat',
      full_name: 'Octo Cat',
      email: 'octo@example.com',
      avatar_url: '',
      html_url: 'https://forgejo.example/octocat',
      created: '2024-01-15T00:00:00Z',
      followers_count: 12,
      following_count: 5,
    });
  });
});
