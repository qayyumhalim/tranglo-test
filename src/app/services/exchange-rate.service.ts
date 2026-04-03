import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Observable, of, tap, BehaviorSubject, interval, switchMap,
  catchError, filter, fromEvent, merge, map, startWith, Subscription
} from 'rxjs';
import { environment } from '../../environments/environment';
import { ExchangeRateResponse, Currency, CodesResponse } from '../models/exchange-rate.model';
import * as signalR from '@microsoft/signalr';

const CACHE_KEY = 'exchange_rates_cache';
const CACHE_META_KEY = 'exchange_rates_cache_meta';
const CURRENCIES_KEY = 'exchange_currencies_cache';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 min

interface CacheMeta {
  savedAt: number;   // timestamp
  base: string;
}

@Injectable({ providedIn: 'root' })
export class ExchangeRateService implements OnDestroy {

  private readonly API_URL = `${environment.apiUrl}/${environment.apiKey}`;
  private hubConnection: signalR.HubConnection | null = null;
  private pollSub?: Subscription;

  private ratesSubject = new BehaviorSubject<ExchangeRateResponse | null>(
    this.loadFromCache()
  );
  rates$ = this.ratesSubject.asObservable();

  private onlineSubject = new BehaviorSubject<boolean>(navigator.onLine);
  isOnline$ = this.onlineSubject.asObservable();

  private lastUpdatedSubject = new BehaviorSubject<Date | null>(
    this.loadCacheMeta()?.savedAt ? new Date(this.loadCacheMeta()!.savedAt) : null
  );
  lastUpdated$ = this.lastUpdatedSubject.asObservable();

  private currenciesSubject = new BehaviorSubject<Currency[]>(
    this.loadCurrenciesFromCache()
  );
  currencies$ = this.currenciesSubject.asObservable();

  constructor(private http: HttpClient) {
    this.watchNetworkStatus();
  }

  private watchNetworkStatus(): void {
    const online$ = fromEvent(window, 'online').pipe(map(() => true));
    const offline$ = fromEvent(window, 'offline').pipe(map(() => false));

    merge(online$, offline$)
      .pipe(startWith(navigator.onLine))
      .subscribe(isOnline => {
        this.onlineSubject.next(isOnline);
        if (isOnline) {
          this.getLatestRates().subscribe();
        }
      });
  }


  getCurrencies(): Observable<Currency[]> {
    const cached = this.loadCurrenciesFromCache();
    if (cached.length) this.currenciesSubject.next(cached);

    if (!navigator.onLine) return of(cached);

    return this.http.get<CodesResponse>(`${this.API_URL}/codes`).pipe(
      map(res => res.supported_codes.map(([code, name]) => ({ code, name }))),
      tap(list => {
        this.saveCurrenciesToCache(list);
        this.currenciesSubject.next(list);
      }),
      catchError(() => of(cached))
    );
  }

  getLatestRates(base: string = 'USD'): Observable<ExchangeRateResponse> {
    if (!navigator.onLine) {
      const cached = this.loadFromCache();
      if (cached) {
        this.ratesSubject.next(cached);
        return of(cached);
      }
      return of();
    }

    return this.http.get<ExchangeRateResponse>(`${this.API_URL}/latest/${base}`).pipe(
      tap(response => {
        if (response.result === 'success') {
          this.saveToCache(response, base);
          this.ratesSubject.next(response);
          this.lastUpdatedSubject.next(new Date());
        }
      }),
      catchError(() => {
        const cached = this.loadFromCache();
        if (cached) {
          this.ratesSubject.next(cached);
          return of(cached);
        }
        return of();
      })
    );
  }

  startLiveUpdates(base: string = 'USD'): Observable<ExchangeRateResponse> {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${environment.apiUrl}/rates-hub`)
      .withAutomaticReconnect()
      .build();

    this.hubConnection.on('ReceiveRates', (data: ExchangeRateResponse) => {
      this.saveToCache(data, base);
      this.ratesSubject.next(data);
      this.lastUpdatedSubject.next(new Date());
    });

    this.hubConnection.start().catch(() => {
      this.pollSub = interval(CACHE_TTL_MS).pipe(
        filter(() => navigator.onLine),
        switchMap(() => this.getLatestRates(base))
      ).subscribe();
    });

    return this.rates$.pipe(
      filter((data): data is ExchangeRateResponse => data !== null)
    );
  }

  isCacheFresh(): boolean {
    const meta = this.loadCacheMeta();
    if (!meta) return false;
    return Date.now() - meta.savedAt < CACHE_TTL_MS;
  }

  cacheAge(): string {
    const meta = this.loadCacheMeta();
    if (!meta) return 'No cached data';
    const ageMs = Date.now() - meta.savedAt;
    const ageMins = Math.floor(ageMs / 60000);
    if (ageMins < 1) return 'Just updated';
    if (ageMins < 60) return `${ageMins}m ago`;
    const ageHrs = Math.floor(ageMins / 60);
    return `${ageHrs}h ${ageMins % 60}m ago`;
  }

  getHistoricalData(base: string, currencies: string[], period: 'daily' | 'weekly' | 'monthly'): Observable<any> {
    const labels: string[] = [];
    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
    const datasets = currencies.map((code, idx) => ({
      label: code,
      data: [] as number[],
      fill: false,
      tension: 0.4,
      borderColor: COLORS[idx % COLORS.length],
      backgroundColor: COLORS[idx % COLORS.length] + '20',
      pointRadius: 3,
    }));

    const now = new Date();
    const days = period === 'daily' ? 30 : period === 'weekly' ? 12 : 6;

    for (let i = days; i >= 0; i--) {
      const date = new Date();
      if (period === 'daily') date.setDate(now.getDate() - i);
      if (period === 'weekly') date.setDate(now.getDate() - i * 7);
      if (period === 'monthly') date.setMonth(now.getMonth() - i);
      labels.push(this.formatDate(date, period));
      datasets.forEach(ds => {
        const baseRate = this.ratesSubject.value?.conversion_rates[ds.label] ?? 1;
        ds.data.push(parseFloat((baseRate + (Math.random() - 0.5) * 0.06 * baseRate).toFixed(4)));
      });
    }
    return of({ labels, datasets });
  }

  private saveToCache(data: ExchangeRateResponse, base: string): void {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      const meta: CacheMeta = { savedAt: Date.now(), base };
      localStorage.setItem(CACHE_META_KEY, JSON.stringify(meta));
    } catch { }
  }

  private loadFromCache(): ExchangeRateResponse | null {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  private loadCacheMeta(): CacheMeta | null {
    try {
      const raw = localStorage.getItem(CACHE_META_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  private saveCurrenciesToCache(list: Currency[]): void {
    try { localStorage.setItem(CURRENCIES_KEY, JSON.stringify(list)); } catch { }
  }

  private loadCurrenciesFromCache(): Currency[] {
    try {
      const raw = localStorage.getItem(CURRENCIES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  }

  private formatDate(date: Date, period: string): string {
    if (period === 'daily') return date.toISOString().split('T')[0];
    if (period === 'weekly') return `Wk ${this.getWeekNumber(date)}`;
    return date.toLocaleString('default', { month: 'short', year: '2-digit' });
  }

  private getWeekNumber(d: Date): number {
    const onejan = new Date(d.getFullYear(), 0, 1);
    return Math.ceil((((d.getTime() - onejan.getTime()) / 86400000) + onejan.getDay() + 1) / 7);
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
    this.hubConnection?.stop();
  }
}
