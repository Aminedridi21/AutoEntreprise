import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignTacheModal } from './assign-tache-modal';

describe('AssignTacheModal', () => {
  let component: AssignTacheModal;
  let fixture: ComponentFixture<AssignTacheModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignTacheModal],
    }).compileComponents();

    fixture = TestBed.createComponent(AssignTacheModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
