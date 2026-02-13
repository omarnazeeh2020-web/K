
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Store, 
  ClipboardCheck, 
  History, 
  Settings,
  BarChart3,
  Users,
  Database,
  ShieldCheck,
  Globe,
  CloudUpload,
  RefreshCw
} from 'lucide-react';
import { Showroom, Evaluation, ViewType } from './types';
import Dashboard from './components/Dashboard';
import ShowroomList from './components/ShowroomList';
import EvaluationEntry from './components/EvaluationEntry';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';
import { supabase, isCloudEnabled } from './lib/supabase';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [cloudStatus, setCloudStatus] = useState<'connected' | 'offline'>('offline');
  
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);

  // تحميل البيانات الأولية
  useEffect(() => {
    const loadData = async () => {
      if (isCloudEnabled() && supabase) {
        setSaveStatus('saving');
        try {
          const { data: sData } = await supabase.from('showrooms').select('*');
          const { data: eData } = await supabase.from('evaluations').select('*');
          
          if (sData) setShowrooms(sData.map(s => ({
            ...s, 
            employeeDistribution: s.employee_distribution,
            metrics: s.metrics
          })));
          
          if (eData) setEvaluations(eData.map(e => ({
            ...e,
            showroomId: e.showroom_id,
            totalScore: e.total_score,
            maxPossibleScore: e.max_possible_score
          })));
          
          setCloudStatus('connected');
        } catch (err) {
          console.error("Cloud fetch error:", err);
          setCloudStatus('offline');
        } finally {
          setSaveStatus('saved');
        }
      } else {
        const s = localStorage.getItem('kpi_showrooms');
        const e = localStorage.getItem('kpi_evaluations');
        if (s) setShowrooms(JSON.parse(s));
        if (e) setEvaluations(JSON.parse(e));
        setCloudStatus('offline');
      }
    };
    loadData();
  }, []);

  // المزامنة التلقائية
  useEffect(() => {
    if (!showrooms.length && !evaluations.length) return;

    const sync = async () => {
      setSaveStatus('saving');
      localStorage.setItem('kpi_showrooms', JSON.stringify(showrooms));
      localStorage.setItem('kpi_evaluations', JSON.stringify(evaluations));

      if (isCloudEnabled() && supabase) {
        try {
          for (const s of showrooms) {
            await supabase.from('showrooms').upsert({
              id: s.id,
              name: s.name,
              region: s.region,
              employee_distribution: s.employeeDistribution,
              metrics: s.metrics
            });
          }
          for (const e of evaluations) {
            await supabase.from('evaluations').upsert({
              id: e.id,
              showroom_id: e.showroomId,
              month: e.month,
              year: e.year,
              scores: e.scores,
              total_score: e.totalScore,
              max_possible_score: e.maxPossibleScore,
              percentage: e.percentage,
              timestamp: e.timestamp
            });
          }
        } catch (err) {
          setSaveStatus('error');
          return;
        }
      }
      setTimeout(() => setSaveStatus('saved'), 600);
    };
    sync();
  }, [showrooms, evaluations]);

  const addShowroom = (showroom: Showroom) => setShowrooms([...showrooms, showroom]);
  const updateShowroom = (updated: Showroom) => setShowrooms(showrooms.map(s => s.id === updated.id ? updated : s));
  const deleteShowroom = async (id: string) => {
    if (confirm('حذف المعرض؟')) {
      setShowrooms(showrooms.filter(s => s.id !== id));
      setEvaluations(evaluations.filter(e => e.showroomId !== id));
      if (supabase) await supabase.from('showrooms').delete().eq('id', id);
    }
  };

  const addEvaluation = (evaluation: Evaluation) => {
    const existingIndex = evaluations.findIndex(e => e.id === evaluation.id);
    if (existingIndex >= 0) {
      const newEvals = [...evaluations];
      newEvals[existingIndex] = evaluation;
      setEvaluations(newEvals);
    } else {
      setEvaluations([...evaluations, evaluation]);
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
    { id: 'showrooms', label: 'المعارض', icon: Store },
    { id: 'evaluation', label: 'التقييم', icon: ClipboardCheck },
    { id: 'history', label: 'السجل', icon: History },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-slate-50 font-['Cairo']" dir="rtl">
      {/* Sidebar (Desktop Only) */}
      <aside className="w-64 bg-slate-900 border-l border-slate-800 p-6 flex flex-col gap-8 hidden md:flex h-screen sticky top-0">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <BarChart3 className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">نظام KPIs</h1>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          {navItems.map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveView(item.id as ViewType)} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            >
              <item.icon size={20} /> <span className="font-bold">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase mb-3">
             <div className={`w-2 h-2 rounded-full ${cloudStatus === 'connected' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
             <span className={cloudStatus === 'connected' ? 'text-green-500' : 'text-amber-500'}>
               {cloudStatus === 'connected' ? 'متصل بالسحاب' : 'وضع محلي'}
             </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold">
            {saveStatus === 'saving' ? <RefreshCw size={10} className="animate-spin" /> : <ShieldCheck size={10} />}
            {saveStatus === 'saving' ? 'جاري المزامنة...' : 'جميع البيانات آمنة'}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 md:p-8 pb-24 md:pb-8">
        <header className="flex justify-between items-center mb-6 md:mb-10">
          <div className="flex flex-col">
            <h2 className="text-2xl md:text-3xl font-black text-white capitalize">
              {navItems.find(n => n.id === activeView)?.label}
            </h2>
            <div className="md:hidden flex items-center gap-2 mt-1">
               <div className={`w-1.5 h-1.5 rounded-full ${cloudStatus === 'connected' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
               <span className="text-[10px] text-slate-500 font-bold uppercase">{cloudStatus === 'connected' ? 'Cloud Connected' : 'Local Mode'}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <div className="bg-slate-900 border border-slate-800 px-3 md:px-4 py-1.5 md:py-2 rounded-xl flex items-center gap-2 md:gap-3">
              <Database size={16} className="text-blue-500" />
              <div className="flex flex-col">
                <span className="text-[8px] md:text-[10px] text-slate-500 font-bold leading-none uppercase">Showrooms</span>
                <span className="text-xs md:text-sm font-black">{showrooms.length}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto">
          {activeView === 'dashboard' && <Dashboard showrooms={showrooms} evaluations={evaluations} />}
          {activeView === 'showrooms' && <ShowroomList showrooms={showrooms} onAdd={addShowroom} onUpdate={updateShowroom} onDelete={deleteShowroom} />}
          {activeView === 'evaluation' && <EvaluationEntry showrooms={showrooms} onSave={addEvaluation} />}
          {activeView === 'history' && <HistoryView showrooms={showrooms} evaluations={evaluations} />}
          {activeView === 'settings' && <SettingsView showrooms={showrooms} evaluations={evaluations} onImport={(d) => {setShowrooms(d.showrooms); setEvaluations(d.evaluations);}} />}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur-xl border-t border-slate-800 px-2 py-3 flex justify-around items-center z-50 pb-safe">
        {navItems.map((item) => (
          <button 
            key={item.id}
            onClick={() => setActiveView(item.id as ViewType)}
            className={`flex flex-col items-center gap-1 transition-all ${activeView === item.id ? 'text-blue-500 scale-110' : 'text-slate-500'}`}
          >
            <item.icon size={22} strokeWidth={activeView === item.id ? 2.5 : 2} />
            <span className={`text-[10px] font-bold ${activeView === item.id ? 'opacity-100' : 'opacity-70'}`}>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
