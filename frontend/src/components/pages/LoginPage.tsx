import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';

export const LoginPage: React.FC = () => {
  const { login, rolesList } = useAppState();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await login(username.trim().toLowerCase());
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Invalid username or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (roleName: string) => {
    const demoUsernames: Record<string, string> = {
      Budi: 'budi',
      Siti: 'siti',
      Andi: 'andi'
    };

    const targetUsername = demoUsernames[roleName];
    if (!targetUsername) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    setUsername(targetUsername);
    setPassword('password123');

    try {
      await login(targetUsername);
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Demo account login failed. Make sure backend is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface-dim text-on-surface flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Ambient background glows */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-secondary-container rounded-full blur-[140px] opacity-10 pointer-events-none"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-performance-champion rounded-full blur-[140px] opacity-10 pointer-events-none"></div>

      <div className="w-full max-w-lg flex flex-col gap-6 relative z-10 animate-fadeIn">
        {/* Logo and Brand */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-14 h-14 rounded-full bg-surface-variant flex items-center justify-center border border-outline-variant shadow-lg mb-2">
            <span className="material-symbols-outlined text-secondary text-[36px] fill">analytics</span>
          </div>
          <h1 className="text-display-sm font-display-sm text-on-surface tracking-tight leading-none">Sistem POS</h1>
          <p className="text-body-md text-on-surface-variant max-w-sm">
            Centralized Sales Analytics &amp; Target Management Dashboard
          </p>
        </div>

        {/* Login Form Panel */}
        <div className="glass-panel rounded-2xl p-8 flex flex-col gap-6">
          <h2 className="text-headline-md font-headline-md text-on-surface">Sign In</h2>
          
          {errorMsg && (
            <div className="bg-error-container/20 border border-performance-critical/30 rounded-xl p-3 flex items-start gap-2.5 animate-fadeIn">
              <span className="material-symbols-outlined text-performance-critical text-[20px]">warning</span>
              <span className="text-body-md font-medium text-performance-critical">{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-label-sm font-semibold text-on-surface-variant uppercase tracking-wider">Username</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">person</span>
                <input 
                  type="text" 
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter your username..." 
                  disabled={isSubmitting}
                  className="w-full h-11 pl-10 pr-4 bg-surface-dim border border-outline-variant rounded-lg text-body-md text-on-surface focus:border-secondary transition-all outline-none disabled:opacity-50"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-label-sm font-semibold text-on-surface-variant uppercase tracking-wider">Password</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">lock</span>
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password..." 
                  disabled={isSubmitting}
                  className="w-full h-11 pl-10 pr-4 bg-surface-dim border border-outline-variant rounded-lg text-body-md text-on-surface focus:border-secondary transition-all outline-none disabled:opacity-50"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="mt-2 w-full h-12 bg-secondary text-on-secondary rounded-lg text-label-lg font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined animate-spin">sync</span>
                  Authenticating...
                </>
              ) : (
                'Sign In to Dashboard'
              )}
            </button>
          </form>

          {/* Separator */}
          <div className="flex items-center gap-3 py-2 text-on-surface-variant select-none">
            <div className="flex-1 h-px bg-outline-variant/30"></div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">or quick demo login</span>
            <div className="flex-1 h-px bg-outline-variant/30"></div>
          </div>

          {/* Quick Demo Login Cards */}
          <div className="grid grid-cols-3 gap-3">
            {rolesList.map(r => (
              <button
                key={r.role}
                type="button"
                onClick={() => handleDemoLogin(r.role)}
                disabled={isSubmitting}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-outline-variant/30 bg-surface-dim/40 hover:bg-surface-variant hover:border-secondary transition-all text-center gap-2 group disabled:opacity-50"
              >
                <div className="w-10 h-10 rounded-full overflow-hidden border border-outline-variant shadow-sm relative group-hover:border-secondary transition-colors">
                  <img src={r.avatar} alt={r.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col min-w-0 w-full">
                  <span className="text-xs font-bold text-on-surface truncate leading-none mb-1 group-hover:text-secondary transition-colors">{r.name.split(' ')[1] || r.name}</span>
                  <span className="text-[9px] text-on-surface-variant truncate leading-none">{r.title.split(' ')[0]}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
