import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home';
import { CarsComponent } from './features/cars/cars';
import { CarDetailComponent } from './features/cars/car-detail/car-detail';
import { CarEditComponent } from './features/cars/edit-car/edit-car';
import { CarCreateComponent } from './features/cars/create-car/create-car';
import { LoginComponent } from './features/login/login';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent },
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: 'cars', component: CarsComponent, canActivate: [authGuard] },
  { path: 'cars/new', component: CarCreateComponent, canActivate: [authGuard, adminGuard] },
  { path: 'cars/:id', component: CarDetailComponent, canActivate: [authGuard] },
  { path: 'cars/:id/edit', component: CarEditComponent, canActivate: [authGuard, adminGuard] },
];
