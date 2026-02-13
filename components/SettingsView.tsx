
import React, { useRef, useState } from 'react';
import { 
  Shield, 
  Database, 
  Download, 
  Upload, 
  Trash2, 
  Globe,
  Key,
  Save,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Showroom, Evaluation } from '../types';

interface SettingsViewProps {
  showrooms: Showroom[];
  evaluations: Evaluation[];
  onImport: (data: { showrooms: Showroom[], evaluations: Evaluation[] }) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ showrooms, evaluations, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dbUrl, setDbUrl] = useState(localStorage.getItem('supabase_url') || '');
  const [dbKey, setDbKey] = useState(localStorage.getItem('supabase_key') || '');
  const [saved, setSaved] = useState(false);

  const saveCloudSettings = () => {
    localStorage.setItem('supabase_url', dbUrl);
    localStorage.setItem('supabase_key', dbKey);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      window.location.reload(); // إعادة التحميل لتفعيل الربط
    }, 1500);
  };

  const exportData = () => {
    const data = { showrooms, evaluations, date: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_${new Date().toLocaleDateString()}.json`;
    a.click();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Cloud Connection Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
        <div className="flex items-center gap-4 mb-8">
           <div className="bg-blue-500/10 p-3 rounded-2xl text-blue-500">
             <Globe size={28} />
           </div>
           <div>
             <h3 className="text-xl font-black text-white">إعدادات المزامنة السحابية (Supabase)</h3>
             <p className="text-slate-400 text-sm">اربط النظام بقاعدة بياناتك لتتمكن من الوصول لبياناتك من أي جهاز.</p>
           </div>
        </div>

        <div className="space-y-4 max-w-2xl">
           <div className="space-y-1.5">
             <label className="text-xs font-black text-slate-500 uppercase flex items-center gap-2">
               <Database size={12} /> Project URL
             </label>
             <input 
               type="text" 
               value={dbUrl}
               onChange={(e) => setDbUrl(e.target.value)}
               placeholder="https://your-project.supabase.co"
               className="w-full bg-slate-950 border border-slate-800 px-4 py-3 rounded-xl text-sm font-mono text-blue-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
             />
           </div>
           <div className="space-y-1.5">
             <label className="text-xs font-black text-slate-500 uppercase flex items-center gap-2">
               <Key size={12} /> API Anon Key
             </label>
             <input 
               type="password" 
               value={dbKey}
               onChange={(e) => setDbKey(e.target.value)}
               placeholder="eyJhbGciOiJIUzI1..."
               className="w-full bg-slate-950 border border-slate-800 px-4 py-3 rounded-xl text-sm font-mono text-blue-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
             />
           </div>
           <button 
             onClick={saveCloudSettings}
             disabled={saved}
             className={`flex items-center gap-2 px-8 py-3 rounded-xl font-black text-sm transition-all ${saved ? 'bg-green-500 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'}`}
           >
             {saved ? <CheckCircle size={18} /> : <Save size={18} />}
             {saved ? 'تم الحفظ والتفعيل...' : 'حفظ وتفعيل الربط السحابي'}
           </button>
        </div>
        
        <div className="mt-8 p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50 flex items-start gap-4">
           <AlertCircle className="text-blue-500 shrink-0 mt-1" size={20} />
           <div className="text-xs text-slate-400 leading-relaxed">
             <p className="font-bold text-slate-200 mb-1">كيف أحصل على هذه المفاتيح؟</p>
             <ol className="list-decimal list-inside space-y-1">
               <li>أنشئ مشروعاً في <a href="https://supabase.com" target="_blank" className="text-blue-400 hover:underline">Supabase</a>.</li>
               <li>اذهب إلى Project Settings ثم API.</li>
               <li>انسخ القيم المطلوبة وألصقها هنا.</li>
             </ol>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">
           <div className="flex items-center gap-3 mb-6">
             <div className="bg-slate-800 p-2 rounded-xl text-slate-400"><Database size={20}/></div>
             <h4 className="font-black text-white">التحكم اليدوي</h4>
           </div>
           <div className="space-y-3">
             <button onClick={exportData} className="w-full py-3 bg-slate-800 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-700 transition-all border border-slate-700">
               <Download size={18} /> تحميل نسخة احتياطية
             </button>
             <button onClick={() => fileInputRef.current?.click()} className="w-full py-3 bg-slate-800 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-700 transition-all border border-slate-700">
               <Upload size={18} /> رفع بيانات سابقة
             </button>
             <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={(e) => {
               const file = e.target.files?.[0];
               if(file) {
                 const r = new FileReader();
                 r.onload = (ev) => {
                   const d = JSON.parse(ev.target?.result as string);
                   onImport(d);
                   alert('تم بنجاح!');
                 };
                 r.readAsText(file);
               }
             }} />
           </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">
           <div className="flex items-center gap-3 mb-6">
             <div className="bg-red-500/10 p-2 rounded-xl text-red-500"><Shield size={20}/></div>
             <h4 className="font-black text-white">منطقة الخطر</h4>
           </div>
           <button onClick={() => {if(confirm('مسح كل البيانات؟')) localStorage.clear(); window.location.reload();}} className="w-full py-3 bg-red-500/5 text-red-500 rounded-xl text-sm font-bold border border-red-500/20 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2">
             <Trash2 size={18} /> مسح جميع البيانات المحلية
           </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
