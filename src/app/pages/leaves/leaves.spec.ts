import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTestDefaults } from '../../../testing/test-providers';
import { LeavesComponent } from './leaves';

describe('LeavesComponent', () => {
  let fixture: ComponentFixture<LeavesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeavesComponent],
      providers: provideTestDefaults()
    }).compileComponents();

    fixture = TestBed.createComponent(LeavesComponent);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
