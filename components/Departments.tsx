
import React from 'react';
import { Building2, Users, Crown, X } from 'lucide-react';
import { supabase } from '../supabaseClient';

const DepartmentsList: React.FC = () => {
  const [selectedDept, setSelectedDept] = React.useState<string | null>(null);
  const [members, setMembers] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  // Hardcoded departments list - ideally this would also come from DB or calculated
  const [departments, setDepartments] = React.useState([
    { id: '1', name: 'Recursos Humanos', manager: 'Ana Silva', members: 0 },
    { id: '2', name: 'Tecnologia', manager: 'Carlos Lima', members: 0 },
    { id: '3', name: 'Comercial', manager: 'Roberto Santos', members: 0 },
    { id: '4', name: 'Financeiro', manager: 'Fernanda Rocha', members: 0 },
    { id: '5', name: 'Marketing', manager: 'Juliana Mendes', members: 0 },
    { id: '6', name: 'Jurídico', manager: 'Mariana Costa', members: 0 },
  ]);

  React.useEffect(() => {
    const fetchCounts = async () => {
      const { data } = await supabase.from('profiles').select('department');
      if (data) {
        const counts: Record<string, number> = {};
        data.forEach((p: any) => {
          if (p.department) counts[p.department] = (counts[p.department] || 0) + 1;
        });
        setDepartments(prev => prev.map(d => ({ ...d, members: counts[d.name] || 0 })));
      }
    };
    fetchCounts();
  }, []);

  const fetchMembers = async (deptName: string) => {
    setIsLoading(true);
    setSelectedDept(deptName);
    setIsModalOpen(true);

    try {
      // Import dynamically or assume it's available in scope if I import it at top.
      // Since I can't easily change top imports in this block without replacing everything, 
      // I will assume I need to replace the whole file or a large chunk to include imports.
      // However, re-reading the tool instructions, I can do a large replacement.
      // I will implement the fetching logic here.

      const { data, error } = await supabase
        .from('profiles')
        .select('name, department, profile_picture')
        .eq('department', deptName);

      if (error) throw error;
      setMembers(data || []);
    } catch (error) {
      console.error('Error fetching members:', error);
      setMembers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedDept(null);
    setMembers([]);
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Departamentos</h1>
        <p className="text-slate-500 dark:text-slate-400">Visão geral das áreas e lideranças da empresa.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {departments.map(dept => (
          <div key={dept.id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-blue-200 dark:hover:border-blue-700 transition-all hover:shadow-md group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Building2 size={24} />
              </div>
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider bg-slate-50 dark:bg-slate-700 px-2 py-1 rounded">
                ID: {dept.id}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{dept.name}</h3>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                <Crown size={16} className="text-amber-500" />
                <span className="font-medium">Gerente:</span> {dept.manager}
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                <Users size={16} className="text-blue-400" />
                <span className="font-medium">Membros:</span> {dept.members} colaboradores
              </div>
            </div>

            <button
              onClick={() => fetchMembers(dept.name)}
              className="w-full mt-6 py-2.5 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-200 text-sm font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Ver Integrantes
            </button>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {selectedDept}
                <span className="ml-2 text-sm font-normal text-slate-500 dark:text-slate-400">
                  ({members.length} integrantes)
                </span>
              </h2>
              <button
                onClick={closeModal}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {isLoading ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : members.length > 0 ? (
                <div className="space-y-4">
                  {members.map((member, index) => (
                    <div key={index} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                      <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex-shrink-0">
                        {member.profile_picture ? (
                          <img
                            src={member.profile_picture}
                            alt={member.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-slate-400">
                            <Users size={20} />
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900 dark:text-white">{member.name}</h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{member.department}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                  <Users size={48} className="mx-auto mb-3 opacity-20" />
                  <p>Nenhum integrante encontrado neste departamento.</p>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700 text-right">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors font-medium text-sm"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentsList;
