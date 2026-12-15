import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/championshipData';
import {
  forgotPasswordApi,
  loginUserApi,
  registerUserApi,
  resetPasswordApi,
} from '../services/api';
import { GameId, GameInfo, NavTab, PublicSettings, User } from '../types';
import { ExecutiveLogo } from './ExecutiveLogo';

interface AuthPageProps {
  mode: 'entrar' | 'registar' | 'recuperar';
  logoUrl: string;
  games: GameInfo[];
  publicSettings: PublicSettings;
  onAuthSuccess: (user: User) => void;
  onNavigate: (tab: NavTab) => void;
}

export const AuthPages: React.FC<AuthPageProps> = ({
  mode,
  logoUrl,
  games,
  publicSettings,
  onAuthSuccess,
  onNavigate,
}) => {
  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  // Register state
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [favoriteGame, setFavoriteGame] = useState<GameId>('matraquilhos');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Reset state
  const [resetStep, setResetStep] = useState<'request' | 'confirm' | 'done'>('request');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearFeedback = () => {
    setError(null);
    setInfoMessage(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!email.trim() || !password) {
      setError('Preenche o endereço de e-mail e a palavra-passe.');
      return;
    }
    setLoading(true);
    try {
      const user = await loginUserApi({ email: email.trim(), password });
      onAuthSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível iniciar sessão.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (fullName.trim().length < 3) {
      setError('Indica o teu nome completo (mínimo 3 caracteres).');
      return;
    }
    if (!email.trim().includes('@')) {
      setError('Indica um endereço de e-mail válido.');
      return;
    }
    if (password.length < 8 || !/[A-Za-zÀ-ÿ]/.test(password) || !/[0-9]/.test(password)) {
      setError('A palavra-passe deve ter pelo menos 8 caracteres, incluindo letra e número.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As palavras-passe não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const user = await registerUserApi({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        department,
        favoriteGame,
      });
      onAuthSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar a conta.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!email.trim().includes('@')) {
      setError('Indica um endereço de e-mail válido.');
      return;
    }
    setLoading(true);
    try {
      const res = await forgotPasswordApi(email.trim());
      setInfoMessage(res.message);
      setPreviewCode(res.verificationPreviewCode || null);
      if (res.verificationPreviewCode) {
        setResetCode(res.verificationPreviewCode);
      }
      setResetStep('confirm');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao solicitar recuperação.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (resetCode.trim().length < 6) {
      setError('Introduz o código de 6 dígitos.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-zÀ-ÿ]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setError('A nova palavra-passe deve ter pelo menos 8 caracteres, incluindo letra e número.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('As palavras-passe não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const res = await resetPasswordApi({
        email: email.trim(),
        code: resetCode.trim(),
        newPassword,
      });
      setInfoMessage(res.message);
      setResetStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao redefinir palavra-passe.');
    } finally {
      setLoading(false);
    }
  };

  const pwdHasLen = (mode === 'recuperar' ? newPassword : password).length >= 8;
  const pwdHasMix =
    /[A-Za-zÀ-ÿ]/.test(mode === 'recuperar' ? newPassword : password) &&
    /[0-9]/.test(mode === 'recuperar' ? newPassword : password);

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-md mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-neutral-200/90 bg-white p-6 sm:p-8 shadow-sm">
          <div className="mb-6 text-center">
            <div className="mb-4 flex justify-center">
              <ExecutiveLogo logoUrl={logoUrl} className="h-7" />
            </div>

            {mode === 'entrar' && (
              <>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111317]">
                  Iniciar Sessão
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-neutral-500">
                  Acede ao teu painel pessoal, resultados e classificação.
                </p>
              </>
            )}

            {mode === 'registar' && (
              <>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111317]">
                  Criar Conta
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-neutral-500">
                  Regista-te para acompanhar o teu percurso nos Campeonatos Internos.
                </p>
              </>
            )}

            {mode === 'recuperar' && (
              <>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111317]">
                  Recuperar Palavra-passe
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-neutral-500">
                  Define uma nova palavra-passe de forma segura em dois passos.
                </p>
              </>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-[#f4f5f8] px-3.5 py-2.5 text-xs font-semibold text-[#111317]">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* ==================== LOGIN ==================== */}
          {mode === 'entrar' && (
            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#111317]">
                  E-mail corporativo
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFeedback();
                    }}
                    placeholder="nome@grupoexecutive.pt"
                    autoComplete="email"
                    required
                    className="h-11 w-full rounded-lg border border-neutral-300 bg-white pl-10 pr-3.5 text-sm font-medium text-[#111317] outline-none transition-all focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold text-[#111317]">Palavra-passe</label>
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      setResetStep('request');
                      onNavigate('recuperar');
                    }}
                    className="text-xs font-semibold text-neutral-500 transition-colors hover:text-[#111317]"
                  >
                    Esqueceste-te da palavra-passe?
                  </button>
                </div>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFeedback();
                    }}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                    className="h-11 w-full rounded-lg border border-neutral-300 bg-white pl-10 pr-10 text-sm font-medium text-[#111317] outline-none transition-all focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => !p)}
                    aria-label={showPwd ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#111317]"
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#111317] px-5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#242830] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>A validar sessão...</span>
                  </>
                ) : (
                  <>
                    <span>Entrar na Plataforma</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              {publicSettings.allowUserSignup && (
                <p className="pt-2 text-center text-xs text-neutral-500">
                  Ainda não tens conta?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      onNavigate('registar');
                    }}
                    className="font-bold text-[#111317] underline underline-offset-2 hover:text-neutral-600"
                  >
                    Criar conta agora
                  </button>
                </p>
              )}
            </form>
          )}

          {/* ==================== REGISTER ==================== */}
          {mode === 'registar' && (
            <>
              {!publicSettings.allowUserSignup ? (
                <div className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-5 text-center">
                  <ShieldCheck size={28} className="mx-auto mb-2 text-[#111317]" />
                  <p className="text-sm font-bold text-[#111317]">Registos temporariamente encerrados</p>
                  <p className="mt-1 text-xs text-neutral-600">
                    Contacta a administração para solicitar a criação da tua conta.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('entrar')}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#111317] underline"
                  >
                    Voltar ao início de sessão
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-3.5" noValidate>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#111317]">
                      Nome completo
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearFeedback();
                      }}
                      placeholder="Ex.: Miguel Ferreira"
                      required
                      className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3.5 text-sm font-medium text-[#111317] outline-none transition-all focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#111317]">
                      E-mail corporativo
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFeedback();
                      }}
                      placeholder="nome@grupoexecutive.pt"
                      required
                      className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3.5 text-sm font-medium text-[#111317] outline-none transition-all focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#111317]">
                        Departamento
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#111317]">
                        Modalidade preferida
                      </label>
                      <select
                        value={favoriteGame}
                        onChange={(e) => setFavoriteGame(e.target.value as GameId)}
                        className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                      >
                        {games.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#111317]">
                      Palavra-passe
                    </label>
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFeedback();
                      }}
                      placeholder="Mínimo 8 caracteres (letras e números)"
                      required
                      className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3.5 text-sm font-medium text-[#111317] outline-none transition-all focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
                    />
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] font-semibold">
                      <span className={pwdHasLen ? 'text-[#111317]' : 'text-neutral-400'}>
                        {pwdHasLen ? '✓' : '•'} 8+ caracteres
                      </span>
                      <span className={pwdHasMix ? 'text-[#111317]' : 'text-neutral-400'}>
                        {pwdHasMix ? '✓' : '•'} Letras e números
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#111317]">
                      Confirmar palavra-passe
                    </label>
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearFeedback();
                      }}
                      placeholder="Repete a palavra-passe"
                      required
                      className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3.5 text-sm font-medium text-[#111317] outline-none transition-all focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#111317] px-5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#242830] disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>A criar conta...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} />
                        <span>Criar Conta</span>
                      </>
                    )}
                  </button>

                  <p className="pt-2 text-center text-xs text-neutral-500">
                    Já tens conta?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        clearFeedback();
                        onNavigate('entrar');
                      }}
                      className="font-bold text-[#111317] underline underline-offset-2 hover:text-neutral-600"
                    >
                      Iniciar sessão
                    </button>
                  </p>
                </form>
              )}
            </>
          )}

          {/* ==================== PASSWORD RECOVERY ==================== */}
          {mode === 'recuperar' && (
            <>
              {resetStep === 'request' && (
                <form onSubmit={handleRequestReset} className="space-y-4" noValidate>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#111317]">
                      E-mail da conta
                    </label>
                    <div className="relative">
                      <Mail
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                      />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearFeedback();
                        }}
                        placeholder="nome@grupoexecutive.pt"
                        required
                        className="h-11 w-full rounded-lg border border-neutral-300 bg-white pl-10 pr-3.5 text-sm font-medium text-[#111317] outline-none transition-all focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#111317] px-5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#242830] disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>A gerar código...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound size={16} />
                        <span>Gerar Código de Recuperação</span>
                      </>
                    )}
                  </button>
                </form>
              )}

              {resetStep === 'confirm' && (
                <form onSubmit={handleConfirmReset} className="space-y-3.5" noValidate>
                  {previewCode && (
                    <div className="rounded-xl border border-dashed border-neutral-300 bg-[#f7f8fa] p-3.5 text-center">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                        Código de Verificação (Ambiente Interno)
                      </span>
                      <strong className="mt-1 block text-xl font-extrabold tracking-[0.25em] text-[#111317]">
                        {previewCode}
                      </strong>
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#111317]">
                      Código de 6 dígitos
                    </label>
                    <input
                      type="text"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="000000"
                      maxLength={6}
                      required
                      className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3.5 text-center text-base font-extrabold tracking-[0.2em] text-[#111317] outline-none focus:border-[#111317]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#111317]">
                      Nova palavra-passe
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Mínimo 8 caracteres (letras e números)"
                      required
                      className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3.5 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#111317]">
                      Confirmar nova palavra-passe
                    </label>
                    <input
                      type="password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Repete a nova palavra-passe"
                      required
                      className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3.5 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#111317] px-5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#242830] disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>A actualizar...</span>
                      </>
                    ) : (
                      <span>Redefinir Palavra-passe</span>
                    )}
                  </button>
                </form>
              )}

              {resetStep === 'done' && (
                <div className="space-y-4 text-center">
                  <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#111317] text-white">
                    <CheckCircle2 size={24} />
                  </div>
                  <p className="text-sm font-semibold text-neutral-700">
                    A tua palavra-passe foi actualizada com sucesso.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      setResetStep('request');
                      onNavigate('entrar');
                    }}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#111317] px-5 text-sm font-bold text-white hover:bg-[#242830]"
                  >
                    <span>Ir para Iniciar Sessão</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}

              {resetStep !== 'done' && (
                <button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setResetStep('request');
                    onNavigate('entrar');
                  }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-[#111317]"
                >
                  <ArrowLeft size={14} />
                  <span>Voltar ao início de sessão</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
