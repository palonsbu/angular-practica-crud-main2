import { Brand, Model } from "./brand.models";

export interface CarPreview{
    id:string,
    brand: Brand,
    model: Model,
    total:number,
    imageUrl: string
}

export interface CarDetail{
    id:string,
    brand:Brand,
    model:Model,
    carDetails: CarDetails [],
    total?: number
}

export interface CarCreationPayload{
    brandId: string,
    modelId: string,
    carDetails?: CarDetails [],
}

export interface CarDetails{
    availability: boolean,
    currency: string,
    licensePlate: string,
    manufactureYear: number,
    mileage: number,
    price: number,
    registrationDate: string,
    color?: string,
    description?: string,
    imageUrl?: string
}

export type CarDocumentType =
  | 'invoice'
  | 'inspection'
  | 'insurance'
  | 'registration'
  | 'other'
  | '';

export interface CarDocument {
  id: string;
  carId: string;
  originalName: string;
  mimeType: string;
  size: number;
  documentType: CarDocumentType;
  title?: string;
  description?: string;
  uploadedAt: string;
  persisted: boolean;
  downloadUrl: string;
  message: string;
}