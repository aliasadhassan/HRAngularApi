import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTestDefaults } from '../../../../testing/test-providers';
import { ChartComponent } from './chart';

describe('ChartComponent', () => {
  let fixture: ComponentFixture<ChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChartComponent],
      providers: provideTestDefaults()
    }).compileComponents();

    fixture = TestBed.createComponent(ChartComponent);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
