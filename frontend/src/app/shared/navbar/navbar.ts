import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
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
    console.log('click logout');
    this.authService.logout().subscribe({
      error: (error) => {
        console.log(error);
      },
    });
  }
}
