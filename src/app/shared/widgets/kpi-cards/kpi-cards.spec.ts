import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTestDefaults } from '../../../../testing/test-providers';
import { KpiCardsComponent } from './kpi-cards';

describe('KpiCardsComponent', () => {
  let fixture: ComponentFixture<KpiCardsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KpiCardsComponent],
      providers: provideTestDefaults()
    }).compileComponents();

    fixture = TestBed.createComponent(KpiCardsComponent);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
