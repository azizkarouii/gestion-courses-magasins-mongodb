import { Routes } from "@angular/router";
import { ListesPageComponent } from "./pages/listes-page.component";
import { ProduitsPageComponent } from "./pages/produits-page.component";
import { UtilisateursPageComponent } from "./pages/utilisateurs-page.component";
import { CategoriesPageComponent } from "./pages/categories-page.component";
import { MagasinsPageComponent } from "./pages/magasins-page.component";
import { DashboardComponent } from "./dashboard.component";
import { LoginPageComponent } from "./pages/login-page.component";
import { RegisterPageComponent } from "./pages/register-page.component";
import { authGuard } from "./guards/auth.guard";
import { adminGuard } from "./guards/admin.guard";

export const routes: Routes = [
  { path: "", component: DashboardComponent },
  { path: "login", component: LoginPageComponent },
  { path: "register", component: RegisterPageComponent },
  { path: "listes", component: ListesPageComponent, canActivate: [authGuard] },
  { path: "produits", component: ProduitsPageComponent, canActivate: [authGuard, adminGuard] },
  { path: "utilisateurs", component: UtilisateursPageComponent, canActivate: [authGuard, adminGuard] },
  { path: "categories", component: CategoriesPageComponent, canActivate: [authGuard, adminGuard] },
  { path: "magasins", component: MagasinsPageComponent, canActivate: [authGuard, adminGuard] },
  { path: "**", redirectTo: "" }
];
