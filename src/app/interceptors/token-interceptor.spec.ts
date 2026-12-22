import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { AuthService } from '../auth/auth';
import { tokenInterceptor } from './token-interceptor';

describe('tokenInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  const auth = { refreshAccessToken: vi.fn(), endSession: vi.fn() };

  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth }
      ]
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('adds the bearer token to API calls', () => {
    localStorage.setItem('accessToken', 'tok');
    client.get('/employee/api/employees').subscribe();
    const req = http.expectOne('/employee/api/employees');
    expect(req.request.headers.get('Authorization')).toBe('Bearer tok');
    expect(req.request.withCredentials).toBe(true);
    req.flush([]);
  });

  it('does not add a token to auth endpoints', () => {
    localStorage.setItem('accessToken', 'tok');
    client.post('/identity/auth/login', {}).subscribe();
    const req = http.expectOne('/identity/auth/login');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('still adds a token to /identity/login-activity', () => {
    localStorage.setItem('accessToken', 'tok');
    client.get('/identity/login-activity').subscribe();
    const req = http.expectOne('/identity/login-activity');
    expect(req.request.headers.get('Authorization')).toBe('Bearer tok');
    req.flush([]);
  });

  it('refreshes once on 401 and retries with the new token', () => {
    localStorage.setItem('accessToken', 'old');
    auth.refreshAccessToken.mockReturnValue(of('new'));
    let body: unknown;
    client.get('/payroll/api/runs').subscribe(b => (body = b));

    http.expectOne('/payroll/api/runs').flush('', { status: 401, statusText: 'Unauthorized' });
    const retry = http.expectOne('/payroll/api/runs');
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new');
    retry.flush({ ok: true });

    expect(body).toEqual({ ok: true });
    expect(auth.endSession).not.toHaveBeenCalled();
  });

  it('ends the session when the refresh fails', () => {
    auth.refreshAccessToken.mockReturnValue(throwError(() => new Error('expired')));
    let failed = false;
    client.get('/payroll/api/runs').subscribe({ error: () => (failed = true) });

    http.expectOne('/payroll/api/runs').flush('', { status: 401, statusText: 'Unauthorized' });

    expect(failed).toBe(true);
    expect(auth.endSession).toHaveBeenCalled();
  });

  it('passes other errors through without refreshing', () => {
    let status = 0;
    client.get('/x').subscribe({ error: e => (status = e.status) });
    http.expectOne('/x').flush('', { status: 403, statusText: 'Forbidden' });
    expect(status).toBe(403);
    expect(auth.refreshAccessToken).not.toHaveBeenCalled();
  });
});
