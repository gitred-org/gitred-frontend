import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('welcomes users to GitRed and links to the repository features', () => {
    const host = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain('GitRed');
    expect(host.textContent).toContain('Plataforma de hospedagem de código-fonte');
    expect(host.querySelector('a[href="/repo-list"]')?.textContent).toContain(
      'Meus repositórios',
    );
    expect(host.querySelector('a[href="/repositories/search"]')).not.toBeNull();
    expect(host.querySelector('a[href="/repositories/create"]')).not.toBeNull();
  });

  it('marks unfinished dashboard areas as coming soon without links', () => {
    const host = fixture.nativeElement as HTMLElement;
    const pullRequestsCard = [...host.querySelectorAll('article')].find((card) =>
      card.textContent?.includes('Pull requests'),
    );

    expect(pullRequestsCard?.getAttribute('aria-disabled')).toBe('true');
    expect(pullRequestsCard?.textContent).toContain('Em breve');
  });
});
