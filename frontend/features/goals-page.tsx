import type { FormEvent } from 'react';
import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { ArrowRight, Pencil, Plus, Target, Trash2, X } from 'lucide-react';
import { formatDate, formatIDR, getLocalDateInputValue } from '@/lib/format';
import type { SavingGoal } from '@/types/finance';

type GoalsPageProps = { goals: SavingGoal[] };

function getDefaultDueDate() {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() + 3);
  return getLocalDateInputValue(date);
}

export function GoalsPage({ goals }: GoalsPageProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingGoal | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<SavingGoal | null>(null);

  const createForm = useForm({
    name: '',
    target: '',
    dueDate: getDefaultDueDate(),
  });
  const savingsForm = useForm({ amount: '', note: '' });

  const openCreateDialog = () => {
    setEditingGoal(null);
    createForm.reset();
    createForm.setData({
      name: '',
      target: '',
      dueDate: getDefaultDueDate(),
    });
    setCreateOpen(true);
  };

  const openEditDialog = (goal: SavingGoal) => {
    setEditingGoal(goal);
    createForm.setData({
      name: goal.name,
      target: String(goal.target),
      dueDate: goal.dueDate,
    });
    setCreateOpen(true);
  };

  const closeCreateDialog = () => {
    setCreateOpen(false);
    setEditingGoal(null);
    createForm.clearErrors();
  };

  const submitGoal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const options = {
      preserveScroll: true,
      onSuccess: () => {
        createForm.reset();
        setCreateOpen(false);
        setEditingGoal(null);
      },
    };

    if (editingGoal) {
      createForm.put(`/goals/${editingGoal.id}`, options);
      return;
    }

    createForm.post('/goals', options);
  };

  const deleteGoal = (goal: SavingGoal) => {
    const confirmed = window.confirm(`Hapus target "${goal.name}" beserta riwayat kontribusinya?`);
    if (confirmed) {
      router.delete(`/goals/${goal.id}`, { preserveScroll: true });
    }
  };

  const submitSavings = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedGoal) return;

    savingsForm.post(`/goals/${selectedGoal.id}/savings`, {
      preserveScroll: true,
      onSuccess: () => {
        savingsForm.reset();
        setSelectedGoal(null);
      },
    });
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-lg text-[12px] leading-6 text-fog">Target besar menjadi lebih terasa saat kamu memecahnya menjadi langkah kecil yang konsisten.</p>
        <button type="button" onClick={openCreateDialog} className="button-primary text-[11px]"><Plus size={14} /> Buat target</button>
      </div>

      {goals.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {goals.map((goal) => {
            const percent = goal.target > 0 ? Math.min(100, (goal.saved / goal.target) * 100) : 0;
            const completed = percent >= 100;

            return (
              <article key={goal.id} className="surface p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-graphite text-copper"><Target size={17} /></span>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-3 py-1.5 text-[10px] ${completed ? 'border-[#53624a] text-[#c3d0b1]' : 'border-graphite text-ash'}`}>{completed ? 'Tercapai' : `${Math.round(percent)}% tercapai`}</span>
                    <button type="button" onClick={() => openEditDialog(goal)} aria-label={`Ubah target ${goal.name}`} title="Ubah target" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ash transition hover:bg-white/5 hover:text-white"><Pencil size={13} /></button>
                    <button type="button" onClick={() => deleteGoal(goal)} aria-label={`Hapus target ${goal.name}`} title="Hapus target" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ash transition hover:bg-red-950/40 hover:text-red-300"><Trash2 size={13} /></button>
                  </div>
                </div>
                <h2 className="display mt-7 break-words text-[27px] leading-tight text-white">{goal.name}</h2>
                <p className="mt-2 text-[11px] text-ash">Target waktu: {formatDate(goal.dueDate)}</p>
                <div className="mt-6 flex items-end justify-between gap-3">
                  <div><p className="display text-[25px] text-white">{formatIDR(goal.saved)}</p><p className="mt-1 text-[10px] text-ash">Sudah terkumpul</p></div>
                  <div className="text-right"><p className="text-[12px] text-mist">{formatIDR(goal.target)}</p><p className="mt-1 text-[10px] text-ash">Target tabungan</p></div>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-graphite">
                  <div role="progressbar" aria-label={`Progres target ${goal.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)} className="h-full rounded-full bg-gradient-to-r from-[#ae9357] via-[#fff0cc] to-[#ae9357] transition-all duration-500" style={{ width: `${percent}%` }} />
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-[10px] text-ash">{completed ? 'Selamat, target tercapai!' : `Kurang ${formatIDR(Math.max(0, goal.target - goal.saved))}`}</span>
                  <button type="button" disabled={completed} onClick={() => { savingsForm.reset(); setSelectedGoal(goal); }} className="button-ghost min-h-9 px-3 text-[10px] disabled:cursor-not-allowed disabled:opacity-40"><Plus size={13} /> Tambah tabungan</button>
                </div>
                {goal.contributions.length ? (
                  <div className="mt-5 border-t border-graphite pt-4">
                    <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-ash">Riwayat kontribusi</p>
                    <div className="space-y-2">
                      {goal.contributions.slice(0, 3).map((contribution) => (
                        <div key={contribution.id} className="flex items-start justify-between gap-3 text-[10px]">
                          <span className="text-fog">{formatDate(contribution.date)}{contribution.note ? ` · ${contribution.note}` : ''}</span>
                          <span className="shrink-0 text-bone">{formatIDR(contribution.amount)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <section className="surface px-5"><p className="py-12 text-center text-[11px] text-ash">Belum ada target tabungan. Buat target pertamamu.</p></section>
      )}

      <section className="surface mt-4 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div><p className="text-[12px] font-medium text-white">Kebiasaan kecil, hasil besar.</p><p className="mt-1 text-[11px] leading-5 text-fog">Pantau perkembangan setiap target dan jaga konsistensi menabung.</p></div>
        <span className="inline-flex items-center gap-2 text-[10px] text-copper"><Target size={15} /> {goals.length} target aktif</span>
      </section>

      {createOpen ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) closeCreateDialog(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="goal-dialog-title" className="surface my-auto w-full max-w-[460px] p-5 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div><p className="eyebrow">{editingGoal ? 'PERBARUI RENCANA' : 'MULAI MENYISIHKAN'}</p><h2 id="goal-dialog-title" className="display mt-2 text-[27px] text-white">{editingGoal ? 'Ubah target tabungan' : 'Target tabungan baru'}</h2></div>
              <button type="button" aria-label="Tutup" onClick={closeCreateDialog} className="flex h-9 w-9 items-center justify-center rounded-full border border-graphite text-fog"><X size={16} /></button>
            </div>
            <form className="mt-5 space-y-4" onSubmit={submitGoal}>
              <div><label htmlFor="goal-name" className="mb-2 block text-[11px] text-mist">Nama target</label><input id="goal-name" value={createForm.data.name} onChange={(event) => createForm.setData('name', event.target.value)} placeholder="Laptop baru" className="field rounded-md" required maxLength={120} />{createForm.errors.name ? <p className="form-error">{createForm.errors.name}</p> : null}</div>
              <div><label htmlFor="goal-target" className="mb-2 block text-[11px] text-mist">Nominal target (Rp)</label><input id="goal-target" type="number" min="1" value={createForm.data.target} onChange={(event) => createForm.setData('target', event.target.value)} placeholder="5000000" className="field rounded-md" required />{createForm.errors.target ? <p className="form-error">{createForm.errors.target}</p> : null}</div>
              <div><label htmlFor="goal-date" className="mb-2 block text-[11px] text-mist">Target tercapai pada</label><input id="goal-date" type="date" value={createForm.data.dueDate} onChange={(event) => createForm.setData('dueDate', event.target.value)} className="field rounded-md" required />{createForm.errors.dueDate ? <p className="form-error">{createForm.errors.dueDate}</p> : null}</div>
              <div className="flex gap-2"><button type="button" onClick={closeCreateDialog} className="button-ghost flex-1 text-[11px]">Tutup</button><button type="submit" disabled={createForm.processing} className="button-primary flex-1 text-[11px]">{createForm.processing ? 'Menyimpan...' : editingGoal ? 'Simpan perubahan' : 'Simpan target'} <ArrowRight size={13} /></button></div>
            </form>
          </section>
        </div>
      ) : null}

      {selectedGoal ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedGoal(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="saving-dialog-title" className="surface my-auto w-full max-w-[420px] p-5 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div><p className="eyebrow">TAMBAH TABUNGAN</p><h2 id="saving-dialog-title" className="display mt-2 text-[26px] text-white">{selectedGoal.name}</h2><p className="mt-2 text-[11px] text-fog">Sisa target {formatIDR(selectedGoal.target - selectedGoal.saved)}.</p></div>
              <button type="button" aria-label="Tutup" onClick={() => setSelectedGoal(null)} className="flex h-9 w-9 items-center justify-center rounded-full border border-graphite text-fog"><X size={16} /></button>
            </div>
            <form className="mt-5 space-y-4" onSubmit={submitSavings}>
              <div><label htmlFor="saving-amount" className="mb-2 block text-[11px] text-mist">Nominal tabungan (Rp)</label><input id="saving-amount" type="number" min="1" max={selectedGoal.target - selectedGoal.saved} value={savingsForm.data.amount} onChange={(event) => savingsForm.setData('amount', event.target.value)} placeholder="100000" className="field rounded-md" required />{savingsForm.errors.amount ? <p className="form-error">{savingsForm.errors.amount}</p> : null}</div>
              <div><label htmlFor="saving-note" className="mb-2 block text-[11px] text-mist">Catatan (opsional)</label><input id="saving-note" value={savingsForm.data.note} onChange={(event) => savingsForm.setData('note', event.target.value)} maxLength={255} placeholder="Contoh: setoran mingguan" className="field rounded-md" />{savingsForm.errors.note ? <p className="form-error">{savingsForm.errors.note}</p> : null}</div>
              <div className="flex gap-2"><button type="button" onClick={() => setSelectedGoal(null)} className="button-ghost flex-1 text-[11px]">Batal</button><button type="submit" disabled={savingsForm.processing} className="button-primary flex-1 text-[11px]">{savingsForm.processing ? 'Menyimpan...' : 'Tambahkan'}</button></div>
            </form>
          </section>
        </div>
      ) : null}
    </>
  );
}
