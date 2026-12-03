import React, { useEffect, useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    openAuthModal,
    login,
    register,
    adminLogin,
    adminBootstrap,
    t,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'admin'>(authModalMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Casablanca');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [adminStatus, setAdminStatus] = useState<{
    hasAdminAccount: boolean;
    envPasscodeConfigured: boolean;
  } | null>(null);

  useEffect(() => {
    setMode(authModalMode);
    setError('');
    setInfo('');
  }, [authModalMode, authModalOpen]);

  useEffect(() => {
    if (authModalOpen && mode === 'admin') {
      fetch('/api/auth/admin-status')
        .then((r) => r.json())
        .then((d) => setAdminStatus(d))
        .catch(() => setAdminStatus(null));
    }
  }, [authModalOpen, mode]);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else if (mode === 'register') {
        await register({ name, email, phone, city, password });
      } else if (mode === 'forgot') {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Erreur lors de la demande.');
        setInfo(data.message);
      } else if (mode === 'admin') {
        if (adminStatus && !adminStatus.hasAdminAccount && !adminStatus.envPasscodeConfigured) {
          await adminBootstrap({ name: name || 'Administrateur EVENT PRO', email, password });
        } else {
          await adminLogin({
            email: email || undefined,
            password: password || undefined,
            passcode: passcode || undefined,
          });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  const isBootstrapMode =
    mode === 'admin' && adminStatus && !adminStatus.hasAdminAccount && !adminStatus.envPasscodeConfigured;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101A35]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-xl max-w-md w-full border border-[#101A35]/15 shadow-2xl overflow-hidden">
        <div className="bg-[#101A35] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {mode === 'admin' ? (
              <ShieldCheck className="w-5 h-5 text-[#D6A84F]" />
            ) : (
              <Lock className="w-5 h-5 text-[#D6A84F]" />
            )}
            <h2 className="font-display text-2xl font-semibold">
              {mode === 'login' && t.auth.loginTitle}
              {mode === 'register' && t.auth.registerTitle}
              {mode === 'forgot' && t.auth.forgotTitle}
              {mode === 'admin' && (isBootstrapMode ? 'Configuration initiale Administrateur' : t.auth.adminLink)}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}
          {info && (
            <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
              {info}
            </div>
          )}

          {isBootstrapMode && (
            <p className="text-xs text-[#171717]/75 bg-[#F5F6FA] p-3 rounded-md border border-[#101A35]/10">
              Aucun compte administrateur n’est encore configuré. Définissez le compte administrateur principal pour sécuriser l’accès au tableau de bord.
            </p>
          )}

          {(mode === 'register' || isBootstrapMode) && (
            <div>
              <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.auth.name}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                placeholder="Ex. Salma El Amrani"
              />
            </div>
          )}

          {!(mode === 'admin' && adminStatus?.envPasscodeConfigured && !adminStatus.hasAdminAccount) && (
            <div>
              <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.auth.email}</label>
              <input
                type="email"
                required={!adminStatus?.envPasscodeConfigured}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                placeholder="nom@exemple.ma"
              />
            </div>
          )}

          {mode === 'register' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.auth.phone}</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                  placeholder="+212 6 ..."
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.auth.city}</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                />
              </div>
            </div>
          )}

          {mode !== 'forgot' && (
            <div>
              <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.auth.password}</label>
              <input
                type="password"
                required={!adminStatus?.envPasscodeConfigured}
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                placeholder="Minimum 8 caractères"
              />
            </div>
          )}

          {mode === 'admin' && adminStatus?.envPasscodeConfigured && (
            <div>
              <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                Code d’accès Administrateur (ADMIN_PASSCODE)
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                placeholder="Code serveur"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-md bg-[#101A35] text-white text-sm font-semibold hover:bg-[#19284F] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting
              ? '...'
              : mode === 'login'
                ? t.auth.loginBtn
                : mode === 'register'
                  ? t.auth.registerBtn
                  : mode === 'forgot'
                    ? t.auth.forgotBtn
                    : isBootstrapMode
                      ? 'Créer et ouvrir l’administration'
                      : t.auth.loginBtn}
          </button>

          <div className="pt-3 border-t border-[#101A35]/10 flex flex-col gap-2 text-xs text-[#171717]/75">
            {mode === 'login' && (
              <>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-start hover:text-[#101A35] font-medium cursor-pointer"
                >
                  {t.auth.switchRegister}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-start hover:text-[#101A35] cursor-pointer"
                >
                  {t.auth.forgotLink}
                </button>
              </>
            )}
            {(mode === 'register' || mode === 'forgot' || mode === 'admin') && (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-start hover:text-[#101A35] font-medium cursor-pointer"
              >
                {t.auth.backLogin}
              </button>
            )}
            {mode !== 'admin' && (
              <button
                type="button"
                onClick={() => openAuthModal('admin')}
                className="text-start text-[#B68A35] hover:text-[#101A35] font-medium cursor-pointer"
              >
                {t.auth.adminLink}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
