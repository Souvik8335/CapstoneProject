import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Auth } from './auth';

export interface Question {
  questionsId: number;
  questionTitle: string;
  questionText: string;
}

export interface Answer {
  answersId: number;
  answersText: string;
  status: boolean;
  user: string;
  question: string;
  questionId: number;
}

@Injectable({
  providedIn: 'root'
})
export class QuestionService {
  private apiUrl = 'http://localhost:5141/api/questions';

  constructor(private http: HttpClient, private auth: Auth) { }

  private getHeaders(): HttpHeaders {
    const token = this.auth.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  getQuestions(): Observable<Question[]> {
    return this.http.get<Question[]>(`${this.apiUrl}/all`, { headers: this.getHeaders() });
  }

  addQuestion(question: { title: string; description: string }, file?: File): Observable<any> {
  const currentUser = this.auth.getCurrentUser();
  if (!currentUser || !currentUser.userId) {
    throw new Error('User not logged in or userId is missing');
  }

  const formData = new FormData();
  formData.append('Questiontitle', question.title);
  formData.append('Questiontext', question.description);
  if (file) {
    formData.append('image', file);
  }

  return this.http.post<any>(
    'http://localhost:5141/api/questions/ask',
    formData,
    { headers: this.getHeaders() }
  );
}

  getAnswers(questionId: number): Observable<Answer[]> {
   return this.http.get<Answer[]>(`http://localhost:5141/api/answers/all`, { headers: this.getHeaders() })
  .pipe(map(answers => answers.filter(a => a.questionId === questionId)));

  }

  addAnswer(questionId: number, content: string): Observable<Answer> {
  const formData = new FormData();
  formData.append('text', content);
  formData.append('Questionid', questionId.toString());

  return this.http.post<Answer>(
    'http://localhost:5141/api/answers/add', 
    formData, 
    { headers: this.getHeaders() }
  );
}

  approveAnswer(answerId: number): Observable<any> {
    return this.http.post<any>(`http://localhost:5141/api/answers/approve/${answerId}`, {}, { headers: this.getHeaders() });

  }
}
