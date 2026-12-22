import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { firstValueFrom, isObservable, Observable, of, throwError } from 'rxjs';
import { AuthService } from './auth';
import { authGuardGuard } from './auth.guard-guard';

describe('authGuardGuard', () => {
  const auth = { isAuthenticated: vi.fn(), refreshAccessToken: vi.fn() };

  const run = async () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuardGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );
    return isObservable(result) ? firstValueFrom(result as Observable<boolean | UrlTree>) : result;
  };

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }]
    });
  });

  it('lets a signed-in user through', async () => {
    auth.isAuthenticated.mockReturnValue(true);
    expect(await run()).toBe(true);
    expect(auth.refreshAccessToken).not.toHaveBeenCalled();
  });

  it('lets the user through when the refresh token still works', async () => {
    auth.isAuthenticated.mockReturnValue(false);
    auth.refreshAccessToken.mockReturnValue(of('new-token'));
    expect(await run()).toBe(true);
  });

  it('sends the user to /login when refresh fails', async () => {
    auth.isAuthenticated.mockReturnValue(false);
    auth.refreshAccessToken.mockReturnValue(throwError(() => new Error('401')));
    localStorage.setItem('accessToken', 'old');

    const result = await run();

    const router = TestBed.inject(Router);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
    expect(localStorage.getItem('accessToken')).toBeNull();
  });
});
