import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../services/auth.service";

@Component({
  selector: "app-register-page",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="auth-shell">
      <div class="auth-panel intro">
        <p class="eyebrow">Inscription</p>
        <h2>Créez votre espace personnel de gestion de courses.</h2>
        <p>
          Chaque compte garde ses listes séparées, pour une expérience claire et privée.
        </p>
        <div class="intro-features">
          <div class="feature-item">&#10003; Gratuit et sans engagement</div>
          <div class="feature-item">&#10003; Vos données restent confidentielles</div>
          <div class="feature-item">&#10003; Accès depuis n'importe où</div>
        </div>
      </div>

      <div class="auth-panel form-card">
        <h3>Créer un compte</h3>
        <form (ngSubmit)="onSubmit()" class="auth-form" #registerForm="ngForm">
          <div class="name-row">
            <label>
              Nom
              <input [(ngModel)]="nom" name="nom" required placeholder="Votre nom" #nomField="ngModel" />
              <small *ngIf="nomField?.invalid && nomField?.touched" class="field-error">Requis</small>
            </label>
            <label>
              Prénom
              <input [(ngModel)]="prenom" name="prenom" required placeholder="Votre prénom" #prenomField="ngModel" />
              <small *ngIf="prenomField?.invalid && prenomField?.touched" class="field-error">Requis</small>
            </label>
          </div>
          <label>
            Email
            <input [(ngModel)]="email" name="email" required email placeholder="vous@example.com" #emailField="ngModel" />
            <small *ngIf="emailField?.invalid && emailField?.touched" class="field-error">Email valide requis</small>
          </label>
          <label>
            Mot de passe
            <div class="password-wrapper">
              <input
                [(ngModel)]="password" name="password"
                [type]="showPassword ? 'text' : 'password'"
                required minlength="6" placeholder="••••••••"
                #passField="ngModel"
              />
              <button type="button" class="toggle-password" (click)="showPassword = !showPassword" aria-label="Afficher le mot de passe">
                {{ showPassword ? '🙈' : '👁️' }}
              </button>
            </div>
            <small *ngIf="passField?.invalid && passField?.touched" class="field-error">Minimum 6 caractères</small>
          </label>
          <button type="submit" [disabled]="registerForm.invalid || loading" class="submit-btn">
            <span *ngIf="!loading">Créer le compte</span>
            <span *ngIf="loading" class="loading-spinner"></span>
          </button>
        </form>
        <p class="switch-link">Déjà inscrit ? <a routerLink="/login">Se connecter</a></p>
        <div *ngIf="error" class="error-msg">{{ error }}</div>
      </div>
    </section>
  `,
  styles: [`
    .auth-shell {
      min-height: calc(100vh - 170px);
      display: grid;
      grid-template-columns: 1.1fr 0.9fr;
      gap: 18px;
      align-items: center;
      padding: 24px;
      max-width: 1000px;
      margin: 0 auto;
    }
    .auth-panel {
      border-radius: var(--radius-xl);
      padding: 28px;
      background: rgba(255,255,255,0.92);
      border: 1px solid #e5eef8;
      box-shadow: var(--shadow-lg);
    }
    .intro {
      background: linear-gradient(135deg, #0f172a 0%, #0ea5e9 100%);
      color: #fff;
    }
    .eyebrow {
      margin: 0 0 10px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-size: 0.75rem;
      color: #bae6fd;
    }
    .intro h2 {
      margin: 0;
      font-size: clamp(2rem, 3vw, 3rem);
      line-height: 1.05;
    }
    .intro p {
      color: rgba(255,255,255,0.86);
      max-width: 42ch;
    }
    .intro-features {
      display: grid;
      gap: 8px;
      margin-top: 20px;
    }
    .feature-item {
      padding: 8px 12px;
      background: rgba(255,255,255,0.1);
      border-radius: var(--radius-sm);
      font-size: 0.9rem;
      color: rgba(255,255,255,0.9);
    }
    .form-card h3 {
      margin: 0 0 18px;
    }
    .auth-form {
      display: grid;
      gap: 14px;
    }
    .name-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    label {
      display: grid;
      gap: 6px;
      color: var(--color-text);
      font-weight: 600;
    }
    input {
      height: 44px;
      border-radius: var(--radius-md);
      border: 1px solid #cbd5e1;
      padding: 0 12px;
      font-family: var(--font-family);
      transition: border-color 0.2s;
    }
    input:focus {
      outline: none;
      border-color: var(--color-accent);
      box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15);
    }
    .password-wrapper {
      position: relative;
    }
    .password-wrapper input {
      width: 100%;
      padding-right: 44px;
    }
    .toggle-password {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      cursor: pointer;
      font-size: 1.1rem;
      padding: 4px;
    }
    .submit-btn {
      height: 44px;
      border: 0;
      border-radius: 999px;
      background: var(--color-accent);
      color: #fff;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s, transform 0.1s;
    }
    .submit-btn:hover:not(:disabled) {
      background: #0284c7;
    }
    .submit-btn:active:not(:disabled) {
      transform: scale(0.98);
    }
    .submit-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .loading-spinner {
      width: 22px;
      height: 22px;
      border: 3px solid rgba(255,255,255,0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .switch-link {
      margin: 14px 0 0;
      color: var(--color-text-secondary);
    }
    .switch-link a {
      color: var(--color-accent);
      font-weight: 700;
    }
    .field-error {
      color: var(--color-danger);
      font-size: 0.8rem;
      font-weight: 400;
    }
    .error-msg {
      color: var(--color-danger);
      margin: 10px 0 0;
      padding: 10px;
      background: #fef2f2;
      border-radius: var(--radius-sm);
      font-size: 0.9rem;
    }
    @media (max-width: 900px) {
      .auth-shell { grid-template-columns: 1fr; }
      .name-row { grid-template-columns: 1fr; }
    }
  `]
})
export class RegisterPageComponent {
  nom = "";
  prenom = "";
  email = "";
  password = "";
  error = "";
  loading = false;
  showPassword = false;

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit() {
    if (this.loading) return;
    this.error = "";
    this.loading = true;
    const payload = { nom: this.nom, prenom: this.prenom, email: this.email, password: this.password };
    this.auth.register(payload).subscribe({
      next: () => { this.loading = false; this.router.navigateByUrl("/"); },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || "Échec de l'inscription. Veuillez réessayer.";
      }
    });
  }
}
