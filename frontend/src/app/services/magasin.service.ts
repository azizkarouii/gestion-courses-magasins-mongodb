import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { Magasin } from "../models/magasin.model";
import { API_BASE_URL } from "./api.config";

@Injectable({ providedIn: "root" })
export class MagasinService {
  private readonly baseUrl = `${API_BASE_URL}/magasins`;

  constructor(private readonly http: HttpClient) {}

  getMagasins(): Observable<Magasin[]> {
    return this.http.get<Magasin[]>(this.baseUrl);
  }

  getMagasinById(id: string): Observable<Magasin> {
    return this.http.get<Magasin>(`${this.baseUrl}/${id}`);
  }
  // Note: create/update/delete operations removed from frontend service.
  // Administration actions should be performed by admin-only interfaces or directly on the API.
}