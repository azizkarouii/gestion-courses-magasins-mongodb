import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { Utilisateur } from "../models/utilisateur.model";
import { API_BASE_URL } from "./api.config";

@Injectable({ providedIn: "root" })
export class UtilisateurService {
  private readonly baseUrl = `${API_BASE_URL}/utilisateurs`;

  constructor(private readonly http: HttpClient) {}

  getUtilisateurs(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(this.baseUrl);
  }

  getUtilisateurById(id: string): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${this.baseUrl}/${id}`);
  }
  // Note: create/update/delete operations removed from frontend service.
  // Administration actions should be performed by admin-only interfaces or directly on the API.
}
