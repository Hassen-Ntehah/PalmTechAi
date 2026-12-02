import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomeComponent),
    title: 'Home - PalmTech Ai'
  },
  {
    path: 'diagnostics',
    loadComponent: () => import('./pages/diagnostics/diagnostics').then((m) => m.DiagnosticsComponent),
    title: 'AI Diagnostics - PalmTech Ai'
  },
  { path: 'detector', redirectTo: 'diagnostics', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardComponent),
    title: 'Farm History & Records - PalmTech Ai'
  },
  { path: 'history', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'signin',
    loadComponent: () => import('./pages/signin/signin').then((m) => m.SigninComponent),
    title: 'Sign In - PalmTech Ai'
  },
  { path: 'login', redirectTo: 'signin', pathMatch: 'full' },
  {
    path: 'signup',
    loadComponent: () => import('./pages/signup/signup').then((m) => m.SignupComponent),
    title: 'Sign Up - PalmTech Ai'
  },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' }
];
