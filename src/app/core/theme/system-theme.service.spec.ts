import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { SystemThemeService } from './system-theme.service';

describe('SystemThemeService', () => {
  let service: SystemThemeService;
  let darkPreference: boolean;
  let onPreferenceChange: (() => void) | undefined;
  let classes: Set<string>;

  beforeEach(() => {
    darkPreference = false;
    onPreferenceChange = undefined;
    classes = new Set<string>();

    const mediaQuery = {
      get matches() {
        return darkPreference;
      },
      addEventListener: (_event: string, listener: () => void) => {
        onPreferenceChange = listener;
      },
      removeEventListener: () => {
        onPreferenceChange = undefined;
      },
    };
    const document = {
      defaultView: { matchMedia: () => mediaQuery },
      documentElement: {
        classList: {
          toggle: (className: string, enabled: boolean) => {
            if (enabled) {
              classes.add(className);
            } else {
              classes.delete(className);
            }
          },
        },
      },
    };

    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: document }],
    });
    service = TestBed.inject(SystemThemeService);
  });

  it('applies the system preference when initialized', () => {
    darkPreference = true;

    service.initialize();

    expect(classes.has('dark')).toBe(true);
  });

  it('updates the root class when the system preference changes', () => {
    service.initialize();

    darkPreference = true;
    onPreferenceChange?.();
    expect(classes.has('dark')).toBe(true);

    darkPreference = false;
    onPreferenceChange?.();
    expect(classes.has('dark')).toBe(false);
  });
});
