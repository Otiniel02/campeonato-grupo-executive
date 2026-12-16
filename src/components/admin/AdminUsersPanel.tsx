import React, { useEffect, useState } from 'react';
import {
  Ban,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { COMPANIES, DEPARTMENTS, getGameName, getInitials } from '../../data/championshipData';
import {
  createAdminUserApi,
  deleteAdminUserApi,
  fetchAdminUserDetailApi,
  fetchAdminUsersApi,
  updateAdminUserApi,
} from '../../services/api';
import {
  AdminUserListItem,
  GameInfo,
  MatchResult,
  RankingEntry,
  Registration,
  User,
} from '../../types';

interface AdminUsersPanelProps {
  currentAdmin: User;
  games: GameInfo[];
  onDataChanged: () => void;
}

export const AdminUsersPanel: React.FC<AdminUsersPanelProps> = ({
  currentAdmin,
  games,
  onDataChanged,
}) => {
  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'todos' | 'user' | 'admin'>('todos');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'active' | 'blocked'>('todos');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Create / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserListItem | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState(COMPANIES[0]);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [status, setStatus] = useState<'active' | 'blocked'>('active');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  // Password reset modal state (admin-only responsibility)
  const [resetPwdUser, setResetPwdUser] = useState<AdminUserListItem | null>(null);
  const [resetPwdValue, setResetPwdValue] = useState('');
  const [resetPwdShow, setResetPwdShow] = useState(true);
  const [resetPwdSaving, setResetPwdSaving] = useState(false);
  const [resetPwdCopied, setResetPwdCopied] = useState(false);

  // Detail modal state
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState<{
    user: User;
    results: MatchResult[];
    registrations: Registration[];
    rankEntry: RankingEntry | null;
  } | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const list = await fetchAdminUsersApi();
      setUsers(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const showMsg = (type: 'ok' | 'err', msg: string) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 4000);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setFullName('');
    setEmail('');
    setCompany(COMPANIES[0]);
    setDepartment(DEPARTMENTS[0]);
    setRole('user');
    setStatus('active');
    setPassword('');
    setPhone('');
    setFormOpen(true);
  };

  const openEditModal = (u: AdminUserListItem) => {
    setEditingUser(u);
    setFullName(u.fullName);
    setEmail(u.email);
    setCompany(u.company || COMPANIES[0]);
    setDepartment(u.department);
    setRole(u.role);
    setStatus(u.status);
    setPassword('');
    setPhone(u.phone || '');
    setFormOpen(true);
  };

  const generateStrongPassword = () => {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghjkmnpqrstuvwxyz';
    const digits = '23456789';
    const symbols = '!@#';
    const pick = (pool: string) => pool[Math.floor(Math.random() * pool.length)];
    const chars = [
      pick(upper),
      pick(upper),
      pick(lower),
      pick(lower),
      pick(lower),
      pick(digits),
      pick(digits),
      pick(digits),
      pick(symbols),
      pick(lower),
    ];
    for (let i = chars.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  };

  const openResetPasswordModal = (u: AdminUserListItem) => {
    setResetPwdUser(u);
    setResetPwdValue(generateStrongPassword());
    setResetPwdShow(true);
    setResetPwdCopied(false);
  };

  const handleCopyResetPassword = async () => {
    if (!resetPwdValue) return;
    try {
      await navigator.clipboard.writeText(resetPwdValue);
      setResetPwdCopied(true);
      setTimeout(() => setResetPwdCopied(false), 2000);
    } catch {
      showMsg('err', 'Não foi possível copiar automaticamente. Selecciona e copia manualmente.');
    }
  };

  const handleConfirmAdminPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwdUser) return;
    if (
      resetPwdValue.length < 8 ||
      !/[A-Za-zÀ-ÿ]/.test(resetPwdValue) ||
      !/[0-9]/.test(resetPwdValue)
    ) {
      showMsg('err', 'A nova palavra-passe deve ter pelo menos 8 caracteres, incluindo letra e número.');
      return;
    }
    setResetPwdSaving(true);
    try {
      await updateAdminUserApi(resetPwdUser.id, { password: resetPwdValue });
      showMsg(
        'ok',
        `Nova palavra-passe definida para ${resetPwdUser.fullName}. Partilha-a de forma segura com o utilizador.`
      );
      setResetPwdUser(null);
      setResetPwdValue('');
      await loadUsers();
      onDataChanged();
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao redefinir palavra-passe.');
    } finally {
      setResetPwdSaving(false);
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingUser) {
        await updateAdminUserApi(editingUser.id, {
          fullName: fullName.trim(),
          email: email.trim(),
          company,
          department,
          role,
          status,
          phone: phone.trim(),
          ...(password.trim() ? { password: password.trim() } : {}),
        });
        showMsg('ok', `Conta de ${fullName.trim()} actualizada com sucesso.`);
      } else {
        await createAdminUserApi({
          fullName: fullName.trim(),
          email: email.trim(),
          password: password.trim(),
          company,
          department,
          role,
          status,
          phone: phone.trim(),
        });
        showMsg('ok', `Conta criada para ${fullName.trim()}.`);
      }
      setFormOpen(false);
      await loadUsers();
      onDataChanged();
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao guardar utilizador.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleBlock = async (u: AdminUserListItem) => {
    const nextStatus = u.status === 'active' ? 'blocked' : 'active';
    try {
      await updateAdminUserApi(u.id, { status: nextStatus });
      showMsg(
        'ok',
        nextStatus === 'blocked'
          ? `Conta de ${u.fullName} bloqueada.`
          : `Conta de ${u.fullName} reactivada.`
      );
      await loadUsers();
      onDataChanged();
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Operação não permitida.');
    }
  };

  const handleDeleteUser = async (u: AdminUserListItem) => {
    if (!window.confirm(`Eliminar definitivamente a conta de ${u.fullName}?`)) return;
    try {
      await deleteAdminUserApi(u.id);
      showMsg('ok', `Conta de ${u.fullName} eliminada.`);
      await loadUsers();
      onDataChanged();
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Não foi possível eliminar a conta.');
    }
  };

  const openDetail = async (id: string) => {
    setDetailLoading(true);
    setDetailData(null);
    try {
      const data = await fetchAdminUserDetailApi(id);
      setDetailData(data);
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao consultar perfil.');
    } finally {
      setDetailLoading(false);
    }
  };

  const filtered = users.filter((u) => {
    if (roleFilter !== 'todos' && u.role !== roleFilter) return false;
    if (statusFilter !== 'todos' && u.status !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.company || '').toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#111317]">
            Gestão de Utilizadores
          </h2>
          <p className="text-xs text-neutral-500">
            Consulta perfis, gere permissões, bloqueia ou cria contas de acesso.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111317] px-4 text-xs sm:text-sm font-bold text-white hover:bg-[#242830]"
        >
          <UserPlus size={15} />
          <span>Criar Utilizador</span>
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

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-xl border border-neutral-200 bg-white p-3.5">
        <div className="relative flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar por nome, e-mail ou departamento..."
            className="h-9 w-full rounded-lg border border-neutral-300 bg-neutral-50 pl-9 pr-3 text-xs font-medium outline-none focus:border-[#111317] focus:bg-white"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'todos' | 'user' | 'admin')}
          className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold"
        >
          <option value="todos">Todos os perfis</option>
          <option value="user">Participantes</option>
          <option value="admin">Administradores</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'todos' | 'active' | 'blocked')}
          className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold"
        >
          <option value="todos">Todos os estados</option>
          <option value="active">Activos</option>
          <option value="blocked">Bloqueados</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs font-semibold text-neutral-500">
            A carregar utilizadores...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[740px] w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-[#f7f8fa] text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  <th className="py-3 px-4">Utilizador</th>
                  <th className="py-3 px-3">Empresa / Dept.</th>
                  <th className="py-3 px-3">Perfil</th>
                  <th className="py-3 px-3 text-center">Jogos / Pts</th>
                  <th className="py-3 px-3">Estado</th>
                  <th className="py-3 px-4 text-right">Acções</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filtered.map((u) => {
                  const isSelf = u.id === currentAdmin.id;
                  return (
                    <tr key={u.id} className="hover:bg-neutral-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          {u.avatarUrl ? (
                            <img
                              src={u.avatarUrl}
                              alt={u.fullName}
                              className="h-8 w-8 rounded-full object-cover"
                            />
                          ) : (
                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eceef2] text-[11px] font-extrabold text-[#111317]">
                              {getInitials(u.fullName)}
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-[#111317] truncate">{u.fullName}</div>
                            <div className="text-[11px] text-neutral-500 truncate">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#111317]">{u.company || 'Bee Executive'}</div>
                        <div className="text-[11px] text-neutral-500">{u.department}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                            u.role === 'admin'
                              ? 'bg-[#111317] text-white'
                              : 'bg-[#eceef2] text-[#111317]'
                          }`}
                        >
                          {u.role === 'admin' && <Shield size={11} />}
                          <span>{u.role === 'admin' ? 'Administrador' : 'Participante'}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center font-semibold text-neutral-700">
                        {u.matchesCount} · <strong className="text-[#111317]">{u.totalPoints} pts</strong>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            u.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {u.status === 'active' ? 'Activo' : 'Bloqueado'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openDetail(u.id)}
                            title="Consultar perfil"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:border-[#111317] hover:text-[#111317]"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            title="Editar utilizador"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:border-[#111317] hover:text-[#111317]"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openResetPasswordModal(u)}
                            title="Redefinir palavra-passe"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:border-[#111317] hover:bg-[#111317] hover:text-white transition-colors"
                          >
                            <KeyRound size={14} />
                          </button>
                          {!isSelf && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleBlock(u)}
                                title={u.status === 'active' ? 'Bloquear conta' : 'Desbloquear conta'}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:border-[#111317] hover:text-[#111317]"
                              >
                                {u.status === 'active' ? (
                                  <Ban size={14} />
                                ) : (
                                  <UserCheck size={14} />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u)}
                                title="Eliminar conta"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 hover:border-red-300 hover:text-red-600"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT USER MODAL */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1115]/70 p-4 backdrop-blur-sm"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#111317]">
                {editingUser ? 'Editar Utilizador' : 'Criar Nova Conta'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Nome completo</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Empresa</label>
                  <select
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-xs font-medium"
                  >
                    {!COMPANIES.includes(company) && company && (
                      <option value={company}>{company}</option>
                    )}
                    {COMPANIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Departamento</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-xs font-medium"
                  >
                    {!DEPARTMENTS.includes(department) && department && (
                      <option value={department}>{department}</option>
                    )}
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Contacto telefónico</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+351 9XX XXX XXX"
                    className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Nível de acesso</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'user' | 'admin')}
                    className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-xs font-bold"
                  >
                    <option value="user">Participante</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Estado da conta</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'active' | 'blocked')}
                    className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-xs font-bold"
                  >
                    <option value="active">Activa</option>
                    <option value="blocked">Bloqueada</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  {editingUser
                    ? 'Nova palavra-passe (deixar vazio para manter)'
                    : 'Palavra-passe inicial'}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!editingUser}
                  placeholder="Mínimo 8 caracteres (letras e números)"
                  className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="h-10 rounded-lg border border-neutral-300 px-4 text-xs font-bold text-[#111317]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111317] px-5 text-xs font-bold text-white"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  <span>{editingUser ? 'Guardar Alterações' : 'Criar Conta'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN RESET PASSWORD MODAL */}
      {resetPwdUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1115]/70 p-4 backdrop-blur-sm"
          onClick={() => !resetPwdSaving && setResetPwdUser(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111317] text-white">
                  <KeyRound size={16} />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-[#111317]">
                    Redefinir Palavra-passe
                  </h3>
                  <p className="text-[11px] text-neutral-500">
                    {resetPwdUser.fullName} · {resetPwdUser.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={resetPwdSaving}
                onClick={() => setResetPwdUser(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleConfirmAdminPasswordReset} className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold text-[#111317]">Nova palavra-passe</label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetPwdValue(generateStrongPassword());
                      setResetPwdCopied(false);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-600 hover:text-[#111317]"
                  >
                    <RefreshCw size={12} />
                    <span>Gerar outra</span>
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type={resetPwdShow ? 'text' : 'password'}
                      value={resetPwdValue}
                      onChange={(e) => {
                        setResetPwdValue(e.target.value);
                        setResetPwdCopied(false);
                      }}
                      required
                      placeholder="Mínimo 8 caracteres (letras e números)"
                      className="h-10 w-full rounded-lg border border-neutral-300 bg-white pl-3 pr-9 font-mono text-xs font-bold text-[#111317] outline-none focus:border-[#111317]"
                    />
                    <button
                      type="button"
                      onClick={() => setResetPwdShow((prev) => !prev)}
                      aria-label={resetPwdShow ? 'Ocultar' : 'Mostrar'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#111317]"
                    >
                      {resetPwdShow ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyResetPassword}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-neutral-300 bg-[#f7f8fa] px-3 text-xs font-bold text-[#111317] hover:bg-neutral-200/70"
                  >
                    {resetPwdCopied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{resetPwdCopied ? 'Copiada' : 'Copiar'}</span>
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-semibold">
                  <span
                    className={
                      resetPwdValue.length >= 8 ? 'text-emerald-700' : 'text-neutral-400'
                    }
                  >
                    ● Mínimo 8 caracteres
                  </span>
                  <span
                    className={
                      /[A-Za-zÀ-ÿ]/.test(resetPwdValue) && /[0-9]/.test(resetPwdValue)
                        ? 'text-emerald-700'
                        : 'text-neutral-400'
                    }
                  >
                    ● Letras e números
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-[#f7f8fa] px-3.5 py-2.5 text-[11px] leading-relaxed text-neutral-600">
                Ao guardar, a palavra-passe anterior deixa de ser válida e todas as sessões activas
                deste utilizador serão encerradas. Copia a nova palavra-passe para entregá-la ao
                colaborador.
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={resetPwdSaving}
                  onClick={() => setResetPwdUser(null)}
                  className="h-10 rounded-lg border border-neutral-300 px-4 text-xs font-bold text-[#111317]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={resetPwdSaving}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111317] px-5 text-xs font-bold text-white hover:bg-[#242830] disabled:opacity-60"
                >
                  {resetPwdSaving && <Loader2 size={14} className="animate-spin" />}
                  <span>Guardar Nova Senha</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* USER PROFILE DETAIL MODAL */}
      {(detailLoading || detailData) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1115]/70 p-4 backdrop-blur-sm"
          onClick={() => setDetailData(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {detailLoading || !detailData ? (
              <div className="py-12 text-center text-xs text-neutral-500">
                A carregar perfil...
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#111317] text-sm font-extrabold text-white">
                      {getInitials(detailData.user.fullName)}
                    </span>
                    <div>
                      <h3 className="text-base font-extrabold text-[#111317]">
                        {detailData.user.fullName}
                      </h3>
                      <p className="text-xs text-neutral-500">
                        {detailData.user.email} · {detailData.user.company || 'Bee Executive'} · {detailData.user.department}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailData(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600"
                  >
                    <X size={16} />
                  </button>
                </div>

                {detailData.rankEntry && (
                  <div className="grid grid-cols-4 gap-3 rounded-xl bg-[#f7f8fa] p-3.5 text-center">
                    <div>
                      <div className="text-[11px] text-neutral-500">Posição</div>
                      <div className="text-lg font-extrabold">#{detailData.rankEntry.rank}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-neutral-500">Pontos</div>
                      <div className="text-lg font-extrabold">{detailData.rankEntry.points}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-neutral-500">Jogos</div>
                      <div className="text-lg font-extrabold">{detailData.rankEntry.played}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-neutral-500">Vitórias</div>
                      <div className="text-lg font-extrabold">{detailData.rankEntry.winRate}%</div>
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                    Inscrições ({detailData.registrations.length})
                  </h4>
                  {detailData.registrations.length === 0 ? (
                    <p className="text-xs text-neutral-500">Sem inscrições activas.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {detailData.registrations.map((r) => (
                        <span
                          key={r.id}
                          className="rounded-lg border border-neutral-200 bg-[#f7f8fa] px-3 py-1.5 text-xs font-bold text-[#111317]"
                        >
                          {getGameName(r.gameId, games)} · {r.status}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                    Resultados Recentes ({detailData.results.length})
                  </h4>
                  {detailData.results.length === 0 ? (
                    <p className="text-xs text-neutral-500">Sem resultados registados.</p>
                  ) : (
                    <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-200">
                      {detailData.results.slice(0, 8).map((res) => (
                        <div
                          key={res.id}
                          className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <strong className="text-[#111317]">vs {res.opponentName}</strong>
                            <span className="ml-2 text-neutral-500">
                              {getGameName(res.gameId, games)} · {res.playedAt}
                            </span>
                          </div>
                          <span className="font-extrabold text-[#111317]">
                            {res.scoreLabel} (+{res.points} pts)
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
