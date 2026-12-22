import { TestBed } from '@angular/core/testing';
import { Alert, AlertService } from './alert';

describe('AlertService', () => {
  let service: AlertService;
  let current: Alert | null;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(AlertService);
    service.alert$.subscribe(a => (current = a));
  });

  afterEach(() => vi.useRealTimers());

  it('shows an alert with its type and a new id each time', () => {
    service.success('Saved');
    const first = current!;
    service.success('Saved');
    expect(current).toMatchObject({ message: 'Saved', type: 'success' });
    expect(current!.id).toBeGreaterThan(first.id);
  });

  it('closes itself after the duration for its type', () => {
    service.error('Failed');
    vi.advanceTimersByTime(5999);
    expect(current).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(current).toBeNull();
  });

  it('stays open when autoClose is false', () => {
    service.warning('Check this', false);
    vi.advanceTimersByTime(60_000);
    expect(current).toMatchObject({ duration: 0 });
  });

  it('pauses the timer on hover and resumes with the time left', () => {
    service.info('Hello'); // 4000ms
    vi.advanceTimersByTime(3000);
    service.pause();
    vi.advanceTimersByTime(10_000);
    expect(current).not.toBeNull();
    service.resume();
    vi.advanceTimersByTime(999);
    expect(current).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(current).toBeNull();
  });
});
