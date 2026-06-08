import { CarPreview } from "./cars.models";

export interface PaginatedMeta {
  totalItems: number;
  itemCount: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse {
  items: CarPreview[];
  meta: PaginatedMeta;
}
