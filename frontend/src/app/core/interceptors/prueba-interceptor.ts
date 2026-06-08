import { HttpInterceptorFn } from '@angular/common/http';

export const pruebaInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req);
};
