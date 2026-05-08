import { StatutListe, TypeListe } from "./types";
import { Magasin } from "./magasin.model";

export interface LigneCommande {
  nom: string;
  quantite: number;
  unite?: string;
  prix_unitaire: number;
  categorie?: string;
  achete: boolean;
  urgent: boolean;
}

export interface Liste {
  _id?: string;
  titre: string;
  type: TypeListe;
  utilisateur_id: string;
  magasin_id?: string | Magasin | null;
  date_creation?: string;
  date_debut?: string;
  date_fin?: string;
  date_cible?: string;
  statut: StatutListe;
  cout_total: number;
  produits: LigneCommande[];
}
