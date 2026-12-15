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
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-[#0f1115]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="modal-panel-enter relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-neutral-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-[#111317]"
        >
          <X size={18} />
        </button>

        <div className="text-center">
          <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#111317] text-white shadow-sm">
            <CheckCircle2 size={28} />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-[#111317]">
            Inscrição Confirmada!
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            A tua participação nos Campeonatos do{' '}
            <strong className="text-[#111317]">Grupo Executive</strong> foi registada com sucesso.
          </p>
        </div>

        <div className="my-5 rounded-xl border border-dashed border-neutral-300 bg-[#f4f5f8] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between border-b border-neutral-200 pb-3">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Código de Inscrição
              </span>
              <strong className="text-lg font-extrabold tracking-wide text-[#111317]">
                {registration.code}
              </strong>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#111317] hover:border-[#111317]"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>

          <dl className="divide-y divide-neutral-200/80 text-sm">
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-neutral-500">Colaborador</dt>
              <dd className="font-bold text-[#111317] text-right">{registration.fullName}</dd>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-neutral-500">Departamento</dt>
              <dd className="font-bold text-[#111317] text-right">{registration.department}</dd>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-neutral-500">Modalidade</dt>
              <dd className="font-bold text-[#111317] text-right">{game?.name}</dd>
            </div>
            {registration.partnerName && (
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-neutral-500">Parceiro de Dupla</dt>
                <dd className="font-bold text-[#111317] text-right">{registration.partnerName}</dd>
              </div>
            )}
            {!registration.partnerName && registration.gameId === 'matraquilhos' && (
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-neutral-500">Emparelhamento</dt>
                <dd className="font-bold text-neutral-700 text-right">
                  A aguardar atribuição de dupla
                </dd>
              </div>
            )}
            {registration.experienceLevel && (
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-neutral-500">Nível</dt>
                <dd className="font-bold text-[#111317] text-right">
                  {registration.experienceLevel}
                </dd>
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
            className="inline-flex flex-1 items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#111317] hover:border-[#111317]"
          >
            Ver Calendário
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#111317] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#242830]"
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
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-[#0f1115]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="modal-panel-enter relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-neutral-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-[#111317]"
        >
          <X size={18} />
        </button>

        <div className="mb-5 flex items-center gap-3 pr-8">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#eceef2] text-[#111317]">
            <ShieldCheck size={22} />
          </span>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#111317]">
              Regulamento do Campeonato
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500">
              Grupo Executive — Competições Internas 2026
            </p>
          </div>
        </div>

        <div className="mb-6 space-y-3">
          {rulesSections.map((sec) => (
            <div
              key={sec.id}
              className="rounded-xl border border-neutral-200/80 bg-[#f7f8fa] p-4"
            >
              <h4 className="mb-2 text-sm font-extrabold text-[#111317]">{sec.title}</h4>
              <ul className="list-disc space-y-1.5 pl-5 text-xs sm:text-sm leading-relaxed text-neutral-600">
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
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#111317] hover:border-[#111317]"
            >
              Abrir Regulamento Completo
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#111317] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#242830]"
          >
            <Check size={17} />
            <span>Compreendi e Aceito</span>
          </button>
        </div>
      </div>
    </div>
  );
};
