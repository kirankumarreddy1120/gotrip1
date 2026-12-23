import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function AppQrCode() {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [error, setError] = useState('');
  const appUrl = `${window.location.origin}/`;
  const { hostname, protocol } = window.location;
  const isLocalAddress = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';

  useEffect(() => {
    let isCurrent = true;
    setError('');

    QRCode.toDataURL(appUrl, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 256,
      color: { dark: '#0f172a', light: '#ffffff' }
    })
      .then((dataUrl) => {
        if (isCurrent) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (isCurrent) setError('Unable to generate the GoTrip QR code. Please refresh and try again.');
      });

    return () => {
      isCurrent = false;
    };
  }, [appUrl]);

  return (
    <section className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <div className="flex flex-col items-center gap-8 overflow-hidden rounded-[2rem] border border-cyan-100 bg-gradient-to-br from-cyan-50 via-white to-sky-50 p-6 text-center shadow-[0_20px_55px_-24px_rgba(8,145,178,0.3)] dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 sm:p-10 md:flex-row md:justify-between md:text-left">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-400">Take GoTrip with you</p>
          <h2 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-100">Open GoTrip on your phone</h2>
          <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
            Scan this code to open the GoTrip app in your mobile browser. You can add it to your home screen from your browser menu.
          </p>
          <p className="mt-4 break-all text-sm text-slate-500 dark:text-slate-400">
            App link: <a className="font-medium text-cyan-700 underline dark:text-cyan-400" href={appUrl}>{appUrl}</a>
          </p>
          {isLocalAddress && (
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-left text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              This address is local to this computer. To scan from another device, open GoTrip using your computer's network address on the same Wi-Fi, or deploy the site and scan its public URL.
            </p>
          )}
          {protocol !== 'https:' && !isLocalAddress && (
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-left text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              Use the secure HTTPS site address for a reliable mobile app experience.
            </p>
          )}
          {error && <p role="alert" className="mt-4 text-sm font-medium text-red-600 dark:text-red-400">{error}</p>}
        </div>

        <div className="flex shrink-0 flex-col items-center gap-4 rounded-3xl bg-white p-4 shadow-lg dark:bg-slate-100">
          {qrDataUrl ? (
            <>
              <img src={qrDataUrl} alt={`QR code that opens GoTrip at ${appUrl}`} className="h-56 w-56" />
              <a
                href={qrDataUrl}
                download="gotrip-app-qr.png"
                className="rounded-full bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800"
              >
                Download QR code
              </a>
            </>
          ) : !error ? (
            <p role="status" className="flex h-56 w-56 items-center justify-center text-sm text-slate-600">Generating QR code…</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
