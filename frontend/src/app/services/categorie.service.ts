import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { Categorie } from "../models/categorie.model";
import { API_BASE_URL } from "./api.config";

@Injectable({ providedIn: "root" })
export class CategorieService {
  private readonly baseUrl = `${API_BASE_URL}/categories`;

  constructor(private readonly http: HttpClient) {}

  getCategories(): Observable<Categorie[]> {
    return this.http.get<Categorie[]>(this.baseUrl);
  }

  getCategorieById(id: string): Observable<Categorie> {
    return this.http.get<Categorie>(`${this.baseUrl}/${id}`);
  }

  createCategorie(payload: Categorie): Observable<Categorie> {
    return this.http.post<Categorie>(this.baseUrl, payload);
  }

  updateCategorie(id: string, payload: Partial<Categorie>): Observable<Categorie> {
    return this.http.put<Categorie>(`${this.baseUrl}/${id}`, payload);
  }

  deleteCategorie(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`);
  }
}
