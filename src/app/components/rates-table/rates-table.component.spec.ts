import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RatesTableComponent } from './rates-table.component';
import { ExchangeRateService } from '../../services/exchange-rate.service';
import { BehaviorSubject } from 'rxjs';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('RatesTableComponent', () => {
  let component: RatesTableComponent;
  let fixture: ComponentFixture<RatesTableComponent>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('ExchangeRateService', ['getCurrencies']);
    Object.defineProperty(spy, 'rates$', { value: new BehaviorSubject({ base_code: 'USD', conversion_rates: { USD: 1, EUR: 0.9 } }) });

    await TestBed.configureTestingModule({
      imports: [RatesTableComponent, NoopAnimationsModule],
      providers: [
        { provide: ExchangeRateService, useValue: spy }
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RatesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should receive rates data', (done) => {
    component.rates$.subscribe(rates => {
      expect(rates.length).toBe(2);
      expect(rates[1].code).toBe('EUR');
      expect(rates[1].rate).toBe(0.9);
      done();
    });
  });

  it('should return correct severity', () => {
    expect(component.getSeverity(0.01)).toBe('success');
    expect(component.getSeverity(-0.01)).toBe('danger');
  });
});
