import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DashboardComponent } from './dashboard.component';
import { ExchangeRateService } from '../../services/exchange-rate.service';
import { MessageService } from 'primeng/api';
import { of } from 'rxjs';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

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
      imports: [HttpClientTestingModule, DashboardComponent],
      providers: [
        { provide: ExchangeRateService, useValue: exchangeRateServiceMock },
        MessageService
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle theme', () => {
    component.isDarkMode = true;
    component.toggleTheme();
    expect(document.documentElement.classList.contains('dark-theme')).toBeTrue();

    component.isDarkMode = false;
    component.toggleTheme();
    expect(document.documentElement.classList.contains('dark-theme')).toBeFalse();
  });
});
