import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { fakeJwt } from '../../testing/test-providers';
import { AuthService } from './auth';

const api = `${environment.apiGatewayUrl}/identity/auth`;
const now = () => Math.floor(Date.now() / 1000);

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('isAuthenticated', () => {
    it('is false without a token', () => {
      expect(service.isAuthenticated()).toBe(false);
    });

    it('is true for a token that has not expired', () => {
      localStorage.setItem('accessToken', fakeJwt({ exp: now() + 600 }));
      expect(service.isAuthenticated()).toBe(true);
    });

    it('is false for an expired token', () => {
      localStorage.setItem('accessToken', fakeJwt({ exp: now() - 1 }));
      expect(service.isAuthenticated()).toBe(false);
    });

    it('is false for a broken token', () => {
      localStorage.setItem('accessToken', 'not-a-jwt');
      expect(service.isAuthenticated()).toBe(false);
    });
  });

  it('login stores the access token', () => {
    service.login('a@b.com', 'pw').subscribe();
    const req = http.expectOne(`${api}/login`);
    expect(req.request.body).toEqual({ email: 'a@b.com', password: 'pw' });
    expect(req.request.withCredentials).toBe(true);
    req.flush({ accessToken: 'tok-1' });
    expect(localStorage.getItem('accessToken')).toBe('tok-1');
  });

  it('shares one refresh call between concurrent callers', () => {
    const results: string[] = [];
    service.refreshAccessToken().subscribe(t => results.push(t));
    service.refreshAccessToken().subscribe(t => results.push(t));

    http.expectOne(`${api}/refreshToken`).flush({ accessToken: 'tok-2' });

    expect(results).toEqual(['tok-2', 'tok-2']);
    expect(localStorage.getItem('accessToken')).toBe('tok-2');
  });

  it('endSession clears the token and goes to login', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    localStorage.setItem('accessToken', 'x');
    service.endSession();
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
