import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { baseUrl } from "../constants/api.constants";
import { Brand, Model } from "../models/brand.models";
@Injectable({
  providedIn: 'root',
})
export class BrandService{
  constructor(private http: HttpClient) {}

  getBrands(): Observable<Brand[]>{
    return this.http.get<Brand[]>(baseUrl+'brands');
  }
  getModelsByBrand(brandID: string): Observable<Model[]>{
    return this.http.get<Model[]>(baseUrl+'brands/'+brandID+'/models');
  }
}