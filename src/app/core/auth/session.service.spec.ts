import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionService } from './session.service';
import { accessTokenInterceptor } from './access-token.interceptor';

/**
 * Testes unitários do serviço de sessão e da integração dele com o interceptor.
 * HttpTestingController permite responder às chamadas HTTP sem acessar o backend real.
 */
describe('SessionService', () => {
  /** Instância do serviço criado pelo injetor de teste do Angular. */
  let service: SessionService;

  /** Controlador que inspeciona e responde às requisições HTTP de teste. */
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    // Isola cada caso removendo dados deixados no localStorage pelo teste anterior.
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        // Registra o interceptor real e substitui a rede pelo controlador de teste.
        provideHttpClient(withInterceptors([accessTokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(SessionService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Falha o teste se alguma requisição esperada não tiver sido respondida.
    httpTesting.verify();
    localStorage.clear();
  });

  // Confere obtenção, envio com cookies e persistência do token e da expiração.
  it('stores the BFF token and requests it with the session cookie', () => {
    let result: string | null | undefined;

    service.verifySession().subscribe((token) => (result = token));
    const request = httpTesting.expectOne('/auth/access-token');

    expect(request.request.method).toBe('POST');
    expect(request.request.withCredentials).toBe(true);
    request.flush({ access_token: 'gitred-token', token_type: 'Bearer', expires_in: 240 });

    expect(result).toBe('gitred-token');
    expect(service.sessionActive()).toBe(true);
    expect(localStorage.getItem('gitred_access_token')).toBe('gitred-token');
    expect(Number(localStorage.getItem('gitred_access_token_expires_at'))).toBeGreaterThan(
      Date.now(),
    );
  });

  // Uma resposta 401 significa que o backend não reconhece a sessão do navegador.
  it('clears the stored token when the BFF reports no valid cookie session', () => {
    localStorage.setItem('gitred_access_token', 'stale-token');
    localStorage.setItem('gitred_access_token_expires_at', String(Date.now() + 60_000));
    let result: string | null | undefined;

    service.verifySession().subscribe((token) => (result = token));
    httpTesting
      .expectOne('/auth/access-token')
      .flush({ detail: 'Not authenticated' }, { status: 401, statusText: 'Unauthorized' });

    expect(result).toBeNull();
    expect(service.sessionActive()).toBe(false);
    expect(localStorage.getItem('gitred_access_token')).toBeNull();
    expect(localStorage.getItem('gitred_access_token_expires_at')).toBeNull();
  });

  // Erros diferentes de 401 devem continuar como erros e não virar logout silencioso.
  it('leaves session status unresolved when verification fails unexpectedly', () => {
    let requestFailed = false;

    service.verifySession().subscribe({
      error: () => (requestFailed = true),
    });
    httpTesting
      .expectOne('/auth/access-token')
      .flush({ detail: 'Service unavailable' }, { status: 503, statusText: 'Service Unavailable' });

    expect(requestFailed).toBe(true);
    expect(service.sessionActive()).toBeNull();
  });

  // O cache local só é removido depois que o endpoint de logout responde com sucesso.
  it('clears the local session after the BFF logs out successfully', () => {
    localStorage.setItem('gitred_access_token', 'gitred-token');
    localStorage.setItem('gitred_access_token_expires_at', String(Date.now() + 240_000));
    let loggedOut = false;

    service.logout().subscribe(() => (loggedOut = true));
    const request = httpTesting.expectOne('/auth/logout');

    expect(request.request.method).toBe('POST');
    expect(request.request.withCredentials).toBe(true);
    request.flush({ detail: 'Logged out' });

    expect(loggedOut).toBe(true);
    expect(service.sessionActive()).toBe(false);
    expect(localStorage.getItem('gitred_access_token')).toBeNull();
    expect(localStorage.getItem('gitred_access_token_expires_at')).toBeNull();
  });

  // Exercita a cadeia HTTP real: bearer adicionado à chamada e cache limpo após 401.
  it('attaches the stored token to BFF requests and clears it after a 401', () => {
    localStorage.setItem('gitred_access_token', 'gitred-token');
    localStorage.setItem('gitred_access_token_expires_at', String(Date.now() + 240_000));
    let requestFailed = false;

    TestBed.inject(HttpClient)
      .get('/api/user')
      .subscribe({
        error: () => (requestFailed = true),
      });
    const request = httpTesting.expectOne('/api/user');

    expect(request.request.headers.get('Authorization')).toBe('Bearer gitred-token');
    request.flush(
      { detail: 'Invalid or expired token' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(requestFailed).toBe(true);
    expect(service.sessionActive()).toBe(false);
    expect(localStorage.getItem('gitred_access_token')).toBeNull();
    expect(localStorage.getItem('gitred_access_token_expires_at')).toBeNull();
  });
});
