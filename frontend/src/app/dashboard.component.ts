import { Component, OnInit, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { ListeService } from "./services/liste.service";
import { ProduitService } from "./services/produit.service";
import { UtilisateurService } from "./services/utilisateur.service";
import { CategorieService } from "./services/categorie.service";
import { MagasinService } from "./services/magasin.service";
import { AuthService } from "./services/auth.service";

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main class="dashboard">
      <section class="hero">
        <div>
          <p class="eyebrow">Gestion intelligente des courses</p>
          <h2>Votre espace personnel pour préparer, suivre et terminer vos courses.</h2>
          <p class="sub">
            {{ greeting }} Chaque utilisateur travaille dans son espace privé, avec ses propres listes.
          </p>
          <div class="hero-actions">
            <a class="primary-btn" routerLink="/listes">Voir mes courses</a>
            <a class="ghost-btn" routerLink="/login" *ngIf="!isLoggedIn">Se connecter</a>
          </div>
        </div>
        <aside class="hero-panel">
          <div class="panel-kpi">
            <span>Mes listes</span>
            <strong>{{ listesCount }}</strong>
          </div>
          <div class="panel-kpi">
            <span>Coût cumulé</span>
            <strong>{{ totalCost | number:'1.0-2' }} DT</strong>
          </div>
        </aside>
      </section>

      <section class="stats-grid">
        <a class="card accent" routerLink="/listes">
          <div class="label">Mes courses</div>
          <div class="value">{{ listesCount }}</div>
          <p>Créer, modifier et suivre vos listes privées.</p>
        </a>
        <a *ngIf="isAdmin" class="card" routerLink="/produits">
          <div class="label">Produits</div>
          <div class="value">{{ produitsCount }}</div>
          <p>Consulter le catalogue d'articles disponibles.</p>
        </a>
        <a *ngIf="isAdmin" class="card" routerLink="/categories">
          <div class="label">Catégories</div>
          <div class="value">{{ categoriesCount }}</div>
          <p>Filtrer vos achats par type de produit.</p>
        </a>
        <a *ngIf="isAdmin" class="card" routerLink="/magasins">
          <div class="label">Magasins</div>
          <div class="value">{{ magasinsCount }}</div>
          <p>Choisir rapidement où faire vos courses.</p>
        </a>
      </section>

      <section class="section-card">
        <div class="section-head">
          <div>
            <h3>Dernières listes</h3>
            <p>Une vue rapide sur vos courses récentes.</p>
          </div>
          <a routerLink="/listes">Ouvrir mes listes</a>
        </div>

        <div *ngIf="loadingRecent" class="loading-state">Chargement de vos listes...</div>

        <div class="recent-grid" *ngIf="!loadingRecent && recentListes.length; else emptyState">
          <article class="recent-item" *ngFor="let liste of recentListes">
            <div class="recent-top">
              <strong>{{ liste.titre }}</strong>
              <span class="statut-badge" [class.planifie]="liste.statut === 'planifie'" [class.en_cours]="liste.statut === 'en_cours'" [class.termine]="liste.statut === 'termine'">{{ liste.statut }}</span>
            </div>
            <p>{{ liste.type }} &bull; {{ liste.cout_total | number:'1.0-2' }} DT &bull; {{ liste.produits.length }} produits</p>
          </article>
        </div>

        <ng-template #emptyState>
          <div class="empty-state" *ngIf="!loadingRecent">
            <strong>Aucune liste pour le moment.</strong>
            <p>Créez votre première course pour commencer à organiser vos achats.</p>
            <a class="primary-btn" routerLink="/listes">Créer une course</a>
          </div>
        </ng-template>
      </section>
    </main>
  `,
  styles: [`
    .dashboard { padding: 24px; display: grid; gap: 18px; max-width: 1180px; margin: 0 auto; }
    .hero {
      display: grid;
      grid-template-columns: 1.6fr 0.9fr;
      gap: 16px;
      padding: 24px;
      border-radius: var(--radius-xl);
      background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%);
      color: #fff;
      box-shadow: var(--shadow-xl);
    }
    .eyebrow { text-transform: uppercase; letter-spacing: 0.14em; font-size: 0.75rem; color: #c7d2fe; margin: 0 0 10px; }
    .hero h2 { margin: 0; font-size: clamp(1.8rem, 3vw, 3rem); line-height: 1.05; max-width: 12ch; }
    .sub { margin: 12px 0 0; color: rgba(255,255,255,0.85); max-width: 60ch; }
    .hero-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; }
    .primary-btn, .ghost-btn, .section-head a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      text-decoration: none;
      font-weight: 700;
      padding: 11px 16px;
      border: 1px solid transparent;
    }
    .primary-btn { background: #f8fafc; color: #0f172a; }
    .ghost-btn { color: #fff; border-color: rgba(255,255,255,0.24); background: rgba(255,255,255,0.08); }
    .hero-panel {
      display: grid;
      gap: 12px;
      align-content: center;
      padding: 18px;
      border-radius: 18px;
      background: rgba(255,255,255,0.1);
      backdrop-filter: blur(10px);
    }
    .panel-kpi { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 14px 16px; border-radius: 14px; background: rgba(15, 23, 42, 0.22); }
    .panel-kpi span { color: #cbd5e1; }
    .panel-kpi strong { font-size: 1.4rem; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }
    .card, .section-card {
      background: rgba(255,255,255,0.96);
      border: 1px solid #e5eef8;
      border-radius: 20px;
      box-shadow: var(--shadow-lg);
    }
    .card { display: block; padding: 18px; text-decoration: none; color: inherit; transition: transform 0.15s, box-shadow 0.15s; }
    .card:hover { transform: translateY(-2px); box-shadow: var(--shadow-xl); }
    .card:active { transform: translateY(0); }
    .card.accent { background: linear-gradient(180deg, #eff6ff 0%, #ffffff 100%); }
    .label { font-size: 0.85rem; color: var(--color-text-secondary); }
    .value { font-size: 1.9rem; font-weight: 800; margin-top: 6px; color: var(--color-text); }
    .card p { margin: 8px 0 0; color: #475569; line-height: 1.4; }
    .section-card { padding: 18px; }
    .section-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
    .section-head h3 { margin: 0; font-size: 1.1rem; }
    .section-head p { margin: 4px 0 0; color: var(--color-text-secondary); }
    .section-head a { background: var(--color-text); color: #fff; }
    .recent-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .recent-item { border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 14px; background: #fff; }
    .recent-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .statut-badge { padding: 4px 8px; border-radius: 999px; font-size: 0.8rem; }
    .statut-badge.planifie { background: #e0f2fe; color: #0369a1; }
    .statut-badge.en_cours { background: #fef3c7; color: #92400e; }
    .statut-badge.termine { background: #d1fae5; color: #065f46; }
    .recent-item p { margin: 8px 0 0; color: var(--color-text-secondary); }
    .loading-state { text-align: center; padding: 20px; color: var(--color-text-secondary); }
    .empty-state { border: 1px dashed #cbd5e1; border-radius: var(--radius-lg); padding: 22px; text-align: center; background: #f8fafc; display: grid; gap: 8px; justify-items: center; }
    @media (max-width: 900px) {
      .hero { grid-template-columns: 1fr; }
      .dashboard { padding: 16px; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private listeService = inject(ListeService);
  private produitService = inject(ProduitService);
  private utilisateurService = inject(UtilisateurService);
  private categorieService = inject(CategorieService);
  private magasinService = inject(MagasinService);

  listesCount = 0;
  produitsCount = 0;
  utilisateursCount = 0;
  categoriesCount = 0;
  magasinsCount = 0;
  totalCost = 0;
  loadingRecent = true;
  recentListes: Array<{ titre: string; statut: string; type: string; cout_total: number; produits: Array<unknown> }> = [];

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get greeting(): string {
    const user = this.authService.currentUser$.value;
    return user?.prenom ? `Bonjour ${user.prenom}.` : "Connectez-vous pour retrouver vos courses privées.";
  }

  ngOnInit(): void {
    this.listeService.getListes().subscribe({
      next: (v) => {
        this.listesCount = v?.length || 0;
        this.totalCost = (v || []).reduce((sum, item) => sum + (Number(item.cout_total) || 0), 0);
        this.recentListes = [...(v || [])]
          .sort((a, b) => String(b.date_creation || "").localeCompare(String(a.date_creation || "")))
          .slice(0, 3)
          .map((item) => ({
            titre: item.titre,
            statut: item.statut,
            type: item.type,
            cout_total: item.cout_total,
            produits: item.produits || []
          }));
        this.loadingRecent = false;
      },
      error: () => { this.loadingRecent = false; }
    });
    this.produitService.getProduits().subscribe({ next: (v) => (this.produitsCount = v?.length || 0) });
    this.utilisateurService.getUtilisateurs().subscribe({ next: (v) => (this.utilisateursCount = v?.length || 0) });
    this.categorieService.getCategories().subscribe({ next: (v) => (this.categoriesCount = v?.length || 0) });
    this.magasinService.getMagasins().subscribe({ next: (v) => (this.magasinsCount = v?.length || 0) });
  }

  get isAdmin(): boolean {
    return this.authService.currentUser$.value?.role === 'admin' || this.authService.isAdmin();
  }
}
