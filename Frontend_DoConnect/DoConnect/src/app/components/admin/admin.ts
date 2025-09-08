import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

interface Question {
  questionsId: number;
  questionTitle: string;
  questionText: string;
  userId: number;
  status: boolean;
  user?: {
    username: string;
  };
}

@Component({
  selector: 'app-admin',
  templateUrl: './admin.html',
  styleUrls: ['./admin.css'],
  standalone: false
})
export class Admin implements OnInit {
  pendingQuestions: Question[] = [];
  pendingAnswers: any[] = [];

  constructor(private http: HttpClient, private router: Router, private auth: Auth) {}

  ngOnInit() {
    if (this.auth.isAdmin()) {
      this.loadPendingQuestions();
      this.loadPendingAnswers();
    } else {
      alert('Access denied. Admin privileges required.');
      this.router.navigate(['/home']);
    }
  }

  loadPendingQuestions() {
    const token = this.auth.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.get<Question[]>('/api/questions/pending', { headers })
      .subscribe({
        next: (questions) => {
          this.pendingQuestions = questions;
        },
        error: (err) => {
          console.error('Failed to load pending questions:', err);
          if (err.status === 401) {
            this.router.navigate(['/login']);
          }
        }
      });
  }

  loadPendingAnswers() {
    const token = this.auth.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.get<any[]>('/api/answers/pending', { headers })
      .subscribe({
        next: (answers) => {
          this.pendingAnswers = answers;
        },
        error: (err) => {
          console.error('Failed to load pending answers:', err);
          if (err.status === 401) {
            this.router.navigate(['/login']);
          }
        }
      });
  }

  approveQuestion(questionId: number) {
    const token = this.auth.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.post(`/api/questions/approve/${questionId}`, {}, { headers })
      .subscribe({
        next: () => {
          this.pendingQuestions = this.pendingQuestions.filter(q => q.questionsId !== questionId);
          alert('Question approved successfully!');
        },
        error: (err) => {
          console.error('Failed to approve question:', err);
          alert('Failed to approve question. Please try again.');
        }
      });
  }

  approveAnswer(answerId: number) {
    const token = this.auth.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.post(`/api/answers/approve/${answerId}`, {}, { headers })
      .subscribe({
        next: () => {
          this.pendingAnswers = this.pendingAnswers.filter(a => a.answersId !== answerId);
          alert('Answer approved successfully!');
        },
        error: (err) => {
          console.error('Failed to approve answer:', err);
          alert('Failed to approve answer. Please try again.');
        }
      });
  }

  removeQuestion(questionId: number) {
    if (!confirm('Are you sure you want to remove this question?')) {
      return;
    }

    const token = this.auth.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.delete(`/api/questions/${questionId}`, { headers })
      .subscribe({
        next: () => {
          this.pendingQuestions = this.pendingQuestions.filter(q => q.questionsId !== questionId);
          alert('Question removed successfully!');
        },
        error: (err) => {
          console.error('Failed to remove question:', err);
          alert('Failed to remove question. Please try again.');
        }
      });
  }

  removeAnswer(answerId: number) {
    if (!confirm('Are you sure you want to remove this answer?')) {
      return;
    }

    const token = this.auth.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.delete(`/api/answers/${answerId}`, { headers })
      .subscribe({
        next: () => {
          this.pendingAnswers = this.pendingAnswers.filter(a => a.answersId !== answerId);
          alert('Answer removed successfully!');
        },
        error: (err) => {
          console.error('Failed to remove answer:', err);
          alert('Failed to remove answer. Please try again.');
        }
      });
  }

  logout() {
    localStorage.removeItem('jwt');
    this.router.navigate(['/login']);
  }
}
