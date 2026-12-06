import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { RepositorySummary } from '../../../../core/services/repositories/repositories.interface';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';
import { UserProfileResponse } from '../../../../core/services/users/users.interface';
import { UsersService } from '../../../../core/services/users/users.service';
import { UserProfile } from './user-profile';

describe('UserProfile', () => {
  let fixture: ComponentFixture<UserProfile>;

  beforeEach(async () => {
    const user: UserProfileResponse = {
      id: 1,
      login: 'octocat',
      full_name: 'Octo Cat',
      email: 'octo@example.com',
      avatar_url: '',
      html_url: 'https://forgejo.example/octocat',
      created: '2024-01-15T12:00:00Z',
      followers_count: 12,
      following_count: 5,
    };
    const repository: RepositorySummary = {
      id: 10,
      name: 'octo-project',
      full_name: 'octocat/octo-project',
      description: 'A sample project',
      html_url: 'https://forgejo.example/octocat/octo-project',
      avatar_url: '',
      private: false,
      language: 'TypeScript',
      stars_count: 0,
      forks_count: 0,
      updated_at: '2024-01-15T12:00:00Z',
      topics: [],
      owner: {
        login: 'octocat',
        avatar_url: '',
        html_url: 'https://forgejo.example/octocat',
      },
    };

    await TestBed.configureTestingModule({
      imports: [UserProfile],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ username: 'octocat' })) },
        },
        { provide: UsersService, useValue: { userGet: () => of(user) } },
        {
          provide: RepositoriesService,
          useValue: { repositorieListByUser: () => of([repository]) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserProfile);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows the profile details and public repositories', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('@octocat');
    expect(text).toContain('octo@example.com');
    expect(text).toContain('15/01/2024');
    expect(text).toContain('12');
    expect(text).toContain('5');
    expect(text).toContain('octo-project');
  });
});
