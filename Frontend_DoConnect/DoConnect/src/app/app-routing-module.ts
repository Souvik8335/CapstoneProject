import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Login } from './components/login/login';
import { AllQuestions } from './components/all-questions/all-questions';
import { AddQuestion } from './components/add-question/add-question';
import { Home } from './components/home/home';
import { Register } from './components/register/register';
import { Admin } from './components/admin/admin';
import { AuthGuard, AdminGuard } from './services/auth.guard';

const routes: Routes = [
  { path: 'home', component: Home },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: 'questions',
    component: AllQuestions,
    canActivate: [AuthGuard]
  },
  {
    path: 'add-question',
    component: AddQuestion,
    canActivate: [AuthGuard]
  },
  {
    path: 'admin',
    component: Admin,
    canActivate: [AdminGuard]
  },
  { path: '', redirectTo: 'home', pathMatch: 'full' } // default route
];
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
