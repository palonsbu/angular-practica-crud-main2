import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CarDetail, CarDocument } from '../models/cars.models';
import { baseUrl } from '../constants/api.constants';
import { PaginatedResponse } from '../models/pagination.models';
@Injectable({
  providedIn: 'root',
})
export class CarsService {
  constructor(private http: HttpClient) {}

  getCars(params: {
    page?: number;
    limit?: number;
    brandId?: string;
    modelId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Observable<PaginatedResponse> {
    const queryParams = new URLSearchParams();

    queryParams.set('page', String(params.page ?? 1));
    queryParams.set('limit', String(params.limit ?? 10));

    if (params.brandId) {
      queryParams.set('brandId', params.brandId);
    }

    if (params.modelId) {
      queryParams.set('modelId', params.modelId);
    }

    if (params.sortBy) {
      queryParams.set('sortBy', params.sortBy);
    }

    if (params.sortOrder) {
      queryParams.set('sortOrder', params.sortOrder);
    }
    console.log(`${baseUrl}cars?${queryParams.toString()}`);
    return this.http.get<PaginatedResponse>(`${baseUrl}cars?${queryParams.toString()}`);
  }

  getCarByID(id: string): Observable<CarDetail> {
    return this.http.get<CarDetail>(baseUrl + 'cars/' + id);
  }
  deleteCarByID(id: string): Observable<CarDetail> {
    return this.http.delete<CarDetail>(baseUrl + 'cars/' + id);
  }

  createCar(payload: any): Observable<CarDetail> {
    return this.http.post<CarDetail>(baseUrl + 'cars/', payload);
  }
  updateCarByID(id: string, payload: any): Observable<CarDetail> {
    return this.http.put<CarDetail>(baseUrl + 'cars/' + id, payload);
  }

  getCarDocument(carId: string): Observable<CarDocument> {
    return this.http.get<CarDocument>(`${baseUrl}cars/${carId}/document`);
  }

  uploadCarDocument(carId: string, formData: FormData): Observable<CarDocument> {
    return this.http.post<CarDocument>(`${baseUrl}cars/${carId}/document`, formData);
  }

  deleteCarDocument(carId: string): Observable<void> {
    return this.http.delete<void>(`${baseUrl}cars/${carId}/document`);
  }

  exportCars(params: {
    page?: number;
    limit?: number;
    brandId?: string;
    modelId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Observable<Blob> {
    const queryParams = new URLSearchParams();

    queryParams.set('page', String(params.page ?? 1));
    queryParams.set('limit', String(params.limit ?? 10));

    if (params.brandId) queryParams.set('brandId', params.brandId);
    if (params.modelId) queryParams.set('modelId', params.modelId);
    if (params.sortBy) queryParams.set('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.set('sortOrder', params.sortOrder);

    return this.http.get(`${baseUrl}cars/export/excel?${queryParams.toString()}`, {
      responseType: 'blob',
    });
  }
}
