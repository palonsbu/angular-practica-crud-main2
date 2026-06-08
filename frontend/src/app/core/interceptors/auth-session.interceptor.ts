import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, catchError, concatMap, finalize, shareReplay, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

let refreshRequest: Observable<void> | null = null;

export const authSessionInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  const interceptedRequest = req.clone({
    withCredentials: true,
  });

  return next(interceptedRequest).pipe(
    catchError((error) => {
      const isAuthRequest =
        req.url.includes('/auth/login') ||
        req.url.includes('/auth/logout') ||
        req.url.includes('/auth/refresh');

      if (error instanceof HttpErrorResponse && error.status === 401 && !isAuthRequest) {
        if (!refreshRequest) {
          //para evitar que dos 401 que lleguen a la vez hagan 2 refresh distintos, el mismo debe servir para ambos
          console.log('Haciendo refresh');
          refreshRequest = authService.refresh().pipe(
            shareReplay(1),
            finalize(() => {
              refreshRequest = null;
            }),
          );
        }

        return refreshRequest.pipe(
          catchError((refreshError) => {
            if (refreshError.status === 401) {
              authService.clearSession();
            }

            return throwError(() => refreshError);
          }),

          concatMap(() => {
            //después de una respuesta exitosa de refresh, hacemos reintentamos la request
            const retryReq = req.clone({
              withCredentials: true,
            });

            return next(retryReq);
          }),
        );
      }

      return throwError(() => error);
    }),
  );
};
