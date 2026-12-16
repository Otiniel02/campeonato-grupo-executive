import React, { useState } from 'react';
import { Gamepad2, Loader2, Trash2 } from 'lucide-react';
import { CmsConfig, GameId, NavTab, Registration, User } from '../types';
import { GameIcon } from './GameIcons';
import { QuickNavBar } from './QuickNavBar';
import { Reveal } from './Reveal';

interface RegistrationSectionProps {
  cms: CmsConfig;
  currentUser: User | null;
  registrations: Registration[];
  loadingRegistrations: boolean;
  onOpenRegistrationModal: (gameId?: GameId) => void;
  onDeleteRegistration: (id: string) => Promise<void>;
  onNavigate: (tab: NavTab) => void;
}

export const RegistrationSection: React.FC<RegistrationSectionProps> = ({
  cms,
  currentUser,
  registrations,
  loadingRegistrations,
  onOpenRegistrationModal,
  onDeleteRegistration,
  onNavigate,
}) => {
  const [filterGame, setFilterGame] = useState<'todos' | GameId>('todos');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const games = cms.games;

  const canDeleteReg = (reg: Registration) => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    return (
      reg.userId === currentUser.id ||
      reg.fullName.toLowerCase() === currentUser.fullName.toLowerCase()
    );
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteRegistration(id);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = registrations.filter(
    (r) => filterGame === 'todos' || r.gameId === filterGame
  );

  return (
    <div className="relative overflow-hidden bg-[#07080a] text-white">
      <div className="arena-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />

      <section className="relative z-10 border-b border-white/10 pt-8 pb-8 sm:pt-10 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="mb-2.5 inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-neutral-400">
              <span className="inline-block h-0.5 w-6 rounded-full bg-white" />
              <span>{cms.pages.inscricao.badge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Inscrições Confirmadas
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm sm:text-base leading-relaxed text-neutral-300">
              {cms.pages.inscricao.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenRegistrationModal()}
            className="btn-metallic inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold text-[#08090c]"
          >
            <Gamepad2 size={17} />
            <span>Nova Inscrição</span>
          </button>
        </div>
      </section>

      <section className="relative z-10 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Reveal>
            <div className="rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'todos' as const, label: 'Todas' },
                    ...games.map((g) => ({ id: g.id, label: g.name })),
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFilterGame(item.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        filterGame === item.id
                          ? 'border-white bg-white text-[#08090c]'
                          : 'border-white/15 bg-white/[0.04] text-neutral-300 hover:border-white/40 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-bold text-neutral-200">
                  {loadingRegistrations
                    ? 'A actualizar...'
                    : `${filtered.length} ${filtered.length === 1 ? 'participante' : 'participantes'}`}
                </span>
              </div>

              <div className="-mx-5 sm:mx-0 overflow-x-auto">
                <div className="inline-block min-w-full align-middle px-5 sm:px-0">
                  <table className="min-w-[640px] w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                        <th className="py-2.5 pr-4">Código</th>
                        <th className="py-2.5 px-3">Colaborador</th>
                        <th className="py-2.5 px-3">Departamento</th>
                        <th className="py-2.5 px-3">Modalidade</th>
                        <th className="py-2.5 px-3">Detalhes</th>
                        <th className="py-2.5 px-3">Estado</th>
                        <th className="w-10 py-2.5 pl-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {filtered.map((reg) => {
                        const game = games.find((g) => g.id === reg.gameId);
                        return (
                          <tr key={reg.id} className="transition-colors hover:bg-white/[0.03]">
                            <td className="whitespace-nowrap py-3 pr-4 font-bold text-white">
                              {reg.code}
                            </td>
                            <td className="whitespace-nowrap py-3 px-3 font-bold text-white">
                              {reg.fullName}
                            </td>
                            <td className="whitespace-nowrap py-3 px-3 text-neutral-400">
                              {reg.department}
                            </td>
                            <td className="whitespace-nowrap py-3 px-3">
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-xs font-bold text-white">
                                <GameIcon gameId={reg.gameId} size={13} />
                                {game?.name || reg.gameId}
                              </span>
                            </td>
                            <td className="whitespace-nowrap py-3 px-3 text-neutral-300">
                              {reg.partnerName
                                ? `Dupla com ${reg.partnerName}`
                                : reg.gameId === 'matraquilhos'
                                  ? 'Individual (emparelhamento)'
                                  : reg.experienceLevel
                                    ? `Nível ${reg.experienceLevel}`
                                    : 'Individual'}
                            </td>
                            <td className="whitespace-nowrap py-3 px-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                  reg.status === 'Confirmada'
                                    ? 'bg-white text-[#08090c]'
                                    : 'bg-white/15 text-neutral-200'
                                }`}
                              >
                                {reg.status}
                              </span>
                            </td>
                            <td className="py-3 pl-2 text-right">
                              {canDeleteReg(reg) && (
                                <button
                                  type="button"
                                  disabled={deletingId === reg.id}
                                  onClick={() => handleDelete(reg.id)}
                                  title="Cancelar inscrição"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/10 hover:text-white disabled:opacity-50"
                                >
                                  {deletingId === reg.id ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    <Trash2 size={15} />
                                  )}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </Reveal>

          <QuickNavBar activeTab="inscricao" user={currentUser} onNavigate={onNavigate} />
        </div>
      </section>
    </div>
  );
};
