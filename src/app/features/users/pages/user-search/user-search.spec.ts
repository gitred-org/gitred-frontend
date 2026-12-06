import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { UsersService } from '../../../../core/services/users/users.service';
import { UserSearch } from './user-search';

describe('UserSearch', () => {
  let component: UserSearch;
  let fixture: ComponentFixture<UserSearch>;

  beforeEach(async () => {
    const usersService = {
      userSearch: () =>
        of({
          data: [
            {
              id: 1,
              login: 'octocat',
              full_name: 'Octo Cat',
              description: 'Git hosting enthusiast',
              avatar_url: '',
              html_url: 'https://forgejo.example/octocat',
              location: 'Earth',
              website: 'https://example.com',
              followers_count: 10,
              following_count: 4,
              starred_repos_count: 8,
            },
          ],
        }),
    };

    await TestBed.configureTestingModule({
      imports: [UserSearch],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: of(convertToParamMap({ q: 'octocat' })) },
        },
        { provide: UsersService, useValue: usersService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserSearch);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show user search results', () => {
    expect(fixture.nativeElement.textContent).toContain('@octocat');
    expect(fixture.nativeElement.textContent).toContain('Git hosting enthusiast');
    expect(fixture.nativeElement.querySelector('a[href="/users/octocat"]')).not.toBeNull();
  });
});
