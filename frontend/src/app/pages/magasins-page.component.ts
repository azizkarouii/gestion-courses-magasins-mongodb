import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { Magasin } from "../models/magasin.model";
import { MagasinService } from "../services/magasin.service";

@Component({
  selector: "app-magasins-page",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="page">
      <section class="page-hero">
        <div>
          <p class="eyebrow">Administration</p>
          <h1>Gestion des magasins</h1>
          <p class="hint">Consultation en lecture seule — gestion via l'interface admin uniquement.</p>
        </div>
        <div class="hero-kpis">
          <div><span>Magasins</span><strong>{{ magasins.length }}</strong></div>
          <div><span>Note moyenne</span><strong>{{ avgRating | number:'1.0-1' }}</strong></div>
        </div>
      </section>

      <div *ngIf="loading" class="state-card">Chargement des magasins...</div>
      <div *ngIf="error" class="state-card error">{{ error }}</div>

      <section *ngIf="!loading && !error" class="table-section">
        <div class="list-head">
          <h2>Liste des magasins</h2>
          <p>{{ magasins.length }} enseigne(s)</p>
        </div>

        <div class="table-wrapper">
          <table *ngIf="magasins.length">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Type</th>
                <th>Adresse</th>
                <th>Horaires</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let magasin of magasins">
                <td><strong>{{ magasin.nom }}</strong></td>
                <td>
                  <span class="type-badge">{{ magasin.type || "-" }}</span>
                </td>
                <td>{{ magasin.adresse || "-" }}</td>
                <td>{{ magasin.horaires || "-" }}</td>
                <td>
                  <span class="rating">
                    <span class="stars">{{ getStars(magasin.note_moyenne) }}</span>
                    {{ magasin.note_moyenne || "—" }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="!magasins.length" class="empty-state">
          <strong>Aucun magasin trouvé.</strong>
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
    .type-badge { padding: 3px 8px; border-radius: 999px; font-size: 0.8rem; background: #e0f2fe; color: #0369a1; }
    .rating { display: inline-flex; align-items: center; gap: 6px; }
    .stars { color: #f59e0b; }
    .empty-state { text-align: center; padding: 24px; border: 1px dashed #cbd5e1; border-radius: var(--radius-lg); background: #f8fafc; }
    @media (max-width: 900px) { .page-hero { grid-template-columns: 1fr; } }
  `]
})
export class MagasinsPageComponent implements OnInit {
  private readonly magasinService = inject(MagasinService);

  magasins: Magasin[] = [];
  loading = true;
  error = "";

  get avgRating(): number {
    if (!this.magasins.length) return 0;
    const sum = this.magasins.reduce((acc, m) => acc + (m.note_moyenne || 0), 0);
    return sum / this.magasins.length;
  }

  ngOnInit(): void {
    this.loadMagasins();
  }

  loadMagasins(): void {
    this.loading = true;
    this.error = "";
    this.magasinService.getMagasins().subscribe({
      next: (data) => { this.magasins = data; this.loading = false; },
      error: () => { this.error = "Impossible de récupérer les magasins."; this.loading = false; }
    });
  }

  getStars(note: number | undefined): string {
    if (!note) return "";
    const full = Math.round(note);
    return "★".repeat(Math.max(0, Math.min(full, 5))) + "☆".repeat(Math.max(0, 5 - Math.min(full, 5)));
  }
}
