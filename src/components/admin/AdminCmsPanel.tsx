import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  ListChecks,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import { saveAdminCmsApi, uploadAdminMediaApi } from '../../services/api';
import {
  CalendarEvent,
  CmsConfig,
  CommitteeItem,
  CustomSection,
  FaqItem,
  GameId,
  NavItemConfig,
  NavTab,
  RulePillarItem,
  RuleSection,
  ValueItem,
} from '../../types';

interface AdminCmsPanelProps {
  cms: CmsConfig;
  onCmsUpdated: (cms: CmsConfig) => void;
}

type CmsSubTab = 'identidade' | 'paginas' | 'modalidades' | 'institucional' | 'seccoes' | 'conteudos';

export const AdminCmsPanel: React.FC<AdminCmsPanelProps> = ({ cms, onCmsUpdated }) => {
  const [subTab, setSubTab] = useState<CmsSubTab>('identidade');
  const [draft, setDraft] = useState<CmsConfig>(cms);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    setDraft(cms);
  }, [cms]);

  const showMsg = (type: 'ok' | 'err', msg: string) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 4500);
  };

  const handleSave = async (label: string) => {
    setSaving(true);
    try {
      const updated = await saveAdminCmsApi(draft, label);
      onCmsUpdated(updated);
      showMsg('ok', `Alterações publicadas com sucesso (${label}).`);
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao guardar conteúdos.');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImage = (
    e: React.ChangeEvent<HTMLInputElement>,
    key: string,
    onUrl: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      showMsg('err', 'A imagem não pode ultrapassar os 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      setUploadingKey(key);
      try {
        const url = await uploadAdminMediaApi(reader.result, key);
        onUrl(url);
        showMsg('ok', 'Imagem carregada! Clica em "Publicar Alterações" para aplicar no site.');
      } catch (err) {
        showMsg('err', err instanceof Error ? err.message : 'Erro ao carregar imagem.');
      } finally {
        setUploadingKey(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Helpers
  const ui = draft.ui || {
    statsButtonLabel: 'Minhas Estatísticas',
    loginButtonLabel: 'Entrar',
    accountButtonLabel: 'A minha conta',
  };

  const authPages = draft.pages.auth || {
    loginTitle: 'Iniciar Sessão',
    loginSubtitle: 'Acede às tuas estatísticas, resultados e classificação.',
    registerTitle: 'Criar Conta',
    registerSubtitle: 'Regista-te para acompanhar o teu percurso nas Competições Internas.',
  };

  const rulesPillars = draft.rulesPillars || [];

  const addValue = () => {
    const item: ValueItem = {
      id: `val-${Date.now()}`,
      icon: 'handshake',
      title: 'Novo Valor',
      description: 'Descrição concisa deste princípio.',
    };
    setDraft((d) => ({ ...d, values: [...d.values, item] }));
  };

  const addCommittee = () => {
    const item: CommitteeItem = {
      id: `com-${Date.now()}`,
      role: 'Nova Função',
      team: 'Equipa',
      location: 'Sede Grupo Executive',
      description: 'Responsabilidades principais.',
    };
    setDraft((d) => ({ ...d, committee: [...d.committee, item] }));
  };

  const addCustomSection = () => {
    const newSec: CustomSection = {
      id: `sec-${Date.now()}`,
      page: 'inicio',
      title: 'Nova Secção de Destaque',
      subtitle: 'Novidade',
      content: 'Adiciona aqui informação breve e apelativa para os colaboradores.',
      imageUrl: '',
      ctaLabel: 'Saber mais',
      ctaTarget: 'competicoes',
      visible: true,
      order: (draft.customSections?.length || 0) + 1,
    };
    setDraft((d) => ({ ...d, customSections: [...(d.customSections || []), newSec] }));
  };

  const updateCustomSection = (id: string, patch: Partial<CustomSection>) => {
    setDraft((d) => ({
      ...d,
      customSections: (d.customSections || []).map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const removeCustomSection = (id: string) => {
    setDraft((d) => ({
      ...d,
      customSections: (d.customSections || []).filter((s) => s.id !== id),
    }));
  };

  const updateNavItem = (id: string, patch: Partial<NavItemConfig>) => {
    setDraft((d) => ({
      ...d,
      navItems: d.navItems.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    }));
  };

  const addNavItem = () => {
    const item: NavItemConfig = {
      id: `nav-${Date.now()}`,
      label: 'Novo Menu',
      target: 'competicoes',
      visibleInHeader: true,
      visibleInFooter: true,
      order: draft.navItems.length + 1,
    };
    setDraft((d) => ({ ...d, navItems: [...d.navItems, item] }));
  };

  const addCalendarEvent = () => {
    const ev: CalendarEvent = {
      id: `ev-${Date.now()}`,
      dateLabel: '28 de Dezembro',
      dayNumber: '28',
      month: 'DEZ',
      time: '17:30 - 19:00',
      title: 'Nova Jornada Oficial',
      description: 'Descrição breve da etapa.',
      location: 'Sede Grupo Executive',
      gameId: 'todos',
      phase: 'Eliminatórias',
    };
    setDraft((d) => ({ ...d, calendarEvents: [...d.calendarEvents, ev] }));
  };

  const addRulePillar = () => {
    const pil: RulePillarItem = {
      id: `pil-${Date.now()}`,
      icon: 'trophy',
      title: 'Novo Destaque',
      desc: 'Descrição curta.',
    };
    setDraft((d) => ({ ...d, rulesPillars: [...(d.rulesPillars || []), pil] }));
  };

  const addRuleSection = () => {
    const sec: RuleSection = {
      id: `regra-${Date.now()}`,
      title: 'Nova Secção do Regulamento',
      items: ['Descreve aqui a norma aplicável.'],
    };
    setDraft((d) => ({ ...d, rulesSections: [...d.rulesSections, sec] }));
  };

  const addFaq = () => {
    const item: FaqItem = {
      id: `faq-${Date.now()}`,
      q: 'Nova pergunta frequente?',
      a: 'Resposta clara e directa.',
    };
    setDraft((d) => ({ ...d, faqItems: [...d.faqItems, item] }));
  };

  const tabs: {
    id: CmsSubTab;
    label: string;
    icon: React.ComponentType<{ size?: number | string }>;
  }[] = [
    { id: 'identidade', label: 'Identidade & Imagens', icon: Globe },
    { id: 'paginas', label: 'Textos das Páginas', icon: FileText },
    { id: 'modalidades', label: 'Jogos & Fotografias', icon: Trophy },
    { id: 'institucional', label: 'Valores & Comissão', icon: Sparkles },
    { id: 'seccoes', label: 'Secções & Menus', icon: Layers },
    { id: 'conteudos', label: 'Calendário, Regras & FAQ', icon: ListChecks },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#111317]">
            Gestão Completa do Website (Textos & Imagens)
          </h2>
          <p className="text-xs text-neutral-500">
            Controla todos os títulos, descrições, botões, fotografias dos jogos, troféu, logótipo,
            regras, calendário e secções sem tocar em código.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => handleSave(tabs.find((t) => t.id === subTab)?.label || 'conteúdos')}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111317] px-4 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#242830] disabled:opacity-60"
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          <span>Publicar Alterações</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === 'ok'
              ? 'border-neutral-200 bg-[#f4f5f8] text-[#111317]'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <CheckCircle2 size={15} />
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-neutral-200 bg-white p-1.5">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                subTab === t.id
                  ? 'bg-[#111317] text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-[#111317]'
              }`}
            >
              <Icon size={14} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== 1. IDENTIDADE & IMAGENS PRINCIPAIS ==================== */}
      {subTab === 'identidade' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#111317]">
              Logótipo, Troféu & Imagens de Destaque
            </h3>

            {/* Logótipo */}
            <div className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#111317]">Logótipo Principal</span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-[#111317] hover:border-[#111317]">
                  {uploadingKey === 'logo' ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Upload size={13} />
                  )}
                  <span>Carregar logótipo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      handleUploadImage(e, 'logo', (url) =>
                        setDraft((d) => ({ ...d, brand: { ...d.brand, logoUrl: url } }))
                      )
                    }
                  />
                </label>
              </div>
              <div className="flex h-14 items-center justify-center rounded-lg border border-neutral-200 bg-[#07080a] p-3">
                <img
                  src={draft.brand.logoUrl}
                  alt="Logótipo"
                  className="max-h-8 w-auto object-contain brightness-0 invert"
                />
              </div>
              <input
                type="text"
                value={draft.brand.logoUrl}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, brand: { ...d.brand, logoUrl: e.target.value } }))
                }
                placeholder="/images/logo-grupo-executive.png"
                className="h-9 w-full rounded-lg border border-neutral-300 bg-white px-3 text-xs"
              />
            </div>

            {/* Troféu Principal */}
            <div className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#111317]">
                  Troféu Principal (Página Inicial)
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-[#111317] hover:border-[#111317]">
                  {uploadingKey === 'trophy' ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Upload size={13} />
                  )}
                  <span>Carregar troféu (PNG)</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      handleUploadImage(e, 'trophy', (url) =>
                        setDraft((d) => ({ ...d, brand: { ...d.brand, trophyImageUrl: url } }))
                      )
                    }
                  />
                </label>
              </div>
              <div className="flex h-28 items-center justify-center rounded-lg border border-neutral-200 bg-[#07080a] p-2">
                <img
                  src={draft.brand.trophyImageUrl || '/images/hero-trophy-gold.png'}
                  alt="Troféu"
                  className="max-h-24 w-auto object-contain"
                />
              </div>
              <input
                type="text"
                value={draft.brand.trophyImageUrl || '/images/hero-trophy-gold.png'}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    brand: { ...d.brand, trophyImageUrl: e.target.value },
                  }))
                }
                className="h-9 w-full rounded-lg border border-neutral-300 bg-white px-3 text-xs"
              />
            </div>

            {/* Imagem de Fundo Lateral */}
            <div className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#111317]">
                  Imagem Atmosférica de Fundo (Início)
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-[#111317] hover:border-[#111317]">
                  {uploadingKey === 'hero-accent' ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Upload size={13} />
                  )}
                  <span>Carregar imagem</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      handleUploadImage(e, 'hero-accent', (url) =>
                        setDraft((d) => ({
                          ...d,
                          brand: { ...d.brand, heroAccentImageUrl: url },
                        }))
                      )
                    }
                  />
                </label>
              </div>
              <input
                type="text"
                value={draft.brand.heroAccentImageUrl || '/images/xadrez-hd.jpg'}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    brand: { ...d.brand, heroAccentImageUrl: e.target.value },
                  }))
                }
                className="h-9 w-full rounded-lg border border-neutral-300 bg-white px-3 text-xs"
              />
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#111317]">
              Informação Institucional & Rótulos do Cabeçalho
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#111317]">Nome da marca</label>
                <input
                  type="text"
                  value={draft.brand.siteName}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, brand: { ...d.brand, siteName: e.target.value } }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs font-medium"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#111317]">
                  Título da aba do navegador
                </label>
                <input
                  type="text"
                  value={draft.brand.tagline}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, brand: { ...d.brand, tagline: e.target.value } }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 rounded-xl border border-neutral-200 bg-[#f7f8fa] p-3.5">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#111317]">
                  Botão Estatísticas
                </label>
                <input
                  type="text"
                  value={ui.statsButtonLabel}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      ui: { ...ui, statsButtonLabel: e.target.value },
                    }))
                  }
                  className="h-8 w-full rounded-lg border border-neutral-300 bg-white px-2.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#111317]">
                  Botão Entrar
                </label>
                <input
                  type="text"
                  value={ui.loginButtonLabel}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      ui: { ...ui, loginButtonLabel: e.target.value },
                    }))
                  }
                  className="h-8 w-full rounded-lg border border-neutral-300 bg-white px-2.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#111317]">
                  Botão Conta
                </label>
                <input
                  type="text"
                  value={ui.accountButtonLabel}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      ui: { ...ui, accountButtonLabel: e.target.value },
                    }))
                  }
                  className="h-8 w-full rounded-lg border border-neutral-300 bg-white px-2.5 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#111317]">
                  E-mail institucional
                </label>
                <input
                  type="email"
                  value={draft.brand.institutionalEmail}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      brand: { ...d.brand, institutionalEmail: e.target.value },
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs font-medium"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#111317]">Telefone</label>
                <input
                  type="text"
                  value={draft.brand.institutionalPhone}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      brand: { ...d.brand, institutionalPhone: e.target.value },
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs font-medium"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#111317]">
                Sede / Localização
              </label>
              <input
                type="text"
                value={draft.brand.headquarters}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, brand: { ...d.brand, headquarters: e.target.value } }))
                }
                className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['linkedin', 'instagram', 'youtube'] as const).map((net) => (
                <div key={net}>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-neutral-500">
                    {net}
                  </label>
                  <input
                    type="url"
                    value={draft.brand.socialLinks[net]}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        brand: {
                          ...d.brand,
                          socialLinks: { ...d.brand.socialLinks, [net]: e.target.value },
                        },
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. TEXTOS DE TODAS AS PÁGINAS ==================== */}
      {subTab === 'paginas' && (
        <div className="space-y-5">
          {/* Página Inicial */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-[#111317]">Página Inicial</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold">Título (1.ª linha)</label>
                <input
                  type="text"
                  value={draft.home.heroTitleLine1}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, home: { ...d.home, heroTitleLine1: e.target.value } }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Prefixo (2.ª linha)</label>
                <input
                  type="text"
                  value={draft.home.heroTitlePrefix}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      home: { ...d.home, heroTitlePrefix: e.target.value },
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Destaque (2.ª linha)</label>
                <input
                  type="text"
                  value={draft.home.heroTitleHighlight}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      home: { ...d.home, heroTitleHighlight: e.target.value },
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">Texto de apoio</label>
              <textarea
                rows={2}
                value={draft.home.heroSubtitle}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, home: { ...d.home, heroSubtitle: e.target.value } }))
                }
                className="w-full rounded-lg border border-neutral-300 p-2.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold">Botão principal</label>
                <input
                  type="text"
                  value={draft.home.heroPrimaryCta}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, home: { ...d.home, heroPrimaryCta: e.target.value } }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Botão secundário (autenticado)</label>
                <input
                  type="text"
                  value={draft.home.heroSecondaryCta}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      home: { ...d.home, heroSecondaryCta: e.target.value },
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Título da secção dos jogos</label>
                <input
                  type="text"
                  value={draft.home.modalitiesHeading}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      home: { ...d.home, modalitiesHeading: e.target.value },
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-3 text-xs font-bold"
                />
              </div>
            </div>
          </div>

          {/* Todas as Páginas Internas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                { key: 'competicoes', label: 'Página Competições' },
                { key: 'classificacao', label: 'Página Classificação' },
                { key: 'calendario', label: 'Página Calendário' },
                { key: 'regulamento', label: 'Página Regulamento' },
                { key: 'sobre', label: 'Página Sobre Nós' },
                { key: 'inscricao', label: 'Página Inscrição' },
              ] as const
            ).map(({ key, label }) => {
              const pg = draft.pages[key];
              return (
                <div
                  key={key}
                  className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2.5"
                >
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                    {label}
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={pg.badge}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          pages: { ...d.pages, [key]: { ...d.pages[key], badge: e.target.value } },
                        }))
                      }
                      placeholder="Etiqueta"
                      className="h-9 rounded-lg border border-neutral-300 px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={pg.title}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          pages: { ...d.pages, [key]: { ...d.pages[key], title: e.target.value } },
                        }))
                      }
                      placeholder="Título"
                      className="h-9 rounded-lg border border-neutral-300 px-2.5 text-xs font-bold"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={pg.subtitle}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        pages: {
                          ...d.pages,
                          [key]: { ...d.pages[key], subtitle: e.target.value },
                        },
                      }))
                    }
                    placeholder="Descrição"
                    className="w-full rounded-lg border border-neutral-300 p-2.5 text-xs"
                  />
                  {key === 'calendario' && (
                    <input
                      type="text"
                      value={draft.pages.calendario.programHeading || 'Programa dos Jogos'}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          pages: {
                            ...d.pages,
                            calendario: {
                              ...d.pages.calendario,
                              programHeading: e.target.value,
                            },
                          },
                        }))
                      }
                      placeholder="Título da grelha de eventos"
                      className="h-8 w-full rounded-lg border border-neutral-300 px-2.5 text-xs"
                    />
                  )}
                  {key === 'regulamento' && (
                    <div className="grid grid-cols-2 gap-2 border-t border-neutral-100 pt-2">
                      <input
                        type="text"
                        value={draft.pages.regulamento.rulesHeading || 'Normas por Modalidade'}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            pages: {
                              ...d.pages,
                              regulamento: {
                                ...d.pages.regulamento,
                                rulesHeading: e.target.value,
                              },
                            },
                          }))
                        }
                        placeholder="Título das normas"
                        className="h-8 rounded-lg border border-neutral-300 px-2.5 text-xs"
                      />
                      <input
                        type="text"
                        value={draft.pages.regulamento.ctaTitle || 'Pronto para competir?'}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            pages: {
                              ...d.pages,
                              regulamento: { ...d.pages.regulamento, ctaTitle: e.target.value },
                            },
                          }))
                        }
                        placeholder="Título do bloco final"
                        className="h-8 rounded-lg border border-neutral-300 px-2.5 text-xs"
                      />
                    </div>
                  )}
                  {key === 'sobre' && (
                    <div className="space-y-2 border-t border-neutral-100 pt-2">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={draft.pages.sobre.missionBadge}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              pages: {
                                ...d.pages,
                                sobre: { ...d.pages.sobre, missionBadge: e.target.value },
                              },
                            }))
                          }
                          placeholder="Etiqueta Missão"
                          className="h-8 rounded-lg border border-neutral-300 px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.pages.sobre.committeeHeading || 'Comissão Organizadora'}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              pages: {
                                ...d.pages,
                                sobre: { ...d.pages.sobre, committeeHeading: e.target.value },
                              },
                            }))
                          }
                          placeholder="Título Comissão"
                          className="h-8 rounded-lg border border-neutral-300 px-2.5 text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        value={draft.pages.sobre.missionTitle}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            pages: {
                              ...d.pages,
                              sobre: { ...d.pages.sobre, missionTitle: e.target.value },
                            },
                          }))
                        }
                        placeholder="Título da Missão"
                        className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs font-bold"
                      />
                      <textarea
                        rows={2}
                        value={draft.pages.sobre.missionText}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            pages: {
                              ...d.pages,
                              sobre: { ...d.pages.sobre, missionText: e.target.value },
                            },
                          }))
                        }
                        placeholder="Texto da Missão"
                        className="w-full rounded-lg border border-neutral-300 p-2.5 text-xs"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Páginas de Autenticação */}
          <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
              Páginas de Autenticação (Entrar / Criar Conta)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <input
                  type="text"
                  value={authPages.loginTitle}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      pages: { ...d.pages, auth: { ...authPages, loginTitle: e.target.value } },
                    }))
                  }
                  placeholder="Título Iniciar Sessão"
                  className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs font-bold"
                />
                <input
                  type="text"
                  value={authPages.loginSubtitle}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      pages: { ...d.pages, auth: { ...authPages, loginSubtitle: e.target.value } },
                    }))
                  }
                  placeholder="Subtítulo Iniciar Sessão"
                  className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs"
                />
              </div>
              <div className="space-y-2">
                <input
                  type="text"
                  value={authPages.registerTitle}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      pages: { ...d.pages, auth: { ...authPages, registerTitle: e.target.value } },
                    }))
                  }
                  placeholder="Título Criar Conta"
                  className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs font-bold"
                />
                <input
                  type="text"
                  value={authPages.registerSubtitle}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      pages: {
                        ...d.pages,
                        auth: { ...authPages, registerSubtitle: e.target.value },
                      },
                    }))
                  }
                  placeholder="Subtítulo Criar Conta"
                  className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 3. JOGOS & FOTOGRAFIAS ==================== */}
      {subTab === 'modalidades' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {draft.games.map((game, idx) => (
            <div
              key={game.id}
              className="rounded-xl border border-neutral-200 bg-white p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={game.image}
                    alt={game.name}
                    className="h-14 w-24 rounded-lg object-cover bg-[#14171c] border border-neutral-200"
                  />
                  <div>
                    <div className="text-sm font-extrabold text-[#111317]">{game.name}</div>
                    <div className="text-[11px] text-neutral-500">ID: {game.id}</div>
                  </div>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-[#111317] hover:border-[#111317]">
                  {uploadingKey === `game-${game.id}` ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <ImageIcon size={13} />
                  )}
                  <span>Carregar foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      handleUploadImage(e, `game-${game.id}`, (url) => {
                        setDraft((d) => ({
                          ...d,
                          games: d.games.map((g, i) => (i === idx ? { ...g, image: url } : g)),
                        }));
                      })
                    }
                  />
                </label>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold">URL / Caminho da imagem</label>
                <input
                  type="text"
                  value={game.image}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      games: d.games.map((g, i) =>
                        i === idx ? { ...g, image: e.target.value } : g
                      ),
                    }))
                  }
                  className="h-8 w-full rounded-lg border border-neutral-300 px-2.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold">Nome</label>
                  <input
                    type="text"
                    value={game.name}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        games: d.games.map((g, i) =>
                          i === idx ? { ...g, name: e.target.value } : g
                        ),
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold">Etiqueta</label>
                  <input
                    type="text"
                    value={game.badgeLabel}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        games: d.games.map((g, i) =>
                          i === idx ? { ...g, badgeLabel: e.target.value } : g
                        ),
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold">Vagas</label>
                  <input
                    type="number"
                    min={2}
                    value={game.maxSlots}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        games: d.games.map((g, i) =>
                          i === idx ? { ...g, maxSlots: Number(e.target.value) || 8 } : g
                        ),
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold">Local</label>
                  <input
                    type="text"
                    value={game.venue}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        games: d.games.map((g, i) =>
                          i === idx ? { ...g, venue: e.target.value } : g
                        ),
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold">Duração</label>
                  <input
                    type="text"
                    value={game.duration}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        games: d.games.map((g, i) =>
                          i === idx ? { ...g, duration: e.target.value } : g
                        ),
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold">Prémio</label>
                <input
                  type="text"
                  value={game.prize}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      games: d.games.map((g, i) =>
                        i === idx ? { ...g, prize: e.target.value } : g
                      ),
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-neutral-300 px-2.5 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold">Formato da competição</label>
                <textarea
                  rows={2}
                  value={game.formatDescription}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      games: d.games.map((g, i) =>
                        i === idx ? { ...g, formatDescription: e.target.value } : g
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-neutral-300 p-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold">
                  Pontos de destaque (1 por linha)
                </label>
                <textarea
                  rows={2}
                  value={game.highlights.join('\n')}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      games: d.games.map((g, i) =>
                        i === idx
                          ? {
                              ...g,
                              highlights: e.target.value
                                .split('\n')
                                .map((l) => l.trim())
                                .filter(Boolean),
                            }
                          : g
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-neutral-300 p-2 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== 4. VALORES & COMISSÃO ==================== */}
      {subTab === 'institucional' && (
        <div className="space-y-5">
          {/* Valores */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#111317]">Valores (Sobre Nós)</h3>
              <button
                type="button"
                onClick={addValue}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus size={13} />
                <span>Novo Valor</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {draft.values.map((val, idx) => (
                <div
                  key={val.id}
                  className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={val.icon}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          values: d.values.map((v, i) =>
                            i === idx ? { ...v, icon: e.target.value as ValueItem['icon'] } : v
                          ),
                        }))
                      }
                      className="h-8 rounded-lg border border-neutral-300 bg-white px-2 text-xs"
                    >
                      <option value="handshake">Equipa</option>
                      <option value="target">Objectivo</option>
                      <option value="sparkles">Energia</option>
                      <option value="trophy">Troféu</option>
                      <option value="users">Comunidade</option>
                      <option value="shield">Respeito</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          values: d.values.filter((_, i) => i !== idx),
                        }))
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-neutral-400 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={val.title}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        values: d.values.map((v, i) =>
                          i === idx ? { ...v, title: e.target.value } : v
                        ),
                      }))
                    }
                    className="h-8 w-full rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-bold"
                  />
                  <textarea
                    rows={2}
                    value={val.description}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        values: d.values.map((v, i) =>
                          i === idx ? { ...v, description: e.target.value } : v
                        ),
                      }))
                    }
                    className="w-full rounded-lg border border-neutral-300 bg-white p-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Comissão Organizadora */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#111317]">Comissão Organizadora</h3>
              <button
                type="button"
                onClick={addCommittee}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus size={13} />
                <span>Novo Membro / Equipa</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {draft.committee.map((m, idx) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-3.5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={m.team}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          committee: d.committee.map((c, i) =>
                            i === idx ? { ...c, team: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="Equipa"
                      className="h-8 flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-bold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          committee: d.committee.filter((_, i) => i !== idx),
                        }))
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-neutral-400 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={m.role}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        committee: d.committee.map((c, i) =>
                          i === idx ? { ...c, role: e.target.value } : c
                        ),
                      }))
                    }
                    placeholder="Função"
                    className="h-8 w-full rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={m.location}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        committee: d.committee.map((c, i) =>
                          i === idx ? { ...c, location: e.target.value } : c
                        ),
                      }))
                    }
                    placeholder="Localização"
                    className="h-8 w-full rounded-lg border border-neutral-300 bg-white px-2.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={m.description}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        committee: d.committee.map((c, i) =>
                          i === idx ? { ...c, description: e.target.value } : c
                        ),
                      }))
                    }
                    placeholder="Descrição"
                    className="w-full rounded-lg border border-neutral-300 bg-white p-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 5. SECÇÕES DINÂMICAS & MENUS ==================== */}
      {subTab === 'seccoes' && (
        <div className="space-y-6">
          {/* Secções Dinâmicas */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#111317]">Secções Dinâmicas</h3>
                <p className="text-xs text-neutral-500">
                  Adiciona blocos personalizados com texto, imagem e botão em qualquer página.
                </p>
              </div>
              <button
                type="button"
                onClick={addCustomSection}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-3.5 py-2 text-xs font-bold text-white"
              >
                <Plus size={14} />
                <span>Nova Secção</span>
              </button>
            </div>

            {(draft.customSections || []).length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-[#f7f8fa] p-6 text-center text-xs text-neutral-500">
                Ainda não existem secções personalizadas.
              </div>
            ) : (
              <div className="space-y-3">
                {draft.customSections.map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <select
                          value={sec.page}
                          onChange={(e) =>
                            updateCustomSection(sec.id, {
                              page: e.target.value as CustomSection['page'],
                            })
                          }
                          className="h-8 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-bold"
                        >
                          <option value="inicio">Página: Início</option>
                          <option value="competicoes">Página: Competições</option>
                          <option value="classificacao">Página: Classificação</option>
                          <option value="calendario">Página: Calendário</option>
                          <option value="regulamento">Página: Regulamento</option>
                          <option value="sobre">Página: Sobre Nós</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => updateCustomSection(sec.id, { visible: !sec.visible })}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                            sec.visible
                              ? 'bg-[#111317] text-white'
                              : 'bg-neutral-200 text-neutral-600'
                          }`}
                        >
                          {sec.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                          <span>{sec.visible ? 'Visível' : 'Oculta'}</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCustomSection(sec.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={13} />
                        <span>Eliminar</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={sec.subtitle}
                        onChange={(e) => updateCustomSection(sec.id, { subtitle: e.target.value })}
                        placeholder="Subtítulo / Etiqueta"
                        className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-xs"
                      />
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) => updateCustomSection(sec.id, { title: e.target.value })}
                        placeholder="Título da secção"
                        className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-bold"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={sec.content}
                      onChange={(e) => updateCustomSection(sec.id, { content: e.target.value })}
                      placeholder="Conteúdo da secção..."
                      className="w-full rounded-lg border border-neutral-300 bg-white p-2.5 text-xs"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 items-center">
                      <input
                        type="text"
                        value={sec.ctaLabel || ''}
                        onChange={(e) => updateCustomSection(sec.id, { ctaLabel: e.target.value })}
                        placeholder="Texto do botão (opcional)"
                        className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-xs"
                      />
                      <select
                        value={sec.ctaTarget || 'competicoes'}
                        onChange={(e) =>
                          updateCustomSection(sec.id, { ctaTarget: e.target.value as NavTab })
                        }
                        className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-xs"
                      >
                        <option value="competicoes">Destino: Competições</option>
                        <option value="classificacao">Destino: Classificação</option>
                        <option value="calendario">Destino: Calendário</option>
                        <option value="regulamento">Destino: Regulamento</option>
                        <option value="inscricao">Destino: Inscrição</option>
                        <option value="sobre">Destino: Sobre Nós</option>
                      </select>
                      <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-bold text-[#111317] hover:border-[#111317]">
                        <Upload size={13} />
                        <span>{sec.imageUrl ? 'Substituir imagem' : 'Carregar imagem'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) =>
                            handleUploadImage(e, `sec-${sec.id}`, (url) =>
                              updateCustomSection(sec.id, { imageUrl: url })
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Menus & Botões de Navegação */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#111317]">Menus & Navegação Rápida</h3>
                <p className="text-xs text-neutral-500">
                  Altera os nomes, ordem e visibilidade dos botões de navegação em todas as páginas.
                </p>
              </div>
              <button
                type="button"
                onClick={addNavItem}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus size={13} />
                <span>Adicionar item</span>
              </button>
            </div>

            <div className="space-y-2">
              {draft.navItems.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 md:grid-cols-12 items-center gap-2 rounded-xl border border-neutral-200 bg-[#f7f8fa] p-2.5"
                >
                  <input
                    type="number"
                    value={item.order}
                    onChange={(e) => updateNavItem(item.id, { order: Number(e.target.value) || 1 })}
                    className="md:col-span-1 h-8 rounded-lg border border-neutral-300 bg-white px-2 text-center text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => updateNavItem(item.id, { label: e.target.value })}
                    className="md:col-span-4 h-8 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-bold"
                  />
                  <select
                    value={item.target}
                    onChange={(e) => updateNavItem(item.id, { target: e.target.value as NavTab })}
                    className="md:col-span-4 h-8 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs"
                  >
                    <option value="inicio">Início</option>
                    <option value="competicoes">Competições</option>
                    <option value="classificacao">Classificação</option>
                    <option value="calendario">Calendário</option>
                    <option value="regulamento">Regulamento</option>
                    <option value="sobre">Sobre Nós</option>
                    <option value="inscricao">Inscrição</option>
                  </select>
                  <label className="md:col-span-2 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
                    <input
                      type="checkbox"
                      checked={item.visibleInHeader}
                      onChange={(e) => updateNavItem(item.id, { visibleInHeader: e.target.checked })}
                    />
                    Visível
                  </label>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          navItems: d.navItems.filter((n) => n.id !== item.id),
                        }))
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-neutral-400 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 6. CALENDÁRIO, REGRAS & FAQ ==================== */}
      {subTab === 'conteudos' && (
        <div className="space-y-6">
          {/* Calendário */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#111317]">Eventos do Calendário</h3>
              <button
                type="button"
                onClick={addCalendarEvent}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus size={13} />
                <span>Novo Evento</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {draft.calendarEvents.map((ev, idx) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-3.5 space-y-2"
                >
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                    <input
                      type="text"
                      value={ev.dayNumber}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          calendarEvents: d.calendarEvents.map((c, i) =>
                            i === idx ? { ...c, dayNumber: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="Dia"
                      className="h-8 rounded-lg border border-neutral-300 bg-white px-2 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={ev.month}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          calendarEvents: d.calendarEvents.map((c, i) =>
                            i === idx ? { ...c, month: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="Mês"
                      className="h-8 rounded-lg border border-neutral-300 bg-white px-2 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={ev.time}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          calendarEvents: d.calendarEvents.map((c, i) =>
                            i === idx ? { ...c, time: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="Horário"
                      className="h-8 rounded-lg border border-neutral-300 bg-white px-2 text-xs"
                    />
                    <select
                      value={ev.gameId}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          calendarEvents: d.calendarEvents.map((c, i) =>
                            i === idx ? { ...c, gameId: e.target.value as GameId | 'todos' } : c
                          ),
                        }))
                      }
                      className="h-8 rounded-lg border border-neutral-300 bg-white px-2 text-xs"
                    >
                      <option value="todos">Todas</option>
                      {draft.games.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={ev.location}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          calendarEvents: d.calendarEvents.map((c, i) =>
                            i === idx ? { ...c, location: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="Local"
                      className="h-8 rounded-lg border border-neutral-300 bg-white px-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          calendarEvents: d.calendarEvents.filter((_, i) => i !== idx),
                        }))
                      }
                      className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-red-200 bg-white text-xs font-bold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={13} />
                      <span>Remover</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={ev.title}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          calendarEvents: d.calendarEvents.map((c, i) =>
                            i === idx ? { ...c, title: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="Título do evento"
                      className="h-8 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={ev.description}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          calendarEvents: d.calendarEvents.map((c, i) =>
                            i === idx ? { ...c, description: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="Descrição"
                      className="h-8 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pilares do Regulamento */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#111317]">
                Destaques do Regulamento (4 cartões de resumo)
              </h3>
              <button
                type="button"
                onClick={addRulePillar}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus size={13} />
                <span>Novo Destaque</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {rulesPillars.map((pil, idx) => (
                <div
                  key={pil.id}
                  className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <select
                      value={pil.icon}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          rulesPillars: rulesPillars.map((p, i) =>
                            i === idx
                              ? { ...p, icon: e.target.value as RulePillarItem['icon'] }
                              : p
                          ),
                        }))
                      }
                      className="h-7 rounded border border-neutral-300 bg-white px-2 text-xs"
                    >
                      <option value="users">Equipa</option>
                      <option value="clock">Relógio</option>
                      <option value="shield">Escudo</option>
                      <option value="trophy">Troféu</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          rulesPillars: rulesPillars.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-neutral-400 hover:text-red-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={pil.title}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        rulesPillars: rulesPillars.map((p, i) =>
                          i === idx ? { ...p, title: e.target.value } : p
                        ),
                      }))
                    }
                    className="h-8 w-full rounded-lg border border-neutral-300 bg-white px-2 text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={pil.desc}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        rulesPillars: rulesPillars.map((p, i) =>
                          i === idx ? { ...p, desc: e.target.value } : p
                        ),
                      }))
                    }
                    className="h-8 w-full rounded-lg border border-neutral-300 bg-white px-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Secções de Regras */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#111317]">Secções do Regulamento</h3>
              <button
                type="button"
                onClick={addRuleSection}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus size={13} />
                <span>Nova Secção</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {draft.rulesSections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-3.5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          rulesSections: d.rulesSections.map((r, i) =>
                            i === idx ? { ...r, title: e.target.value } : r
                          ),
                        }))
                      }
                      className="h-8 flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-bold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          rulesSections: d.rulesSections.filter((_, i) => i !== idx),
                        }))
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={sec.items.join('\n')}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        rulesSections: d.rulesSections.map((r, i) =>
                          i === idx
                            ? {
                                ...r,
                                items: e.target.value
                                  .split('\n')
                                  .map((l) => l.trim())
                                  .filter(Boolean),
                              }
                            : r
                        ),
                      }))
                    }
                    placeholder="Uma regra por linha..."
                    className="w-full rounded-lg border border-neutral-300 bg-white p-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* FAQ */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#111317]">Perguntas Frequentes</h3>
              <button
                type="button"
                onClick={addFaq}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus size={13} />
                <span>Nova Pergunta</span>
              </button>
            </div>
            <div className="space-y-2.5">
              {draft.faqItems.map((f, idx) => (
                <div
                  key={f.id || idx}
                  className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-3 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={f.q}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          faqItems: d.faqItems.map((it, i) =>
                            i === idx ? { ...it, q: e.target.value } : it
                          ),
                        }))
                      }
                      className="h-8 flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-bold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          faqItems: d.faqItems.filter((_, i) => i !== idx),
                        }))
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={f.a}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        faqItems: d.faqItems.map((it, i) =>
                          i === idx ? { ...it, a: e.target.value } : it
                        ),
                      }))
                    }
                    className="h-8 w-full rounded-lg border border-neutral-300 bg-white px-2.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
