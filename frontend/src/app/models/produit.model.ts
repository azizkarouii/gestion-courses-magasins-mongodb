import { Categorie } from "./categorie.model";
import { Magasin } from "./magasin.model";

export interface Produit {
  _id?: string;
  nom: string;
  categorie_id: string | Categorie;
  prix_moyen: number;
  unite?: string;
  marque?: string | null;
  disponible: boolean;
  magasins_ids: Array<string | Magasin>;
  categorie?: Categorie;
  magasins?: Magasin[];
}
