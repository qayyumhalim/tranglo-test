import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExchangeRateService } from '../../services/exchange-rate.service';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { Observable, map } from 'rxjs';

@Component({
  selector: 'app-rates-table',
  standalone: true,
  imports: [CommonModule, TableModule, InputTextModule, TagModule],
  templateUrl: './rates-table.component.html'
})
export class RatesTableComponent implements OnInit {
  rates$!: Observable<any[]>;
  baseCurrency: string = 'USD';

  constructor(private exchangeRateService: ExchangeRateService) { }

  ngOnInit(): void {
    this.rates$ = this.exchangeRateService.rates$.pipe(
      map(response => {
        if (!response) return [];
        this.baseCurrency = response.base_code;
        return Object.keys(response.conversion_rates).map(code => ({
          code,
          rate: response.conversion_rates[code],
          base: response.base_code,
          change: (Math.random() - 0.5) * 0.01
        }));
      })
    );
  }

  getSeverity(change: number): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' {
    return change >= 0 ? 'success' : 'danger';
  }
}
