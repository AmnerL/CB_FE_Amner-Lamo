import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AccountResponse {
  id: number;
  accountNumber: string;
  balance: number;
}

export interface TransactionRequest {
  transactionType: 'DEPOSIT' | 'WITHDRAWAL';
  amount: number;
  accountId: number;
}

export interface TransactionResponse {
  id: number;
  transactionType: string;
  amount: number;
  createdAt: string;
  accountId: number;
}

@Injectable({
  providedIn: 'root'
})
export class BankService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8080/api';


  getAccount(id: number): Observable<AccountResponse> {
    return this.http.get<AccountResponse>(`${this.baseUrl}/accounts/${id}`);
  }

  createTransaction(request: TransactionRequest): Observable<TransactionResponse> {
    return this.http.post<TransactionResponse>(`${this.baseUrl}/transactions`, request);
  }
}
