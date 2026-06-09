import { Component, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { CarCreationPayload, CarDetail, CarDetails } from '../../../core/models/cars.models';
import { CarsService } from '../../../core/services/cars.service';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingComponent } from '../../../shared/loading/loading';

@Component({
  selector: 'app-edit-car',
  imports: [RouterLink, ReactiveFormsModule, LoadingComponent],
  templateUrl: './edit-car.html',
  styleUrl: './edit-car.css',
})
export class CarEditComponent {
  car = signal<CarDetail | null>(null);
  carDetails: CarDetails | null = null;
  form!: FormGroup;
  carID: string | null = null;
  loading = signal(true);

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

  constructor(
    private readonly route: ActivatedRoute,
    private carsService: CarsService,
    private notificationService: NotificationService,
    private fb: FormBuilder,
    private readonly router: Router,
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
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.carID = id;
    this.getCarByID();
  }

  getCarByID(): void {
    if (!this.carID) return;
    this.loading.set(true);
    this.carsService.getCarByID(this.carID).subscribe({
      next: (selectedCar) => {
        this.car.set(selectedCar);
        this.carDetails = selectedCar.carDetails[0];
        this.loading.set(false);

        this.form.patchValue({
          brandId: selectedCar.brand.id,
          modelId: selectedCar.model.id,
          availability: this.carDetails.availability,
          price: this.carDetails.price,
          currency: this.carDetails.currency,
          licensePlate: this.carDetails.licensePlate,
          manufactureYear: this.carDetails.manufactureYear,
          mileage: this.carDetails.mileage,
          registrationDate: this.formatDateForInput(this.carDetails.registrationDate),
          color: this.carDetails.color,
          description: this.carDetails.description,
        });
      },
      error: (error) => {
        this.loading.set(false);
        console.log(error);
      },
    });
  }

  private formatDateForInput(date: Date | string): string {
    return new Date(date).toISOString().split('T')[0]; //así nos quedamos con la fecha (día, mes, año)
  }

  updateCar(): void {
    if (!this.carID) return;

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

    console.log('payload', payload);

    this.carsService.updateCarByID(this.carID, payload).subscribe({
      next: () => {
        //alert('Coche actualizado correctamente');
        this.notificationService.info('Coche actualizado correctamente');
        this.router.navigate(['/cars', this.carID]);
      },
      error: (error) => {
        console.log(error);
      },
    });
  }
}
