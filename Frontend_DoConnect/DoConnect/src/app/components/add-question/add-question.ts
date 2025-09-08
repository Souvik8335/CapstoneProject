import { Component } from '@angular/core';
import { QuestionService } from '../../services/question';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-question',
  templateUrl: './add-question.html',
  styleUrls: ['./add-question.css'],
  standalone: false
})
export class AddQuestion {
  title = '';
  description = '';
  showAlert = false;
  alertMessage = '';
  alertType = 'success';
  selectedFile: File | null = null;
  selectedFileName = '';

  constructor(private questionService: QuestionService, private router: Router) {}

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.selectedFileName = file.name;
    }
  }

  removeFile() {
    this.selectedFile = null;
    this.selectedFileName = '';
    // Reset the file input
    const fileInput = document.getElementById('image') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  onSubmit() {
    if (this.title && this.description) {
      try {
        this.questionService.addQuestion({ title: this.title, description: this.description }, this.selectedFile || undefined).subscribe({
          next: () => {
            this.showAlert = true;
            this.alertMessage = 'Question posted for approval!';
            this.alertType = 'success';
            this.title = '';
            this.description = '';
            this.removeFile(); // Clear selected file after successful submission

            // Hide alert after 3 seconds and navigate
            setTimeout(() => {
              this.showAlert = false;
              this.router.navigate(['/questions']);
            }, 3000);
          },
          error: (err) => {
            console.error('Failed to add question:', err);
            this.showAlert = true;
            this.alertMessage = 'Failed to post question. Please try again.';
            this.alertType = 'danger';

            // Hide error alert after 3 seconds
            setTimeout(() => {
              this.showAlert = false;
            }, 3000);
          }
        });
      } catch (error) {
        this.showAlert = true;
        this.alertMessage = 'You must be logged in to post a question.';
        this.alertType = 'danger';
        setTimeout(() => {
          this.showAlert = false;
        }, 3000);
      }
    }
  }
}
