import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Leavestats } from './leavestats';

describe('Leavestats', () => {
  let component: Leavestats;
  let fixture: ComponentFixture<Leavestats>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Leavestats],
    }).compileComponents();

    fixture = TestBed.createComponent(Leavestats);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
