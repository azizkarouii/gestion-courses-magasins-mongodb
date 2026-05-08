import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { Produit } from "../models/produit.model";
import { Categorie } from "../models/categorie.model";
import { Magasin } from "../models/magasin.model";
import { ProduitService } from "../services/produit.service";
import { CategorieService } from "../services/categorie.service";
import { MagasinService } from "../services/magasin.service";

@Component({
  selector: "app-produits-page",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="page">
      <section class="page-hero">
        <div>
          <p class="eyebrow">Administration</p>
          <h1>Gestion des produits</h1>
          <p class="hint">Catalogue d'articles disponibles dans les magasins.</p>
        </div>
        <div class="hero-kpis">
          <div><span>Produits</span><strong>{{ produits.length }}</strong></div>
          <div><span>Catégories</span><strong>{{ categories.length }}</strong></div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h2>{{ editId ? "Modifier un produit" : "Créer un produit" }}</h2>
          <span>{{ editId ? "Édition" : "Nouveau" }}</span>
        </div>
        <form (ngSubmit)="onSubmit()" #f="ngForm" class="form-grid">
          <label>
            Nom
            <input name="nom" [(ngModel)]="formModel.nom" required />
          </label>
          <label>
            Catégorie
            <select name="categorie_id" [(ngModel)]="formModel.categorie_id" required>
              <option value="">Sélectionner une catégorie</option>
              <option *ngFor="let cat of categories" [value]="cat._id">{{ cat.nom }}</option>
            </select>
          </label>
          <label>
            Prix moyen
            <input type="number" step="0.01" min="0" name="prix_moyen" [(ngModel)]="formModel.prix_moyen" required />
          </label>
          <label>
            Unité
            <input name="unite" [(ngModel)]="formModel.unite" />
          </label>
          <label>
            Marque
            <input name="marque" [(ngModel)]="formModel.marque" />
          </label>
          <label>
            Magasins
            <select name="magasins_ids" [(ngModel)]="formModel.magasins_ids" multiple>
              <option *ngFor="let mag of magasins" [value]="mag._id">{{ mag.nom }}</option>
            </select>
            <small>Maintenez Ctrl pour sélectionner plusieurs magasins</small>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" name="disponible" [(ngModel)]="formModel.disponible" />
            Disponible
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

      <div *ngIf="loading" class="state-card">Chargement des produits...</div>
      <div *ngIf="error" class="state-card error">{{ error }}</div>
      <div *ngIf="message" class="state-card success">{{ message }}</div>

      <section *ngIf="!loading && !error" class="list-section">
        <div class="list-head">
          <h2>Tous les produits</h2>
          <p>{{ produits.length }} produit(s)</p>
        </div>
        <div *ngIf="produits.length; else emptyState" class="items-grid">
          <article *ngFor="let produit of produits" class="item-card">
            <div class="item-card__top">
              <h3>{{ produit.nom }}</h3>
              <span class="dispo-badge" [class.oui]="produit.disponible" [class.non]="!produit.disponible">
                {{ produit.disponible ? "Disponible" : "Indisponible" }}
              </span>
            </div>
            <div class="item-card__metrics">
              <div>
                <small>Prix</small>
                <strong>{{ produit.prix_moyen | number:'1.0-2' }} DT</strong>
              </div>
              <div>
                <small>Unité</small>
                <strong>{{ produit.unite || "-" }}</strong>
              </div>
              <div *ngIf="produit.marque">
                <small>Marque</small>
                <strong>{{ produit.marque }}</strong>
              </div>
            </div>
            <div class="item-card__cats">
              <small>Catégorie:</small>
              <span class="tag">{{ getCategorieName(produit.categorie_id) }}</span>
              <small *ngIf="produit.magasins_ids?.length">Magasins:</small>
              <span class="tag" *ngFor="let mag of getMagasinNames(produit.magasins_ids)">{{ mag }}</span>
            </div>
            <div class="card-actions">
              <button class="secondary" (click)="startEdit(produit)">Modifier</button>
              <button class="danger" (click)="deleteProduit(produit)">Supprimer</button>
            </div>
          </article>
        </div>
        <ng-template #emptyState>
          <div class="empty-state">
            <strong>Aucun produit pour le moment.</strong>
            <p>Créez votre premier produit pour alimenter le catalogue.</p>
          </div>
        </ng-template>
      </section>
    </main>
  `,
  styles: [`
    .page { max-width: 1180px; margin: 0 auto; padding: 24px; display: grid; gap: 16px; }
    .page-hero {
      display: grid; grid-template-columns: 1.5fr 0.8fr; gap: 16px; padding: 22px;
      border-radius: 22px; background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%); color: #fff;
    }
    .eyebrow { margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.12em; font-size: 0.72rem; color: #bfdbfe; }
    .page h1 { margin: 0; font-size: clamp(1.8rem, 3vw, 2.8rem); line-height: 1.08; }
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
    .form-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
    label { display: grid; gap: 6px; font-size: 0.95rem; color: var(--color-text); }
    label small { font-size: 0.8rem; color: var(--color-text-secondary); font-weight: 400; }
    input, select {
      height: 42px; border: 1px solid #d1d5db; border-radius: var(--radius-md); padding: 0 10px;
      background: #fff; font-family: var(--font-family);
    }
    select[multiple] { height: auto; min-height: 80px; padding: 6px; }
    .checkbox-label { display: flex; align-items: center; gap: 8px; }
    .checkbox-label input { width: 18px; height: 18px; }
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
    .items-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; }
    .item-card {
      border: 1px solid var(--color-border); border-radius: 18px; padding: 16px;
      background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); display: grid; gap: 12px;
    }
    .item-card__top { display: flex; justify-content: space-between; align-items: start; gap: 10px; }
    .item-card__top h3 { margin: 0; font-size: 1.05rem; }
    .dispo-badge { padding: 4px 8px; border-radius: 999px; font-size: 0.78rem; font-weight: 600; white-space: nowrap; }
    .dispo-badge.oui { background: #d1fae5; color: #065f46; }
    .dispo-badge.non { background: #fef2f2; color: #991b1b; }
    .item-card__metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .item-card__metrics div { padding: 10px; border-radius: 12px; background: #fff; border: 1px solid var(--color-border); display: grid; gap: 2px; }
    .item-card__metrics small { color: var(--color-text-secondary); }
    .item-card__cats { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .item-card__cats small { color: var(--color-text-secondary); }
    .tag { padding: 3px 8px; border-radius: 999px; background: #f1f5f9; font-size: 0.8rem; color: var(--color-text); }
    .empty-state { text-align: center; padding: 24px; border: 1px dashed #cbd5e1; border-radius: var(--radius-lg); background: #f8fafc; }
    @media (max-width: 900px) {
      .page-hero, .form-grid, .item-card__metrics { grid-template-columns: 1fr; }
    }
  `]
})
export class ProduitsPageComponent implements OnInit {
  private readonly produitService = inject(ProduitService);
  private readonly categorieService = inject(CategorieService);
  private readonly magasinService = inject(MagasinService);

  produits: Produit[] = [];
  categories: Categorie[] = [];
  magasins: Magasin[] = [];
  loading = true;
  loadingAction = false;
  error = "";
  message = "";
  editId: string | null = null;

  formModel = this.getEmptyForm();

  ngOnInit(): void {
    this.categorieService.getCategories().subscribe({ next: (v) => (this.categories = v || []) });
    this.magasinService.getMagasins().subscribe({ next: (v) => (this.magasins = v || []) });
    this.loadProduits();
  }

  loadProduits(): void {
    this.loading = true;
    this.error = "";
    this.produitService.getProduits().subscribe({
      next: (data) => { this.produits = data; this.loading = false; },
      error: () => { this.error = "Impossible de récupérer les produits."; this.loading = false; }
    });
  }

  onSubmit(): void {
    if (this.editId) { this.updateProduit(); return; }
    this.createProduit();
  }

  startEdit(produit: Produit): void {
    if (!produit._id) return;
    this.editId = produit._id;
    this.formModel = {
      nom: produit.nom,
      categorie_id: this.toId(produit.categorie_id),
      prix_moyen: produit.prix_moyen,
      unite: produit.unite || "",
      marque: produit.marque || "",
      disponible: produit.disponible,
      magasins_ids: (produit.magasins_ids || []).map((m) => this.toId(m))
    };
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

  deleteProduit(produit: Produit): void {
    if (!produit._id || this.loadingAction) return;
    if (!window.confirm(`Supprimer le produit "${produit.nom}" ?`)) return;
    this.loadingAction = true;
    this.error = "";
    this.message = "";
    this.produitService.deleteProduit(produit._id).subscribe({
      next: () => { this.loadingAction = false; this.message = "Produit supprimé."; this.loadProduits(); },
      error: () => { this.loadingAction = false; this.error = "Échec suppression produit."; }
    });
  }

  getCategorieName(id: string | object | undefined): string {
    if (!id) return "-";
    const catId = typeof id === "string" ? id : (id as any)._id || "";
    const found = this.categories.find((c) => c._id === catId);
    return found?.nom || catId.slice(0, 8) + "…";
  }

  getMagasinNames(ids: Array<string | object> | undefined): string[] {
    if (!ids?.length) return [];
    return ids.map((id) => {
      const magId = typeof id === "string" ? id : (id as any)._id || "";
      const found = this.magasins.find((m) => m._id === magId);
      return found?.nom || magId.slice(0, 8) + "…";
    });
  }

  private createProduit(): void {
    if (this.loadingAction) return;
    this.loadingAction = true;
    const payload = this.buildPayload();
    this.produitService.createProduit(payload).subscribe({
      next: () => { this.loadingAction = false; this.message = "Produit créé avec succès."; this.resetForm(); this.loadProduits(); },
      error: () => { this.loadingAction = false; this.error = "Échec création produit."; }
    });
  }

  private updateProduit(): void {
    if (!this.editId || this.loadingAction) return;
    this.loadingAction = true;
    const payload = this.buildPayload();
    this.produitService.updateProduit(this.editId, payload).subscribe({
      next: () => {
        this.loadingAction = false; this.message = "Produit mis à jour.";
        this.editId = null; this.resetForm(); this.loadProduits();
      },
      error: () => { this.loadingAction = false; this.error = "Échec mise à jour produit."; }
    });
  }

  private buildPayload(): Produit {
    return {
      nom: this.formModel.nom,
      categorie_id: this.formModel.categorie_id,
      prix_moyen: Number(this.formModel.prix_moyen) || 0,
      unite: this.formModel.unite || "unité",
      marque: this.formModel.marque || null,
      disponible: this.formModel.disponible,
      magasins_ids: this.formModel.magasins_ids
    };
  }

  private toId(value: unknown): string {
    if (typeof value === "string") return value;
    if (value && typeof value === "object" && "_id" in value)
      return typeof (value as any)._id === "string" ? (value as any)._id : "";
    return "";
  }

  private getEmptyForm() {
    return {
      nom: "",
      categorie_id: "",
      prix_moyen: 0,
      unite: "unité",
      marque: "",
      disponible: true,
      magasins_ids: [] as string[]
    };
  }
}
