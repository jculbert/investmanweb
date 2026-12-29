import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccountsOverview } from './accounts-overview';
import { SelectedAccount } from './selected-account';
import { Account } from '../../types/Account';
import { HoldingItem } from '../../types/HoldingItem';
import { TransactionItem } from '../../types/TransactionItem';
import { fetchAccounts } from '../../services/holdingsService';
import { fetchHoldingsByAccount } from '../../services/holdingsDetailService';
import { fetchTransactionsByAccountAndSymbol, updateTransaction, createTransaction, deleteTransaction } from '../../services/transactionsService';

@Component({
  selector: 'app-holdings',
  standalone: true,
  imports: [FormsModule, AccountsOverview, SelectedAccount],
  templateUrl: './holdings.html',
  styleUrl: './holdings.css',
})
export class Holdings implements OnInit {
  accounts: Account[] = [];
  groupedAccounts: Record<string, Account[]> = {};
  selectedAccount: Account | null = null;
  holdings: HoldingItem[] = [];
  allHoldings: HoldingItem[] = [];
  hideZeroAmount = true;
  showAllHoldings = false;
  cameFromAllHoldings = false;
  viewingTransactions = false;
  transactionSymbol: string | null = null;
  transactions: TransactionItem[] = [];
  editingTransaction: TransactionItem | null = null;
  originalTransaction: TransactionItem | null = null;
  accountsLoading = false;
  accountsError: string | null = null;
  holdingsLoading = false;
  holdingsError: string | null = null;
  allHoldingsLoading = false;
  allHoldingsError: string | null = null;
  transactionsLoading = false;
  transactionsError: string | null = null;
  saveLoading = false;
  saveError: string | null = null;
  deletingId: number | null = null;
  deletingError: string | null = null;

  async ngOnInit(): Promise<void> {
    await this.loadAccounts();
  }

  async loadAccounts(): Promise<void> {
    this.accountsLoading = true;
    this.accountsError = null;
    try {
      this.accounts = await fetchAccounts();
      this.groupedAccounts = {};
      for (const account of this.accounts) {
        const owner = account.name.split(' ')[0];
        (this.groupedAccounts[owner] ||= []).push(account);
      }
    } catch (err) {
      this.accountsError = err instanceof Error ? err.message : 'Failed to load accounts';
    } finally {
      this.accountsLoading = false;
    }
  }

  get filteredHoldings(): HoldingItem[] {
    return this.hideZeroAmount ? this.holdings.filter((holding) => holding.amount !== 0) : this.holdings;
  }

  get filteredAllHoldings(): HoldingItem[] {
    return this.hideZeroAmount ? this.allHoldings.filter((holding) => holding.amount !== 0) : this.allHoldings;
  }

  get ownerNames(): string[] {
    return Object.keys(this.groupedAccounts);
  }

  async selectAccount(account: Account): Promise<void> {
    this.selectedAccount = account;
    await this.loadHoldings(account.name);
  }

  async loadHoldings(accountName: string): Promise<void> {
    this.holdingsLoading = true;
    this.holdingsError = null;
    try {
      this.holdings = await fetchHoldingsByAccount(accountName);
    } catch (err) {
      this.holdingsError = err instanceof Error ? err.message : 'Failed to load holdings';
      this.holdings = [];
    } finally {
      this.holdingsLoading = false;
    }
  }

  async loadAllHoldings(): Promise<void> {
    this.showAllHoldings = true;
    this.allHoldingsLoading = true;
    this.allHoldingsError = null;
    try {
      this.allHoldings = await fetchHoldingsByAccount('All');
    } catch (err) {
      this.allHoldingsError = err instanceof Error ? err.message : 'Failed to load all holdings';
      this.allHoldings = [];
    } finally {
      this.allHoldingsLoading = false;
    }
  }

  openAccountFromAll(accountName: string): void {
    const account = this.accounts.find((item) => item.name === accountName);
    if (!account) return;
    this.cameFromAllHoldings = true;
    this.showAllHoldings = false;
    void this.selectAccount(account);
  }

  backFromAccount(): void {
    this.selectedAccount = null;
    this.viewingTransactions = false;
    this.transactionSymbol = null;
    this.editingTransaction = null;
    this.originalTransaction = null;
    if (this.cameFromAllHoldings) {
      this.showAllHoldings = true;
      this.cameFromAllHoldings = false;
    }
  }

  async openTransactions(symbol: string): Promise<void> {
    this.transactionSymbol = symbol;
    this.viewingTransactions = true;
    this.editingTransaction = null;
    await this.loadTransactions();
  }

  async loadTransactions(): Promise<void> {
    if (!this.selectedAccount || !this.transactionSymbol) return;
    this.transactionsLoading = true;
    this.transactionsError = null;
    try {
      this.transactions = await fetchTransactionsByAccountAndSymbol(this.selectedAccount.name, this.transactionSymbol);
    } catch (err) {
      this.transactionsError = err instanceof Error ? err.message : 'Failed to load transactions';
      this.transactions = [];
    } finally {
      this.transactionsLoading = false;
    }
  }

  closeTransactions(): void {
    this.viewingTransactions = false;
    this.transactionSymbol = null;
    this.transactions = [];
    this.editingTransaction = null;
    this.originalTransaction = null;
  }

  openEdit(transaction: TransactionItem): void {
    this.originalTransaction = { ...transaction };
    this.editingTransaction = { ...transaction };
    this.saveError = null;
  }

  openNew(): void {
    if (!this.selectedAccount || !this.transactionSymbol) return;
    this.originalTransaction = null;
    this.editingTransaction = {
      id: 0, date: '', type: '', quantity: null, price: null, amount: null,
      fee: null, capital_return: null, capital_gain: null, acb: null,
      symbol: this.transactionSymbol, account: this.selectedAccount.name, upload_id: null, note: '',
    };
  }

  cancelEdit(): void {
    this.editingTransaction = null;
    this.originalTransaction = null;
    this.saveError = null;
  }

  get isDirty(): boolean {
    if (!this.editingTransaction) return false;
    if (!this.originalTransaction) return Boolean(this.editingTransaction.date && this.editingTransaction.type);
    return JSON.stringify(this.editingTransaction) !== JSON.stringify(this.originalTransaction);
  }

  setNumber(field: keyof TransactionItem, event: Event): void {
    if (!this.editingTransaction) return;
    const value = (event.target as HTMLInputElement).value;
    (this.editingTransaction as unknown as Record<string, unknown>)[field] = value === '' ? null : Number(value);
  }

  setText(field: keyof TransactionItem, event: Event): void {
    if (!this.editingTransaction) return;
    const value = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    (this.editingTransaction as unknown as Record<string, unknown>)[field] = value;
  }

  async saveTransaction(): Promise<void> {
    if (!this.editingTransaction) return;
    this.saveLoading = true;
    this.saveError = null;
    try {
      if (this.originalTransaction) await updateTransaction(this.editingTransaction);
      else await createTransaction(this.editingTransaction);
      await this.loadTransactions();
      this.cancelEdit();
    } catch (err) {
      this.saveError = err instanceof Error ? err.message : 'Failed to save transaction';
    } finally {
      this.saveLoading = false;
    }
  }

  async deleteTransaction(id: number): Promise<void> {
    if (!confirm(`Delete transaction #${id}? This action cannot be undone.`)) return;
    this.deletingId = id;
    this.deletingError = null;
    try {
      await deleteTransaction(id);
      await this.loadTransactions();
    } catch (err) {
      this.deletingError = err instanceof Error ? err.message : 'Failed to delete transaction';
    } finally {
      this.deletingId = null;
    }
  }
}
