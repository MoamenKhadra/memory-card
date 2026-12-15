import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, retry, shareReplay, switchMap, take } from 'rxjs';
import { environment } from '../../environments/environment';
import { IPokemon } from '../models/ipokemon';
import { IPokemonListResponse } from '../models/ipokemon-list-response';

const FALLBACK_API_URL = 'https://pokeapi.co/api/v2/pokemon';

/** `environment.ts` is generated before builds; tolerate the empty committed placeholder. */
function resolveApiUrl(): string {
  const configured = (environment as { apiUrl?: string }).apiUrl;
  return configured && configured !== 'undefined' ? configured : FALLBACK_API_URL;
}

@Injectable({
  providedIn: 'root',
})
export class PokeApiService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, Observable<IPokemon[]>>();
  private readonly apiUrl = resolveApiUrl();

  getPokemonsList(limit = 8, offset = 0): Observable<IPokemonListResponse> {
    return this.http.get<IPokemonListResponse>(`${this.apiUrl}?limit=${limit}&offset=${offset}`);
  }

  getPokemonDetails(url: string): Observable<IPokemon> {
    return this.http.get<IPokemon>(url);
  }

  getPokemons(limit = 8, offset = 0): Observable<IPokemon[]> {
    const key = `${limit}:${offset}`;
    const cached = this.cache.get(key);
    if (cached) return cached;

    const request$ = this.getPokemonsList(limit, offset).pipe(
      map((response) => response.results.map((result) => result.url)),
      switchMap((urls) => forkJoin(urls.map((url) => this.getPokemonDetails(url)))),
      retry({ count: 1, delay: 400 }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    this.cache.set(key, request$);
    return request$;
  }

  /** Warms the cache for the next level without blocking the UI. */
  prefetch(limit: number, offset: number): void {
    this.getPokemons(limit, offset)
      .pipe(take(1))
      .subscribe({ error: () => undefined });
  }
}
