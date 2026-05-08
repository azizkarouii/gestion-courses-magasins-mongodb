export interface Utilisateur {
  _id?: string;
  nom: string;
  prenom: string;
  email: string;
  role?: string;
  telephone?: string;
  date_inscription?: string;
  actif: boolean;
}
