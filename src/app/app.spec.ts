import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MessageService } from 'primeng/api';
import { App } from './app';

import { ExchangeRateService } from './services/exchange-rate.service';
import { of } from 'rxjs';

describe('App', () => {
  beforeEach(async () => {
    const exchangeRateServiceMock = {
      isOnline$: of(true),
      currencies$: of([]),
      rates$: of({ conversion_rates: { USD: 1, MYR: 4 } }),
      lastUpdated$: of(new Date()),
      getLatestRates: () => of({}),
      getCurrencies: () => of([]),
      getHistoricalData: () => of({ labels: [], datasets: [] }),
      startLiveUpdates: () => of({}),
      cacheAge: () => 'Just updated'
    };

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, App],
      providers: [
        { provide: ExchangeRateService, useValue: exchangeRateServiceMock },
        MessageService
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render correctly', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled).toBeTruthy();
  });
});
