import { Injectable, signal } from '@angular/core';
import { Notification, NotificationType } from '../models/notification.models';
@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  readonly notification = signal<Notification | null>(null);

  success(message: string) {
    this.show('success', message);
  }

  error(message: string) {
    this.show('error', message);
  }

  info(message: string) {
    this.show('info', message);
  }

  clear() {
    this.notification.set(null);
  }

  private show(type: NotificationType, message: string) {
    this.notification.set({ type, message });

    // Hacemos que la notificación se muestre durante 3 segundos
    setTimeout(() => {
      if (this.notification()?.message === message) {
        this.notification.set(null);
      }
    }, 3000);
  }
}
