import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { Categorie } from "../models/categorie.model";
import { CategorieService } from "../services/categorie.service";

@Component({
  selector: "app-categories-page",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="page">
      <section class="page-hero">
        <div>
          <p class="eyebrow">Administration</p>
          <h1>Gestion des catégories</h1>
          <p class="hint">Types de produits pour organiser vos courses.</p>
        </div>
        <div class="hero-kpis">
          <div><span>Catégories</span><strong>{{ categories.length }}</strong></div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h2>{{ editId ? "Modifier une catégorie" : "Créer une catégorie" }}</h2>
          <span>{{ editId ? "Édition" : "Nouveau" }}</span>
        </div>
        <form (ngSubmit)="onSubmit()" #f="ngForm" class="form-grid">
          <label>
            Nom
            <input name="nom" [(ngModel)]="formModel.nom" required />
          </label>
          <label>
            Description
            <input name="description" [(ngModel)]="formModel.description" />
          </label>
          <div class="actions">
            <button type="submit" [disabled]="f.invalid || loadingAction">
              {{ editId ? "Mettre à jour" : "Créer" }}
            </button>
            <button type="button" class="secondary" (click)="resetForm()" [disabled]="loadingAction">Réinitialiser</button>
            <button *ngIf="editId" type="button" class="secondary" (click)="cancelEdit()" [disabled]="loadingAction">Annuler</button>
          </div>
        </form>
      </section>

      <div *ngIf="loading" class="state-card">Chargement des catégories...</div>
      <div *ngIf="error" class="state-card error">{{ error }}</div>
      <div *ngIf="message" class="state-card success">{{ message }}</div>

      <section *ngIf="!loading && !error" class="list-section">
        <div class="list-head">
          <h2>Toutes les catégories</h2>
          <p>{{ categories.length }} catégorie(s)</p>
        </div>
        <div *ngIf="categories.length; else emptyState" class="items-grid">
          <article *ngFor="let cat of categories" class="item-card">
            <div class="item-card__top">
              <h3>{{ cat.nom }}</h3>
            </div>
            <p>{{ cat.description || "Aucune description" }}</p>
            <div class="card-actions">
              <button class="secondary" (click)="startEdit(cat)">Modifier</button>
              <button class="danger" (click)="deleteCategorie(cat)">Supprimer</button>
            </div>
          </article>
        </div>
        <ng-template #emptyState>
          <div class="empty-state">
            <strong>Aucune catégorie pour le moment.</strong>
            <p>Créez votre première catégorie pour organiser les produits.</p>
          </div>
        </ng-template>
      </section>
    </main>
  `,
  styles: [`
    .page { max-width: 960px; margin: 0 auto; padding: 24px; display: grid; gap: 16px; }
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
    .panel, .list-section, .state-card {
      border: 1px solid var(--color-border); border-radius: 18px; padding: 18px;
      background: #fff; box-shadow: var(--shadow-lg);
    }
    .panel-head, .list-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px; }
    .panel-head span { padding: 5px 10px; border-radius: 999px; background: #eff6ff; color: var(--color-primary); font-size: 0.82rem; font-weight: 700; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    label { display: grid; gap: 6px; font-size: 0.95rem; color: var(--color-text); }
    input { height: 42px; border: 1px solid #d1d5db; border-radius: var(--radius-md); padding: 0 10px; font-family: var(--font-family); }
    .actions, .card-actions { display: flex; gap: 8px; flex-wrap: wrap; grid-column: 1 / -1; margin-top: 4px; }
    button {
      border: 0; border-radius: 999px; padding: 10px 14px; cursor: pointer;
      background: var(--color-primary); color: #fff; font-weight: 700;
      transition: background 0.2s, transform 0.1s;
    }
    button:hover:not(:disabled) { background: var(--color-primary-dark); }
    button:active:not(:disabled) { transform: scale(0.98); }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    .secondary { background: #334155; }
    .secondary:hover:not(:disabled) { background: #1e293b; }
    .danger { background: var(--color-danger); }
    .danger:hover:not(:disabled) { background: #b91c1c; }
    .state-card { text-align: center; color: var(--color-text); }
    .state-card.error { color: var(--color-danger); }
    .state-card.success { color: var(--color-success); }
    .items-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
    .item-card {
      border: 1px solid var(--color-border); border-radius: 18px; padding: 16px;
      background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); display: grid; gap: 10px;
    }
    .item-card__top { display: flex; justify-content: space-between; align-items: start; }
    .item-card__top h3 { margin: 0; font-size: 1.05rem; }
    .item-card p { margin: 0; color: var(--color-text-secondary); }
    .empty-state { text-align: center; padding: 24px; border: 1px dashed #cbd5e1; border-radius: var(--radius-lg); background: #f8fafc; }
    @media (max-width: 900px) {
      .page-hero, .form-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class CategoriesPageComponent implements OnInit {
  private readonly categorieService = inject(CategorieService);

  categories: Categorie[] = [];
  loading = true;
  loadingAction = false;
  error = "";
  message = "";
  editId: string | null = null;
  formModel = this.getEmptyForm();

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.error = "";
    this.categorieService.getCategories().subscribe({
      next: (data) => { this.categories = data; this.loading = false; },
      error: () => { this.error = "Impossible de récupérer les catégories."; this.loading = false; }
    });
  }

  onSubmit(): void {
    if (this.editId) { this.updateCategorie(); return; }
    this.createCategorie();
  }

  startEdit(cat: Categorie): void {
    if (!cat._id) return;
    this.editId = cat._id;
    this.formModel = { nom: cat.nom, description: cat.description || "" };
    this.message = "Mode édition activé.";
  }

  cancelEdit(): void {
    this.editId = null;
    this.resetForm();
    this.message = "Édition annulée.";
  }

  resetForm(): void {
    this.formModel = this.getEmptyForm();
  }

  deleteCategorie(cat: Categorie): void {
    if (!cat._id || this.loadingAction) return;
    if (!window.confirm(`Supprimer la catégorie "${cat.nom}" ?`)) return;
    this.loadingAction = true;
    this.error = "";
    this.message = "";
    this.categorieService.deleteCategorie(cat._id).subscribe({
      next: () => { this.loadingAction = false; this.message = "Catégorie supprimée."; this.loadCategories(); },
      error: () => { this.loadingAction = false; this.error = "Échec suppression catégorie."; }
    });
  }

  private createCategorie(): void {
    if (this.loadingAction) return;
    this.loadingAction = true;
    const payload: Categorie = { nom: this.formModel.nom, description: this.formModel.description };
    this.categorieService.createCategorie(payload).subscribe({
      next: () => { this.loadingAction = false; this.message = "Catégorie créée avec succès."; this.resetForm(); this.loadCategories(); },
      error: () => { this.loadingAction = false; this.error = "Échec création catégorie."; }
    });
  }

  private updateCategorie(): void {
    if (!this.editId || this.loadingAction) return;
    this.loadingAction = true;
    this.categorieService.updateCategorie(this.editId, { nom: this.formModel.nom, description: this.formModel.description }).subscribe({
      next: () => { this.loadingAction = false; this.message = "Catégorie mise à jour."; this.editId = null; this.resetForm(); this.loadCategories(); },
      error: () => { this.loadingAction = false; this.error = "Échec mise à jour catégorie."; }
    });
  }

  private getEmptyForm(): { nom: string; description: string } {
    return { nom: "", description: "" };
  }
}
