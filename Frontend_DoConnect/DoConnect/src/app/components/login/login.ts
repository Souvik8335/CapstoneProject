import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Auth, User } from '../../services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  standalone: false
})
export class Login {
  username = '';
  password = '';
  showAlert = false;
  alertMessage = '';
  alertType = 'danger';

  constructor(private auth: Auth, private router: Router) {}

  onSubmit() {
    this.auth.login({ username: this.username, password: this.password })
      .subscribe({
        next: (res) => {
          console.log('Login Success:', res);
          this.auth.setToken(res.token);
          this.auth.setCurrentUser(res.user); // Set current user from response
          this.showAlert = false;

          // Role-based navigation
          const user: User = res.user;
          if (user.role === 'Admin') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/questions']);
          }
        },
        error: (err) => {
          console.error('Login failed:', err);
          this.alertMessage = 'Login failed. Please check your credentials or register if you don\'t have an account.';
          this.alertType = 'danger';
          this.showAlert = true;
        }
      });
  }
}
