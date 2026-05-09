export type EventType = 'deposit' | 'withdraw' | 'transfer';

export interface DepositPayload {
  type: 'deposit';
  destination: string;
  amount: number;
}

export interface WithdrawPayload {
  type: 'withdraw';
  origin: string;
  amount: number;
}

export interface TransferPayload {
  type: 'transfer';
  origin: string;
  destination: string;
  amount: number;
}

export type EventPayload = DepositPayload | WithdrawPayload | TransferPayload;

export interface AccountBalance {
  id: string;
  balance: number;
}

export interface EventResponse {
  origin?: AccountBalance;
  destination?: AccountBalance;
}

export interface ApiError {
  message: string;
  status: number;
}
