import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { QuestionService, Question, Answer } from '../../services/question';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
  standalone: false
})
export class Home implements OnInit {
  title = 'Welcome to DoConnect';
  description = 'A platform for questions and answers.';
  isLoggedIn = false;
  questions: Question[] = [];
  answers: { [questionId: number]: Answer[] } = {};
  newAnswerContent: { [questionId: number]: string } = {};
  newQuestionTitle = '';
  newQuestionDescription = '';

  constructor(private questionService: QuestionService, private auth: Auth, private router: Router) {}

  ngOnInit() {
    this.checkLoginStatus();
    if (this.isLoggedIn) {
      this.loadQuestions();
    }
  }

  checkLoginStatus() {
    const token = localStorage.getItem('jwt');
    this.isLoggedIn = !!token;

    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.role === 'Admin') {
          this.router.navigate(['/admin']);
          return;
        } else {
          this.router.navigate(['/questions']);
          return;
        }
      } catch (error) {
        console.error('Error decoding token:', error);
      }
    }
  }

  loadQuestions() {
    this.questionService.getQuestions().subscribe({
      next: (questions) => {
        this.questions = questions;
        this.questions.forEach(q => this.loadAnswers(q.questionsId));
      },
      error: (err) => console.error('Failed to load questions:', err)
    });
  }

  loadAnswers(questionId: number) {
    this.questionService.getAnswers(questionId).subscribe({
      next: (answers) => {
        this.answers[questionId] = answers;
      },
      error: (err) => console.error('Failed to load answers:', err)
    });
  }

  addAnswer(questionId: number) {
    const content = this.newAnswerContent[questionId];
    if (content) {
      this.questionService.addAnswer(questionId, content).subscribe({
        next: (answer) => {
          if (!this.answers[questionId]) {
            this.answers[questionId] = [];
          }
          this.answers[questionId].push(answer);
          this.newAnswerContent[questionId] = '';
        },
        error: (err) => console.error('Failed to add answer:', err)
      });
    }
  }

  addQuestion() {
    if (this.newQuestionTitle && this.newQuestionDescription) {
      this.questionService.addQuestion({
        title: this.newQuestionTitle,
        description: this.newQuestionDescription
      }).subscribe({
        next: (question) => {
          this.questions.unshift(question);
          this.newQuestionTitle = '';
          this.newQuestionDescription = '';
        },
        error: (err) => console.error('Failed to add question:', err)
      });
    }
  }
}
