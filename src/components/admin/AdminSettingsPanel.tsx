import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Mail,
  MailOpen,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  deleteAdminContactApi,
  fetchAdminAuditLogsApi,
  fetchAdminContactsApi,
  fetchAdminSettingsApi,
  resetAdminDatabaseApi,
  saveAdminSettingsApi,
  toggleAdminContactReadApi,
} from '../../services/api';
import { AuditLogEntry, ContactRecord, SystemSettings } from '../../types';

interface AdminSettingsPanelProps {
  initialSection: 'actividade' | 'configuracoes';
  onSettingsUpdated: () => void;
}

export const AdminSettingsPanel: React.FC<AdminSettingsPanelProps> = ({
  initialSection,
  onSettingsUpdated,
}) => {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resettingDb, setResettingDb] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [s, l, c] = await Promise.all([
        fetchAdminSettingsApi(),
        fetchAdminAuditLogsApi(100),
        fetchAdminContactsApi(),
      ]);
      setSettings(s);
      setLogs(l);
      setContacts(c);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [initialSection]);

  const showMsg = (type: 'ok' | 'err', msg: string) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const saved = await saveAdminSettingsApi(settings);
      setSettings(saved);
      onSettingsUpdated();
      showMsg('ok', 'Configurações do sistema guardadas com sucesso.');
      const updatedLogs = await fetchAdminAuditLogsApi(100);
      setLogs(updatedLogs);
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao guardar configurações.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleContact = async (c: ContactRecord) => {
    await toggleAdminContactReadApi(c.id, !c.isRead);
    setContacts((prev) => prev.map((m) => (m.id === c.id ? { ...m, isRead: !c.isRead } : m)));
  };

  const handleDeleteContact = async (id: string) => {
    if (!window.confirm('Eliminar esta mensagem de contacto?')) return;
    await deleteAdminContactApi(id);
    setContacts((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetDatabase = async () => {
    const confirmed = window.confirm(
      'ATENÇÃO: Esta acção vai eliminar TODAS as inscrições, resultados, mensagens, histórico e contas de participantes, mantendo apenas o(s) administrador(es) e as configurações do website.\n\nDesejas zerar a base de dados agora?'
    );
    if (!confirmed) return;
    setResettingDb(true);
    try {
      await resetAdminDatabaseApi();
      onSettingsUpdated();
      await loadData();
      showMsg(
        'ok',
        'Base de dados zerada com sucesso! Mantido apenas o utilizador administrativo.'
      );
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao zerar a base de dados.');
    } finally {
      setResettingDb(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-neutral-200 bg-white">
        <Loader2 size={18} className="animate-spin text-[#111317]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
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

      {initialSection === 'configuracoes' && settings && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-center gap-2">
              <Settings size={18} className="text-[#111317]" />
              <div>
                <h2 className="text-base font-extrabold text-[#111317]">
                  Configurações Gerais do Sistema
                </h2>
                <p className="text-xs text-neutral-500">
                  Controla inscrições, registos de contas e sistema de pontuação.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="flex items-center justify-between rounded-xl border border-neutral-200 bg-[#f7f8fa] p-3.5 cursor-pointer">
                <div>
                  <div className="text-xs font-bold text-[#111317]">Inscrições Abertas</div>
                  <div className="text-[11px] text-neutral-500">
                    Permite aos colaboradores submeter novas inscrições nas modalidades.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.registrationsOpen}
                  onChange={(e) =>
                    setSettings({ ...settings, registrationsOpen: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#111317]"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-neutral-200 bg-[#f7f8fa] p-3.5 cursor-pointer">
                <div>
                  <div className="text-xs font-bold text-[#111317]">Registo Livre de Contas</div>
                  <div className="text-[11px] text-neutral-500">
                    Permite a novos colaboradores criar conta directamente no website.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.allowUserSignup}
                  onChange={(e) => setSettings({ ...settings, allowUserSignup: e.target.checked })}
                  className="h-4 w-4 accent-[#111317]"
                />
              </label>

              <div className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-3.5">
                <label className="block text-xs font-bold text-[#111317]">
                  Data de Encerramento Automático das Inscrições
                </label>
                <p className="mb-2 text-[11px] text-neutral-500">
                  Neste dia as inscrições encerram automaticamente para preparação do calendário de jogos.
                </p>
                <input
                  type="date"
                  value={settings.registrationDeadline || '2027-02-01'}
                  onChange={(e) =>
                    setSettings({ ...settings, registrationDeadline: e.target.value })
                  }
                  className="h-10 w-full sm:w-56 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-bold text-[#111317]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold">Pontos por Vitória</label>
                <input
                  type="number"
                  value={settings.pointsWin}
                  onChange={(e) => setSettings({ ...settings, pointsWin: Number(e.target.value) })}
                  className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Pontos por Empate</label>
                <input
                  type="number"
                  value={settings.pointsDraw}
                  onChange={(e) => setSettings({ ...settings, pointsDraw: Number(e.target.value) })}
                  className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Pontos por Derrota</label>
                <input
                  type="number"
                  value={settings.pointsLoss}
                  onChange={(e) => setSettings({ ...settings, pointsLoss: Number(e.target.value) })}
                  className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">
                Aviso Global no Topo do Website (opcional)
              </label>
              <input
                type="text"
                value={settings.maintenanceNotice || ''}
                onChange={(e) => setSettings({ ...settings, maintenanceNotice: e.target.value })}
                placeholder="Ex.: Sorteio oficial hoje às 15h00 no Espaço Convívio!"
                className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111317] px-5 text-xs sm:text-sm font-bold text-white hover:bg-[#242830] disabled:opacity-60"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              <span>Guardar Configurações</span>
            </button>
          </form>

          {/* Permissions Matrix */}
          <div className="lg:col-span-5 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#111317]" />
              <h3 className="text-base font-extrabold text-[#111317]">
                Níveis de Acesso & Permissões
              </h3>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-4 space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#111317]">
                Participante (Utilizador)
              </div>
              <ul className="space-y-1.5 text-xs text-neutral-600">
                {(settings.rolePermissions?.user || []).map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#111317]" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#111317] bg-[#111317] p-4 space-y-2 text-white">
              <div className="text-xs font-extrabold uppercase tracking-wider text-neutral-200">
                Administrador
              </div>
              <ul className="space-y-1.5 text-xs text-neutral-300">
                {(settings.rolePermissions?.admin || []).map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 space-y-3">
              <div className="flex items-center gap-2 text-red-700">
                <AlertTriangle size={16} />
                <div className="text-xs font-extrabold uppercase tracking-wider">
                  Limpeza de Base de Dados
                </div>
              </div>
              <p className="text-xs leading-relaxed text-red-900/80">
                Remove todas as inscrições, resultados, mensagens e contas de participantes,
                deixando apenas o(s) utilizador(es) administrativos e as definições do site.
              </p>
              <button
                type="button"
                disabled={resettingDb}
                onClick={handleResetDatabase}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-xs font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {resettingDb ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <RotateCcw size={14} />
                )}
                <span>Zerar Base de Dados (Manter Apenas Admin)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {initialSection === 'actividade' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Audit Logs */}
          <div className="lg:col-span-7 rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ClipboardList size={18} className="text-[#111317]" />
              <div>
                <h2 className="text-base font-extrabold text-[#111317]">
                  Histórico de Actividades Administrativas
                </h2>
                <p className="text-xs text-neutral-500">
                  Registo automático de todas as alterações realizadas na plataforma.
                </p>
              </div>
            </div>

            <div className="divide-y divide-neutral-100 max-h-[540px] overflow-y-auto">
              {logs.map((log) => (
                <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#eceef2] px-2 py-0.5 text-[10px] font-extrabold text-[#111317]">
                      {log.action}
                    </span>
                    <span className="text-[11px] font-medium text-neutral-400">
                      {log.createdAt.replace('T', ' ').slice(0, 16)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#111317]">{log.summary}</p>
                  <p className="text-[11px] text-neutral-500">Por {log.adminName}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Messages */}
          <div className="lg:col-span-5 rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail size={18} className="text-[#111317]" />
                <h2 className="text-base font-extrabold text-[#111317]">
                  Mensagens de Contacto ({contacts.length})
                </h2>
              </div>
            </div>

            {contacts.length === 0 ? (
              <p className="py-8 text-center text-xs text-neutral-500">
                Ainda não existem mensagens recebidas.
              </p>
            ) : (
              <div className="space-y-3 max-h-[540px] overflow-y-auto">
                {contacts.map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-xl border p-3.5 space-y-1.5 ${
                      c.isRead ? 'border-neutral-200 bg-white' : 'border-[#111317] bg-[#f7f8fa]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-[#111317]">{c.subject}</div>
                        <div className="text-[11px] text-neutral-500">
                          {c.name} · {c.email}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggleContact(c)}
                          title={c.isRead ? 'Marcar como não lida' : 'Marcar como lida'}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600"
                        >
                          {c.isRead ? <MailOpen size={13} /> : <Mail size={13} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteContact(c.id)}
                          title="Eliminar mensagem"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-500 hover:text-red-600"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-neutral-700 leading-relaxed">{c.message}</p>
                    <div className="text-[10px] text-neutral-400">
                      {c.createdAt.replace('T', ' ').slice(0, 16)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
