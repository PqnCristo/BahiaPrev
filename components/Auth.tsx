
import React, { useState } from 'react';
import { User } from '../types';
import { supabase } from '../supabaseClient';
import { Mail, Lock, User as UserIcon, ArrowRight, ShieldCheck } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isRecovery, setIsRecovery] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('Tecnologia');
  const [successMessage, setSuccessMessage] = useState('');

  // Custom Error States
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');
    setPasswordError('');
    setSuccessMessage('');

    try {
      if (isRecovery) {
        // PASSWORD RECOVERY LOGIC - Supabase Auth Only
        // Never reveal if email exists or not
        const redirectUrl = new URL(window.location.origin);
        redirectUrl.searchParams.set('reset_timestamp', Date.now().toString());

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: redirectUrl.toString(),
        });

        // Always show success message regardless of actual result (Security)
        setSuccessMessage('Se o e-mail estiver correto, você receberá um link para redefinir a senha.');
        return;
      }

      if (isLogin) {
        // LOGIN LOGIC
        // 1. Try Supabase Auth first (preferred for security/consistency)
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        // 2. If Auth fails or we need profile data, check profiles table (Legacy support / Profile Fetching)
        const { data: existingUser, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('email', email)
          .single();

        if (error || !existingUser) {
          setEmailError('e-mail incorreto'); // Note: "e-mail incorreto" is allowed by legacy rules but restricted in recovery
          return;
        }

        // Verify password (either via Supabase Auth success OR manual check if Auth failed/not used before)
        // If Supabase Auth succeeded, we are good. If not, check legacy password column.
        if (authError && existingUser.password !== password) {
          setPasswordError('senha incorreta');
          return;
        }

        const userData: User = {
          id: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
          department: existingUser.department || 'Tecnologia',
          profilePicture: existingUser.profile_picture || ''
        };
        onLogin(userData);

      } else {
        // REGISTRATION LOGIC
        // 1. Check legacy duplicates
        const { data: existingUser } = await supabase
          .from('profiles')
          .select('email')
          .eq('email', email)
          .single();

        if (existingUser) {
          setEmailError('Este e-mail já está cadastrado.');
          return;
        }

        // 2. Register in Supabase Auth (Shadow Account for Recovery)
        // We do this to enable password recovery features. 
        // We don't require email confirmation as per requirements.
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (authError) {
          console.error("Supabase Auth Error:", authError);
          // Proceed anyway to maintain legacy behavior, but recovery might fail later.
        }

        const newUser = {
          name: name,
          email,
          department: department,
          profile_picture: '',
          password: password // Saving password in profiles (Legacy requirement)
        };

        const { data: createdUser, error } = await supabase
          .from('profiles')
          .insert([newUser])
          .select()
          .single();

        if (error) throw error;

        const userData: User = {
          id: createdUser.id,
          name: createdUser.name,
          email: createdUser.email,
          department: createdUser.department,
          profilePicture: createdUser.profile_picture
        };
        onLogin(userData);
      }
    } catch (error) {
      console.error('Authentication Error:', error);
      // Fallback generic error if something unexpected happens
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-md w-full">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-6 transform hover:scale-105 transition-transform duration-300">
            <img src="/logo.jpeg" alt="BahiaPrev" className="w-24 h-24 rounded-2xl shadow-xl object-cover" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">BahiaPrev</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium font-medium py-2">
            {isRecovery ? 'Recuperação de Acesso' : 'Acesso Restrito ao Portal Interno'}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-xl shadow-slate-200/60 dark:shadow-none p-8 lg:p-10 border border-slate-100 dark:border-slate-700">
          {!isRecovery && (
            <div className="flex gap-1 mb-8 bg-slate-50 dark:bg-slate-700 p-1.5 rounded-2xl">
              <button
                onClick={() => { setIsLogin(true); setEmailError(''); setPasswordError(''); }}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${isLogin ? 'bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-300 hover:text-slate-600 dark:hover:text-white'}`}
              >
                Entrar
              </button>
              <button
                onClick={() => { setIsLogin(false); setEmailError(''); setPasswordError(''); }}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${!isLogin ? 'bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-300 hover:text-slate-600 dark:hover:text-white'}`}
              >
                Criar Conta
              </button>
            </div>
          )}

          {successMessage ? (
            <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 p-6 rounded-2xl text-center mb-6">
              <ShieldCheck className="mx-auto mb-3" size={32} />
              <p className="font-medium">{successMessage}</p>
              <button
                onClick={() => { setIsRecovery(false); setSuccessMessage(''); }}
                className="mt-4 text-sm font-bold underline hover:text-green-800 dark:hover:text-green-300"
              >
                Voltar para Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && !isRecovery && (
                <>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-1">Seu Nome</label>
                    <div className="relative">
                      <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                      <input
                        required
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Nome Completo"
                        className="w-full bg-slate-50 dark:bg-slate-700 border-2 border-slate-100 dark:border-slate-600 rounded-2xl px-12 py-3.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-1">Departamento</label>
                    <select
                      value={department}
                      onChange={e => setDepartment(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-700 border-2 border-slate-100 dark:border-slate-600 rounded-2xl px-4 py-3.5 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-all"
                    >
                      <option>Tecnologia</option>
                      <option>Recursos Humanos</option>
                      <option>Comercial</option>
                      <option>Financeiro</option>
                    </select>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-1">
                  {isRecovery ? 'Confirme seu e-mail' : 'E-mail Corporativo'}
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setEmailError(''); }}
                    placeholder="exemplo@empresa.com.br"
                    className={`w-full bg-slate-50 dark:bg-slate-700 border-2 rounded-2xl px-12 py-3.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all ${emailError ? 'border-red-500 focus:border-red-500' : 'border-slate-100 dark:border-slate-600 focus:border-blue-500'}`}
                  />
                </div>
                {emailError && (
                  <p className="text-red-500 text-xs font-bold px-1">{emailError}</p>
                )}
                {!isLogin && !isRecovery && (
                  <div className="px-1 text-[10px] text-slate-400">
                    Informe um e-mail válido. Ele será usado apenas para recuperação de senha.
                  </div>
                )}
              </div>

              {!isRecovery && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-1">Senha de Acesso</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                    <input
                      required
                      type="password"
                      value={password}
                      onChange={e => { setPassword(e.target.value); setPasswordError(''); }}
                      placeholder="••••••••"
                      className={`w-full bg-slate-50 dark:bg-slate-700 border-2 rounded-2xl px-12 py-3.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all ${passwordError ? 'border-red-500 focus:border-red-500' : 'border-slate-100 dark:border-slate-600 focus:border-blue-500'}`}
                    />
                  </div>
                  {passwordError && (
                    <p className="text-red-500 text-xs font-bold px-1">{passwordError}</p>
                  )}
                  {isLogin && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => { setIsRecovery(true); setSuccessMessage(''); setEmailError(''); }}
                        className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        Esqueci minha senha
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-3 active:scale-[0.98]"
              >
                {isRecovery ? 'Enviar Instruções' : (isLogin ? 'Entrar no Sistema' : 'Finalizar Cadastro')}
                <ArrowRight size={20} />
              </button>

              {isRecovery && (
                <button
                  type="button"
                  onClick={() => { setIsRecovery(false); setEmailError(''); }}
                  className="w-full py-4 rounded-xl font-bold text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-all"
                >
                  Cancelar
                </button>
              )}
            </form>
          )}

          <div className="mt-10 flex items-center justify-center gap-2 text-slate-400">
            <ShieldCheck size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Conexão Segura e Criptografada</span>
          </div>
        </div>
      </div>
    </div >
  );
};

export default Auth;
