import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authSessionInterceptor } from './core/interceptors/auth-session.interceptor';
import { AuthService } from './core/services/auth.service';
import { catchError, of } from 'rxjs';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authSessionInterceptor])),
    provideAppInitializer(() => {
      const authService = inject(AuthService);
      console.log('Comprobando me() en app.config');
      return authService.me().pipe(catchError(() => of(null)));
    }),
  ],
};
