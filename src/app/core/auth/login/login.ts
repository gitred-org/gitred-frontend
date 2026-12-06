
import { Component } from '@angular/core';

/** Tela inicial que oferece o início do fluxo OAuth com o Forgejo. */
@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  /**
   * Navega para a rota de login do backend.
   * A navegação de página inteira permite que o backend redirecione para o Forgejo.
   */
  protected login(): void {
    window.location.assign('/auth/login');
  }
}
