import { signal, type WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NEVER, of, tap } from 'rxjs';
import { App } from './app';
import { routes } from './app.routes';
import { SessionService } from './auth/session.service';
import { UsersService } from './core/services/users/users.service';

// Esta spec ainda espera seletores de uma versão anterior do shell da aplicação.
// Testes do componente raiz: dependências de sessão e usuário são substituídas por doubles.
describe('App', () => {
  // Signals permitem simular as mudanças do estado de autenticação durante o teste.
  let sessionActive: WritableSignal<boolean | null>;

  // undefined mantém a confirmação pendente; string ou null representa sua resposta.
  let verifiedToken: string | null | undefined;

  // Cada teste começa sem sessão resolvida e configura o TestBed com rotas e serviços falsos.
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

  // Confirma que o componente raiz pode ser instanciado com seus providers.
  it('creates the application root', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // Caso legado: verifica seletores antigos de cabeçalho, navegação e rodapé.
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

  // Caso legado: espera esconder o login e exibir o link do perfil numa sessão ativa.
  it('hides the login action when the session is active', () => {
    verifiedToken = 'active-session-token';
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('a[href="/auth/login"]')).toBeNull();
    expect(host.querySelector('app-side-navigation a[href="/users/ana"]')).not.toBeNull();
  });

  // Caso legado: espera manter o link de login enquanto a verificação está pendente.
  it('keeps the login action available while the session is unresolved', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('a[href="/auth/login"]')).not.toBeNull();
  });
});
