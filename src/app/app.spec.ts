import { signal, type WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NEVER, of, tap } from 'rxjs';
import { App } from './app';
import { routes } from './app.routes';
import { SessionService } from './auth/session.service';
import { UsersService } from './core/services/users/users.service';

describe('App', () => {
  let sessionActive: WritableSignal<boolean | null>;
  let verifiedToken: string | null | undefined;

  beforeEach(async () => {
    sessionActive = signal<boolean | null>(null);
    verifiedToken = undefined;

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        {
          provide: SessionService,
          useValue: {
            sessionActive: sessionActive.asReadonly(),
            verifySession: () =>
              verifiedToken === undefined
                ? NEVER
                : of(verifiedToken).pipe(tap((token) => sessionActive.set(token !== null))),
          },
        },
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
  });

  it('creates the application root', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the shared navigation, route outlet, and footer', () => {
    verifiedToken = null;
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('app-top-navbar')).not.toBeNull();
    expect(host.querySelector('app-side-navigation')).not.toBeNull();
    expect(host.querySelector('router-outlet')).not.toBeNull();
    expect(host.querySelector('app-footer')).not.toBeNull();
    expect(host.querySelector('app-side-navigation button')?.textContent?.trim()).toBe('Sair');
    expect(host.querySelector('a[href="/auth/login"]')).not.toBeNull();
    expect(host.querySelector('app-top-navbar header')?.getAttribute('style')).toContain(
      'margin-inline-start',
    );
  });

  it('hides the login action when the session is active', () => {
    verifiedToken = 'active-session-token';
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('a[href="/auth/login"]')).toBeNull();
    expect(host.querySelector('app-side-navigation a[href="/users/ana"]')).not.toBeNull();
  });

  it('keeps the login action available while the session is unresolved', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('a[href="/auth/login"]')).not.toBeNull();
  });
});
