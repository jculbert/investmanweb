import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DividendItem } from '../../types/DividendItem';
import { fetchDividendsSummary } from '../../services/dividendsService';

@Component({
  selector: 'app-dividends',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './dividends.html',
  styleUrl: './dividends.css',
})
export class Dividends implements OnInit {
  startDate = '2025-10-01';
  endDate = '2025-12-31';
  dividends: DividendItem[] = [];
  loading = false;
  error: string | null = null;

  ngOnInit(): void {
    void this.load();
  }

  async load(): Promise<void> {
    const start = this.startDate.replace(/-/g, '');
    const end = this.endDate.replace(/-/g, '');
    if (!start || !end) {
      this.dividends = [];
      this.error = 'Select both start and end dates.';
      return;
    }
    this.loading = true;
    this.error = null;
    try {
      this.dividends = await fetchDividendsSummary(start, end);
    } catch (err) {
      this.error = err instanceof Error ? err.message : 'Failed to load dividends';
      this.dividends = [];
    } finally {
      this.loading = false;
    }
  }

  onStartChange(event: Event): void {
    this.startDate = (event.target as HTMLInputElement).value;
    const parts = this.startDate.split('-');
    if (parts.length >= 2) {
      const year = Number(parts[0]);
      const month = Number(parts[1]) - 1;
      const lastDay = new Date(year, month + 4, 0);
      this.endDate = `${lastDay.getFullYear()}-${String(lastDay.getMonth() + 1).padStart(2, '0')}-${String(lastDay.getDate()).padStart(2, '0')}`;
    }
    void this.load();
  }

  onEndChange(event: Event): void {
    this.endDate = (event.target as HTMLInputElement).value;
    void this.load();
  }

  get totals(): { total: number; ca: number; us: number } {
    return this.dividends.reduce((acc, row) => {
      const amount = row.amount ?? 0;
      acc.total += amount;
      if (row.us_amount != null) acc.us += row.us_amount;
      else acc.ca += amount;
      return acc;
    }, { total: 0, ca: 0, us: 0 });
  }

  formatAmount(value: number | null): string {
    return value == null ? '-' : value.toFixed(2);
  }
}
