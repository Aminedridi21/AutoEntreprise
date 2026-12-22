import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThesysReport } from './thesys-report';

describe('ThesysReport', () => {
  let component: ThesysReport;
  let fixture: ComponentFixture<ThesysReport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThesysReport],
    }).compileComponents();

    fixture = TestBed.createComponent(ThesysReport);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
