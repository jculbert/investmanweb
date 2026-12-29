import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Account } from '../../types/Account';
import { HoldingItem } from '../../types/HoldingItem';

@Component({
  selector: 'app-accounts-overview',
  standalone: true,
  templateUrl: './accounts-overview.html',
  styleUrl: '../../components/Holdings.css',
})
export class AccountsOverview {
  @Input() groupedAccounts: Record<string, Account[]> = {};
  @Input() ownerNames: string[] = [];
  @Input() showAllHoldings = false;
  @Input() allHoldingsLoading = false;
  @Input() allHoldingsError: string | null = null;
  @Input() filteredAllHoldings: HoldingItem[] = [];
  @Input() hideZeroAmount = true;

  @Output() hideZeroAmountChange = new EventEmitter<boolean>();
  @Output() loadAllHoldings = new EventEmitter<void>();
  @Output() closeAllHoldings = new EventEmitter<void>();
  @Output() openAccountFromAll = new EventEmitter<string>();
  @Output() selectAccount = new EventEmitter<Account>();
}
