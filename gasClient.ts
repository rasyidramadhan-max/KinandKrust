import type { BakeryState } from '../types/bakery';

declare global {
  interface Window {
    google?: {
      script?: {
        run?: {
          withSuccessHandler: (cb: (res: GasResponse) => void) => {
            withFailureHandler: (errCb: (err: Error) => void) => {
              syncAllData: (state: BakeryState) => void;
              getAllData: () => void;
            };
          };
        };
      };
    };
  }
}

export interface GasResponse {
  status: 'success' | 'error';
  message?: string;
  data?: Partial<BakeryState>;
  timestamp?: string;
}

export function isNativeGasEnvironment(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.google !== 'undefined' &&
    Boolean(window.google.script && window.google.script.run)
  );
}

export async function testGasConnection(url: string): Promise<GasResponse> {
  const cleanUrl = url.trim();
  if (!cleanUrl) {
    return { status: 'error', message: 'Masukkan URL Deployment Web App terlebih dahulu.' };
  }
  const sep = cleanUrl.includes('?') ? '&' : '?';
  const res = await fetch(`${cleanUrl}${sep}action=ping`, { method: 'GET' });
  const text = await res.text();
  try {
    return JSON.parse(text) as GasResponse;
  } catch {
    return {
      status: 'error',
      message:
        'URL merespons HTML, bukan JSON. Pastikan Code.gs terbaru sudah di-deploy ulang dengan versi baru (Deploy -> Manage deployments -> Edit -> New version).',
    };
  }
}

export async function pushStateToGas(
  url: string,
  state: BakeryState
): Promise<GasResponse> {
  if (isNativeGasEnvironment()) {
    return new Promise((resolve) => {
      window.google!.script!.run!
        .withSuccessHandler((res) => resolve(res || { status: 'success' }))
        .withFailureHandler((err) => resolve({ status: 'error', message: err.message }))
        .syncAllData(state);
    });
  }

  const cleanUrl = url.trim();
  if (!cleanUrl) {
    return { status: 'error', message: 'Masukkan URL Google Apps Script terlebih dahulu.' };
  }

  try {
    // Use text/plain to avoid CORS preflight OPTIONS (which Apps Script does not support)
    const res = await fetch(cleanUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'syncAll', payload: state }),
    });
    const text = await res.text();
    try {
      return JSON.parse(text) as GasResponse;
    } catch {
      return { status: 'success', message: 'Data terkirim ke Google Sheets.' };
    }
  } catch {
    // Fallback for restricted CORS policies on custom domains
    await fetch(cleanUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'syncAll', payload: state }),
    });
    return { status: 'success', message: 'Data berhasil dikirim ke Google Sheets.' };
  }
}

export async function pullStateFromGas(url: string): Promise<GasResponse> {
  if (isNativeGasEnvironment()) {
    return new Promise((resolve) => {
      window.google!.script!.run!
        .withSuccessHandler((res) => resolve(res))
        .withFailureHandler((err) => resolve({ status: 'error', message: err.message }))
        .getAllData();
    });
  }

  const cleanUrl = url.trim();
  if (!cleanUrl) {
    return { status: 'error', message: 'Masukkan URL Google Apps Script terlebih dahulu.' };
  }

  const sep = cleanUrl.includes('?') ? '&' : '?';
  const res = await fetch(`${cleanUrl}${sep}action=getAll`, { method: 'GET' });
  const text = await res.text();
  try {
    return JSON.parse(text) as GasResponse;
  } catch {
    return {
      status: 'error',
      message:
        'Gagal membaca JSON dari Web App. Pastikan Code.gs versi terbaru (dengan ?action=getAll) sudah di-deploy.',
    };
  }
}
