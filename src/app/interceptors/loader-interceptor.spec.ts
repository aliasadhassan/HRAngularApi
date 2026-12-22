import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { LoaderService } from '../services/loader/loader';
import { loaderInterceptor, SKIP_LOADER } from './loader-interceptor';

describe('loaderInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  let loader: LoaderService;
  const isLoading = () => firstValueFrom(loader.isLoading$);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([loaderInterceptor])), provideHttpClientTesting()]
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    loader = TestBed.inject(LoaderService);
  });

  it('shows the loader while a request runs', async () => {
    client.get('/x').subscribe();
    expect(await isLoading()).toBe(true);
    http.expectOne('/x').flush({});
    expect(await isLoading()).toBe(false);
  });

  it('hides the loader when a request fails', async () => {
    client.get('/x').subscribe({ error: () => {} });
    http.expectOne('/x').flush('no', { status: 500, statusText: 'Server Error' });
    expect(await isLoading()).toBe(false);
  });

  it('skips the loader when SKIP_LOADER is set', async () => {
    client.get('/x', { context: new HttpContext().set(SKIP_LOADER, true) }).subscribe();
    expect(await isLoading()).toBe(false);
    http.expectOne('/x').flush({});
  });
});
