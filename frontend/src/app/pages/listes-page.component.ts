import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { AuthService } from "../services/auth.service";
import { ListeService } from "../services/liste.service";
import { MagasinService } from "../services/magasin.service";
import { ProduitService } from "../services/produit.service";
import { Liste, LigneCommande } from "../models/liste.model";
import { Magasin } from "../models/magasin.model";
import { Produit } from "../models/produit.model";

@Component({
  selector: "app-listes-page",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="page">
      <section class="page-hero">
        <div>
          <p class="eyebrow">Mes courses</p>
          <h1>Choisissez un magasin puis composez votre course avec ses produits.</h1>
          <p class="hint">
            {{ greeting }} Les listes restent attachées à votre compte et chaque course peut partir d'un magasin précis.
          </p>
        </div>

        <div class="hero-kpis">
          <div><span>Listes</span><strong>{{ listes.length }}</strong></div>
          <div><span>Magasin</span><strong>{{ selectedMagasin?.nom || 'Aucun' }}</strong></div>
          <div><span>Total sélectionné</span><strong>{{ selectedTotal | number:'1.0-2' }} DT</strong></div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h2>{{ editId ? 'Modifier une liste' : 'Créer une nouvelle liste' }}</h2>
          <span>{{ editId ? 'Édition en cours' : 'Nouveau panier' }}</span>
        </div>

        <form (ngSubmit)="onSubmit()" #listeForm="ngForm" class="form-grid">
          <label>
            Titre
            <input type="text" name="titre" [(ngModel)]="formModel.titre" required />
          </label>

          <label>
            Type
            <select name="type" [(ngModel)]="formModel.type" required>
              <option value="hebdomadaire">hebdomadaire</option>
              <option value="journaliere">journalière</option>
              <option value="instantanee">instantanée</option>
            </select>
          </label>

          <label>
            Magasin
            <select name="magasin_id" [(ngModel)]="formModel.magasin_id" (ngModelChange)="onMagasinChange($event)" required>
              <option value="">Choisir un magasin</option>
              <option *ngFor="let magasin of magasins" [value]="magasin._id">{{ magasin.nom }} - {{ magasin.type }}</option>
            </select>
          </label>

          <label>
            Statut
            <select name="statut" [(ngModel)]="formModel.statut" required>
              <option value="planifie">planifié</option>
              <option value="en_cours">en cours</option>
              <option value="termine">terminé</option>
            </select>
          </label>

          <label>
            Coût total
            <input type="number" step="0.01" min="0" name="cout_total" [(ngModel)]="formModel.cout_total" readonly />
          </label>

          <label class="search-label">
            Rechercher un produit
            <input type="text" name="productSearch" [(ngModel)]="productSearch" (ngModelChange)="filterProducts()" placeholder="Nom du produit, marque ou catégorie" />
          </label>

          <div class="actions">
            <button type="submit" [disabled]="listeForm.invalid || loadingAction">{{ editId ? 'Mettre à jour' : 'Créer' }}</button>
            <button type="button" class="secondary" (click)="resetForm()" [disabled]="loadingAction">Réinitialiser</button>
            <button *ngIf="editId" type="button" class="secondary" (click)="cancelEdit()" [disabled]="loadingAction">Annuler</button>
          </div>
        </form>

        <div class="products-zone">
          <div class="products-zone__head">
            <div>
              <h3>Produits du magasin</h3>
              <p *ngIf="selectedMagasin">{{ filteredProduits.length }} produit(s) disponible(s) chez {{ selectedMagasin.nom }}</p>
              <p *ngIf="!selectedMagasin">Choisissez un magasin pour voir ses produits.</p>
            </div>
            <div class="selection-badge">{{ selectedItemsCount }} produit(s) sélectionné(s)</div>
          </div>

          <div *ngIf="loadingProducts" class="state-card">Chargement des produits du magasin...</div>
          <div *ngIf="productError" class="state-card error">{{ productError }}</div>

          <div class="product-grid" *ngIf="!loadingProducts && !productError && filteredProduits.length">
            <article class="product-card" *ngFor="let produit of filteredProduits">
              <div class="product-card__top">
                <div>
                  <h4>{{ produit.nom }}</h4>
                  <p>{{ getCategorieLabel(produit) }} &bull; {{ produit.unite || 'unité' }}</p>
                </div>
                <label class="select-toggle">
                  <input type="checkbox" [checked]="isProductSelected(produit)" (change)="toggleProduct(produit, $any($event.target).checked)" />
                </label>
              </div>

              <div class="product-card__meta">
                <span>{{ produit.prix_moyen | number:'1.0-2' }} DT</span>
                <span *ngIf="produit.marque">{{ produit.marque }}</span>
              </div>

              <div *ngIf="isProductSelected(produit)" class="product-card__editor">
                <label>
                  Quantité
                  <input type="number" min="1" [ngModel]="selectionMap[produit._id!].quantite || 1" (ngModelChange)="updateSelectionQuantity(produit, $event)" [ngModelOptions]="{ standalone: true }" />
                </label>
                <label class="checkbox-label-inline">
                  <input type="checkbox" [checked]="selectionMap[produit._id!].urgent || false" (change)="updateSelectionUrgent(produit, $any($event.target).checked)" />
                  Urgent
                </label>
              </div>
            </article>
          </div>

          <div *ngIf="!loadingProducts && !productError && selectedMagasin && !filteredProduits.length" class="empty-state compact">
            Aucun produit trouvé pour ce magasin.
          </div>
        </div>
      </section>

      <section *ngIf="loading" class="state-card">Chargement de vos listes...</section>
      <section *ngIf="error" class="state-card error">{{ error }}</section>
      <section *ngIf="message" class="state-card success">{{ message }}</section>

      <section *ngIf="!loading && !error" class="list-section">
        <div class="list-head">
          <h2>Mes listes</h2>
          <p>{{ listes.length }} liste(s) enregistrée(s)</p>
        </div>

        <div *ngIf="listes.length; else noListes" class="listes">
          <article *ngFor="let liste of listes" class="liste-card">
            <div class="liste-card__top">
              <div>
                <h3>{{ liste.titre }}</h3>
                <p class="meta-line">
                  <span class="statut-badge" [class.planifie]="liste.statut === 'planifie'" [class.en_cours]="liste.statut === 'en_cours'" [class.termine]="liste.statut === 'termine'">{{ liste.statut }}</span>
                  &bull; {{ liste.type }}
                </p>
                <p class="store-line">Magasin : {{ getMagasinName(liste.magasin_id) }}</p>
              </div>
              <span class="prod-count">{{ liste.produits.length }} produits</span>
            </div>

            <div class="liste-card__metrics">
              <div>
                <small>Coût total</small>
                <strong>{{ liste.cout_total | number:'1.0-2' }} DT</strong>
              </div>
              <div>
                <small>Référence</small>
                <strong class="ref-id">{{ liste._id }}</strong>
              </div>
            </div>

            <ul class="mini-products">
              <li *ngFor="let produit of liste.produits.slice(0, 3)">
                {{ produit.nom }} &times; {{ produit.quantite }}
              </li>
            </ul>

            <div class="card-actions">
              <button type="button" class="secondary" (click)="startEdit(liste)">Modifier</button>
              <button type="button" class="danger" (click)="deleteListe(liste)">Supprimer</button>
            </div>
          </article>
        </div>

        <ng-template #noListes>
          <div class="empty-state">
            <strong>Aucune liste pour le moment.</strong>
            <p>Créez votre première course pour commencer.</p>
          </div>
        </ng-template>
      </section>
    </main>
  `,
  styles: [`
    .page {
      max-width: 1180px;
      margin: 0 auto;
      padding: 24px;
      display: grid;
      gap: 16px;
    }

    .page-hero {
      display: grid;
      grid-template-columns: 1.5fr 0.8fr;
      gap: 16px;
      padding: 22px;
      border-radius: 22px;
      background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%);
      color: #fff;
    }

    .eyebrow {
      margin: 0 0 8px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-size: 0.72rem;
      color: #bfdbfe;
    }

    .page h1 {
      margin: 0;
      font-size: clamp(1.8rem, 3vw, 2.8rem);
      line-height: 1.08;
    }

    .page-hero .hint {
      color: rgba(255,255,255,0.85);
      margin-top: 10px;
      max-width: 68ch;
    }

    .hero-kpis {
      display: grid;
      gap: 12px;
      align-content: center;
    }

    .hero-kpis div {
      padding: 14px 16px;
      border-radius: 16px;
      background: rgba(255,255,255,0.12);
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }

    .hero-kpis span { color: #cbd5e1; }
    .hero-kpis strong { font-size: 1.15rem; text-align: right; }

    .panel, .list-section, .state-card {
      border: 1px solid var(--color-border);
      border-radius: 18px;
      padding: 18px;
      background: #fff;
      box-shadow: var(--shadow-lg);
    }

    .panel-head, .list-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .panel-head span {
      padding: 5px 10px;
      border-radius: 999px;
      background: #eff6ff;
      color: var(--color-primary);
      font-size: 0.82rem;
      font-weight: 700;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    .search-label { grid-column: 1 / -1; }

    label {
      display: grid;
      gap: 6px;
      font-size: 0.95rem;
      color: var(--color-text);
    }

    input, select {
      height: 42px;
      border: 1px solid #d1d5db;
      border-radius: var(--radius-md);
      padding: 0 10px;
      background: #fff;
      font-family: var(--font-family);
    }

    .checkbox-label-inline {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .actions,
    .card-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      grid-column: 1 / -1;
      margin-top: 4px;
    }

    button {
      border: 0;
      border-radius: 999px;
      padding: 10px 14px;
      cursor: pointer;
      background: var(--color-primary);
      color: #fff;
      font-weight: 700;
      transition: background 0.2s, transform 0.1s;
    }

    button:hover:not(:disabled) { background: var(--color-primary-dark); }
    button:active:not(:disabled) { transform: scale(0.98); }
    button:disabled { opacity: 0.6; cursor: not-allowed; }

    .secondary { background: #334155; }
    .secondary:hover:not(:disabled) { background: #1e293b; }
    .danger { background: var(--color-danger); }
    .danger:hover:not(:disabled) { background: #b91c1c; }

    .listes {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 12px;
    }

    .liste-card {
      border: 1px solid var(--color-border);
      border-radius: 18px;
      padding: 16px;
      background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
      display: grid;
      gap: 14px;
    }

    .liste-card__top {
      display: flex;
      justify-content: space-between;
      align-items: start;
      gap: 10px;
    }

    .liste-card__top h3 { margin: 0; font-size: 1.05rem; }

    .meta-line { margin: 4px 0 0; color: var(--color-text-secondary); }

    .statut-badge { padding: 3px 6px; border-radius: 999px; font-size: 0.8rem; }
    .statut-badge.planifie { background: #e0f2fe; color: #0369a1; }
    .statut-badge.en_cours { background: #fef3c7; color: #92400e; }
    .statut-badge.termine { background: #d1fae5; color: #065f46; }

    .prod-count {
      padding: 5px 10px;
      border-radius: 999px;
      background: #e0f2fe;
      color: #0369a1;
      white-space: nowrap;
      font-size: 0.85rem;
    }

    .liste-card__metrics {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .liste-card__metrics div {
      padding: 12px;
      border-radius: 14px;
      background: #fff;
      border: 1px solid var(--color-border);
      display: grid;
      gap: 4px;
    }

    .liste-card__metrics small { color: var(--color-text-secondary); }
    .liste-card__metrics strong { color: var(--color-text); word-break: break-word; }

    .ref-id {
      font-size: 0.8rem;
      font-family: monospace;
    }

    .store-line { color: #0369a1 !important; font-size: 0.86rem; }

    .mini-products {
      margin: 0;
      padding-left: 18px;
      color: #475569;
      display: grid;
      gap: 4px;
    }

    .state-card { text-align: center; color: var(--color-text); }
    .state-card.error { color: var(--color-danger); }
    .state-card.success { color: var(--color-success); }

    .empty-state {
      text-align: center;
      padding: 24px;
      border: 1px dashed #cbd5e1;
      border-radius: var(--radius-lg);
      background: #f8fafc;
    }

    .compact { margin-top: 12px; }

    .products-zone {
      margin-top: 18px;
      padding-top: 18px;
      border-top: 1px solid var(--color-border);
    }

    .products-zone__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;
    }

    .selection-badge {
      padding: 8px 12px;
      border-radius: 999px;
      background: #dbeafe;
      color: var(--color-primary);
      font-weight: 700;
      white-space: nowrap;
    }

    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
    }

    .product-card {
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 14px;
      background: #fff;
      display: grid;
      gap: 12px;
    }

    .product-card__top {
      display: flex;
      align-items: start;
      justify-content: space-between;
      gap: 10px;
    }

    .product-card h4 { margin: 0; font-size: 1rem; }

    .product-card p { margin: 4px 0 0; color: var(--color-text-secondary); }

    .product-card__meta {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .product-card__meta span {
      padding: 4px 8px;
      border-radius: 999px;
      background: #f1f5f9;
      color: var(--color-text);
      font-size: 0.8rem;
    }

    .product-card__editor {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 10px;
      align-items: end;
    }

    .product-card__editor label { font-size: 0.82rem; }

    .product-card__editor input[type="number"] { width: 100%; }

    .select-toggle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 999px;
      background: #eff6ff;
    }

    .checkbox-label-inline input { width: 16px; height: 16px; }

    @media (max-width: 900px) {
      .page-hero,
      .form-grid,
      .liste-card__metrics,
      .product-card__editor {
        grid-template-columns: 1fr;
      }

      .products-zone__head {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `]
})
export class ListesPageComponent implements OnInit {
  private readonly listeService = inject(ListeService);
  private readonly magasinService = inject(MagasinService);
  private readonly produitService = inject(ProduitService);
  private readonly authService = inject(AuthService);

  listes: Liste[] = [];
  magasins: Magasin[] = [];
  produitsDisponibles: Produit[] = [];
  filteredProduits: Produit[] = [];
  loading = true;
  loadingAction = false;
  loadingProducts = false;
  error = "";
  productError = "";
  message = "";
  editId: string | null = null;
  selectedMagasin: Magasin | null = null;
  productSearch = "";
  selectedTotal = 0;
  selectionMap: Record<string, { quantite: number; urgent: boolean }> = {};
  pendingSelectionSource: LigneCommande[] | null = null;

  formModel: {
    titre: string;
    type: Liste["type"];
    magasin_id: string;
    statut: Liste["statut"];
    cout_total: number;
  } = this.getEmptyForm();

  get greeting(): string {
    const user = this.authService.currentUser$.value;
    return user?.prenom ? `Bonjour ${user.prenom}.` : "Connectez-vous pour retrouver vos courses privées.";
  }

  ngOnInit(): void {
    this.loadMagasins();
    this.loadListes();
  }

  loadListes(): void {
    this.loading = true;
    this.error = "";
    this.listeService.getListes().subscribe({
      next: (data) => { this.listes = data || []; this.loading = false; },
      error: () => { this.error = "Impossible de récupérer les listes."; this.loading = false; }
    });
  }

  loadMagasins(): void {
    this.magasinService.getMagasins().subscribe({
      next: (data) => {
        this.magasins = data || [];
        if (!this.formModel.magasin_id && this.magasins.length) {
          this.formModel.magasin_id = this.magasins[0]._id || "";
          this.onMagasinChange(this.formModel.magasin_id);
        }
      }
    });
  }

  onMagasinChange(magasinId: string): void {
    this.selectedMagasin = this.magasins.find((magasin) => magasin._id === magasinId) || null;
    this.selectionMap = {};
    this.pendingSelectionSource = null;
    this.productSearch = "";
    this.filteredProduits = [];
    this.produitsDisponibles = [];
    this.selectedTotal = 0;

    if (!magasinId) return;

    this.loadingProducts = true;
    this.productError = "";
    this.produitService.getProduitsByMagasin(magasinId).subscribe({
      next: (data) => {
        this.produitsDisponibles = data || [];
        this.filteredProduits = [...this.produitsDisponibles];
        this.loadingProducts = false;
        if (this.pendingSelectionSource) {
          this.applyPendingSelection(this.pendingSelectionSource);
          this.pendingSelectionSource = null;
        }
      },
      error: (err) => {
        this.loadingProducts = false;
        this.productError = err?.error?.message || "Impossible de charger les produits du magasin.";
      }
    });
  }

  isProductSelected(produit: Produit): boolean {
    return !!produit._id && !!this.selectionMap[produit._id];
  }

  toggleProduct(produit: Produit, checked: boolean): void {
    if (!produit._id) return;
    if (!checked) {
      delete this.selectionMap[produit._id];
      this.refreshTotals();
      return;
    }
    this.selectionMap[produit._id] = this.selectionMap[produit._id] || { quantite: 1, urgent: false };
    this.refreshTotals();
  }

  updateSelectionQuantity(produit: Produit, quantite: number): void {
    if (!produit._id || !this.selectionMap[produit._id]) return;
    this.selectionMap[produit._id].quantite = Math.max(1, Number(quantite) || 1);
    this.refreshTotals();
  }

  updateSelectionUrgent(produit: Produit, urgent: boolean): void {
    if (!produit._id || !this.selectionMap[produit._id]) return;
    this.selectionMap[produit._id].urgent = urgent;
  }

  get selectedItemsCount(): number {
    return Object.keys(this.selectionMap).length;
  }

  getCategorieLabel(produit: Produit): string {
    if (typeof produit.categorie_id === "string") return "Catégorie";
    return produit.categorie_id?.nom || produit.categorie?.nom || "Catégorie";
  }

  getMagasinName(magasin: string | Magasin | null | undefined): string {
    if (!magasin) return "Non défini";
    if (typeof magasin === "string") {
      const found = this.magasins.find((item) => item._id === magasin);
      return found?.nom || magasin;
    }
    return magasin.nom || "Non défini";
  }

  filterProducts(): void {
    const query = this.productSearch.trim().toLowerCase();
    this.filteredProduits = this.produitsDisponibles.filter((produit) => {
      if (!query) return true;
      const nom = produit.nom.toLowerCase();
      const marque = (produit.marque || "").toLowerCase();
      const categorie = this.getCategorieLabel(produit).toLowerCase();
      return nom.includes(query) || marque.includes(query) || categorie.includes(query);
    });
  }

  onSubmit(): void {
    if (this.editId) { this.updateListe(); return; }
    this.createListe();
  }

  startEdit(liste: Liste): void {
    if (!liste._id) return;
    this.editId = liste._id;
    this.formModel = {
      titre: liste.titre,
      type: liste.type,
      magasin_id: typeof liste.magasin_id === "string" ? liste.magasin_id : liste.magasin_id?._id || "",
      statut: liste.statut,
      cout_total: liste.cout_total
    };
    this.message = "Mode édition activé.";
    this.pendingSelectionSource = liste.produits || [];
    if (this.formModel.magasin_id) this.onMagasinChange(this.formModel.magasin_id);
  }

  cancelEdit(): void {
    this.editId = null;
    this.message = "Édition annulée.";
    this.resetForm();
  }

  resetForm(): void {
    this.formModel = this.getEmptyForm();
    this.selectionMap = {};
    this.selectedMagasin = null;
    this.produitsDisponibles = [];
    this.filteredProduits = [];
    this.productSearch = "";
    this.selectedTotal = 0;
    this.pendingSelectionSource = null;
    if (this.magasins.length) {
      this.formModel.magasin_id = this.magasins[0]._id || "";
      this.onMagasinChange(this.formModel.magasin_id);
    }
  }

  deleteListe(liste: Liste): void {
    if (!liste._id || this.loadingAction) return;
    if (!window.confirm(`Supprimer la liste "${liste.titre}" ?`)) return;
    this.loadingAction = true;
    this.message = "";
    this.error = "";
    this.listeService.deleteListe(liste._id).subscribe({
      next: () => { this.message = "Liste supprimée."; this.loadingAction = false; this.loadListes(); },
      error: () => { this.error = "Échec suppression liste."; this.loadingAction = false; }
    });
  }

  private createListe(): void {
    if (this.loadingAction) return;
    const produits = this.selectedProduits();
    if (!this.formModel.magasin_id) { this.error = "Veuillez choisir un magasin."; return; }
    if (!produits.length) { this.error = "Veuillez sélectionner au moins un produit."; return; }
    this.loadingAction = true;
    this.error = "";
    this.message = "";
    this.listeService.createListe({
      titre: this.formModel.titre,
      type: this.formModel.type,
      magasin_id: this.formModel.magasin_id,
      statut: this.formModel.statut,
      cout_total: this.computeSelectionTotal(),
      produits
    } as Liste).subscribe({
      next: () => { this.message = "Liste créée avec succès."; this.loadingAction = false; this.resetForm(); this.loadListes(); },
      error: (err: any) => { this.error = err?.error?.message || "Échec création liste."; this.loadingAction = false; }
    });
  }

  private updateListe(): void {
    if (!this.editId || this.loadingAction) return;
    const produits = this.selectedProduits();
    if (!this.formModel.magasin_id) { this.error = "Veuillez choisir un magasin."; return; }
    this.loadingAction = true;
    this.error = "";
    this.message = "";
    this.listeService.updateListe(this.editId, {
      titre: this.formModel.titre,
      type: this.formModel.type,
      magasin_id: this.formModel.magasin_id,
      statut: this.formModel.statut,
      cout_total: this.computeSelectionTotal(),
      produits
    }).subscribe({
      next: () => { this.message = "Liste mise à jour avec succès."; this.loadingAction = false; this.editId = null; this.resetForm(); this.loadListes(); },
      error: () => { this.error = "Échec mise à jour liste."; this.loadingAction = false; }
    });
  }

  private refreshTotals(): void {
    this.selectedTotal = this.computeSelectionTotal();
    this.formModel.cout_total = this.selectedTotal;
  }

  private computeSelectionTotal(): number {
    return this.selectedProduits().reduce((sum, item) => sum + item.quantite * item.prix_unitaire, 0);
  }

  private selectedProduits(): LigneCommande[] {
    return this.produitsDisponibles
      .filter((produit) => !!produit._id && !!this.selectionMap[produit._id])
      .map((produit) => {
        const selection = this.selectionMap[produit._id!];
        return {
          nom: produit.nom,
          quantite: selection.quantite,
          unite: produit.unite || "unité",
          prix_unitaire: produit.prix_moyen,
          categorie: this.getCategorieLabel(produit),
          achete: false,
          urgent: selection.urgent
        };
      });
  }

  private applyPendingSelection(items: LigneCommande[]): void {
    this.selectionMap = {};
    this.produitsDisponibles.forEach((produit) => {
      const match = items.find((item) => item.nom === produit.nom);
      if (match && produit._id) {
        this.selectionMap[produit._id] = { quantite: match.quantite, urgent: match.urgent };
      }
    });
    this.filterProducts();
    this.refreshTotals();
  }

  private getEmptyForm() {
    return {
      titre: "",
      type: "hebdomadaire" as Liste["type"],
      magasin_id: "",
      statut: "planifie" as Liste["statut"],
      cout_total: 0
    };
  }
}
