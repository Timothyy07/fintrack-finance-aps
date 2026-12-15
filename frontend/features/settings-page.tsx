import type { FormEvent } from 'react';
import { useForm } from '@inertiajs/react';
import { Check, Globe2, Monitor, Palette, SlidersHorizontal } from 'lucide-react';
import type { AppSettings } from '@/types/finance';

type SettingsPageProps = { settings: AppSettings };

export function SettingsPage({ settings }: SettingsPageProps) {
  const { data, setData, put, processing } = useForm(settings);

  const togglePreference = (key: 'animationsEnabled' | 'chartsEnabled') => {
    setData(key, !data[key]);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    put('/settings', { preserveScroll: true });
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 xl:grid-cols-[1fr_.8fr]">
      <section className="surface p-5 sm:p-7">
        <p className="text-[12px] text-fog">Preferensi aplikasi</p>
        <div className="mt-6 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#4a4231] bg-[#272319] text-[20px] text-[#d9c48c]">F</div>
          <div className="min-w-0"><p className="text-[13px] font-medium text-white">Keuangan pribadi</p><p className="mt-1 text-[11px] text-ash">Workspace Fintrack Finance Aps · tanpa login</p></div>
        </div>

        <div className="mt-7 border-t border-graphite pt-6">
          <div className="flex items-center gap-2"><Globe2 size={15} className="text-copper" /><p className="text-[12px] font-medium text-white">Bahasa dan mata uang</p></div>
          <p className="mt-2 text-[11px] leading-5 text-fog">Pilih bahasa antarmuka dan mata uang yang digunakan untuk pencatatan.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div><span className="mb-2 block text-[10px] text-ash">Bahasa</span><div className="field flex items-center rounded-md text-[12px]">Bahasa Indonesia</div></div>
            <div><span className="mb-2 block text-[10px] text-ash">Mata uang</span><div className="field flex items-center rounded-md text-[12px]">Rupiah Indonesia (IDR)</div></div>
          </div>
        </div>

        <div className="mt-7 border-t border-graphite pt-6">
          <div className="flex items-center gap-2"><Monitor size={15} className="text-copper" /><p className="text-[12px] font-medium text-white">Mode tampilan</p></div>
          <p className="mt-2 text-[11px] leading-5 text-fog">Tema gelap dipilih sebagai tampilan utama Fintrack Finance Aps.</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-[#4b4536] bg-[#111114] p-3"><div className="mb-3 h-7 rounded border border-graphite bg-[#08080a]" /><p className="text-[10px] text-bone">Dark · aktif</p></div>
            <div className="rounded-lg border border-graphite bg-carbon p-3 opacity-60"><div className="mb-3 h-7 rounded border border-[#ddd] bg-[#f4f4f4]" /><p className="text-[10px] text-fog">Light · belum tersedia</p></div>
          </div>
        </div>

        <div className="mt-7 border-t border-graphite pt-6">
          <div className="flex items-center gap-2"><SlidersHorizontal size={15} className="text-copper" /><p className="text-[12px] font-medium text-white">Preferensi antarmuka</p></div>
          <div className="mt-4 space-y-3">
            {([
              { key: 'animationsEnabled', label: 'Animasi antarmuka' },
              { key: 'chartsEnabled', label: 'Grafik dan ringkasan' },
            ] as const).map((item) => (
              <label key={item.key} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-graphite bg-carbon px-3 py-3">
                <span className="text-[11px] text-mist">{item.label}</span>
                <span className="inline-flex items-center gap-2 text-[10px] text-[#c5b17b]">
                  <input type="checkbox" checked={data[item.key]} onChange={() => togglePreference(item.key)} className="h-4 w-4 accent-[#cc9166]" />
                  {data[item.key] ? <><Check size={13} /> Aktif</> : 'Nonaktif'}
                </span>
              </label>
            ))}
            <div className="flex items-center justify-between gap-3 rounded-lg border border-graphite bg-carbon px-3 py-3"><span className="text-[11px] text-mist">Tampilan responsif</span><span className="inline-flex items-center gap-1.5 text-[10px] text-[#c5b17b]"><Check size={13} /> Selalu aktif</span></div>
          </div>
        </div>

        <button type="submit" disabled={processing} className="button-primary mt-7 w-full text-[11px]">{processing ? 'Menyimpan...' : 'Simpan preferensi'}</button>
      </section>

      <section className="surface h-fit p-5 sm:p-7">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-graphite text-copper"><Palette size={17} /></div>
        <h2 className="display mt-6 text-[28px] text-white">Ruang yang terasa nyaman.</h2>
        <p className="mt-3 text-[12px] leading-6 text-fog">Atur preferensi tampilan agar informasi keuangan lebih mudah dibaca dan dipahami.</p>
        <div className="mt-6 border-t border-graphite pt-5">
          <p className="text-[11px] font-medium text-white">Preferensi umum</p>
          <div className="mt-3 space-y-3 text-[11px]">
            <div className="flex items-center justify-between gap-3"><span className="text-fog">Format angka</span><span className="text-bone">1.000.000</span></div>
            <div className="flex items-center justify-between gap-3"><span className="text-fog">Format tanggal</span><span className="text-bone">DD MMM YYYY</span></div>
            <div className="flex items-center justify-between gap-3"><span className="text-fog">Bahasa</span><span className="text-bone">Indonesia</span></div>
            <div className="flex items-center justify-between gap-3"><span className="text-fog">Tema</span><span className="text-bone">Gelap</span></div>
          </div>
        </div>
        <div className="mt-6 rounded-lg border border-graphite bg-carbon p-4">
          <p className="text-[11px] font-medium text-white">Tampilan Fintrack Finance Aps</p>
          <p className="mt-2 text-[11px] leading-5 text-fog">Tema gelap, aksen copper, dan tipografi yang konsisten membantu menjaga tampilan tetap fokus.</p>
        </div>
      </section>
    </form>
  );
}
