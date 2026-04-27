import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ENVIRONMENT } from '../../environments/environment';

/**
 * Servicio centralizado para consumo de APIs REST.
 * Encapsula HttpClient con tipado genérico estricto.
 * Las URLs se construyen a partir de las variables de entorno
 * inyectadas mediante el InjectionToken ENVIRONMENT.
 *
 * Valida: Requerimientos 2.1, 2.7, 2.8
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(ENVIRONMENT).apiBaseUrl;

  /**
   * Realiza una petición HTTP GET con tipado genérico.
   * @param path Ruta relativa al API (e.g. '/cartera/polizas')
   * @param params Parámetros de query opcionales
   * @returns Observable con la respuesta tipada
   */
  get<T>(path: string, params?: HttpParams): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}${path}`, { params });
  }

  /**
   * Realiza una petición HTTP POST con tipado genérico.
   * @param path Ruta relativa al API
   * @param body Cuerpo de la petición
   * @returns Observable con la respuesta tipada
   */
  post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${path}`, body);
  }

  /**
   * Realiza una petición HTTP PUT con tipado genérico.
   * @param path Ruta relativa al API
   * @param body Cuerpo de la petición
   * @returns Observable con la respuesta tipada
   */
  put<T>(path: string, body: unknown): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}${path}`, body);
  }

  /**
   * Realiza una petición HTTP DELETE con tipado genérico.
   * @param path Ruta relativa al API
   * @returns Observable con la respuesta tipada
   */
  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}${path}`);
  }
}
