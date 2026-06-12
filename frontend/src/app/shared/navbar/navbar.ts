import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class NavbarComponent {
  authService = inject(AuthService);

  loadName(): string {
    return this.authService.getName();
  }

  logout(): void {
    this.authService.logout().subscribe({
      error: (error) => {
        console.log(error);
      },
    });
  }
}
