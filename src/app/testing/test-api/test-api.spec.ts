import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestApi } from './test-api';
import { accessTokenInterceptor } from '../auth/access-token.interceptor';

describe('TestApi', () => {
  let fixture: ComponentFixture<TestApi>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [TestApi],
      providers: [
        provideHttpClient(withInterceptors([accessTokenInterceptor])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestApi);
    httpTesting = TestBed.inject(HttpTestingController);
    localStorage.setItem('gitred_access_token', 'gitred-test-token');
    localStorage.setItem('gitred_access_token_expires_at', String(Date.now() + 60_000));
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('requests the BFF user endpoint with the Bearer token and renders the response', () => {
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();

    const request = httpTesting.expectOne('/api/user');
    expect(request.request.headers.get('Authorization')).toBe('Bearer gitred-test-token');

    request.flush({ id: 42, login: 'forgejo-user' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('"login": "forgejo-user"');
  });
});
