import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  templateUrl: './app-footer.html',
})
export class AppFooter {
  protected readonly currentYear = new Date().getFullYear();
}
