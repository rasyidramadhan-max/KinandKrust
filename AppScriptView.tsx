import React, { useState } from 'react';
import type { BakeryState, ViewMode } from '../types/bakery';
import { buildStandaloneGasHtml, generateAppsScriptCode } from '../utils/bakeryLogic';
import { isNativeGasEnvironment } from '../utils/gasClient';

interface AppScriptViewProps {
  state: BakeryState;
  gasUrl: string;
  autoSync: boolean;
  viewMode: ViewMode;
  syncing: boolean;
  onSaveConfig: (url: string, autoSync: boolean) => void;
  onTestConnection: (url: string) => Promise<void>;
  onSync: (mode: 'push' | 'pull') => Promise<void>;
  onResetDemo: () => void;
  onNotify: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const AppScriptView: React.FC<AppScriptViewProps> = ({
  state,
  gasUrl,
  autoSync,
  viewMode,
  syncing,
  onSaveConfig,
  onTestConnection,
  onSync,
  onResetDemo,
  onNotify,
}) => {
  const [urlInput, setUrlInput] = useState(gasUrl);
  const [autoInput, setAutoInput] = useState(autoSync);
  const [testing, setTesting] = useState(false);

  const isNativeGas = isNativeGasEnvironment();
  const gasCode = generateAppsScriptCode();

  const statusText = isNativeGas
    ? 'Terhubung (Native Apps Script)'
    : gasUrl
      ? 'Terhubung via URL Web App'
      : 'Belum Terhubung';

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(gasCode);
      onNotify('Kode Code.gs berhasil disalin ke clipboard!', 'success');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = gasCode;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      onNotify('Kode Code.gs berhasil disalin!', 'success');
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadStandaloneIndex = async () => {
    try {
      const resp = await fetch('/assets/aistudio/Paste_December_03__2026_-_2_22AM_734ccd14');
      if (resp.ok) {
        const html = await resp.text();
        if (html.includes('BakeFlow')) {
          downloadFile(html, 'Index.html', 'text/html;charset=utf-8');
          return;
        }
      }
    } catch {
      // fallback below
    }
    downloadFile(
      buildStandaloneGasHtml(state),
      'Index.html',
      'text/html;charset=utf-8'
    );
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      onSaveConfig(urlInput, autoInput);
      await onTestConnection(urlInput);
    } finally {
      setTesting(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className={`grid gap-5 ${viewMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        {/* Connection & Launch Guide */}
        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-stone-900 text-sm">Koneksi Web App Google Sheets</h3>
            <span
              className={`text-xs font-bold ${
                isNativeGas || gasUrl ? 'text-emerald-700' : 'text-stone-500'
              }`}
            >
              {statusText}
            </span>
          </div>

          <div className="space-y-2.5">
            <label htmlFor="gas-url-input" className="block text-xs font-semibold text-stone-600">
              URL Deployment Web App (<code>.../exec</code>)
            </label>
            <input
              id="gas-url-input"
              type="url"
              disabled={isNativeGas}
              value={isNativeGas ? 'Terhubung Otomatis (Native Apps Script)' : urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-bakery-500 disabled:bg-stone-50"
            />
            <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isNativeGas ? true : autoInput}
                disabled={isNativeGas}
                onChange={(e) => {
                  setAutoInput(e.target.checked);
                  onSaveConfig(urlInput, e.target.checked);
                }}
                className="rounded text-bakery-600"
              />
              Auto-Sync otomatis ke Google Sheets setiap ada perubahan data
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isNativeGas}
              onClick={() => onSaveConfig(urlInput, autoInput)}
              className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white text-xs font-semibold"
            >
              Simpan URL
            </button>
            <button
              type="button"
              disabled={isNativeGas || testing}
              onClick={handleTest}
              className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-50 text-stone-700 text-xs font-semibold"
            >
              {testing ? 'Menguji...' : 'Uji Koneksi'}
            </button>
            <button
              type="button"
              disabled={syncing}
              onClick={() => {
                if (!isNativeGas) onSaveConfig(urlInput, autoInput);
                void onSync('push');
              }}
              className="px-4 py-2 rounded-xl bg-bakery-600 hover:bg-bakery-700 disabled:opacity-60 text-white text-xs font-semibold"
            >
              Push ke Sheets
            </button>
            <button
              type="button"
              disabled={syncing}
              onClick={() => {
                if (!isNativeGas) onSaveConfig(urlInput, autoInput);
                void onSync('pull');
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold"
            >
              Pull dari Sheets
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-bakery-50 border border-bakery-200 text-xs text-bakery-900 space-y-2">
            <p className="font-bold">Panduan Launch ke Google Apps Script:</p>
            <ol className="list-decimal list-inside space-y-1 text-bakery-900/90">
              <li>
                Buka Google Sheets Anda, pilih menu <strong>Extensions &rarr; Apps Script</strong>.
              </li>
              <li>
                Salin atau unduh <strong>Code.gs</strong> di panel kanan, lalu tempel ke editor{' '}
                <code>Code.gs</code>.
              </li>
              <li>
                Buat file HTML bernama <code>Index</code> di Apps Script (atau unduh paket{' '}
                <code>Index.html</code>) jika ingin membuka aplikasi langsung dari domain{' '}
                <code>script.google.com</code>.
              </li>
              <li>
                Klik <strong>Deploy &rarr; New deployment &rarr; Web app</strong>, atur{' '}
                <em>Execute as: Me</em> dan <em>Who has access: Anyone</em>, lalu tempel URL{' '}
                <code>.../exec</code> di kolom atas untuk sinkronisasi live.
              </li>
            </ol>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadFile(gasCode, 'Code.gs', 'text/plain;charset=utf-8')}
                className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold"
              >
                Download Code.gs
              </button>
              <button
                type="button"
                onClick={() => void downloadStandaloneIndex()}
                className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold"
              >
                Download Index.html
              </button>
            </div>
            <button
              type="button"
              onClick={onResetDemo}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Reset Data Demo
            </button>
          </div>
        </div>

        {/* Code.gs Preview */}
        <div className="bg-stone-900 rounded-2xl border border-stone-800 shadow-sm p-5 flex flex-col space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-white text-sm">Kode Google Apps Script (Code.gs)</h3>
              <p className="text-xs text-stone-400">
                Otomatis membuat 9 tab Sheet &amp; mendukung <code>doGet</code> / <code>doPost</code>
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="px-3.5 py-1.5 rounded-xl bg-bakery-600 hover:bg-bakery-500 text-white text-xs font-semibold shrink-0"
            >
              Salin Kode
            </button>
          </div>
          <pre className="flex-1 bg-stone-950 text-emerald-300 text-xs p-3.5 rounded-xl overflow-auto max-h-96 font-mono leading-relaxed">
            {gasCode}
          </pre>
        </div>
      </div>
    </section>
  );
};
