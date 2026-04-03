import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RatesTableComponent } from '../rates-table/rates-table.component';
import { ConverterComponent } from '../converter/converter.component';
import { HistoricalTrendsComponent } from '../historical-trends/historical-trends.component';
import { ExchangeRateService } from '../../services/exchange-rate.service';
import { Subscription, Observable } from 'rxjs';

// PrimeNG Modules
import { ToolbarModule } from 'primeng/toolbar';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RatesTableComponent,
    ConverterComponent,
    HistoricalTrendsComponent,
    ToolbarModule,
    ToggleButtonModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  isDarkMode = false;
  isOnline$!: Observable<boolean>;
  lastUpdated$!: Observable<Date | null>;

  private subs: Subscription[] = [];
  private wasOnline = true;

  constructor(
    private exchangeRateService: ExchangeRateService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
    this.isOnline$ = this.exchangeRateService.isOnline$;
    this.lastUpdated$ = this.exchangeRateService.lastUpdated$;

    this.exchangeRateService.getLatestRates().subscribe();

    this.subs.push(
      this.exchangeRateService.startLiveUpdates().subscribe()
    );

    this.subs.push(
      this.exchangeRateService.isOnline$.subscribe(isOnline => {
        if (this.wasOnline && !isOnline) {
          this.messageService.add({
            severity: 'warn',
            summary: 'You are offline',
            detail: 'Displaying cached exchange rates.',
            sticky: true,
            key: 'offline'
          });
        }
        if (!this.wasOnline && isOnline) {
          this.messageService.clear('offline');
          this.messageService.add({
            severity: 'success',
            summary: 'Back online',
            detail: 'Refreshing rates from the server...',
            life: 4000
          });
        }
        this.wasOnline = isOnline;
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  getCacheAge(): string {
    return this.exchangeRateService.cacheAge();
  }

  toggleTheme(): void {
    const html = document.documentElement;
    if (this.isDarkMode) {
      html.classList.add('dark-theme');
    } else {
      html.classList.remove('dark-theme');
    }
  }
}
