import { Component, inject, OnInit, signal } from '@angular/core';
import { CarsService } from '../../core/services/cars.service';
import { CarPreview } from '../../core/models/cars.models';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PaginatedMeta } from '../../core/models/pagination.models';
import { Brand, Model } from '../../core/models/brand.models';
import { BrandService } from '../../core/services/brands.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { LoadingComponent } from '../../shared/loading/loading';
@Component({
  selector: 'app-cars',
  standalone: true,
  imports: [RouterLink, LoadingComponent],
  templateUrl: './cars-list.html',
  styleUrl: './cars-list.css',
})
export class CarsComponent implements OnInit {
  authService = inject(AuthService);
  carsService = inject(CarsService);
  brandsService = inject(BrandService);
  notificationService = inject(NotificationService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  cars = signal<CarPreview[]>([]);
  meta = signal<PaginatedMeta | null>(null);
  currentPage = signal(1);
  brands = signal<Brand[]>([]);
  models = signal<Model[]>([]);
  selectedBrandId = signal('');
  selectedModelId = signal('');
  selectedSortBy = signal('');
  selectedSortOrder = signal('');
  loading = signal(true);

  ngOnInit(): void {
    this.loadBrands();

    this.route.queryParams.subscribe((params) => {
      const page = Number(params['page'] ?? 1);
      const limit = Number(params['limit'] ?? 10);
      const brandId = params['brandId'] ?? '';
      const modelId = params['modelId'] ?? '';
      const sortBy = params['sortBy'] ?? '';
      const sortOrder = params['sortOrder'] ?? '';
      this.selectedBrandId.set(brandId);
      this.selectedModelId.set(modelId);
      this.selectedSortBy.set(sortBy);
      this.selectedSortOrder.set(sortOrder);

      if (brandId) {
        this.loadModelsByBrand(brandId);
      } else {
        this.models.set([]);
      }

      this.getCars({
        page,
        limit,
        brandId,
        modelId,
        sortBy,
        sortOrder,
      });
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

  userIsAdmin(): boolean {
    return this.authService.isAdmin();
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

  getCars(params: {
    page?: number;
    limit?: number;
    brandId?: string;
    modelId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): void {
    this.loading.set(true);

    this.carsService.getCars(params).subscribe({
      next: (response) => {
        this.cars.set(response.items);
        this.meta.set(response.meta);
        this.currentPage.set(response.meta.currentPage);
        this.loading.set(false);
      },
      error: (error) => {
        console.log(error);
        this.loading.set(false);
      },
    });
  }

  deleteCar(carID: string): void {
    const confirmed = confirm('¿Seguro que quieres eliminar este coche?');
    if (!confirmed) return;
    this.carsService.deleteCarByID(carID).subscribe({
      next: () => {
        const meta = this.meta();
        const currentPage = meta?.currentPage ?? 1;
        const limit = meta?.itemsPerPage ?? 10;
        this.notificationService.info('Coche borrado correctamente');
        this.getCars({
          page: currentPage,
          limit,
          brandId: this.selectedBrandId(),
          modelId: this.selectedModelId(),
          sortBy: this.selectedSortBy(),
          sortOrder: this.selectedSortOrder() as 'asc' | 'desc',
        });
      },
      error: (error) => {
        console.log(error);
      },
    });
  }

  previousPage(): void {
    const meta = this.meta();
    if (!meta?.hasPreviousPage) return;

    const previousPage = meta.currentPage - 1;

    this.router.navigate(['/cars'], {
      queryParams: {
        page: previousPage === 1 ? null : previousPage, //para que en la primera página no salga la paginación como parámetros que queda feo
        limit: previousPage === 1 ? null : meta.itemsPerPage,
      },
      queryParamsHandling: 'merge',
    });
  }

  nextPage(): void {
    const meta = this.meta();
    if (!meta?.hasNextPage) return;

    this.router.navigate(['/cars'], {
      queryParams: {
        page: meta.currentPage + 1,
        limit: meta.itemsPerPage,
      },
      queryParamsHandling: 'merge',
    });
  }

  reloadFilters() {
    this.router.navigate(['/cars']);
  }

  onBrandChange(event: Event): void {
    let brandId: string | null = (event.target as HTMLSelectElement).value; //value de la opción seleccionada del select
    if (brandId === 'noFilter') {
      brandId = null;
    }
    this.router.navigate(['/cars'], {
      queryParams: {
        brandId: brandId || null,
        modelId: null,
        page: null,
      },
      queryParamsHandling: 'merge',
    });
  }

  onModelChange(event: Event): void {
    let modelId: string | null = (event.target as HTMLSelectElement).value;
    if (modelId === 'noFilter') {
      modelId = null;
    }
    this.router.navigate(['/cars'], {
      queryParams: {
        modelId: modelId || null,
        page: null,
      },
      queryParamsHandling: 'merge',
      // mantenemos los query params anteriores (si los hay) y modificamos únicamente los queryParams descritos inmediatamente arriba
    });
  }

  onSortByChange(event: Event): void {
    const sortBy = (event.target as HTMLSelectElement).value;

    this.router.navigate(['/cars'], {
      queryParams: {
        sortBy: sortBy || null,
        page: null,
      },
      queryParamsHandling: 'merge',
    });
  }

  onSortOrderChange(event: Event): void {
    const sortOrder = (event.target as HTMLSelectElement).value;

    this.router.navigate(['/cars'], {
      queryParams: {
        sortOrder: sortOrder || null,
        page: null,
      },
      queryParamsHandling: 'merge',
    });
  }

  exportCarsToExcel(): void {
    const meta = this.meta();

    this.carsService
      .exportCars({
        page: meta?.currentPage ?? 1,
        limit: meta?.itemsPerPage ?? 10,
        brandId: this.selectedBrandId(),
        modelId: this.selectedModelId(),
        sortBy: this.selectedSortBy(),
        sortOrder: this.selectedSortOrder() as 'asc' | 'desc',
      })
      .subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);

          const link = document.createElement('a');
          link.href = url;
          link.download = 'coches.xlsx';
          link.click();

          window.URL.revokeObjectURL(url);

          this.notificationService.info('Excel exportado correctamente');
        },
        error: (error) => {
          console.log(error);
          this.notificationService.error('No se ha podido exportar el Excel');
        },
      });
  }
}
