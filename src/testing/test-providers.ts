import { EnvironmentProviders, Provider } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { MsalBroadcastService, MsalService } from '@azure/msal-angular';
import { InteractionStatus } from '@azure/msal-browser';
import { BehaviorSubject, EMPTY, Subject } from 'rxjs';

/** MSAL ka fake: tests mein Microsoft login ka asli redirect/popup nahi chalna chahiye. */
export function msalStub() {
  return {
    loginRedirect: vi.fn(() => EMPTY),
    logoutRedirect: vi.fn(() => EMPTY),
    handleRedirectObservable: vi.fn(() => EMPTY),
    instance: {
      getAllAccounts: vi.fn(() => []),
      getActiveAccount: vi.fn(() => null),
      setActiveAccount: vi.fn(),
      acquireTokenSilent: vi.fn(() => Promise.resolve({ accessToken: 'ms-token' }))
    }
  };
}

/**
 * Har component test ke liye common providers: HttpClient (testing backend, koi asli call nahi),
 * router, ngx-translate (bina loader ke, keys hi dikhengi) aur MSAL stubs.
 */
export function provideTestDefaults(): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(),
    provideHttpClientTesting(),
    provideRouter([]),
    provideTranslateService({ fallbackLang: 'en' }),
    { provide: MsalService, useFactory: msalStub },
    {
      provide: MsalBroadcastService,
      useValue: {
        inProgress$: new BehaviorSubject(InteractionStatus.None),
        msalSubject$: new Subject()
      }
    }
  ];
}

/** Test JWT banata hai (signature fake hai; jwt-decode sirf payload parhta hai). */
export function fakeJwt(payload: Record<string, unknown>): string {
  const b64 = (o: unknown) =>
    btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.sig`;
}
