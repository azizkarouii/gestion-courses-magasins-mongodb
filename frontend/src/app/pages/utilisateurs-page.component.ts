import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { Utilisateur } from "../models/utilisateur.model";
import { UtilisateurService } from "../services/utilisateur.service";

@Component({
  selector: "app-utilisateurs-page",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="page">
      <section class="page-hero">
        <div>
          <p class="eyebrow">Administration</p>
          <h1>Gestion des utilisateurs</h1>
          <p class="hint">Consultation en lecture seule — gestion via l'interface admin uniquement.</p>
        </div>
        <div class="hero-kpis">
          <div><span>Utilisateurs</span><strong>{{ utilisateurs.length }}</strong></div>
          <div><span>Administrateurs</span><strong>{{ adminCount }}</strong></div>
        </div>
      </section>

      <div *ngIf="loading" class="state-card">Chargement des utilisateurs...</div>
      <div *ngIf="error" class="state-card error">{{ error }}</div>

      <section *ngIf="!loading && !error" class="table-section">
        <div class="list-head">
          <h2>Liste des utilisateurs</h2>
          <p>{{ utilisateurs.length }} inscrit(s)</p>
        </div>

        <div class="table-wrapper">
          <table *ngIf="utilisateurs.length">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Actif</th>
                <th>Téléphone</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of utilisateurs">
                <td>{{ user.nom }}</td>
                <td>{{ user.prenom }}</td>
                <td><a class="email-link" href="mailto:{{ user.email }}">{{ user.email }}</a></td>
                <td>
                  <span class="role-badge" [class.admin]="user.role === 'admin'">
                    {{ user.role || "user" }}
                  </span>
                </td>
                <td>
                  <span class="status-dot" [class.active]="user.actif" [class.inactive]="!user.actif"></span>
                  {{ user.actif ? "Oui" : "Non" }}
                </td>
                <td>{{ user.telephone || "-" }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="!utilisateurs.length" class="empty-state">
          <strong>Aucun utilisateur trouvé.</strong>
        </div>
      </section>
    </main>
  `,
  styles: [`
    .page { max-width: 1100px; margin: 0 auto; padding: 24px; display: grid; gap: 16px; }
    .page-hero {
      display: grid; grid-template-columns: 1.5fr 0.8fr; gap: 16px; padding: 22px;
      border-radius: 22px; background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%); color: #fff;
    }
    .eyebrow { margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.12em; font-size: 0.72rem; color: #bfdbfe; }
    .page h1 { margin: 0; font-size: clamp(1.5rem, 3vw, 2.2rem); line-height: 1.08; }
    .hint { color: rgba(255,255,255,0.85); margin-top: 8px; }
    .hero-kpis { display: grid; gap: 12px; align-content: center; }
    .hero-kpis div { padding: 14px 16px; border-radius: 16px; background: rgba(255,255,255,0.12); display: flex; justify-content: space-between; align-items: baseline; }
    .hero-kpis span { color: #cbd5e1; }
    .hero-kpis strong { font-size: 1.15rem; }
    .state-card {
      border: 1px solid var(--color-border); border-radius: 18px; padding: 18px;
      background: #fff; box-shadow: var(--shadow-lg); text-align: center;
    }
    .state-card.error { color: var(--color-danger); }
    .table-section {
      border: 1px solid var(--color-border); border-radius: 18px; padding: 18px;
      background: #fff; box-shadow: var(--shadow-lg);
    }
    .list-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px; }
    .list-head h2 { margin: 0; font-size: 1.1rem; }
    .list-head p { margin: 0; color: var(--color-text-secondary); }
    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.95rem; }
    th { text-align: left; padding: 12px 10px; border-bottom: 2px solid var(--color-border); color: var(--color-text-secondary); font-weight: 600; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; }
    td { padding: 12px 10px; border-bottom: 1px solid var(--color-border); }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: #f8fafc; }
    .email-link { color: var(--color-primary); text-decoration: none; }
    .role-badge { padding: 3px 8px; border-radius: 999px; font-size: 0.8rem; background: #f1f5f9; }
    .role-badge.admin { background: #fef3c7; color: #92400e; }
    .status-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; vertical-align: middle; }
    .status-dot.active { background: #16a34a; }
    .status-dot.inactive { background: #d1d5db; }
    .empty-state { text-align: center; padding: 24px; border: 1px dashed #cbd5e1; border-radius: var(--radius-lg); background: #f8fafc; }
    @media (max-width: 900px) { .page-hero { grid-template-columns: 1fr; } }
  `]
})
export class UtilisateursPageComponent implements OnInit {
  private readonly utilisateurService = inject(UtilisateurService);

  utilisateurs: Utilisateur[] = [];
  loading = true;
  error = "";

  get adminCount(): number {
    return this.utilisateurs.filter((u) => u.role === "admin").length;
  }

  ngOnInit(): void {
    this.loadUtilisateurs();
  }

  loadUtilisateurs(): void {
    this.loading = true;
    this.error = "";
    this.utilisateurService.getUtilisateurs().subscribe({
      next: (data) => { this.utilisateurs = data; this.loading = false; },
      error: () => { this.error = "Impossible de récupérer les utilisateurs."; this.loading = false; }
    });
  }
}
