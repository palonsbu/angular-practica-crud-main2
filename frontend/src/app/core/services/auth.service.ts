import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginRequest, User } from '../models/user.models';
import { baseUrl } from '../constants/api.constants';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly user = signal<User | null>(null); // readonly = no cambiar valor signal desde fuera

  login(body: LoginRequest): Observable<User> {
    return this.http.post<User>(`${baseUrl}auth/login`, body, { withCredentials: true }).pipe(
      tap((user) => {
        this.user.set(user);
      }),
    );
  }

  me(): Observable<User> {
    return this.http.get<User>(`${baseUrl}auth/me`, { withCredentials: true }).pipe(
      tap((user) => {
        this.user.set(user);
      }),
    );
  }

  refresh(): Observable<void> {
    return this.http.post<void>(`${baseUrl}auth/refresh`, {}, { withCredentials: true }).pipe();
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${baseUrl}auth/logout`, {}, { withCredentials: true }).pipe(
      tap(() => {
        this.user.set(null);
        this.router.navigate(['/login']);
      }),
    );
  }

  clearSession(): void {
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  getName(): string {
    const u = this.user();
    return u?.name ?? '';
  }

  isAdmin(): boolean {
    const u = this.user();
    //console.log('usuario', u);
    return !!u && u.role === 'ADMIN';
  }

  // Método de ayuda para saber si hay sesión
  isAuthenticated(): boolean {
    return this.user() !== null;
  }
}
