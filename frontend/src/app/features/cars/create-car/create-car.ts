import { Component, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Brand, Model } from '../../../core/models/brand.models';
import { CarsService } from '../../../core/services/cars.service';
import { BrandService } from '../../../core/services/brands.service';
import { Router, RouterLink } from '@angular/router';
import { CarCreationPayload, CarDetail } from '../../../core/models/cars.models';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-create-car',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './create-car.html',
  styleUrl: './create-car.css',
})
export class CarCreateComponent {
  brands = signal<Brand[]>([]);
  models = signal<Model[]>([]);

  form: FormGroup;

  allowedCurrencies = [
    'EUR',
    'GBP',
    'CHF',
    'SEK',
    'NOK',
    'DKK',
    'PLN',
    'CZK',
    'HUF',
    'RON',
    'BGN',
    'HRK',
    'ARS',
    'BRL',
    'CLP',
    'COP',
    'PEN',
    'UYU',
    'PYG',
    'BOB',
    'VES',
    'USD',
    'CAD',
    'MXN',
    'JPY',
    'CNY',
    'INR',
    'KRW',
    'SGD',
    'HKD',
    'MYR',
    'IDR',
    'THB',
    'VND',
    'PKR',
    'AUD',
    'NZD',
    'ZAR',
    'EGP',
    'NGN',
    'KES',
    'GHS',
  ];

  constructor( //hacerlo aquí sería lo mismo que un inject, lo hago así ahora para practicar
    private fb: FormBuilder,
    private carsService: CarsService,
    private brandsService: BrandService,
    private notificationService: NotificationService,
    private router: Router,
  ) {
    this.form = this.fb.group(
      {
        brandId: ['', Validators.required],
        modelId: ['', Validators.required],
        availability: [true],
        price: [0, [Validators.required, Validators.min(1)]],
        currency: ['EUR', Validators.required],
        licensePlate: [
          '',
          [Validators.required, Validators.pattern(/^[0-9]{4}\s?[BCDFGHJKLMNPRSTVWXYZ]{3}$/)],
        ],
        manufactureYear: [2020, [Validators.required, Validators.min(1900), Validators.max(2026)]],
        mileage: [0, [Validators.required, Validators.min(0)]],
        registrationDate: ['', [Validators.required]],
        color: [''],
        description: [''],
      },
      {
        validators: [this.checkRegistrationDate],
      },
    );
  }

  private checkRegistrationDate(control: AbstractControl) {
    const manufactureYear = Number(control.get('manufactureYear')?.value);

    const registrationDate = control.get('registrationDate')?.value;

    if (!registrationDate) {
      return null;
    }

    const registrationYear = new Date(registrationDate).getFullYear();

    return manufactureYear <= registrationYear ? null : { manufactureAfterRegistration: true };
  }

  ngOnInit(): void {
    this.loadBrands();

    this.form.get('brandId')?.valueChanges.subscribe((brandId) => {
      this.form.patchValue({ modelId: '' });
      this.models.set([]);

      if (brandId) {
        this.loadModelsByBrand(brandId);
      }
    });
  }

  loadBrands(): void {
    this.brandsService.getBrands().subscribe({
      next: (brands) => {
        this.brands.set(brands);
      },
      error: (error) => {
        console.log(error);
      },
    });
  }

  loadModelsByBrand(brandId: string): void {
    this.brandsService.getModelsByBrand(brandId).subscribe({
      next: (models) => {
        this.models.set(models);
      },
      error: (error) => {
        console.log(error);
      },
    });
  }

  createCar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.value;

    const payload: CarCreationPayload = {
      brandId: formValue.brandId,
      modelId: formValue.modelId,
      carDetails: [
        {
          registrationDate: new Date(formValue.registrationDate).toISOString(),
          mileage: formValue.mileage,
          price: formValue.price,
          manufactureYear: formValue.manufactureYear,
          currency: formValue.currency,
          availability: formValue.availability,
          color: formValue.color,
          description: formValue.description,
          licensePlate: formValue.licensePlate,
        },
      ],
    };
    console.log(payload);
    this.carsService.createCar(payload).subscribe({
      next: (createdCar: CarDetail) => {
        this.notificationService.info('Coche creado correctamente');
        this.router.navigate(['/cars', createdCar.id]);
      },
      error: (error) => {
        this.notificationService.error('Error creando coche');
        console.log(error);
      },
    });
  }
}
