import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
  role: string;
}

export interface SigninPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  userId?: string;
  email?: string;
  fullName?: string;
  role?: string;
  createdAt?: string;
}

export interface UserSession {
  userId: string;
  email: string;
  fullName: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiBaseUrl}/api/auth`;
  private readonly STORAGE_KEY = 'palmtech_user';

  signup(payload: SignupPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/signup`, payload);
  }

  signin(payload: SigninPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/signin`, payload).pipe(
      tap((res) => {
        if (res.success && res.userId) {
          const user: UserSession = {
            userId: res.userId,
            email: res.email || payload.email,
            fullName: res.fullName || '',
            role: res.role || 'ROLE_FARMER'
          };
          this.setCurrentUser(user);
        }
      })
    );
  }

  setCurrentUser(user: UserSession): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    }
  }

  getCurrentUser(): UserSession | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        try {
          return JSON.parse(data) as UserSession;
        } catch {
          return null;
        }
      }
    }
    return null;
  }

  isLoggedIn(): boolean {
    return this.getCurrentUser() !== null;
  }

  logout(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }
}
