
import React, { useState } from 'react';
import { Save, Calendar, Store, AlertCircle, CheckCircle2, Hash } from 'lucide-react';
import { Showroom, Evaluation, EvaluationScore, KPIMetric } from '../types';

interface EvaluationEntryProps {
  showrooms: Showroom[];
  onSave: (e: Evaluation) => void;
}

const EvaluationEntry: React.FC<EvaluationEntryProps> = ({ showrooms, onSave }) => {
  const now = new Date();
  const [selectedShowroomId, setSelectedShowroomId] = useState('');
  const [day, setDay] = useState(now.getDate());
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(2026);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [success, setSuccess] = useState(false);

  const arabicMonths = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
  ];

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const years = Array.from({ length: 15 }, (_, i) => 2026 + i);

  const selectedShowroom = showrooms.find(s => s.id === selectedShowroomId);

  const totalScoreCalc = (Object.values(scores) as number[]).reduce((acc: number, val: number) => acc + val, 0);
  const maxPossibleScoreCalc = selectedShowroom?.metrics?.reduce((acc: number, metric: KPIMetric) => acc + metric.maxValue, 0) || 0;
  const percentageCalc = maxPossibleScoreCalc > 0 ? Math.round((totalScoreCalc / maxPossibleScoreCalc) * 100) : 0;

  const handleScoreChange = (metricId: string, value: string, maxValue: number) => {
    let numValue = Number(value);
    if (numValue > maxValue) numValue = maxValue;
    if (numValue < 0) numValue = 0;
    setScores({ ...scores, [metricId]: numValue });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShowroom) return;

    const evaluationScores: EvaluationScore[] = selectedShowroom.metrics.map(m => ({
      metricId: m.id,
      value: scores[m.id] || 0
    }));

    const evaluation: Evaluation = {
      id: `${selectedShowroomId}-${day}-${month}-${year}`,
      showroomId: selectedShowroomId,
      day,
      month,
      year,
      scores: evaluationScores,
      totalScore: totalScoreCalc,
      maxPossibleScore: maxPossibleScoreCalc,
      percentage: percentageCalc,
      timestamp: Date.now()
    };

    onSave(evaluation);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
    setScores({});
    setSelectedShowroomId('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-800 shadow-2xl">
        <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3 uppercase tracking-widest">
          <Hash className="text-blue-500" size={24} />
          تسجيل تقييم يومي
        </h3>

        <form onSubmit={handleSave} className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="col-span-2 md:col-span-1 space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase px-1 tracking-widest">اليوم</label>
              <select 
                value={day}
                onChange={(e) => setDay(parseInt(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
              >
                {days.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase px-1 tracking-widest">الشهر</label>
              <select 
                value={month}
                onChange={(e) => setMonth(parseInt(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
              >
                {arabicMonths.map((m, i) => <option key={i} value={i}>{m}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase px-1 tracking-widest">السنة</label>
              <select 
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
              >
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="col-span-2 md:col-span-1 space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase px-1 tracking-widest">المعرض</label>
              <select 
                required
                value={selectedShowroomId}
                onChange={(e) => setSelectedShowroomId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
              >
                <option value="">-- اختر --</option>
                {showrooms.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>

          {selectedShowroom ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="p-5 bg-blue-500/5 rounded-2xl border border-blue-500/10 flex items-center justify-between">
                <div>
                  <p className="text-white font-black text-lg">{selectedShowroom.name}</p>
                  <p className="text-blue-500 text-[10px] font-black uppercase tracking-widest mt-1">{selectedShowroom.region} • {selectedShowroom.metrics.length} KPIs</p>
                </div>
                <Store size={32} className="text-blue-500/20" />
              </div>

              <div className="grid grid-cols-1 gap-3">
                {selectedShowroom.metrics.map(m => (
                  <div key={m.id} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-2xl hover:bg-slate-800 transition-all border border-slate-700/50">
                    <span className="text-slate-200 font-bold text-sm">{m.name}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-black text-slate-500 uppercase">Max: {m.maxValue}</span>
                      <input 
                        type="number"
                        min="0"
                        max={m.maxValue}
                        step="0.5"
                        required
                        placeholder="0"
                        value={scores[m.id] ?? ''}
                        onChange={(e) => handleScoreChange(m.id, e.target.value, m.maxValue)}
                        className="w-20 bg-slate-950 px-3 py-2 rounded-xl border border-slate-700 text-center font-black text-blue-500 focus:ring-2 focus:ring-blue-500 outline-none shadow-inner"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 flex justify-between items-center shadow-xl">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">النتيجة الإجمالية</p>
                  <p className="text-4xl font-black text-white">
                    {totalScoreCalc} 
                    <span className="text-lg font-bold text-slate-600 mr-2">/ {maxPossibleScoreCalc}</span>
                  </p>
                </div>
                <div className="text-center bg-blue-600/10 px-6 py-3 rounded-2xl border border-blue-600/20">
                  <p className="text-3xl font-black text-blue-500">{percentageCalc}%</p>
                  <p className="text-[8px] font-black text-blue-400 uppercase tracking-tighter">Day Efficiency</p>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-900/20 active:scale-95 uppercase tracking-widest text-sm"
              >
                <Save size={20} />
                حفظ بيانات التقييم
              </button>
            </div>
          ) : (
            <div className="py-20 text-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/50">
              <AlertCircle size={48} className="mx-auto text-slate-800 mb-4" />
              <p className="text-slate-600 font-black uppercase tracking-widest text-xs">يرجى اختيار المعرض لإظهار عناصر التقييم</p>
            </div>
          )}
        </form>

        {success && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-8 py-4 rounded-3xl flex items-center gap-4 shadow-2xl shadow-emerald-900/40 animate-in fade-in slide-in-from-bottom-8 z-[100]">
            <CheckCircle2 size={24} className="animate-bounce" />
            <span className="font-black text-sm uppercase tracking-widest">تم الحفظ بنجاح!</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default EvaluationEntry;
