import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Login } from './login';
import { SessionService } from '../session.service';

/** Testes de renderização da página inicial de autenticação. */
describe('Login', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // Login é standalone, então o componente é importado diretamente no teste.
      imports: [Login],
      providers: [
        // Stub: a tela não precisa fazer uma chamada real de verificação durante este teste.
        // of(null) fornece um Observable imediato que representa ausência de sessão.
        { provide: SessionService, useValue: { verifySession: () => of(null) } },
      ],
    }).compileComponents();
  });

  // Verifica que a tela pública mostra sua ação de login e não controles de páginas autenticadas.
  it('renders only the Forgejo login button', () => {
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const buttons = compiled.querySelectorAll('button');

    expect(buttons).toHaveLength(1);
    expect(buttons[0].textContent?.trim()).toBe('login via forgejo');
    expect(compiled.querySelectorAll('a, h1, p, input')).toHaveLength(0);
  });
});
