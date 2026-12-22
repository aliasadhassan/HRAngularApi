import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AzureTranslateService } from './azure-translate';

describe('AzureTranslateService', () => {
  it('posts the text to the proxy translate endpoint', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(AzureTranslateService);
    const http = TestBed.inject(HttpTestingController);

    service.translateText('Hello', 'ar').subscribe();

    const req = http.expectOne('/azure-api/translate?api-version=3.0&to=ar');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual([{ Text: 'Hello' }]);
    req.flush([]);
    http.verify();
  });
});
