import { Routes } from '@angular/router';
import { SignupComponent } from './pages/signup/signup';
import { SigninComponent } from './pages/signin/signin';
import { DiagnosticsComponent } from './pages/diagnostics/diagnostics';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { HomeComponent } from './pages/home/home';

export const routes: Routes = [
  { path: 'home', component: HomeComponent, title: 'Home - PalmTech Ai' },
  { path: 'diagnostics', component: DiagnosticsComponent, title: 'AI Diagnostics - PalmTech Ai' },
  { path: 'detector', redirectTo: 'diagnostics', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, title: 'Farm History & Records - PalmTech Ai' },
  { path: 'history', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'signin', component: SigninComponent, title: 'Sign In - PalmTech Ai' },
  { path: 'login', redirectTo: 'signin', pathMatch: 'full' },
  { path: 'signup', component: SignupComponent, title: 'Sign Up - PalmTech Ai' },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' }
];
