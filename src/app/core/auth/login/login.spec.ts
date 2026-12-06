import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Login } from './login';
import { SessionService } from '../session.service';

describe('Login', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: SessionService, useValue: { verifySession: () => of(null) } },
      ],
    }).compileComponents();
  });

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
