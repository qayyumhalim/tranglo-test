import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConverterComponent } from './converter.component';
import { ExchangeRateService } from '../../services/exchange-rate.service';
import { of, BehaviorSubject } from 'rxjs';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ConverterComponent', () => {
  let component: ConverterComponent;
  let fixture: ComponentFixture<ConverterComponent>;
  let exchangeRateServiceSpy: jasmine.SpyObj<ExchangeRateService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('ExchangeRateService', ['getCurrencies']);
    // Setup mock properties
    Object.defineProperty(spy, 'currencies$', { value: new BehaviorSubject([{ code: 'USD', name: 'US Dollar', symbol: '$' }]) });
    Object.defineProperty(spy, 'rates$', { value: new BehaviorSubject({ conversion_rates: { USD: 1, MYR: 4.5 } }) });
    spy.getCurrencies.and.returnValue(of([{ code: 'USD', name: 'US Dollar', symbol: '$' }]));

    await TestBed.configureTestingModule({
      imports: [ConverterComponent, NoopAnimationsModule],
      providers: [
        { provide: ExchangeRateService, useValue: spy }
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ConverterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should convert correctly', () => {
    component.amount = 10;
    component.fromCurrency = 'USD';
    component.toCurrency = 'MYR';
    component.convert();
    expect(component.result).toEqual(45);
  });

  it('should swap currencies', () => {
    component.fromCurrency = 'USD';
    component.toCurrency = 'MYR';
    component.amount = 10;
    component.swapCurrencies();
    expect(component.fromCurrency).toBe('MYR');
    expect(component.toCurrency).toBe('USD');
  });
});
