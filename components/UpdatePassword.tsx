
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';

const UpdatePassword = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // Check for expiration (5 minutes)
        const params = new URLSearchParams(window.location.search);
        const resetTimestamp = params.get('reset_timestamp');

        if (resetTimestamp) {
            const linkTime = parseInt(resetTimestamp, 10);
            const currentTime = Date.now();
            const timeDiff = currentTime - linkTime;

            // 5 minutes in milliseconds = 300,000
            if (timeDiff > 300000) {
                setMessage({ type: 'error', text: 'Este link de redefinição de senha expirou (limite de 5 minutos). Por favor, solicite um novo.' });
                setLoading(true); // Lock the form
                supabase.auth.signOut(); // Ensure invalid session is closed
                return;
            }
        }

        // Check if we have a session or access token in hash
        const hash = window.location.hash;
        if (!hash || (!hash.includes('access_token') && !hash.includes('type=recovery'))) {
            // If checking explicitly for typed path, maybe redirect if no session?
            // But Supabase handles the session exchange automatically on load usually.
            // We just wait for user action.
        }
    }, []);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setMessage({ type: 'error', text: 'As senhas não coincidem.' });
            return;
        }

        if (password.length < 6) {
            setMessage({ type: 'error', text: 'A senha deve ter pelo menos 6 caracteres.' });
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            const { error } = await supabase.auth.updateUser({ password: password });

            if (error) throw error;

            setMessage({ type: 'success', text: 'Senha atualizada com sucesso! Redirecionando...' });

            // Should also update profile password if we are maintaining the profiles table sync
            // NOTE: We cannot easily update the profile without knowing the user ID. 
            // Supabase auth.getUser() should give us the user.

            const { data: { user } } = await supabase.auth.getUser();
            if (user && user.email) {
                await supabase
                    .from('profiles')
                    .update({ password: password }) // Syncing explicitly as per requirements to keep logic consistent
                    .eq('email', user.email);
            }

            setTimeout(() => {
                navigate('/login');
            }, 2000);

        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'Erro ao atualizar senha.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-6">
            <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-xl p-8 lg:p-10 border border-slate-100 dark:border-slate-700">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center mb-6">
                        <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-full text-blue-600 dark:text-blue-400">
                            <Lock size={32} />
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Redefinir Senha</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">Digite sua nova senha abaixo.</p>
                </div>

                {message && (
                    <div className={`p-4 rounded-xl mb-6 flex items-start gap-3 ${message.type === 'success'
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                        : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                        }`}>
                        {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                        <span className="text-sm font-medium">{message.text}</span>
                    </div>
                )}

                <form onSubmit={handleUpdate} className="space-y-4">
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Nova senha"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-700 border-2 border-slate-100 dark:border-slate-600 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-all"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Confirme a nova senha"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-700 border-2 border-slate-100 dark:border-slate-600 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-all"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-200 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Atualizando...' : 'Definir Nova Senha'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default UpdatePassword;
