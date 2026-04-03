import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ExchangeRateService } from './exchange-rate.service';
import { environment } from '../../environments/environment';

describe('ExchangeRateService', () => {
  let service: ExchangeRateService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ExchangeRateService]
    });
    service = TestBed.inject(ExchangeRateService);
    httpMock = TestBed.inject(HttpTestingController);

    // Mock localStorage
    spyOn(localStorage, 'getItem').and.callFake((key: string) => {
      if (key === 'exchange_currencies_cache') return JSON.stringify([]);
      return null;
    });
    spyOn(localStorage, 'setItem').and.stub();

    // The service constructor triggers an immediate call to getLatestRates when online
    const initReq = httpMock.expectOne(`${environment.apiUrl}/${environment.apiKey}/latest/USD`);
    initReq.flush({ result: 'success', base_code: 'USD', conversion_rates: { USD: 1 } });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch currency codes', (done) => {
    const mockCodes = {
      supported_codes: [['USD', 'United States Dollar'], ['EUR', 'Euro']]
    };

    service.getCurrencies().subscribe(currencies => {
      expect(currencies.length).toBe(2);
      expect(currencies[0].code).toBe('USD');
      done();
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/${environment.apiKey}/codes`);
    expect(req.request.method).toBe('GET');
    req.flush(mockCodes);
  });

  it('should fetch latest rates', (done) => {
    const mockRates = {
      result: 'success',
      base_code: 'USD',
      conversion_rates: { USD: 1, EUR: 0.85 }
    };

    service.getLatestRates('USD').subscribe(rates => {
      expect(rates.result).toBe('success');
      expect(rates.conversion_rates['EUR']).toBe(0.85);
      done();
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/${environment.apiKey}/latest/USD`);
    expect(req.request.method).toBe('GET');
    req.flush(mockRates);
  });
});
