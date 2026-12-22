import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { LoaderService } from './loader';

describe('LoaderService', () => {
  let service: LoaderService;
  const isLoading = () => firstValueFrom(service.isLoading$);

  beforeEach(() => {
    service = TestBed.inject(LoaderService);
  });

  it('starts hidden', async () => {
    expect(await isLoading()).toBe(false);
  });

  it('stays visible until every show() has a matching hide()', async () => {
    service.show();
    service.show();
    service.hide();
    expect(await isLoading()).toBe(true);
    service.hide();
    expect(await isLoading()).toBe(false);
  });

  it('does not go negative on an extra hide()', async () => {
    service.hide();
    service.show();
    expect(await isLoading()).toBe(true);
  });
});
