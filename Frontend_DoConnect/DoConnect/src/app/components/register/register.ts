import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
  standalone: false
})
export class Register {
  username: string = '';
  password: string = '';
  confirmPassword: string = '';
  role: string = '';
  showAlert: boolean = false;
  alertMessage: string = '';
  alertType: string = 'success';
  isLoading: boolean = false;

  constructor(private auth: Auth, private router: Router) {}

  checkPasswordMatch(): boolean {
    return this.password === this.confirmPassword;
  }

  onSubmit() {
    // Reset alert
    this.showAlert = false;

    // Validation
    if (!this.username || !this.password || !this.confirmPassword || !this.role) {
      this.alertMessage = 'Please fill in all fields.';
      this.alertType = 'danger';
      this.showAlert = true;
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.alertMessage = 'Passwords do not match.';
      this.alertType = 'danger';
      this.showAlert = true;
      return;
    }

    if (this.password.length < 6) {
      this.alertMessage = 'Password must be at least 6 characters long.';
      this.alertType = 'danger';
      this.showAlert = true;
      return;
    }

    // Set loading state
    this.isLoading = true;

    // Call registration API
    this.auth.register({
      username: this.username,
      password: this.password,
      role: this.role
    }).subscribe({
      next: (response) => {
        console.log('Registration successful:', response);
        this.alertMessage = `Registration successful! Welcome`;
        this.alertType = 'success';
        this.showAlert = true;
        this.isLoading = false;

        // Reset form
        this.username = '';
        this.password = '';
        this.confirmPassword = '';
        this.role = '';

        // Redirect to login after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        console.error('Registration failed:', error);
        this.isLoading = false;

        if (error.status === 409) {
          this.alertMessage = 'Username already exists. Please choose a different username.';
        } else if (error.status === 400) {
          this.alertMessage = 'Invalid registration data. Please check your input.';
        } else {
          this.alertMessage = 'Registration failed. Please try again later.';
        }

        this.alertType = 'danger';
        this.showAlert = true;
      }
    });
  }
}
