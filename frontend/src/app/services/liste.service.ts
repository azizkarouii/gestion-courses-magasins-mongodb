import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { Liste } from "../models/liste.model";
import { API_BASE_URL } from "./api.config";
import { AuthService } from "./auth.service";

import { HttpHeaders } from "@angular/common/http";

@Injectable({ providedIn: "root" })
export class ListeService {
  private readonly baseUrl = `${API_BASE_URL}/listes`;

  constructor(private readonly http: HttpClient) {}

  private authHeaders(): { headers?: HttpHeaders } {
    const token = localStorage.getItem("gc_token");
    if (!token) return {};
    return { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) };
  }

  getListes(): Observable<Liste[]> {
    return this.http.get<Liste[]>(this.baseUrl, this.authHeaders());
  }

  getListeById(id: string): Observable<Liste> {
    return this.http.get<Liste>(`${this.baseUrl}/${id}`, this.authHeaders());
  }

  createListe(payload: Liste): Observable<Liste> {
    return this.http.post<Liste>(this.baseUrl, payload, this.authHeaders());
  }

  updateListe(id: string, payload: Partial<Liste>): Observable<Liste> {
    return this.http.put<Liste>(`${this.baseUrl}/${id}`, payload, this.authHeaders());
  }

  deleteListe(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`, this.authHeaders());
  }
}
