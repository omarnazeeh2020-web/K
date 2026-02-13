
import React, { useState, useMemo } from 'react';
import { Search, Filter, FileText, Download, Calendar, ChevronLeft, ChevronRight, Hash } from 'lucide-react';
import { Showroom, Evaluation } from '../types';

interface HistoryViewProps {
  showrooms: Showroom[];
  evaluations: Evaluation[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ showrooms, evaluations }) => {
  const [filterShowroom, setFilterShowroom] = useState('all');
  const [filterDay, setFilterDay] = useState('all');
  const [filterMonth, setFilterMonth] = useState('all');
  const [filterYear, setFilterYear] = useState('2026');
  const [search, setSearch] = useState('');

  const arabicMonths = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
  ];

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const years = Array.from({ length: 15 }, (_, i) => 2026 + i);

  const filteredHistory = useMemo(() => {
    return evaluations
      .filter(e => {
        const matchesShowroom = filterShowroom === 'all' || e.showroomId === filterShowroom;
        const matchesDay = filterDay === 'all' || e.day.toString() === filterDay;
        const matchesMonth = filterMonth === 'all' || e.month.toString() === filterMonth;
        const matchesYear = filterYear === 'all' || e.year.toString() === filterYear;
        const showroomName = showrooms.find(s => s.id === e.showroomId)?.name || '';
        const matchesSearch = showroomName.includes(search);
        
        return matchesShowroom && matchesDay && matchesMonth && matchesYear && matchesSearch;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [evaluations, filterShowroom, filterDay, filterMonth, filterYear, search, showrooms]);

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl flex flex-wrap gap-4 items-end">
        <div className="flex-1 relative min-w-[200px] space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase px-1">البحث</label>
          <div className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="اسم المعرض..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-12 pl-4 py-3 bg-slate-800 border border-slate-700 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold"
            />
          </div>
        </div>
        
        <div className="space-y-2 min-w-[100px]">
          <label className="text-[10px] font-black text-slate-500 uppercase px-1">اليوم</label>
          <select 
            value={filterDay}
            onChange={(e) => setFilterDay(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-2xl px-4 py-3 text-xs font-black outline-none cursor-pointer"
          >
            <option value="all">الكل</option>
            {days.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div className="space-y-2 min-w-[120px]">
          <label className="text-[10px] font-black text-slate-500 uppercase px-1">الشهر</label>
          <select 
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-2xl px-4 py-3 text-xs font-black outline-none"
          >
            <option value="all">كل الشهور</option>
            {arabicMonths.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
        </div>

        <div className="space-y-2 min-w-[100px]">
          <label className="text-[10px] font-black text-slate-500 uppercase px-1">السنة</label>
          <select 
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-2xl px-4 py-3 text-xs font-black outline-none"
          >
            <option value="all">كل السنين</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <button className="h-[46px] flex items-center gap-2 px-6 bg-blue-600/10 text-blue-500 border border-blue-600/20 rounded-2xl hover:bg-blue-600/20 transition-all font-black text-xs uppercase tracking-widest">
          <Download size={18} /> Export
        </button>
      </div>

      <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-800/30 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <th className="px-6 py-5 border-b border-slate-800">المعرض</th>
                <th className="px-6 py-5 border-b border-slate-800">التاريخ</th>
                <th className="px-6 py-5 border-b border-slate-800">إجمالي النقاط</th>
                <th className="px-6 py-5 border-b border-slate-800 text-center">الكفاءة</th>
                <th className="px-6 py-5 border-b border-slate-800 text-center">التوقيت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredHistory.map((evalItem) => {
                const showroom = showrooms.find(s => s.id === evalItem.showroomId);
                const isExcellent = evalItem.percentage >= 90;
                const isWarning = evalItem.percentage < 60;

                return (
                  <tr key={evalItem.id} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full border-4 border-slate-900 shadow-sm ${isExcellent ? 'bg-emerald-500' : isWarning ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                        <div>
                          <p className="font-black text-slate-100 text-sm">{showroom?.name || '---'}</p>
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">{showroom?.region || '---'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-slate-300 font-bold text-xs">
                        <Calendar size={14} className="text-slate-500" />
                        <span>يوم {evalItem.day} - {arabicMonths[evalItem.month]} {evalItem.year}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-end gap-1">
                        <span className="font-black text-white text-base">{evalItem.totalScore}</span>
                        <span className="text-[10px] text-slate-600 font-black mb-1">/ {evalItem.maxPossibleScore}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                       <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                         isExcellent ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' : 
                         isWarning ? 'bg-red-500/5 text-red-500 border-red-500/20' : 
                         'bg-blue-500/5 text-blue-500 border-blue-500/20'
                       }`}>
                         {Math.round(evalItem.percentage)}%
                       </span>
                    </td>
                    <td className="px-6 py-5 text-center text-slate-500 text-[10px] font-black">
                      {new Date(evalItem.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                );
              })}
              {filteredHistory.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-24 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-20">
                      <FileText size={64} className="text-slate-500" />
                      <p className="text-sm font-black uppercase tracking-widest">لا توجد بيانات مطابقة للبحث</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HistoryView;
