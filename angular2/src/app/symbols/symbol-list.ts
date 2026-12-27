import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SymbolItem } from '../../types/SymbolItem';
import { SymbolDividendsResponse } from '../../types/DividendItem';
import { fetchSymbols, updateSymbol } from '../../services/symbolService';
import { fetchDividendsBySymbol } from '../../services/dividendsService';

@Component({
  selector: 'app-symbol-list',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './symbol-list.html',
  styleUrl: './symbol-list.css',
})
export class SymbolList implements OnInit {
  symbols: SymbolItem[] = [];
  loading = true;
  error: string | null = null;
  selected: SymbolItem | null = null;
  edited: SymbolItem | null = null;
  saving = false;
  saveError: string | null = null;
  detailsView: 'details' | 'dividends' = 'details';
  dividends: SymbolDividendsResponse | null = null;
  dividendsLoading = false;
  dividendsError: string | null = null;

  async ngOnInit(): Promise<void> {
    await this.loadSymbols();
  }

  async loadSymbols(): Promise<void> {
    this.loading = true;
    try {
      this.symbols = await fetchSymbols();
      this.error = null;
    } catch (err) {
      this.error = err instanceof Error ? err.message : 'Failed to load symbols';
    } finally {
      this.loading = false;
    }
  }

  get current(): SymbolItem | null {
    return this.edited || this.selected;
  }

  get hasChanges(): boolean {
    return !!this.selected && !!this.edited && JSON.stringify(this.edited) !== JSON.stringify(this.selected);
  }

  openDetails(symbol: SymbolItem): void {
    this.selected = symbol;
    this.edited = null;
    this.detailsView = 'details';
  }

  setField(field: keyof SymbolItem, event: Event): void {
    if (!this.current) return;
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    let value: string | number | null = target.value || null;
    if (field === 'last_price') value = target.value ? Number(target.value) : null;
    this.edited = { ...(this.edited || this.selected)!, [field]: value };
  }

  async save(): Promise<void> {
    if (!this.hasChanges || !this.edited || !this.selected) return;
    this.saving = true;
    this.saveError = null;
    try {
      await updateSymbol(this.selected.name, this.edited);
      this.symbols = this.symbols.map((symbol) => symbol.name === this.edited!.name ? this.edited! : symbol);
      this.selected = null;
      this.edited = null;
    } catch (err) {
      this.saveError = err instanceof Error ? err.message : 'Failed to save symbol';
    } finally {
      this.saving = false;
    }
  }

  backToList(): void {
    this.selected = null;
    this.edited = null;
    this.detailsView = 'details';
  }

  async showDividends(): Promise<void> {
    if (!this.selected) return;
    this.detailsView = 'dividends';
    this.dividendsLoading = true;
    this.dividendsError = null;
    try {
      this.dividends = await fetchDividendsBySymbol(this.selected.name);
    } catch (err) {
      this.dividends = null;
      this.dividendsError = err instanceof Error ? err.message : 'Failed to load dividends';
    } finally {
      this.dividendsLoading = false;
    }
  }

  formatMetric(value: number | null | undefined): string {
    return value == null ? '-' : value.toFixed(2);
  }
}
