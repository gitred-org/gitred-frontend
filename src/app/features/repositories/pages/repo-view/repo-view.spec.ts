import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { RepositoryDetails } from '../../../../core/services/repositories/repositories.interface';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';
import { RepoView } from './repo-view';

describe('RepoView', () => {
  let component: RepoView;
  let fixture: ComponentFixture<RepoView>;
  const repository: RepositoryDetails = {
    id: 1,
    name: 'demo',
    full_name: 'ana/demo',
    description: null,
    html_url: 'https://forgejo.example/ana/demo',
    clone_url: 'https://forgejo.example/ana/demo.git',
    default_branch: 'main',
    private: false,
    empty: true,
    owner: {
      login: 'ana',
      avatar_url: 'https://forgejo.example/avatars/ana',
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RepoView],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ owner: 'ana', repo: 'demo' })) },
        },
        {
          provide: RepositoriesService,
          useValue: {
            repositorieGet: () => of(repository),
            repositorieContents: () => of([]),
            repositorieRawFile: () => of(''),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RepoView);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the quick-start guide for an empty repository', () => {
    expect(fixture.nativeElement.textContent).toContain('Guia rápido');
    expect(fixture.nativeElement.textContent).toContain('git remote add origin');
    expect(fixture.nativeElement.querySelector('a[href="/users/ana"]')).not.toBeNull();
  });
});
