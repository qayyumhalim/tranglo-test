import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExchangeRateService } from '../../services/exchange-rate.service';
import { ChartModule } from 'primeng/chart';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectButtonModule } from 'primeng/selectbutton';
import { first } from 'rxjs';

@Component({
  selector: 'app-historical-trends',
  standalone: true,
  imports: [CommonModule, FormsModule, ChartModule, MultiSelectModule, SelectButtonModule],
  templateUrl: './historical-trends.component.html'
})
export class HistoricalTrendsComponent implements OnInit {
  chartData: any;
  chartOptions: any;
  
  selectedCurrencies: string[] = ['EUR', 'GBP', 'JPY'];
  currencies: any[] = [];
  
  aggregation: 'daily' | 'weekly' | 'monthly' = 'daily';
  aggregationOptions = [
    { label: 'Daily', value: 'daily' },
    { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' }
  ];

  constructor(private exchangeRateService: ExchangeRateService) {}

  ngOnInit(): void {
    this.exchangeRateService.rates$.pipe(first(r => !!r)).subscribe(rates => {
      if (rates) {
        this.currencies = Object.keys(rates.conversion_rates).map(code => ({ label: code, value: code }));
        this.updateChart();
      }
    });

    this.chartOptions = {
      plugins: {
        legend: {
          labels: {
            color: '#495057'
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: '#495057'
          },
          grid: {
            color: '#ebedef'
          }
        },
        y: {
          ticks: {
            color: '#495057'
          },
          grid: {
            color: '#ebedef'
          }
        }
      }
    };
  }

  updateChart(): void {
    if (this.selectedCurrencies.length > 3) {
      this.selectedCurrencies = this.selectedCurrencies.slice(0, 3);
    }
    
    this.exchangeRateService.getHistoricalData('USD', this.selectedCurrencies, this.aggregation)
      .subscribe(data => {
        this.chartData = data;
      });
  }
}
