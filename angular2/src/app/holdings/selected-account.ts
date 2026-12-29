import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Account } from '../../types/Account';
import { HoldingItem } from '../../types/HoldingItem';
import { TransactionItem } from '../../types/TransactionItem';

@Component({
  selector: 'app-selected-account',
  standalone: true,
  templateUrl: './selected-account.html',
  styleUrl: '../../components/Holdings.css',
})
export class SelectedAccount {
  @Input({ required: true }) selectedAccount!: Account;
  @Input() viewingTransactions = false;
  @Input() transactionSymbol: string | null = null;
  @Input() transactionsError: string | null = null;
  @Input() editingTransaction: TransactionItem | null = null;
  @Input() saveError: string | null = null;
  @Input() deletingError: string | null = null;
  @Input() transactionsLoading = false;
  @Input() transactions: TransactionItem[] = [];
  @Input() saveLoading = false;
  @Input() isDirty = false;
  @Input() deletingId: number | null = null;
  @Input() holdingsError: string | null = null;
  @Input() holdingsLoading = false;
  @Input() filteredHoldings: HoldingItem[] = [];
  @Input() hideZeroAmount = true;

  @Output() hideZeroAmountChange = new EventEmitter<boolean>();
  @Output() closeTransactions = new EventEmitter<void>();
  @Output() setText = new EventEmitter<{ field: keyof TransactionItem; event: Event }>();
  @Output() setNumber = new EventEmitter<{ field: keyof TransactionItem; event: Event }>();
  @Output() cancelEdit = new EventEmitter<void>();
  @Output() saveTransaction = new EventEmitter<void>();
  @Output() openNew = new EventEmitter<void>();
  @Output() deleteTransaction = new EventEmitter<number>();
  @Output() openEdit = new EventEmitter<TransactionItem>();
  @Output() backFromAccount = new EventEmitter<void>();
  @Output() openTransactions = new EventEmitter<string>();
}
