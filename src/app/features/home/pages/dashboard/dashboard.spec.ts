import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { UsersService } from '../../../../core/services/users/users.service';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        {
          provide: UsersService,
          useValue: {
            userGetCurrent: () =>
              of({
                id: 1,
                login: 'ana',
                full_name: 'Ana',
                email: 'ana@example.com',
                avatar_url: '',
                html_url: 'https://forgejo.example/ana',
                created: '2024-01-15T00:00:00Z',
                followers_count: 1,
                following_count: 2,
              }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('welcomes users to GitRed and links to repository and profile features', () => {
    const host = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain('GitRed');
    expect(host.textContent).toContain('Plataforma de hospedagem de código-fonte');
    expect(host.querySelector('a[href="/repo-list"]')?.textContent).toContain(
      'Explorar repositórios',
    );
    expect(host.querySelector('a[href="/repositories/create"]')).not.toBeNull();
    expect(host.querySelector('a[href="/users/ana"]')?.textContent).toContain('Meu perfil');
  });
});
