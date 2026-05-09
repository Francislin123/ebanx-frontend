import axios, { AxiosError } from 'axios';
import type { EventPayload, EventResponse, ApiError } from '../types';

const client = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Balance ────────────────────────────────────────────────────────────────

export async function getBalance(accountId: string): Promise<number> {
  try {
    const { data } = await client.get<number>('/balance', {
      params: { account_id: accountId },
    });
    return data;
  } catch (err) {
    throw parseError(err);
  }
}

// ─── Event (deposit / withdraw / transfer) ──────────────────────────────────

export async function postEvent(payload: EventPayload): Promise<EventResponse> {
  try {
    const { data } = await client.post<EventResponse>('/event', payload);
    return data;
  } catch (err) {
    throw parseError(err);
  }
}

// ─── Reset (helper for dev) ──────────────────────────────────────────────────

export async function resetAccounts(): Promise<void> {
  try {
    await client.post('/reset');
  } catch (err) {
    throw parseError(err);
  }
}

// ─── Error normaliser ────────────────────────────────────────────────────────

function parseError(err: unknown): ApiError {
  if (err instanceof AxiosError) {
    const status = err.response?.status ?? 0;
    const data = err.response?.data;

    let message = 'Erro desconhecido. Verifique o console.';

    if (status === 404) {
      message = 'Conta não encontrada (404).';
    } else if (status === 422) {
      message =
        typeof data === 'string'
          ? data
          : data?.message ?? 'Requisição inválida (422).';
    } else if (status === 0 || !err.response) {
      message =
        'Não foi possível conectar ao servidor. Verifique se o backend está rodando na porta 8080.';
    }

    return { message, status };
  }
  return { message: String(err), status: 0 };
}
