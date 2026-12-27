import { Component } from '@angular/core';
import { Holdings } from './holdings/holdings';
import { SymbolList } from './symbols/symbol-list';
import { Uploads } from './uploads/uploads';
import { Dividends } from './dividends/dividends';
import { Notes } from './notes/notes';

type TabKey = 'accounts' | 'symbols' | 'uploads' | 'dividends' | 'notes';

interface Tab {
  id: string;
  key: TabKey;
  title: string;
}

@Component({
  selector: 'app-root',
  imports: [Holdings, SymbolList, Uploads, Dividends, Notes],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  tabs: Tab[] = [{ id: 'tab-accounts', key: 'accounts', title: 'Holdings' }];
  activeId = 'tab-accounts';

  openTab(key: TabKey): void {
    const existing = this.tabs.find((tab) => tab.key === key);
    if (existing) {
      this.activeId = existing.id;
      return;
    }

    const titles: Record<TabKey, string> = {
      accounts: 'Holdings',
      symbols: 'Symbols',
      uploads: 'Uploads',
      dividends: 'Dividends',
      notes: 'Notes',
    };
    const id = `tab-${key}-${Date.now()}`;
    this.tabs = [...this.tabs, { id, key, title: titles[key] }];
    this.activeId = id;
  }

  closeTab(id: string): void {
    if (this.tabs.length === 1) return;
    const index = this.tabs.findIndex((tab) => tab.id === id);
    this.tabs = this.tabs.filter((tab) => tab.id !== id);
    if (this.activeId === id) {
      this.activeId = (this.tabs[index - 1] || this.tabs[0]).id;
    }
  }

  get activeTab(): Tab {
    return this.tabs.find((tab) => tab.id === this.activeId) || this.tabs[0];
  }
}
