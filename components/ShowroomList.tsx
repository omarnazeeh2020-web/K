
import React, { useState } from 'react';
import { Plus, Edit2, Trash2, MapPin, Users, PlusCircle, X, Store, Copy } from 'lucide-react';
import { Showroom, KPIMetric } from '../types';

interface ShowroomListProps {
  showrooms: Showroom[];
  onAdd: (s: Showroom) => void;
  onUpdate: (s: Showroom) => void;
  onDelete: (id: string) => void;
}

const ShowroomList: React.FC<ShowroomListProps> = ({ showrooms, onAdd, onUpdate, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [managers, setManagers] = useState(1);
  const [staff, setStaff] = useState(2);
  const [workers, setWorkers] = useState(2);
  const [metrics, setMetrics] = useState<KPIMetric[]>([
    { id: '1', name: 'المبيعات المستهدفة', maxValue: 40 },
    { id: '2', name: 'رضا العملاء', maxValue: 20 },
    { id: '3', name: 'المظهر والنظافة', maxValue: 20 },
    { id: '4', name: 'الانضباط الإداري', maxValue: 20 }
  ]);

  const resetForm = () => {
    setName('');
    setRegion('');
    setManagers(1);
    setStaff(2);
    setWorkers(2);
    setMetrics([
      { id: '1', name: 'المبيعات المستهدفة', maxValue: 40 },
      { id: '2', name: 'رضا العملاء', maxValue: 20 },
      { id: '3', name: 'المظهر والنظافة', maxValue: 20 },
      { id: '4', name: 'الانضباط الإداري', maxValue: 20 }
    ]);
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const showroom: Showroom = {
      id: editingId || Date.now().toString(),
      name,
      region,
      employeeDistribution: { managers, staff, workers },
      metrics: metrics.map((m, idx) => ({ ...m, id: m.id || `m-${idx}-${Date.now()}` }))
    };

    if (editingId) {
      onUpdate(showroom);
    } else {
      onAdd(showroom);
    }
    resetForm();
  };

  const addMetric = () => {
    setMetrics([...metrics, { id: `m-${Date.now()}`, name: '', maxValue: 0 }]);
  };

  const updateMetric = (index: number, field: keyof KPIMetric, value: any) => {
    const newMetrics = [...metrics];
    newMetrics[index] = { ...newMetrics[index], [field]: field === 'maxValue' ? Number(value) : value };
    setMetrics(newMetrics);
  };

  const removeMetric = (index: number) => {
    setMetrics(metrics.filter((_, i) => i !== index));
  };

  const handleEdit = (s: Showroom) => {
    setName(s.name);
    setRegion(s.region);
    setManagers(s.employeeDistribution.managers);
    setStaff(s.employeeDistribution.staff);
    setWorkers(s.employeeDistribution.workers);
    setMetrics(s.metrics);
    setEditingId(s.id);
    setIsAdding(true);
  };

  const handleCopy = (s: Showroom) => {
    setName(`نسخة من ${s.name}`);
    setRegion(s.region);
    setManagers(s.employeeDistribution.managers);
    setStaff(s.employeeDistribution.staff);
    setWorkers(s.employeeDistribution.workers);
    // نقوم بإنشاء معرفات جديدة للعناصر لضمان عدم حدوث تكرار
    setMetrics(s.metrics.map(m => ({ ...m, id: `m-${Date.now()}-${Math.random()}` })));
    setEditingId(null); // نعامله كمعرض جديد
    setIsAdding(true);
    // التمرير لأعلى النموذج
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-white">قائمة المعارض الحالية</h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={18} />
          إضافة معرض جديد
        </button>
      </div>

      {isAdding && (
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-700 shadow-xl animate-in slide-in-from-top duration-300">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-xl font-bold text-white">{editingId ? 'تعديل بيانات المعرض' : 'إضافة معرض جديد (أو نسخة)'}</h4>
            <button onClick={resetForm} className="text-slate-400 hover:text-white transition-colors"><X size={24} /></button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">اسم المعرض</label>
                <input 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all placeholder:text-slate-500 font-semibold"
                  placeholder="مثال: معرض النزهة"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">المنطقة / الفرع</label>
                <input 
                  required
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all placeholder:text-slate-500 font-semibold"
                  placeholder="مثال: المنطقة الشرقية"
                />
              </div>
            </div>

            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
              <h5 className="font-bold text-white mb-4 flex items-center gap-2">
                <Users size={18} className="text-blue-500" />
                توزيع الموظفين
              </h5>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-400">مديرين</label>
                  <input type="number" value={managers} onChange={e => setManagers(Number(e.target.value))} className="w-full bg-slate-800 px-3 py-1 rounded-lg border border-slate-700 text-white font-semibold" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-400">موظفين</label>
                  <input type="number" value={staff} onChange={e => setStaff(Number(e.target.value))} className="w-full bg-slate-800 px-3 py-1 rounded-lg border border-slate-700 text-white font-semibold" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-400">عمال</label>
                  <input type="number" value={workers} onChange={e => setWorkers(Number(e.target.value))} className="w-full bg-slate-800 px-3 py-1 rounded-lg border border-slate-700 text-white font-semibold" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h5 className="font-bold text-white">عناصر التقييم (KPIs)</h5>
                <button 
                  type="button" 
                  onClick={addMetric}
                  className="text-blue-400 flex items-center gap-1 text-sm font-semibold hover:underline"
                >
                  <PlusCircle size={16} /> إضافة عنصر جديد
                </button>
              </div>
              <div className="space-y-3">
                {metrics.map((m, i) => (
                  <div key={i} className="flex gap-4 items-center animate-in fade-in slide-in-from-right-2">
                    <input 
                      required
                      placeholder="اسم العنصر"
                      value={m.name}
                      onChange={e => updateMetric(i, 'name', e.target.value)}
                      className="flex-1 bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-white placeholder:text-slate-500 font-medium"
                    />
                    <div className="w-32 relative">
                      <input 
                        required
                        type="number"
                        placeholder="الوزن"
                        value={m.maxValue}
                        onChange={e => updateMetric(i, 'maxValue', e.target.value)}
                        className="w-full bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-white pl-8 font-semibold"
                      />
                      <span className="absolute left-3 top-2 text-slate-500 text-sm">درجة</span>
                    </div>
                    <button type="button" onClick={() => removeMetric(i)} className="text-red-400 hover:text-red-500 transition-colors">
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
                {metrics.length > 0 && (
                  <div className="pt-2 text-left">
                    <span className="text-sm text-slate-400 font-medium">إجمالي درجات التقييم: </span>
                    <span className={`text-lg font-bold ${metrics.reduce((acc, m) => acc + m.maxValue, 0) === 100 ? 'text-green-500' : 'text-amber-500'}`}>
                      {metrics.reduce((acc, m) => acc + m.maxValue, 0)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button 
                type="button"
                onClick={resetForm}
                className="px-6 py-2 rounded-lg border border-slate-700 text-slate-300 font-bold hover:bg-slate-800 transition-colors"
              >
                إلغاء
              </button>
              <button 
                type="submit"
                className="px-8 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-md transition-colors"
              >
                {editingId ? 'حفظ التغييرات' : 'إضافة المعرض'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {showrooms.map(s => (
          <div key={s.id} className="bg-slate-900 rounded-xl border border-slate-800 p-5 hover:border-slate-700 hover:shadow-2xl transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-blue-500/10 p-3 rounded-lg text-blue-500">
                <Store size={24} />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleCopy(s)} 
                  title="نسخ المعرض"
                  className="p-2 text-slate-500 hover:text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"
                >
                  <Copy size={18} />
                </button>
                <button 
                  onClick={() => handleEdit(s)} 
                  title="تعديل المعرض"
                  className="p-2 text-slate-500 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                >
                  <Edit2 size={18} />
                </button>
                <button 
                  onClick={() => onDelete(s.id)} 
                  title="حذف المعرض"
                  className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <h4 className="text-xl font-bold text-white mb-1">{s.name}</h4>
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
              <MapPin size={14} />
              {s.region}
            </div>
            
            <div className="flex gap-4 mb-5 pb-4 border-b border-slate-800">
              <div className="text-center flex-1">
                <p className="text-xs text-slate-500 font-medium">مديرين</p>
                <p className="font-bold text-slate-200">{s.employeeDistribution.managers}</p>
              </div>
              <div className="text-center flex-1">
                <p className="text-xs text-slate-500 font-medium">موظفين</p>
                <p className="font-bold text-slate-200">{s.employeeDistribution.staff}</p>
              </div>
              <div className="text-center flex-1">
                <p className="text-xs text-slate-500 font-medium">عمال</p>
                <p className="font-bold text-slate-200">{s.employeeDistribution.workers}</p>
              </div>
            </div>

            <div className="space-y-2">
               <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">عناصر التقييم</p>
               <div className="flex flex-wrap gap-2">
                 {s.metrics.map(m => (
                   <span key={m.id} className="bg-slate-800 text-slate-300 text-xs px-2 py-1 rounded-md border border-slate-700">
                     {m.name}: <span className="font-bold text-blue-400">{m.maxValue}</span>
                   </span>
                 ))}
               </div>
            </div>
          </div>
        ))}

        {showrooms.length === 0 && !isAdding && (
          <div className="col-span-full py-12 text-center bg-slate-900 rounded-2xl border-2 border-dashed border-slate-800">
            <Store size={48} className="mx-auto text-slate-700 mb-4" />
            <h4 className="text-slate-400 font-bold text-lg">لا يوجد معارض مسجلة حتى الآن</h4>
            <p className="text-slate-500 mb-6">ابدأ بإضافة أول معرض للمنظومة الآن</p>
            <button 
              onClick={() => setIsAdding(true)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold"
            >
              إضافة أول معرض
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShowroomList;
