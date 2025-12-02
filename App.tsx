import React, { useState, useRef, useEffect } from 'react';
import { 
  Trash2, 
  Calendar, 
  FileText, 
  LayoutDashboard,
  LogOut,
  Upload,
  Clipboard,
  X,
  Share2,
  PieChart,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { CATEGORIES } from './constants';
import { CounterRow } from './components/CounterRow';
import { Report } from './components/Report';
import { AttendanceCounts, EventDetails, GroupType } from './types';

const App: React.FC = () => {
  // State initialization
  const [counts, setCounts] = useState<AttendanceCounts>(() => {
    const saved = localStorage.getItem('icm_stats_counts');
    return saved ? JSON.parse(saved) : {};
  });

  const [eventDetails, setEventDetails] = useState<EventDetails>(() => {
    const saved = localStorage.getItem('icm_stats_details');
    return saved ? JSON.parse(saved) : {
      name: '',
      date: new Date().toISOString().split('T')[0]
    };
  });

  const [logo, setLogo] = useState<string | null>(() => {
    return localStorage.getItem('icm_stats_logo');
  });

  const [showReport, setShowReport] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('icm_stats_counts', JSON.stringify(counts));
  }, [counts]);

  useEffect(() => {
    localStorage.setItem('icm_stats_details', JSON.stringify(eventDetails));
  }, [eventDetails]);

  useEffect(() => {
    if (logo) localStorage.setItem('icm_stats_logo', logo);
  }, [logo]);


  // Handlers
  const handleIncrement = (id: string) => {
    setCounts(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const handleDecrement = (id: string) => {
    setCounts(prev => ({
      ...prev,
      [id]: Math.max((prev[id] || 0) - 1, 0)
    }));
  };

  const handleChange = (id: string, value: number) => {
    setCounts(prev => ({ ...prev, [id]: Math.max(value, 0) }));
  };

  const confirmReset = () => {
    setCounts({});
    setShowResetConfirm(false);
    setShowReport(false);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLogo(null);
    localStorage.removeItem('icm_stats_logo');
  };

  // Report Helpers
  const groups: GroupType[] = ['Varão', 'Serva', 'Jovem', 'Adolescente', 'Intermediário', 'Criança'];

  const getTotal = (isGuest?: boolean) => {
    return CATEGORIES
      .filter(c => isGuest === undefined ? true : c.isGuest === isGuest)
      .reduce((acc, curr) => acc + (counts[curr.id] || 0), 0);
  };

  const getGroupCounts = (group: GroupType) => {
    const memberCat = CATEGORIES.find(c => c.group === group && !c.isGuest);
    const guestCat = CATEGORIES.find(c => c.group === group && c.isGuest);
    const members = memberCat ? (counts[memberCat.id] || 0) : 0;
    const guests = guestCat ? (counts[guestCat.id] || 0) : 0;
    return { members, guests, total: members + guests };
  };

  const generateReportText = () => {
    const dateStr = eventDetails.date 
      ? new Date(eventDetails.date + 'T12:00:00').toLocaleDateString('pt-BR') 
      : 'Data não definida';
      
    let text = `📊 *ESTATÍSTICA ICM*\n`;
    text += `━━━━━━━━━━━━━━━━━━━━━\n`;
    text += `📅 Data: ${dateStr}\n`;
    text += `📍 Evento: ${eventDetails.name || 'Sem nome'}\n`;
    text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

    text += `👥 *RESUMO GERAL*\n`;
    text += `🔹 Membros: ${getTotal(false)}\n`;
    text += `🔸 Visitantes: ${getTotal(true)}\n`;
    text += `📈 *TOTAL: ${getTotal()}*\n\n`;

    text += `📑 *DETALHAMENTO*\n`;
    groups.forEach(group => {
       const { members, guests, total } = getGroupCounts(group);
       if (total > 0) {
         text += `*${group}*: ${total} (M: ${members} | V: ${guests})\n`;
       }
    });
    
    return text;
  };

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(generateReportText());
      alert('Relatório copiado com sucesso!');
    } catch (err) {
      console.error('Failed to copy', err);
      alert('Erro ao copiar. Tente selecionar o texto manualmente.');
    }
  };

  const shareReport = async () => {
    const text = generateReportText();
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Estatística ICM',
          text: text,
        });
      } catch (err) {
        console.log('Share cancelled or failed');
      }
    } else {
      copyReport();
    }
  };

  return (
    <div className="min-h-screen pb-20 font-sans">
      
      {/* CRM Navigation Bar */}
      <nav className="bg-slate-950/70 backdrop-blur-sm border-b border-slate-800 sticky top-0 z-30 px-4 h-16 flex items-center justify-between shadow-lg shadow-black/20">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-lg bg-slate-800/50 border border-slate-700 flex items-center justify-center overflow-hidden relative cursor-pointer group shadow-sm transition-all hover:ring-2 hover:ring-azul-500/50"
            onClick={() => fileInputRef.current?.click()}
            title="Alterar Logo"
          >
             {logo ? (
                <img src={logo} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <div className="text-azul-300 font-bold text-lg">ICM</div>
              )}
             <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Upload size={14} className="text-white" />
             </div>
          </div>
          <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleLogoUpload}
            />

          <div className="flex flex-col">
            <h1 className="text-sm font-bold text-slate-100 uppercase tracking-wide leading-tight">Estatística ICM</h1>
            <p className="text-[10px] text-slate-400 font-medium leading-tight">Painel de Controle</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
           {logo && (
              <button onClick={removeLogo} className="p-2 text-slate-500 hover:text-red-500 transition-colors" title="Remover logo">
                <Trash2 size={18} />
              </button>
           )}
           <button 
             onClick={() => setShowReport(true)}
             className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-br from-azul-600 to-azul-800 text-white rounded-lg text-xs font-bold hover:from-azul-700 hover:to-azul-900 shadow-sm shadow-azul-500/20 transition-all active:scale-95"
           >
             <PieChart size={14} />
             <span className="hidden sm:inline">Relatório</span>
             <span className="sm:hidden">Ver</span>
           </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-xl mx-auto p-4 space-y-6">
        
        {/* Context Bar / Event Details */}
        <div className="bg-slate-900/70 backdrop-blur-sm rounded-xl shadow-lg border border-slate-800 p-5">
          <div className="flex items-center gap-2 mb-4 text-azul-400 border-b border-slate-800 pb-2">
             <LayoutDashboard size={18} />
             <h2 className="font-bold text-sm uppercase tracking-wide">Detalhes do Evento</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative group">
              <div className="absolute top-2.5 left-3 text-slate-500 group-focus-within:text-azul-400 transition-colors">
                 <FileText size={16} />
              </div>
              <input 
                type="text" 
                placeholder="Nome do Evento"
                value={eventDetails.name}
                onChange={(e) => setEventDetails(prev => ({ ...prev, name: e.target.value }))}
                className="w-full pl-10 pr-3 py-2.5 bg-slate-800/80 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-azul-500/20 focus:border-azul-500 transition-all placeholder:text-slate-500 font-medium focus:bg-slate-900"
              />
            </div>
            <div className="relative group">
              <div className="absolute top-2.5 left-3 text-slate-500 group-focus-within:text-azul-400 transition-colors">
                 <Calendar size={16} />
              </div>
              <input 
                type="date"
                value={eventDetails.date}
                onChange={(e) => setEventDetails(prev => ({ ...prev, date: e.target.value }))}
                className="w-full pl-10 pr-3 py-2.5 bg-slate-800/80 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-azul-500/20 focus:border-azul-500 transition-all font-medium focus:bg-slate-900" 
              />
            </div>
          </div>
        </div>

        {/* Analytics Summary */}
        <section>
          <div className="flex items-center justify-between mb-3 px-1">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Métricas</h3>
             <span className="text-[10px] bg-slate-700 text-slate-200 px-2 py-0.5 rounded-full font-bold">
               {getTotal()} Total
             </span>
          </div>
          <Report counts={counts} />
        </section>

        {/* Data Entry Grid */}
        <section>
          <div className="flex items-center justify-between mb-3 px-1">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registro de Presença</h3>
             <button 
                onClick={() => setShowResetConfirm(true)}
                className="text-[10px] flex items-center gap-1 text-slate-500 hover:text-red-500 transition-colors font-medium px-2 py-1 rounded hover:bg-red-500/10"
              >
                <RotateCcw size={12} />
                ZERAR
              </button>
          </div>
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {groups.map(group => {
              const memberCat = CATEGORIES.find(c => c.group === group && !c.isGuest);
              const guestCat = CATEGORIES.find(c => c.group === group && c.isGuest);

              if (!memberCat || !guestCat) return null;

              // Calculate local total for badge
              const localTotal = (counts[memberCat.id] || 0) + (counts[guestCat.id] || 0);

              return (
                <div key={group} className="bg-slate-900/70 backdrop-blur-sm rounded-xl shadow-lg border border-slate-800 overflow-hidden hover:shadow-2xl hover:border-azul-500/50 transition-all duration-200 group">
                  {/* Group Header */}
                  <div className="bg-slate-800/50 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
                     <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-slate-600 group-hover:bg-azul-500 transition-colors"></div>
                       <span className="font-bold text-slate-200 text-sm uppercase tracking-tight">{group}</span>
                     </div>
                     {localTotal > 0 && (
                       <span className="text-[10px] font-bold bg-slate-700/80 border border-slate-600 text-slate-200 px-1.5 py-0.5 rounded-md shadow-sm">
                         {localTotal}
                       </span>
                     )}
                  </div>
                  
                  {/* Controls */}
                  <div className="divide-y divide-slate-800 bg-transparent">
                    <CounterRow 
                      category={memberCat} 
                      label="Membros"
                      count={counts[memberCat.id] || 0}
                      onIncrement={handleIncrement}
                      onDecrement={handleDecrement}
                      onChange={handleChange}
                    />
                    <CounterRow 
                      category={guestCat} 
                      label="Convidados"
                      count={counts[guestCat.id] || 0}
                      onIncrement={handleIncrement}
                      onDecrement={handleDecrement}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Relatório Geral Modal */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-4 duration-300">
            {/* Modal Header */}
            <div className="bg-slate-900/80 border-b border-slate-800 p-4 flex justify-between items-center shrink-0 sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-azul-500/10 flex items-center justify-center text-azul-400">
                   <FileText size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-100 leading-tight">Relatório Geral</h3>
                  <p className="text-xs text-slate-400">Resumo completo do evento</p>
                </div>
              </div>
              <button onClick={() => setShowReport(false)} className="p-2 hover:bg-slate-800 rounded-full text-slate-500 hover:text-slate-300 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            {/* Modal Content */}
            <div className="p-6 overflow-y-auto custom-scrollbar bg-slate-950/50">
              
              {/* Event Info Card */}
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 shadow-lg mb-6 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-azul-500 to-azul-700"></div>
                <h4 className="text-xl font-bold text-slate-100 mb-1 leading-tight">{eventDetails.name || 'Nome do Evento Indefinido'}</h4>
                <div className="flex items-center justify-center gap-2 text-slate-400 text-sm font-medium mt-1">
                  <Calendar size={14} />
                  <span>
                    {eventDetails.date ? new Date(eventDetails.date + 'T12:00:00').toLocaleDateString('pt-BR', { dateStyle: 'long' }) : 'Data não definida'}
                  </span>
                </div>
              </div>

              {/* Big Numbers */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                 <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 shadow-sm text-center flex flex-col justify-center">
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Membros</div>
                    <div className="text-2xl font-bold text-slate-200">{getTotal(false)}</div>
                 </div>
                 <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 shadow-sm text-center flex flex-col justify-center relative">
                    <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-yellow-400"></div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Visitantes</div>
                    <div className="text-2xl font-bold text-yellow-400">{getTotal(true)}</div>
                 </div>
                 <div className="bg-gradient-to-br from-azul-700 to-azul-900 p-3 rounded-xl border border-azul-950 shadow-md text-center flex flex-col justify-center text-white">
                    <div className="text-[10px] text-azul-200 uppercase font-bold tracking-wider mb-1">Total Geral</div>
                    <div className="text-2xl font-bold">{getTotal()}</div>
                 </div>
              </div>

              {/* Detailed Table */}
              <div className="bg-slate-900/80 rounded-xl border border-slate-800 shadow-sm overflow-hidden">
                <div className="bg-slate-800/50 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                   <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                     <LayoutDashboard size={14} /> Detalhamento
                   </h5>
                </div>
                
                <div className="divide-y divide-slate-800">
                  <div className="flex bg-slate-800/30 text-[10px] font-bold text-slate-500 uppercase tracking-wider py-2 px-4">
                      <div className="flex-1">Grupo</div>
                      <div className="w-12 text-center">Memb</div>
                      <div className="w-12 text-center">Visit</div>
                      <div className="w-12 text-center">Total</div>
                  </div>
                  {groups.map(group => {
                    const { members, guests, total } = getGroupCounts(group);
                    return (
                      <div key={group} className="flex items-center py-3 px-4 hover:bg-slate-800/50 transition-colors">
                        <div className="flex-1 font-medium text-slate-300 text-sm">{group}</div>
                        <div className="w-12 text-center text-sm text-slate-300">{members}</div>
                        <div className="w-12 text-center text-sm font-semibold text-yellow-400">{guests}</div>
                        <div className={`w-12 text-center text-sm font-bold ${total > 0 ? 'text-azul-400' : 'text-slate-600'}`}>{total}</div>
                      </div>
                    );
                  })}
                  {/* Summary Footer in Table */}
                  <div className="flex items-center py-3 px-4 bg-slate-800/50 font-bold text-slate-100 text-sm">
                    <div className="flex-1 uppercase text-xs tracking-wider">Totais</div>
                    <div className="w-12 text-center">{getTotal(false)}</div>
                    <div className="w-12 text-center text-yellow-400">{getTotal(true)}</div>
                    <div className="w-12 text-center text-azul-400">{getTotal()}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-900/80 border-t border-slate-800 shrink-0 flex gap-3 shadow-[0_-4px_12px_-1px_rgba(0,0,0,0.2)]">
               <button 
                onClick={() => setShowResetConfirm(true)}
                className="px-4 bg-red-900/50 text-red-400 border border-red-500/20 rounded-xl font-bold hover:bg-red-500/20 hover:text-red-300 transition-all flex items-center justify-center shadow-sm"
                title="Zerar Relatório"
               >
                 <Trash2 size={20} />
               </button>

               <button 
                onClick={copyReport}
                className="flex-1 bg-slate-50 text-slate-900 py-3.5 rounded-xl font-bold hover:bg-slate-200 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-black/20"
               >
                 <Clipboard size={18} /> 
                 <span>Copiar</span>
               </button>
               {navigator.share && (
                 <button 
                  onClick={shareReport}
                  className="px-5 py-3.5 bg-slate-700/50 text-slate-200 border border-slate-700 rounded-xl font-bold hover:bg-slate-700 transition-all flex items-center justify-center shadow-sm"
                  title="Compartilhar"
                 >
                   <Share2 size={20} />
                 </button>
               )}
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-xl font-bold text-center text-slate-100 mb-2">Zerar Contagem?</h3>
              <p className="text-center text-slate-400 mb-6 text-sm">
                Tem certeza que deseja apagar todos os registros de presença deste evento? Esta ação não pode ser desfeita.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2.5 bg-slate-700 text-slate-200 font-bold rounded-xl hover:bg-slate-600 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmReset}
                  className="flex-1 py-2.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 shadow-lg shadow-red-500/20 transition-colors"
                >
                  Sim, Zerar
                </button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
}

export default App;