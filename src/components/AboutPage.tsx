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
import { submitContactApi } from '../services/api';
import { CmsConfig, NavTab, User } from '../types';
import { CustomSectionsRenderer } from './CustomSectionsRenderer';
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
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0f1115] via-[#1c2028] to-[#343a46] pt-8 pb-14 sm:pt-10 sm:pb-16 text-white">
        <div
          className="pointer-events-none absolute -top-10 right-[8%] h-[150%] w-52 -skew-x-[28deg] bg-gradient-to-b from-white/10 to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-2.5 inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-neutral-300">
            <span className="inline-block h-0.5 w-6 rounded-full bg-white" />
            <span>{pages.sobre.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
            {pages.sobre.title}
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm sm:text-base leading-relaxed text-neutral-300">
            {pages.sobre.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-7 pb-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* CONCISE MISSION & METRICS */}
          <Reveal>
            <div className="rounded-xl border border-neutral-200/90 bg-white p-6 sm:p-8 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500">
                    <Compass size={15} className="text-[#111317]" />
                    <span>{pages.sobre.missionBadge}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111317] leading-snug">
                    {pages.sobre.missionTitle}
                  </h2>
                  <p className="max-w-[58ch] text-sm sm:text-base leading-relaxed text-neutral-600">
                    {pages.sobre.missionText}
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={onGoToRegister}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#111317] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#242830]"
                    >
                      <span>Participar na Edição 2026</span>
                      <ArrowRight size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={onGoToRules}
                      className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#111317] hover:border-[#111317]"
                    >
                      <BookOpen size={15} />
                      <span>Ver Regulamento</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
                  {[
                    { value: String(games.length), label: 'Modalidades', icon: Award },
                    { value: '8', label: 'Departamentos', icon: Building2 },
                    { value: String(participantsCount), label: 'Inscrições Activas', icon: Users },
                    { value: '100%', label: 'Desportivismo', icon: Handshake },
                  ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div
                        key={stat.label}
                        className="rounded-xl border border-neutral-200/80 bg-[#f7f8fa] p-4"
                      >
                        <span className="mb-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#111317] text-white">
                          <Icon size={16} />
                        </span>
                        <div className="text-2xl font-extrabold tracking-tight text-[#111317]">
                          {stat.value}
                        </div>
                        <div className="text-xs font-semibold text-neutral-500">{stat.label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>

          {/* VALUES + COMMITTEE COMPACT STRIP */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {values.map((val, idx) => {
              const Icon = VALUE_ICON_MAP[val.icon] || Handshake;
              return (
                <Reveal key={val.id} delay={idx * 60}>
                  <div className="h-full rounded-xl border border-neutral-200/90 bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#eceef2] text-[#111317]">
                        <Icon size={19} />
                      </span>
                      <h3 className="text-base font-extrabold text-[#111317]">{val.title}</h3>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-neutral-600">
                      {val.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {committee.length > 0 && (
            <Reveal delay={50}>
              <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                <h2 className="mb-4 inline-flex items-center gap-2.5 text-lg font-extrabold text-[#111317]">
                  <span className="inline-block h-0.5 w-5 rounded-full bg-[#111317]" />
                  <span>Comissão Organizadora</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {committee.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-neutral-200/80 bg-[#f7f8fa] p-4"
                    >
                      <span className="inline-flex rounded-md bg-[#111317] px-2 py-0.5 text-[10px] font-bold text-white">
                        {m.team}
                      </span>
                      <h3 className="mt-2 text-sm font-extrabold text-[#111317]">{m.role}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                        {m.description}
                      </p>
                      <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500">
                        <MapPin size={12} className="shrink-0 text-[#111317]" />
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
              <div className="h-full rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm flex flex-col">
                <div className="mb-4 flex items-center gap-2.5">
                  <HelpCircle size={19} className="shrink-0 text-[#111317]" />
                  <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#111317]">
                    Perguntas Frequentes
                  </h3>
                </div>

                <div className="space-y-2.5 flex-1">
                  {faqItems.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={item.id || item.q}
                        className={`rounded-xl border border-neutral-200/90 transition-colors ${
                          isOpen ? 'bg-[#f4f5f7]' : 'bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs sm:text-sm font-bold text-[#111317]"
                        >
                          <span>{item.q}</span>
                          <ChevronDown
                            size={16}
                            className={`shrink-0 text-neutral-500 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="dropdown-enter px-4 pb-3.5 text-xs sm:text-sm leading-relaxed text-neutral-600">
                            {item.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-neutral-200 pt-4 text-xs text-neutral-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail size={14} className="text-[#111317]" />
                    <strong className="text-[#111317]">{brand.institutionalEmail}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone size={14} className="text-[#111317]" />
                    <span>{brand.institutionalPhone}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={14} className="text-[#111317]" />
                    <span>{brand.headquarters}</span>
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <div className="h-full rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2.5">
                  <MessageSquare size={19} className="shrink-0 text-[#111317]" />
                  <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#111317]">
                    Contactar Organização
                  </h3>
                </div>

                {savedId ? (
                  <div className="dropdown-enter rounded-xl border border-neutral-200 bg-[#f4f5f7] p-6 text-center">
                    <CheckCircle2 size={34} className="mx-auto mb-2 text-[#111317]" />
                    <h4 className="text-base font-extrabold text-[#111317]">
                      Mensagem enviada com sucesso!
                    </h4>
                    <p className="mx-auto mt-1 mb-4 max-w-[40ch] text-xs sm:text-sm text-neutral-600">
                      A Comissão Organizadora recebeu a tua mensagem e responderá brevemente.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSavedId(null)}
                      className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-[#111317] hover:border-[#111317]"
                    >
                      Enviar nova mensagem
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContact} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#111317]">Nome</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="O teu nome"
                          required
                          className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#111317]">
                          E-mail corporativo
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nome@grupoexecutive.pt"
                          required
                          className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#111317]">Assunto</label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Ex.: Formação de duplas ou horários"
                        className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#111317]">
                        Mensagem
                      </label>
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Escreve a tua questão ou sugestão..."
                        required
                        rows={3}
                        className="w-full rounded-lg border border-neutral-300 bg-white p-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317] resize-y"
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                      >
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#111317] px-5 text-sm font-semibold text-white hover:bg-[#242830] disabled:opacity-60"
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
        </div>
      </section>

      <CustomSectionsRenderer
        sections={cms.customSections}
        page="sobre"
        onNavigate={onNavigate}
      />
    </>
  );
};
