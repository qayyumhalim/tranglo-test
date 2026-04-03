import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExchangeRateService } from '../../services/exchange-rate.service';
import { Currency } from '../../models/exchange-rate.model';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { first } from 'rxjs';

@Component({
  selector: 'app-converter',
  standalone: true,
  imports: [CommonModule, FormsModule, InputNumberModule, SelectModule, ButtonModule, TooltipModule],
  templateUrl: './converter.component.html'
})
export class ConverterComponent implements OnInit {
  amount: number = 1;
  fromCurrency: string = 'USD';
  toCurrency: string = 'MYR';
  result: number | null = null;
  currencies: Currency[] = [];

  constructor(private exchangeRateService: ExchangeRateService) { }

  ngOnInit(): void {
    this.exchangeRateService.getCurrencies().subscribe(list => {
      this.currencies = list;
    });

    this.exchangeRateService.currencies$.subscribe(list => {
      if (list.length) this.currencies = list;
    });

    this.exchangeRateService.rates$.pipe(first(r => !!r)).subscribe(() => {
      this.convert();
    });
  }

  convert(): void {
    this.exchangeRateService.rates$.pipe(first(r => !!r)).subscribe(rates => {
      if (rates) {
        const fromRate = rates.conversion_rates[this.fromCurrency];
        const toRate = rates.conversion_rates[this.toCurrency];
        if (fromRate && toRate) {
          this.result = (this.amount / fromRate) * toRate;
        }
      }
    });
  }

  swapCurrencies(): void {
    [this.fromCurrency, this.toCurrency] = [this.toCurrency, this.fromCurrency];
    this.convert();
  }
}
