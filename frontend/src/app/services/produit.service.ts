import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { Produit } from "../models/produit.model";
import { API_BASE_URL } from "./api.config";

@Injectable({ providedIn: "root" })
export class ProduitService {
  private readonly baseUrl = `${API_BASE_URL}/produits`;

  constructor(private readonly http: HttpClient) {}

  getProduits(): Observable<Produit[]> {
    return this.http.get<Produit[]>(this.baseUrl);
  }

  getProduitsByMagasin(magasinId: string): Observable<Produit[]> {
    return this.http.get<Produit[]>(`${this.baseUrl}/magasin/${magasinId}`);
  }

  getProduitById(id: string): Observable<Produit> {
    return this.http.get<Produit>(`${this.baseUrl}/${id}`);
  }

  createProduit(payload: Produit): Observable<Produit> {
    return this.http.post<Produit>(this.baseUrl, payload);
  }

  updateProduit(id: string, payload: Partial<Produit>): Observable<Produit> {
    return this.http.put<Produit>(`${this.baseUrl}/${id}`, payload);
  }

  deleteProduit(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`);
  }
}
