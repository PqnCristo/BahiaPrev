
import React from 'react';
import { FileQuestion, AlertCircle, CheckCircle2, Clock, Filter } from 'lucide-react';

const Requests: React.FC = () => {
  const requests = [
    { id: 'RQ-001', title: 'Solicitação de Férias', status: 'pending', date: '22/11/2023', type: 'RH' },
    { id: 'RQ-002', title: 'Reembolso de Viagem', status: 'approved', date: '20/11/2023', type: 'Financeiro' },
    { id: 'RQ-003', title: 'Acesso a novo Software', status: 'rejected', date: '15/11/2023', type: 'TI' },
  ];

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/10';
      case 'rejected': return 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 border-rose-100 dark:border-rose-900/10';
      default: return 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-900/10';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle2 size={14} />;
      case 'rejected': return <AlertCircle size={14} />;
      default: return <Clock size={14} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Requisições</h1>
          <p className="text-slate-500 dark:text-slate-400">Acompanhe seus pedidos internos e solicitações.</p>
        </div>
        <button className="bg-slate-900 dark:bg-slate-700 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 hover:bg-slate-800 dark:hover:bg-slate-600 transition-all shadow-sm">
          <Filter size={18} /> Filtrar
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">ID</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Assunto</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Área</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {requests.map(req => (
              <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50 transition-colors group">
                <td className="px-6 py-4">
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500 font-mono">{req.id}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{req.title}</div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Criado em {req.date}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">{req.type}</span>
                </td>
                <td className="px-6 py-4">
                  <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wide ${getStatusStyle(req.status)}`}>
                    {getStatusIcon(req.status)}
                    {req.status === 'approved' ? 'Aprovado' : req.status === 'rejected' ? 'Negado' : 'Em Análise'}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline underline-offset-4 decoration-2">
                    Ver Detalhes
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Requests;
