import React, { useState } from 'react';
import { User } from '../types';
import { supabase } from '../supabaseClient';
import { UserCircle, Check, Briefcase, Mail, Link, Image as ImageIcon } from 'lucide-react';

interface ProfileProps {
  user: User;
  onUpdate: (user: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdate }) => {
  const [formData, setFormData] = useState<User>({ ...user });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const departments = ['Recursos Humanos', 'Tecnologia', 'Comercial', 'Financeiro', 'Jurídico', 'Marketing'];

  const isValidImageUrl = (url: string | undefined): boolean => {
    if (!url) return true; // Empty is valid (clearing the image)
    if (!url.startsWith('https://')) return false;
    // Check for valid image extensions or data URI (though prompt said block data/js, so stick to https)
    // Prompt: "A URL aponta para uma imagem válida (.jpg, .jpeg, .png ou .webp)"
    // Prompt: "Bloquear qualquer URL inválida ou potencialmente perigosa (javascript:, data: etc.)"
    if (/^(javascript:|data:)/i.test(url)) return false;
    return /\.(jpg|jpeg|png|webp)($|\?)/i.test(url);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    // Validation
    if (formData.profilePicture && !isValidImageUrl(formData.profilePicture)) {
      alert('A URL da foto de perfil deve começar com https:// e terminar com uma extensão de imagem válida (.jpg, .png, etc).');
      return;
    }
    if (formData.bannerUrl && !isValidImageUrl(formData.bannerUrl)) {
      alert('A URL do banner deve começar com https:// e terminar com uma extensão de imagem válida.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: formData.name,
          department: formData.department,
          profile_picture: formData.profilePicture,
          avatar_url: formData.profilePicture, // Keeping both redundant columns as per inferred requirement + legacy
          banner_url: formData.bannerUrl
        })
        .eq('id', user.id);

      if (error) throw error;

      onUpdate(formData);
      setMessage('Perfil atualizado com sucesso!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('Erro ao atualizar perfil. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        {/* Banner Section */}
        <div
          className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700 bg-cover bg-center relative"
          style={{ backgroundImage: formData.bannerUrl ? `url(${formData.bannerUrl})` : undefined }}
        >
          <div className="absolute inset-0 bg-black/10" />
        </div>

        <div className="px-8 pb-8">
          <div className="relative -mt-16 mb-8 inline-block">
            <img
              src={formData.profilePicture || `https://picsum.photos/seed/${user.id}/200`}
              alt="Profile"
              className="w-32 h-32 rounded-3xl object-cover border-4 border-white dark:border-slate-600 shadow-xl bg-white dark:bg-slate-700"
            />
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <UserCircle size={16} /> Nome Completo
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Mail size={16} /> Email Corporativo
                </label>
                <input
                  type="email"
                  disabled
                  value={formData.email}
                  className="w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-slate-500 dark:text-slate-400 cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Briefcase size={16} /> Departamento
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all"
                >
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Link size={16} /> URL da Foto de Perfil
                </label>
                <input
                  type="text"
                  value={formData.profilePicture || ''}
                  onChange={(e) => setFormData({ ...formData, profilePicture: e.target.value })}
                  placeholder="https://exemplo.com/foto.jpg"
                  className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <ImageIcon size={16} /> URL do Banner
                </label>
                <input
                  type="text"
                  value={formData.bannerUrl || ''}
                  onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                  placeholder="https://exemplo.com/banner.jpg"
                  className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-700">
              {message ? (
                <div className="text-emerald-600 dark:text-emerald-400 text-sm font-medium flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-2 rounded-lg">
                  <Check size={18} /> {message}
                </div>
              ) : <div></div>}

              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
