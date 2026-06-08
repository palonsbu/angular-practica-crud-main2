import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LoginRequest } from '../../core/models/user.models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  loading = signal(false);
  error: string | null = null;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(1)]],
  });

  get email() {
    return this.form.get('email');
  }

  get password() {
    return this.form.get('password');
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.error = null;
    this.loading.set(true);

    const { email, password } = this.form.getRawValue();
    const payload: LoginRequest = {
      email: email!,
      password: password!,
    };

    this.authService.login(payload).subscribe({
      next: () => {
        // tras login correcto, se reconstruye sesión con /auth/me (consejo de Swagger)
        this.authService.me().subscribe({
          next: () => {
            this.loading.set(false);
            this.router.navigate(['/home']);
          },
          error: () => {
            this.loading.set(false);
            this.error = 'No se ha podido cargar el usuario';
          },
        });
      },
      error: (err) => {
        this.loading.set(false);
        this.error = 'Credenciales incorrectas';
        console.error(err);
      },
    });
  }
}
