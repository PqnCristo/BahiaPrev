import React, { useState, useEffect } from 'react';
import { Task, User } from '../types';
import { CheckCircle2, Circle, Plus, ListTodo, Clock, AlertCircle, Building, User as UserIcon, Calendar, X, Trash2, Edit2, History, Archive } from 'lucide-react';
import { supabase } from '../supabaseClient';

interface TasksProps {
  user?: User;
}

const Tasks: React.FC<TasksProps> = ({ user }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'personal' | 'team' | 'sent'>('personal');
  const [personalFilter, setPersonalFilter] = useState<'active' | 'history'>('active');

  // Form State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskDept, setNewTaskDept] = useState('');
  const [newTaskStartDate, setNewTaskStartDate] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');

  useEffect(() => {
    if (user) {
      setNewTaskDept(user.department); // Default to current user's department
      fetchTasks();

      const channel = supabase
        .channel('public:tasks')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => fetchTasks())
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const fetchTasks = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .or(`assigned_to_user_id.eq.${user.id},assigned_to_department.eq.${user.department},creator_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const formattedTasks: Task[] = data.map((t: any) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          status: t.status,
          priority: t.priority,
          startDate: t.start_date ? new Date(t.start_date).toISOString().split('T')[0] : '',
          dueDate: t.due_date ? new Date(t.due_date).toISOString().split('T')[0] : '', // Simple date format
          creatorId: t.creator_id,
          assignedToUserId: t.assigned_to_user_id,
          assignedToDepartment: t.assigned_to_department,
          createdAt: t.created_at
        }));
        setTasks(formattedTasks);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      let targetDept = newTaskDept;
      let targetUserId: string | null = null;

      // Handle special department values
      if (newTaskDept === 'MY_DEPT_PERSONAL') {
        targetDept = user.department;
        targetUserId = user.id;
      } else if (newTaskDept === 'MY_DEPT_TEAM') {
        targetDept = user.department;
        targetUserId = null;
      } else {
        // External department request, usually assigned to department, no specific user
        targetUserId = null;
      }

      if (isEditMode && editingTaskId) {
        // Update logic
        const { error } = await supabase
          .from('tasks')
          .update({
            title: newTaskTitle,
            description: newTaskDesc,
            priority: newTaskPriority,
            start_date: newTaskStartDate ? newTaskStartDate : null,
            due_date: newTaskDate ? newTaskDate : null,
            assigned_to_department: targetDept,
            assigned_to_user_id: targetUserId
          })
          .eq('id', editingTaskId);

        if (error) throw error;
      } else {
        // Create logic
        const newTask = {
          title: newTaskTitle,
          description: newTaskDesc,
          status: 'pending',
          priority: newTaskPriority,
          start_date: newTaskStartDate ? newTaskStartDate : null,
          due_date: newTaskDate ? newTaskDate : null,
          creator_id: user.id,
          assigned_to_user_id: targetUserId,
          assigned_to_department: targetDept
        };

        const { error } = await supabase
          .from('tasks')
          .insert([newTask]);

        if (error) throw error;
      }

      closeModal();
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Erro ao salvar tarefa');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta tarefa?')) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Erro ao excluir tarefa');
    }
  };

  const startEditTask = (task: Task) => {
    setIsEditMode(true);
    setEditingTaskId(task.id);
    setNewTaskTitle(task.title);
    setNewTaskDesc(task.description || '');

    // Determine the 'scope' value for the dropdown
    if (task.assignedToDepartment === user?.department) {
      if (task.assignedToUserId === user?.id) {
        setNewTaskDept('MY_DEPT_PERSONAL');
      } else {
        setNewTaskDept('MY_DEPT_TEAM');
      }
    } else {
      setNewTaskDept(task.assignedToDepartment || '');
    }

    setNewTaskStartDate(task.startDate || '');
    setNewTaskDate(task.dueDate || '');
    setNewTaskPriority(task.priority);
    setIsModalOpen(true);
  };

  const updateTaskStatus = async (taskId: string, currentStatus: string) => {
    // Only allow update if user is assigned or it's a team task for their department
    const newStatus = currentStatus === 'pending' || currentStatus === 'in_progress' ? 'completed' : 'pending';
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setEditingTaskId(null);
    resetForm();
  };

  const resetForm = () => {
    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskDept('MY_DEPT_PERSONAL'); // Default to personal
    setNewTaskStartDate('');
    setNewTaskDate('');
    setNewTaskPriority('medium');
  };

  // Filter tasks based on tabs
  const personalTasks = tasks.filter(t => t.assignedToUserId === user?.id);
  const teamTasks = tasks.filter(t => t.assignedToDepartment === user?.department && !t.assignedToUserId);
  const sentTasks = tasks.filter(t => t.creatorId === user?.id && t.assignedToDepartment !== user?.department);

  // Apply sub-filter for Personal Tasks
  const displayTasks = activeTab === 'personal'
    ? personalTasks.filter(t => personalFilter === 'active' ? t.status !== 'completed' : t.status === 'completed')
    : activeTab === 'team' ? teamTasks : sentTasks;

  if (loading) return <div className="p-8 text-center text-slate-500">Carregando tarefas...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Gerenciador de Tarefas</h1>
          <p className="text-slate-500 dark:text-slate-400">Organize suas atividades e solicitações.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-sm active:scale-95"
        >
          <Plus size={18} /> Nova Tarefa
        </button>
      </div>

      {/* Main Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-700/50 p-1 rounded-xl w-fit mb-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('personal')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${activeTab === 'personal' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
        >
          Minhas Tarefas
          <span className="ml-2 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600">{personalTasks.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('team')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${activeTab === 'team' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
        >
          Pendências da Equipe
          <span className="ml-2 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600">{teamTasks.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${activeTab === 'sent' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
        >
          Solicitações Enviadas
          <span className="ml-2 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600">{sentTasks.length}</span>
        </button>
      </div>

      {/* Sub-Tabs for Personal Tasks */}
      {activeTab === 'personal' && (
        <div className="flex gap-4 mb-4 border-b border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setPersonalFilter('active')}
            className={`pb-2 text-sm font-medium transition-all ${personalFilter === 'active'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            Ativas
          </button>
          <button
            onClick={() => setPersonalFilter('history')}
            className={`pb-2 text-sm font-medium transition-all ${personalFilter === 'history'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            Histórico (Concluídas)
          </button>
        </div>
      )}

      <div className="grid gap-4">
        {displayTasks.length > 0 ? (
          displayTasks.map(task => (
            <div
              key={task.id}
              className={`bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-blue-200 dark:hover:border-blue-700 transition-all group relative overflow-hidden`}
            >
              {/* Status Stripe */}
              <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${task.status === 'completed' ? 'bg-emerald-500' : task.priority === 'high' ? 'bg-rose-500' : task.priority === 'medium' ? 'bg-amber-500' : 'bg-blue-500'}`} />

              <div className="flex items-start gap-4 pl-2">
                <button
                  onClick={() => updateTaskStatus(task.id, task.status)}
                  className={`mt-1 transition-colors ${task.status === 'completed' ? 'text-emerald-500' : 'text-slate-300 hover:text-blue-500'}`}
                >
                  {task.status === 'completed' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                </button>

                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className={`text-lg font-bold text-slate-800 dark:text-white mb-1 ${task.status === 'completed' && 'line-through text-slate-400 dark:text-slate-500'}`}>
                        {task.title}
                      </h3>
                      {task.description && <p className="text-slate-500 dark:text-slate-400 text-sm mb-3 max-w-2xl">{task.description}</p>}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${task.status === 'completed' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/10' :
                        task.priority === 'high' ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/10' :
                          task.priority === 'medium' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/10' :
                            'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/10'
                        }`}>
                        {task.status === 'completed' ? 'Concluída' : task.priority}
                      </div>

                      {/* Actions for Creator/Owner */}
                      {user && task.creatorId === user.id && task.status !== 'completed' && (
                        <div className="flex gap-2">
                          <button onClick={() => startEditTask(task)} className="text-slate-400 hover:text-blue-500 transition-colors" title="Editar">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => handleDeleteTask(task.id)} className="text-slate-400 hover:text-rose-500 transition-colors" title="Excluir">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}

                      {/* Delete allowed in history too? Maybe yes for cleanup */}
                      {user && task.creatorId === user.id && task.status === 'completed' && (
                        <div className="flex gap-2">
                          <button onClick={() => handleDeleteTask(task.id)} className="text-slate-400 hover:text-rose-500 transition-colors" title="Excluir">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </div>

                  </div>

                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-400 dark:text-slate-500 font-medium">
                    {task.startDate && (
                      <div className="flex items-center gap-1.5" title="Data de Início">
                        <Clock size={14} />
                        <span>Início: {new Date(task.startDate).toLocaleDateString('pt-BR')}</span>
                      </div>
                    )}
                    {task.dueDate && (
                      <div className="flex items-center gap-1.5" title="Data de Entrega">
                        <Calendar size={14} />
                        <span>Entrega: {new Date(task.dueDate).toLocaleDateString('pt-BR')}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5">
                      {task.assignedToUserId ? <UserIcon size={14} /> : <Building size={14} />}
                      <span className="capitalize">
                        {task.assignedToUserId
                          ? `${task.assignedToDepartment || user?.department} (pessoal)`
                          : `${task.assignedToDepartment} (equipe)`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-16 text-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
            {activeTab === 'personal' && personalFilter === 'history' ? (
              <History size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
            ) : (
              <ListTodo size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
            )}
            <h3 className="text-lg font-medium text-slate-900 dark:text-white">
              {activeTab === 'personal' && personalFilter === 'history' ? 'Histórico vazio' : 'Tudo limpo por aqui!'}
            </h3>
            <p className="text-slate-500 dark:text-slate-400">
              {activeTab === 'personal' && personalFilter === 'history' ? 'Nenhuma tarefa concluída ainda.' : 'Nenhuma tarefa encontrada nesta seção.'}
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit Task Modal */}
      {
        isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
              <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">{isEditMode ? 'Editar Tarefa' : 'Nova Tarefa'}</h2>
                <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleCreateOrUpdateTask} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Título</label>
                  <input
                    required
                    type="text"
                    value={newTaskTitle}
                    onChange={e => setNewTaskTitle(e.target.value)}
                    placeholder="O que precisa ser feito?"
                    className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Descrição</label>
                  <textarea
                    rows={3}
                    value={newTaskDesc}
                    onChange={e => setNewTaskDesc(e.target.value)}
                    placeholder="Detalhes adicionais..."
                    className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Destino</label>
                    <select
                      value={newTaskDept}
                      onChange={e => setNewTaskDept(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 transition-all appearance-none"
                    >
                      {user?.department && (
                        <>
                          <option value="MY_DEPT_PERSONAL">{user.department} (pessoal)</option>
                          <option value="MY_DEPT_TEAM">{user.department} (equipe)</option>
                        </>
                      )}
                      {['Recursos Humanos', 'Tecnologia', 'Comercial', 'Financeiro', 'Marketing', 'Jurídico']
                        .filter(d => d !== user?.department)
                        .map(dept => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>
                  </div>

                  <div>
                    {/* Placeholder for layout consistency if needed, or maybe start/end date split */}
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Prioridade</label>
                    <div className="flex gap-1 h-[46px]">
                      {(['low', 'medium', 'high'] as const).map(p => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setNewTaskPriority(p)}
                          className={`flex-1 rounded-lg text-xs font-bold border capitalize transition-all ${newTaskPriority === p
                            ? p === 'high' ? 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-900/10 text-rose-600 dark:text-rose-400' : p === 'medium' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-900/10 text-amber-600 dark:text-amber-400' : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-900/10 text-blue-600 dark:text-blue-400'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-400 dark:text-slate-500 hover:border-slate-300 dark:hover:border-slate-500'
                            }`}
                        >
                          {p === 'low' ? 'Baixa' : p === 'medium' ? 'Média' : 'Alta'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Data de Início</label>
                    <input
                      type="date"
                      value={newTaskStartDate}
                      onChange={e => setNewTaskStartDate(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Data de Entrega</label>
                    <input
                      type="date"
                      value={newTaskDate}
                      onChange={e => setNewTaskDate(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-[0.98]"
                  >
                    {isEditMode ? 'Salvar Alterações' : 'Criar Tarefa'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default Tasks;
