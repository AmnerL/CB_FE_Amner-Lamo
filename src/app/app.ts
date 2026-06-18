import { Component, signal, inject, effect } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BankService, AccountResponse, TransactionResponse, TransactionRequest } from './services/bank.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule, DecimalPipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private bankService = inject(BankService);

  protected readonly title = signal('FineTech Bank');

  searchId = signal<number | null>(null);
  account = signal<AccountResponse | null>(null);
  loadingAccount = signal<boolean>(false);
  accountError = signal<string | null>(null);

  txAccountId = signal<number | null>(null);
  txType = signal<'DEPOSIT' | 'WITHDRAWAL'>('DEPOSIT');
  txAmount = signal<number | null>(null);
  loadingTransaction = signal<boolean>(false);
  transactionError = signal<string | null>(null);
  transactionSuccess = signal<string | null>(null);

  sessionTransactions = signal<TransactionResponse[]>([]);


  constructor() {
    effect(() => {
      const activeAccount = this.account();
      if (activeAccount) {
        this.txAccountId.set(activeAccount.id);
      }
    });
  }

  fetchAccount(id: number | null): void {
    if (id === null || id <= 0) {
      this.accountError.set('Por favor, ingresa un ID de cuenta válido (mayor a 0).');
      this.account.set(null);
      return;
    }

    this.loadingAccount.set(true);
    this.accountError.set(null);

    this.bankService.getAccount(id).subscribe({
      next: (data) => {
        this.account.set(data);
        this.accountError.set(null);
        this.loadingAccount.set(false);
      },
      error: (err) => {
        console.error('Error fetching account:', err);
        this.account.set(null);
        this.accountError.set(
          err.status === 404
            ? `No se encontró ninguna cuenta con el ID ${id}.`
            : 'Error de conexión. Asegúrate de que el servidor backend esté corriendo en http://localhost:8080'
        );
        this.loadingAccount.set(false);
      }
    });
  }

  selectPresetAccount(id: number): void {
    this.searchId.set(id);
    this.fetchAccount(id);
  }

  submitTransaction(): void {
    this.transactionError.set(null);
    this.transactionSuccess.set(null);

    const accountId = this.txAccountId();
    const amount = this.txAmount();
    const type = this.txType();

    if (!accountId || accountId <= 0) {
      this.transactionError.set('Por favor, ingresa un ID de cuenta de destino válido.');
      return;
    }
    if (amount === null || amount <= 0) {
      this.transactionError.set('El monto de la transacción debe ser mayor a 0.');
      return;
    }

    const currentAccount = this.account();
    if (type === 'WITHDRAWAL' && currentAccount && currentAccount.id === accountId) {
      if (amount > currentAccount.balance) {
        this.transactionError.set(`Fondos insuficientes. El saldo disponible es $${currentAccount.balance.toFixed(2)}.`);
        return;
      }
    }

    this.loadingTransaction.set(true);

    const request: TransactionRequest = {
      transactionType: type,
      amount: amount,
      accountId: accountId
    };

    this.bankService.createTransaction(request).subscribe({
      next: (res) => {
        this.sessionTransactions.update((list) => [res, ...list]);

        const actionText = type === 'DEPOSIT' ? 'Depósito' : 'Retiro';
        this.transactionSuccess.set(
          `¡${actionText} de $${amount.toFixed(2)} procesado con éxito para la cuenta ID ${accountId}!`
        );

        this.txAmount.set(null);

        if (currentAccount && currentAccount.id === accountId) {
          this.fetchAccount(accountId);
        }

        this.loadingTransaction.set(false);
      },
      error: (err) => {
        console.error('Error processing transaction:', err);
        this.transactionError.set(
          err.error?.message ||
          err.message ||
          'Error al procesar la transacción. Verifica que el ID de cuenta exista en la base de datos.'
        );
        this.loadingTransaction.set(false);
      }
    });
  }

  clearNotifications(): void {
    this.transactionError.set(null);
    this.transactionSuccess.set(null);
  }
}
