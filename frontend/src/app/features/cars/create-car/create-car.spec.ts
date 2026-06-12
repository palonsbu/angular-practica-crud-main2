import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarCreateComponent } from './create-car';

describe('CreateCar', () => {
  let component: CarCreateComponent;
  let fixture: ComponentFixture<CarCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarCreateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CarCreateComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
