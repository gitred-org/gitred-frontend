import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SystemThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  initialize(): void {
    const browserWindow = this.document.defaultView;
    if (!browserWindow || typeof browserWindow.matchMedia !== 'function') return;

    const mediaQuery = browserWindow.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () =>
      this.document.documentElement.classList.toggle('dark', mediaQuery.matches);

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);
    this.destroyRef.onDestroy(() => mediaQuery.removeEventListener('change', applyTheme));
  }
}
