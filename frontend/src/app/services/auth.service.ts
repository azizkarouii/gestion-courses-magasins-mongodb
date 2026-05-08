import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { BehaviorSubject, tap } from "rxjs";
import { API_BASE_URL } from "./api.config";

export interface AuthUser {
  _id?: string;
  nom?: string;
  prenom?: string;
  email?: string;
  role?: string; // optional, provided by backend when available (e.g. 'admin')
}

@Injectable({ providedIn: "root" })
export class AuthService {
  private tokenKey = "gc_token";
  private userKey = "gc_user";
  currentUser$ = new BehaviorSubject<AuthUser | null>(this.readUser());

  constructor(private http: HttpClient) {}

  private readUser(): AuthUser | null {
    const raw = localStorage.getItem(this.userKey);
    return raw ? JSON.parse(raw) : null;
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    const u = this.currentUser$.value;
    return !!u && (u.role === "admin");
  }

  login(email: string, password: string) {
    return this.http.post(`${API_BASE_URL}/auth/login`, { email, password }).pipe(
      tap((res: any) => {
        localStorage.setItem(this.tokenKey, res.token);
        localStorage.setItem(this.userKey, JSON.stringify(res.user));
        this.currentUser$.next(res.user);
      })
    );
  }

  register(payload: any) {
    return this.http.post(`${API_BASE_URL}/auth/register`, payload).pipe(
      tap((res: any) => {
        localStorage.setItem(this.tokenKey, res.token);
        localStorage.setItem(this.userKey, JSON.stringify(res.user));
        this.currentUser$.next(res.user);
      })
    );
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUser$.next(null);
  }
}
