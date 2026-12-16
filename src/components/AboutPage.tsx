import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  Handshake,
  HelpCircle,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Shield,
  Sparkles,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/championshipData';
import { submitContactApi } from '../services/api';
import { CmsConfig, NavTab, User } from '../types';
import { CustomSectionsRenderer } from './CustomSectionsRenderer';
import { QuickNavBar } from './QuickNavBar';
import { Reveal } from './Reveal';

interface AboutPageProps {
  cms: CmsConfig;
  currentUser: User | null;
  participantsCount: number;
  onGoToRegister: () => void;
  onGoToRules: () => void;
  onNavigate: (tab: NavTab) => void;
}

const VALUE_ICON_MAP = {
  handshake: Handshake,
  target: Target,
  sparkles: Sparkles,
  trophy: Trophy,
  users: Users,
  shield: Shield,
};

export const AboutPage: React.FC<AboutPageProps> = ({
  cms,
  currentUser,
  participantsCount,
  onGoToRegister,
  onGoToRules,
  onNavigate,
}) => {
  const [name, setName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [subject, setSubject] = useState('Questão Geral');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (currentUser) {
      setName((prev) => prev || currentUser.fullName);
      setEmail((prev) => prev || currentUser.email);
    }
  }, [currentUser]);

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Preenche todos os campos obrigatórios.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitContactApi({
        name: name.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
      });
      setSavedId(saved.id);
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar mensagem.');
    } finally {
      setSubmitting(false);
    }
  };

  const { pages, brand, values, committee, faqItems, games } = cms;

  return (
    <div className="relative flex-1 overflow-hidden bg-[#07080a] text-white">
      <div className="arena-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />

      <section className="relative z-10 border-b border-white/10 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              <span className="inline-block h-0.5 w-5 rounded-full bg-white" />
              <span>{pages.sobre.badge}</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
              {pages.sobre.title}
            </h1>
          </div>
          <p className="max-w-[50ch] text-xs sm:text-sm text-neutral-400">
            {pages.sobre.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {/* CONCISE MISSION & METRICS */}
          <Reveal>
            <div className="rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-5 lg:gap-6">
                <div className="lg:col-span-7 space-y-3">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    <Compass size={14} className="text-white" />
                    <span>{pages.sobre.missionBadge}</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-snug">
                    {pages.sobre.missionTitle}
                  </h2>
                  <p className="max-w-[58ch] text-xs sm:text-sm leading-relaxed text-neutral-300">
                    {pages.sobre.missionText}
                  </p>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={onGoToRegister}
                      className="btn-metallic inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-extrabold text-[#08090c]"
                    >
                      <span>Inscreve-te Agora</span>
                      <ArrowRight size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={onGoToRules}
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:border-white/50"
                    >
                      <BookOpen size={14} />
                      <span>Ver Regulamento</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                  {[
                    { value: String(games.length), label: 'Modalidades', icon: Award },
                    { value: String(DEPARTMENTS.length - 1), label: 'Departamentos', icon: Building2 },
                    { value: String(participantsCount), label: 'Inscrições Activas', icon: Users },
                    { value: '100%', label: 'Desportivismo', icon: Handshake },
                  ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div
                        key={stat.label}
                        className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-extrabold tracking-tight text-white">
                            {stat.value}
                          </span>
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#08090c]">
                            <Icon size={14} />
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] font-semibold text-neutral-400">
                          {stat.label}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>

          {/* VALUES */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {values.map((val, idx) => {
              const Icon = VALUE_ICON_MAP[val.icon] || Handshake;
              return (
                <Reveal key={val.id} delay={idx * 60}>
                  <div className="h-full rounded-2xl border border-white/12 bg-[#111318] p-5">
                    <div className="mb-3 flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-white">
                        <Icon size={19} />
                      </span>
                      <h3 className="text-base font-extrabold text-white">{val.title}</h3>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-neutral-400">
                      {val.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {committee.length > 0 && (
            <Reveal delay={50}>
              <div className="rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
                <h2 className="mb-4 inline-flex items-center gap-2.5 text-lg font-extrabold text-white">
                  <span className="inline-block h-0.5 w-5 rounded-full bg-white" />
                  <span>{pages.sobre.committeeHeading || 'Comissão Organizadora'}</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {committee.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                    >
                      <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#08090c]">
                        {m.team}
                      </span>
                      <h3 className="mt-2.5 text-sm font-extrabold text-white">{m.role}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                        {m.description}
                      </p>
                      <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-neutral-400">
                        <MapPin size={12} className="shrink-0 text-white" />
                        <span>{m.location}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          )}

          {/* FAQ & CONTACT */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Reveal delay={40}>
              <div className="h-full rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6 flex flex-col">
                <div className="mb-4 flex items-center gap-2.5">
                  <HelpCircle size={19} className="shrink-0 text-white" />
                  <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                    {pages.sobre.faqHeading || 'Perguntas Frequentes'}
                  </h3>
                </div>

                <div className="space-y-2.5 flex-1">
                  {faqItems.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={item.id || item.q}
                        className={`rounded-xl border transition-colors ${
                          isOpen
                            ? 'border-white/25 bg-white/[0.06]'
                            : 'border-white/10 bg-white/[0.02]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs sm:text-sm font-bold text-white"
                        >
                          <span>{item.q}</span>
                          <ChevronDown
                            size={16}
                            className={`shrink-0 text-neutral-400 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="dropdown-enter px-4 pb-3.5 text-xs sm:text-sm leading-relaxed text-neutral-300">
                            {item.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-xs text-neutral-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail size={14} className="text-white" />
                    <strong className="text-white">{brand.institutionalEmail}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone size={14} className="text-white" />
                    <span>{brand.institutionalPhone}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={14} className="text-white" />
                    <span>{brand.headquarters}</span>
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <div className="h-full rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-2.5">
                  <MessageSquare size={19} className="shrink-0 text-white" />
                  <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                    {pages.sobre.contactHeading || 'Contactar Organização'}
                  </h3>
                </div>

                {savedId ? (
                  <div className="dropdown-enter rounded-xl border border-white/15 bg-white/[0.04] p-6 text-center">
                    <CheckCircle2 size={34} className="mx-auto mb-2 text-white" />
                    <h4 className="text-base font-extrabold text-white">
                      Mensagem enviada com sucesso!
                    </h4>
                    <p className="mx-auto mt-1 mb-4 max-w-[40ch] text-xs sm:text-sm text-neutral-300">
                      A Comissão Organizadora recebeu a tua mensagem e responderá brevemente.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSavedId(null)}
                      className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:border-white"
                    >
                      Enviar nova mensagem
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContact} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-neutral-200">Nome</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="O teu nome"
                          required
                          className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-neutral-200">
                          E-mail corporativo
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nome@grupoexecutive.pt"
                          required
                          className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-neutral-200">
                        Assunto
                      </label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Ex.: Formação de duplas ou horários"
                        className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-neutral-200">
                        Mensagem
                      </label>
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Escreve a tua questão ou sugestão..."
                        required
                        rows={3}
                        className="w-full rounded-xl border border-white/15 bg-white/[0.05] p-3 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60 resize-y"
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="rounded-xl border border-white/25 bg-white/[0.08] px-3 py-2 text-xs font-semibold text-white"
                      >
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-metallic inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-extrabold text-[#08090c] disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>A enviar...</span>
                        </>
                      ) : (
                        <>
                          <Send size={15} />
                          <span>Enviar Mensagem</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>

          <QuickNavBar activeTab="sobre" user={currentUser} onNavigate={onNavigate} />
        </div>
      </section>

      <CustomSectionsRenderer
        sections={cms.customSections}
        page="sobre"
        onNavigate={onNavigate}
      />
    </div>
  );
};
