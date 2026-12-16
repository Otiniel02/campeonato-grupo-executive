import React, { useState } from 'react';
import { Check, CheckCircle2, Copy, ShieldCheck, X } from 'lucide-react';
import { GameInfo, Registration, RuleSection } from '../types';

/* ==================== CONFIRMATION TICKET MODAL ==================== */
interface ConfirmationModalProps {
  registration: Registration | null;
  games: GameInfo[];
  onClose: () => void;
  onViewCalendar: () => void;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  registration,
  games,
  onClose,
  onViewCalendar,
}) => {
  const [copied, setCopied] = useState(false);

  if (!registration) return null;

  const game = games.find((g) => g.id === registration.gameId);

  const handleCopy = () => {
    navigator.clipboard?.writeText(registration.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="gamified-modal-enter relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/18 bg-[#0f1116] p-6 text-white shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-neutral-300 hover:bg-white hover:text-[#08090c]"
        >
          <X size={16} />
        </button>

        <div className="text-center">
          <div className="pop-badge mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#08090c] shadow-sm">
            <CheckCircle2 size={28} />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-white">
            Inscrição Confirmada!
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            A tua participação nas Competições do{' '}
            <strong className="text-white">Grupo Executive</strong> foi registada com sucesso.
          </p>
        </div>

        <div className="my-5 rounded-xl border border-dashed border-white/20 bg-white/[0.04] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Código de Inscrição
              </span>
              <strong className="text-lg font-extrabold tracking-wide text-white">
                {registration.code}
              </strong>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white hover:border-white/50"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>

          <dl className="divide-y divide-white/10 text-sm">
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-neutral-400">Colaborador</dt>
              <dd className="font-bold text-white text-right">{registration.fullName}</dd>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-neutral-400">Departamento</dt>
              <dd className="font-bold text-white text-right">{registration.department}</dd>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-neutral-400">Modalidade</dt>
              <dd className="font-bold text-white text-right">{game?.name}</dd>
            </div>
            {registration.partnerName && (
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-neutral-400">Parceiro de Dupla</dt>
                <dd className="font-bold text-white text-right">{registration.partnerName}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onViewCalendar();
            }}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-white/20 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-white hover:border-white/50"
          >
            Ver Calendário
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-metallic inline-flex flex-1 items-center justify-center rounded-full px-4 py-2.5 text-sm font-extrabold text-[#08090c]"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== RULES QUICK-VIEW MODAL ==================== */
interface RulesModalProps {
  isOpen: boolean;
  rulesSections: RuleSection[];
  onClose: () => void;
  onOpenFullRules?: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({
  isOpen,
  rulesSections,
  onClose,
  onOpenFullRules,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop-enter fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="gamified-modal-enter relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/18 bg-[#0f1116] p-6 text-white shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-neutral-300 hover:bg-white hover:text-[#08090c]"
        >
          <X size={16} />
        </button>

        <div className="mb-5 flex items-center gap-3 pr-8">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white">
            <ShieldCheck size={20} />
          </span>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
              Regulamento do Campeonato
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400">
              Grupo Executive — Competições Internas 2026
            </p>
          </div>
        </div>

        <div className="mb-6 space-y-3">
          {rulesSections.map((sec) => (
            <div
              key={sec.id}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
            >
              <h4 className="mb-2 text-sm font-extrabold text-white">{sec.title}</h4>
              <ul className="list-disc space-y-1.5 pl-5 text-xs sm:text-sm leading-relaxed text-neutral-300">
                {sec.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {onOpenFullRules && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullRules();
              }}
              className="inline-flex flex-1 items-center justify-center rounded-full border border-white/20 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-white hover:border-white/50"
            >
              Abrir Regulamento Completo
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="btn-metallic inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold text-[#08090c]"
          >
            <Check size={16} />
            <span>Compreendi e Aceito</span>
          </button>
        </div>
      </div>
    </div>
  );
};
