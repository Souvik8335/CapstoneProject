import { Component, OnInit } from '@angular/core';
import { QuestionService, Question, Answer } from '../../services/question';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-all-questions',
  templateUrl: './all-questions.html',
  styleUrls: ['./all-questions.css'],
  standalone: false
})
export class AllQuestions implements OnInit {
  questions: Question[] = [];
  answers: { [questionId: number]: Answer[] } = {};
  newAnswerContent: { [questionId: number]: string } = {};
  isAdmin: boolean = false;

  constructor(private questionService: QuestionService, private auth: Auth) {}

  ngOnInit() {
    this.loadQuestions();
    this.checkAdmin();
  }

  checkAdmin() {
    this.isAdmin = this.auth.isAdmin();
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

  approveAnswer(answerId: number) {
    this.questionService.approveAnswer(answerId).subscribe({
      next: () => {
        alert('Answer approved');
        // Reload answers or update status
        this.questions.forEach(q => this.loadAnswers(q.questionsId));
      },
      error: (err: any) => console.error('Failed to approve answer:', err)
    });
  }
}
