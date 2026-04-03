import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistoricalTrendsComponent } from './historical-trends.component';
import { ExchangeRateService } from '../../services/exchange-rate.service';
import { BehaviorSubject, of } from 'rxjs';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('HistoricalTrendsComponent', () => {
  let component: HistoricalTrendsComponent;
  let fixture: ComponentFixture<HistoricalTrendsComponent>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('ExchangeRateService', ['getHistoricalData']);
    Object.defineProperty(spy, 'rates$', { value: new BehaviorSubject({ conversion_rates: { USD: 1, EUR: 0.9, GBP: 0.8 } }) });
    spy.getHistoricalData.and.returnValue(of({ datasets: [], labels: [] }));

    await TestBed.configureTestingModule({
      imports: [HistoricalTrendsComponent, NoopAnimationsModule],
      providers: [
        { provide: ExchangeRateService, useValue: spy }
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HistoricalTrendsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize currencies correctly', () => {
    expect(component.currencies.length).toBe(3);
    expect(component.currencies[0].value).toBe('USD');
  });

  it('should fetch chart data on updateChart', () => {
    component.updateChart();
    expect(component.chartData).toBeDefined();
  });
});
