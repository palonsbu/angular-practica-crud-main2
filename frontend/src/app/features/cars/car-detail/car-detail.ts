import { Component, inject, OnInit, signal } from '@angular/core';
import { CarDetail, CarDetails, CarDocument } from '../../../core/models/cars.models';
import { CarsService } from '../../../core/services/cars.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoadingComponent } from '../../../shared/loading/loading';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-car-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, ReactiveFormsModule, LoadingComponent],
  templateUrl: './car-detail.html',
  styleUrl: './car-detail.css',
})
export class CarDetailComponent implements OnInit {
  authService = inject(AuthService);
  carsService = inject(CarsService);
  route = inject(ActivatedRoute);
  car = signal<CarDetail | null>(null);
  document = signal<CarDocument | null>(null);

  carDetails: CarDetails | null = null;
  carId: string | null = null;

  selectedFile: File | null = null;
  uploadError = '';
  uploadSuccess = '';

  documentForm!: FormGroup;
  fb = inject(FormBuilder);
  loading = signal(true);

  ngOnInit(): void {
    this.documentForm = this.fb.group({
      title: [''],
      documentType: ['', Validators.required],
      description: [''],
    });
    
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.carId = id;
    this.getCarByID(id);
    this.loadDocument();
  }

  userIsAdmin(): boolean {
    return this.authService.isAdmin();
  }

  getCarByID(id: string): void {
    this.loading.set(true);
    this.carsService.getCarByID(id).subscribe({
      next: (selectedCar) => {
        this.car.set(selectedCar);
        this.carDetails = selectedCar.carDetails[0];
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        console.log(error);
      },
    });
  }

  loadDocument(): void {
    if (!this.carId) return;

    this.carsService.getCarDocument(this.carId).subscribe({
      next: (document) => {
        this.document.set(document);

        this.documentForm.patchValue({ //llenamos el form con los datos del documento 
          title: document.title,
          documentType: document.documentType,
          description: document.description,
        });
      },
      error: (error) => {
        if (error instanceof HttpErrorResponse && error.status === 404) {
          this.document.set(null);

          this.documentForm.reset({
            title: '',
            documentType: '',
            description: '',
          });

          return;
        }
      },
    });
  }

  onFileSelected(event: Event): void {
    this.uploadError = '';

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      this.uploadError = 'Tipo de archivo no permitido. Usa PDF, JPG o PNG.';
      this.selectedFile = null;
      return;
    }

    if (file.size > maxSize) {
      this.uploadError = 'El archivo no puede superar 5MB.';
      this.selectedFile = null;
      return;
    }

    this.selectedFile = file;
  }

  uploadDocument(): void {
    if (!this.carId || !this.selectedFile || this.documentForm.invalid) {
      this.documentForm.markAllAsTouched();
      return;
    }

    const formValue = this.documentForm.value;

    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('title', formValue.title ?? '');
    formData.append('documentType', formValue.documentType ?? 'other');
    formData.append('description', formValue.description ?? '');

    this.carsService.uploadCarDocument(this.carId, formData).subscribe({
      next: (document) => {
        this.document.set(document);

        this.documentForm.patchValue({
          title: document.title,
          documentType: document.documentType,
          description: document.description,
        });

        this.uploadSuccess = 'Documento subido correctamente';
        this.uploadError = '';
        this.selectedFile = null;
      },
      error: (error) => {
        console.log(error);
        this.uploadError = 'No se ha podido subir el documento';
        this.uploadSuccess = '';
      },
    });
  }

  deleteDocument(): void {
    if (!this.carId) return;

    const confirmed = confirm('¿Seguro que quieres eliminar el documento?');

    if (!confirmed) return;

    this.carsService.deleteCarDocument(this.carId).subscribe({
      next: () => {
        this.document.set(null);

        this.documentForm.reset({
          title: '',
          documentType: '',
          description: '',
        });

        this.selectedFile = null;

        this.uploadSuccess = 'Documento eliminado correctamente';
        this.uploadError = '';
      },
      error: (error) => {
        console.log(error);
        this.uploadError = 'No se ha podido eliminar el documento';
      },
    });
  }
}
