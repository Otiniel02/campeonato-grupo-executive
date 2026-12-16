import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User as UserIcon,
  UserPlus,
} from 'lucide-react';
import { COMPANIES, DEPARTMENTS } from '../data/championshipData';
import { loginUserApi, registerUserApi } from '../services/api';
import { GameId, GameInfo, NavTab, PublicSettings, User } from '../types';

interface AuthPageProps {
  mode: 'entrar' | 'registar';
  authCopy?: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
  };
  games: GameInfo[];
  publicSettings: PublicSettings;
  onAuthSuccess: (user: User) => void;
  onNavigate: (tab: NavTab) => void;
}

export const AuthPages: React.FC<AuthPageProps> = ({
  mode,
  authCopy,
  games,
  publicSettings,
  onAuthSuccess,
  onNavigate,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState(COMPANIES[0]);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [customDepartment, setCustomDepartment] = useState('');
  const [favoriteGame, setFavoriteGame] = useState<GameId>('matraquilhos');
  const [avatarDataUrl, setAvatarDataUrl] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearFeedback = () => {
    setError(null);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    clearFeedback();
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('A fotografia deve estar em formato PNG, JPG ou WEBP.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('A fotografia de perfil não pode exceder 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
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
    if (!avatarDataUrl) {
      setError('É obrigatório inserir uma fotografia de perfil no registo.');
      return;
    }
    if (fullName.trim().length < 3) {
      setError('Indica o teu nome completo (mínimo 3 caracteres).');
      return;
    }
    if (!email.trim().includes('@')) {
      setError('Indica um endereço de e-mail válido.');
      return;
    }
    if (!COMPANIES.includes(company)) {
      setError('Selecciona a empresa onde trabalhas.');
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
      const finalDepartment =
        department === 'Outro' ? customDepartment.trim() || 'Outro' : department;
      const user = await registerUserApi({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        company,
        department: finalDepartment,
        favoriteGame,
        avatarDataUrl,
      });
      onAuthSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar a conta.');
    } finally {
      setLoading(false);
    }
  };

  const pwdHasLen = password.length >= 8;
  const pwdHasMix = /[A-Za-zÀ-ÿ]/.test(password) && /[0-9]/.test(password);

  return (
    <section className="relative flex-1 flex flex-col items-center justify-center overflow-hidden bg-[#07080a] px-4 py-6 sm:py-8 text-white">
      <div className="arena-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md mx-auto">
        <div className="rounded-2xl border border-white/15 bg-[#111318] p-5 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.7)]">
          <div className="mb-5 text-center">
            {mode === 'entrar' ? (
              <>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  {authCopy?.loginTitle || 'Iniciar Sessão'}
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-neutral-400">
                  {authCopy?.loginSubtitle ||
                    'Acede às tuas estatísticas, resultados e classificação.'}
                </p>
              </>
            ) : (
              <>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  {authCopy?.registerTitle || 'Criar Conta'}
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-neutral-400">
                  {authCopy?.registerSubtitle ||
                    'Regista-te para acompanhar o teu percurso nas Competições Internas.'}
                </p>
              </>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-white/25 bg-white/[0.08] px-3.5 py-2.5 text-xs font-semibold text-white"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'entrar' && (
            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-neutral-200">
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
                    className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] pl-10 pr-3.5 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-neutral-200">
                  Palavra-passe
                </label>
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
                    className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] pl-10 pr-10 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => !p)}
                    aria-label={showPwd ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-metallic inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-extrabold text-[#08090c] disabled:opacity-60"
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
                <p className="pt-2 text-center text-xs text-neutral-400">
                  Ainda não tens conta?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      onNavigate('registar');
                    }}
                    className="font-bold text-white underline underline-offset-2 hover:text-neutral-300"
                  >
                    Criar conta agora
                  </button>
                </p>
              )}
            </form>
          )}

          {mode === 'registar' && (
            <>
              {!publicSettings.allowUserSignup ? (
                <div className="rounded-xl border border-white/15 bg-white/[0.04] p-5 text-center">
                  <ShieldCheck size={28} className="mx-auto mb-2 text-white" />
                  <p className="text-sm font-bold text-white">Registos temporariamente encerrados</p>
                  <p className="mt-1 text-xs text-neutral-400">
                    Contacta a administração para solicitar a criação da tua conta.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('entrar')}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-white underline"
                  >
                    Voltar ao início de sessão
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-3" noValidate>
                  {/* Mandatory Profile Photo Avatar Picker */}
                  <div className="flex flex-col items-center pb-1">
                    <label
                      className="group relative inline-flex cursor-pointer flex-col items-center"
                      title="Inserir fotografia de perfil obrigatória"
                    >
                      <div
                        className={`relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full transition-all ${
                          avatarDataUrl
                            ? 'ring-2 ring-white/70 shadow-[0_0_24px_rgba(255,255,255,0.14)]'
                            : 'border-2 border-dashed border-white/30 bg-white/[0.04] group-hover:border-white/60 group-hover:bg-white/[0.08]'
                        }`}
                      >
                        {avatarDataUrl ? (
                          <img
                            src={avatarDataUrl}
                            alt="Pré-visualização do avatar"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserIcon size={30} className="text-neutral-400 group-hover:text-white transition-colors" />
                        )}
                      </div>
                      <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#111318] bg-white text-[#08090c] shadow-md transition-transform group-hover:scale-105">
                        <Camera size={13} />
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleAvatarChange}
                        className="sr-only"
                      />
                    </label>
                    <span className="mt-2 text-xs font-bold text-neutral-200">
                      Fotografia de perfil <span className="text-white">*</span>
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {avatarDataUrl
                        ? 'Fotografia seleccionada · clica para alterar'
                        : 'Obrigatória · PNG, JPG ou WEBP (máx. 3 MB)'}
                    </span>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-neutral-200">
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
                      className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3.5 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-neutral-200">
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
                      className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3.5 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-neutral-200">
                        Empresa <span className="text-white">*</span>
                      </label>
                      <select
                        value={company}
                        onChange={(e) => {
                          setCompany(e.target.value);
                          clearFeedback();
                        }}
                        required
                        className="h-10 w-full rounded-xl border border-white/15 bg-[#171a22] px-3 text-sm font-medium text-white outline-none focus:border-white/60"
                      >
                        {COMPANIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-neutral-200">
                        Departamento
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="h-10 w-full rounded-xl border border-white/15 bg-[#171a22] px-3 text-sm font-medium text-white outline-none focus:border-white/60"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {department === 'Outro' && (
                    <div>
                      <label className="mb-1 block text-xs font-bold text-neutral-200">
                        Especifica o departamento
                      </label>
                      <input
                        type="text"
                        value={customDepartment}
                        onChange={(e) => setCustomDepartment(e.target.value)}
                        placeholder="Ex.: Produção Audiovisual"
                        className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3.5 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                      />
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-bold text-neutral-200">
                      Modalidade preferida
                    </label>
                    <select
                      value={favoriteGame}
                      onChange={(e) => setFavoriteGame(e.target.value as GameId)}
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#171a22] px-3 text-sm font-medium text-white outline-none focus:border-white/60"
                    >
                      {games.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-neutral-200">
                        Palavra-passe
                      </label>
                      <input
                        type={showPwd ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          clearFeedback();
                        }}
                        placeholder="Mín. 8 car. (letras e nº)"
                        required
                        className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3.5 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-neutral-200">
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
                        className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3.5 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-semibold">
                    <span className={pwdHasLen ? 'text-white' : 'text-neutral-500'}>
                      {pwdHasLen ? '✓' : '•'} 8+ caracteres
                    </span>
                    <span className={pwdHasMix ? 'text-white' : 'text-neutral-500'}>
                      {pwdHasMix ? '✓' : '•'} Letras e números
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-metallic inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-extrabold text-[#08090c] disabled:opacity-60"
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

                  <p className="pt-2 text-center text-xs text-neutral-400">
                    Já tens conta?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        clearFeedback();
                        onNavigate('entrar');
                      }}
                      className="font-bold text-white underline underline-offset-2 hover:text-neutral-300"
                    >
                      Iniciar sessão
                    </button>
                  </p>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
