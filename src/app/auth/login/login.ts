import { Component, OnInit, inject } from '@angular/core';
import { HlmButtonImports } from '../../../../libs/ui/button/src';
import { SessionService } from '../session.service';

@Component({
  imports: [...HlmButtonImports],
  selector: 'app-login',
  template: '<button hlmBtn type="button" (click)="login()">login via forgejo</button>',
})
export class Login implements OnInit {
  private readonly session = inject(SessionService);

  ngOnInit(): void {
    this.session.verifySession().subscribe({
      error: (error: unknown) => console.error('Could not validate the login session', error),
    });
  }

  protected login(): void {
    window.location.assign('/auth/login');
  }
}
