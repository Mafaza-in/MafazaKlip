import { MonitorSmartphone, Share, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="Pasang shortcut MafazaKlip di layar utama HP atau Desktop PC"
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#16202A] hover:bg-[#1B2B38] border border-teal-500/40 hover:border-teal-400 text-[11px] font-medium text-teal-300 hover:text-teal-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <MonitorSmartphone className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden lg:inline">Pasang Aplikasi</span>
        <span className="lg:hidden">Pasang</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-[#12151C] border border-[#273041] shadow-2xl p-5 text-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo-mafazaklip.png"
                  alt="Logo MafazaKlip"
                  className="w-9 h-9 object-contain shrink-0"
                />
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Pasang MafazaKlip</h3>
                  <p className="text-[11px] text-slate-400">
                    Buat shortcut di beranda HP atau desktop PC
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan instalasi"
                className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#1E2430] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-xs text-slate-300 bg-[#171B24] border border-[#232A38] rounded-lg p-3.5">
                <div className="flex items-center gap-2 font-semibold text-teal-300">
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <span>Panduan iPhone / iPad (Safari)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
                  <li>
                    Ketuk ikon <strong className="inline-flex items-center gap-0.5 text-slate-100"><Share className="w-3 h-3" /> Bagikan</strong> di bagian bawah/atas Safari.
                  </li>
                  <li>
                    Gulir ke bawah lalu pilih <strong className="text-slate-100">Tambah ke Layar Utama</strong>.
                  </li>
                  <li>
                    Ketuk <strong className="text-slate-100">Tambah</strong> untuk membuat shortcut MafazaKlip.
                  </li>
                </ol>
              </div>
            ) : isAndroid ? (
              <div className="space-y-2.5 text-xs text-slate-300 bg-[#171B24] border border-[#232A38] rounded-lg p-3.5">
                <div className="flex items-center gap-2 font-semibold text-teal-300">
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <span>Panduan Android (Chrome)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
                  <li>
                    Ketuk tombol menu <strong className="text-slate-100">⋮</strong> di pojok kanan atas browser.
                  </li>
                  <li>
                    Pilih <strong className="text-slate-100">Instal aplikasi</strong> atau <strong className="text-slate-100">Tambahkan ke layar utama</strong>.
                  </li>
                  <li>
                    Konfirmasi dengan mengetuk <strong className="text-slate-100">Instal</strong>.
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-slate-300 bg-[#171B24] border border-[#232A38] rounded-lg p-3.5">
                <div className="flex items-center gap-2 font-semibold text-teal-300">
                  <MonitorSmartphone className="w-4 h-4 shrink-0" />
                  <span>Panduan PC / Laptop (Chrome / Edge)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
                  <li>
                    Buka menu <strong className="text-slate-100">⋮ / ⋯</strong> di pojok kanan atas browser, atau klik ikon instal di ujung kanan bilah alamat.
                  </li>
                  <li>
                    Pilih <strong className="text-slate-100">Instal MafazaKlip</strong> (atau <strong className="text-slate-100">Simpan dan bagikan → Instal halaman sebagai aplikasi</strong>).
                  </li>
                  <li>
                    Shortcut akan otomatis muncul di Desktop / Start Menu.
                  </li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-[#0B0D11] text-xs font-bold transition-colors cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
