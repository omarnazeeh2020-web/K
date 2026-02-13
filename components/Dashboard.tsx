
import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Trophy, TrendingUp, Award, Target, Star, BarChart3, Store, Calendar } from 'lucide-react';
import { Showroom, Evaluation } from '../types';

interface DashboardProps {
  showrooms: Showroom[];
  evaluations: Evaluation[];
}

const Dashboard: React.FC<DashboardProps> = ({ showrooms, evaluations }) => {
  const now = new Date();
  const [selectedDay, setSelectedDay] = useState<number | 'all'>('all');
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(2026);
  const [trendShowroomId, setTrendShowroomId] = useState<string>('all');

  const arabicMonths = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
  ];

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const years = Array.from({ length: 15 }, (_, i) => 2026 + i);

  const filteredEvals = useMemo(() => {
    return evaluations.filter(e => {
      const matchDay = selectedDay === 'all' || e.day === selectedDay;
      const matchMonth = e.month === selectedMonth;
      const matchYear = e.year === selectedYear;
      return matchDay && matchMonth && matchYear;
    });
  }, [evaluations, selectedDay, selectedMonth, selectedYear]);

  const stats = useMemo(() => {
    if (filteredEvals.length === 0) return null;

    const sorted = [...filteredEvals].sort((a, b) => b.percentage - a.percentage);
    const best = sorted[0];
    const bestShowroom = showrooms.find(s => s.id === best.showroomId);
    
    const avgPercentage = filteredEvals.reduce((acc, curr) => acc + curr.percentage, 0) / filteredEvals.length;
    
    return {
      best,
      bestShowroom,
      avgPercentage,
      totalEvaluated: new Set(filteredEvals.map(e => e.showroomId)).size
    };
  }, [filteredEvals, showrooms]);

  const chartData = useMemo(() => {
    return showrooms.map(s => {
      const showroomEvals = filteredEvals.filter(e => e.showroomId === s.id);
      const avg = showroomEvals.length > 0 
        ? showroomEvals.reduce((acc, curr) => acc + curr.percentage, 0) / showroomEvals.length 
        : 0;
      return {
        name: s.name,
        percentage: Math.round(avg)
      };
    }).sort((a, b) => b.percentage - a.percentage);
  }, [showrooms, filteredEvals]);

  const trendData = useMemo(() => {
    return arabicMonths.map((month, index) => {
      let monthEvals = evaluations.filter(e => e.month === index && e.year === selectedYear);
      if (trendShowroomId !== 'all') {
        monthEvals = monthEvals.filter(e => e.showroomId === trendShowroomId);
      }
      const avg = monthEvals.length > 0 
        ? monthEvals.reduce((acc, curr) => acc + curr.percentage, 0) / monthEvals.length 
        : 0;
      return { month, score: Math.round(avg) };
    });
  }, [evaluations, selectedYear, trendShowroomId]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col gap-1.5 flex-1 min-w-[120px]">
          <label className="text-[10px] font-black text-slate-500 uppercase px-1">اليوم</label>
          <select 
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
            className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="all">كل الأيام (متوسط)</option>
            {days.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        
        <div className="flex flex-col gap-1.5 flex-1 min-w-[120px]">
          <label className="text-[10px] font-black text-slate-500 uppercase px-1">الشهر</label>
          <select 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          >
            {arabicMonths.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 flex-1 min-w-[120px]">
          <label className="text-[10px] font-black text-slate-500 uppercase px-1">السنة</label>
          <select 
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          >
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-gradient-to-br from-blue-600 to-blue-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
          <Trophy className="absolute -bottom-6 -left-6 text-white/5 w-40 h-40 group-hover:scale-110 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <Award className="text-amber-400" size={20} />
              <span className="text-[10px] font-black uppercase tracking-widest opacity-70">المتصدر</span>
            </div>
            {stats?.bestShowroom ? (
              <>
                <h3 className="text-2xl font-black mb-1 leading-tight">{stats.bestShowroom.name}</h3>
                <p className="text-blue-200 text-xs mb-4 font-bold">{stats.bestShowroom.region}</p>
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-black">{Math.round(stats.best.percentage)}%</span>
                  <span className="text-[10px] text-blue-300 font-bold pb-2 uppercase tracking-tighter">Day Achievement</span>
                </div>
              </>
            ) : (
              <div className="h-24 flex items-center justify-center border border-white/10 rounded-2xl border-dashed">
                <p className="text-blue-100/50 text-xs font-bold">لا توجد بيانات للفترة المحددة</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">متوسط الأداء</p>
              <h3 className="text-4xl font-black text-white mt-2">
                {stats ? Math.round(stats.avgPercentage) : 0}%
              </h3>
            </div>
            <div className="bg-emerald-500/10 p-3 rounded-2xl">
              <TrendingUp className="text-emerald-500" size={24} />
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-800/50">
            <div className="flex justify-between items-center text-[10px] font-black uppercase">
              <span className="text-slate-500">مشاركة المعارض:</span>
              <span className="text-blue-500">{stats?.totalEvaluated || 0} / {showrooms.length}</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-blue-600 h-full transition-all duration-1000 ease-out" 
                style={{ width: `${(stats?.totalEvaluated || 0) / showrooms.length * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">تغطية الشبكة</p>
              <h3 className="text-2xl font-black text-white mt-2">
                {selectedDay === 'all' ? 'تقرير شهري' : `يوم ${selectedDay}`}
              </h3>
            </div>
            <div className="bg-purple-500/10 p-3 rounded-2xl">
              <Calendar className="text-purple-500" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
             <div className="bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20 flex items-center gap-2">
                <Star size={14} className="text-amber-500 fill-amber-500" />
                <span className="text-[10px] font-black text-amber-500 uppercase">Top Quality</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
          <h4 className="text-sm font-black text-white mb-8 flex items-center gap-3 uppercase tracking-widest">
            <BarChart3 size={18} className="text-blue-500" />
            تحليل أداء المعارض (%)
          </h4>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#1e293b" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#475569', fontSize: 10, fontWeight: 800 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#475569', fontSize: 10, fontWeight: 800 }} 
                  domain={[0, 100]}
                />
                <Tooltip 
                  cursor={{fill: '#1e293b', opacity: 0.4}}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', border: '1px solid #1e293b', padding: '12px' }}
                  itemStyle={{ fontSize: '12px', fontWeight: '900', color: '#3b82f6' }}
                  labelStyle={{ fontSize: '10px', fontWeight: '900', color: '#64748b', marginBottom: '4px' }}
                />
                <Bar 
                  dataKey="percentage" 
                  fill="#3b82f6" 
                  radius={[6, 6, 0, 0]} 
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-sm font-black text-white flex items-center gap-3 uppercase tracking-widest">
              <TrendingUp size={18} className="text-emerald-500" />
              التوجه السنوي لـ {trendShowroomId === 'all' ? 'الشبكة' : showrooms.find(s=>s.id===trendShowroomId)?.name}
            </h4>
            <select 
              value={trendShowroomId}
              onChange={(e) => setTrendShowroomId(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-1.5 text-[10px] font-black uppercase outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">كل المعارض</option>
              {showrooms.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#1e293b" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#475569', fontSize: 10, fontWeight: 800 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#475569', fontSize: 10, fontWeight: 800 }} 
                  domain={[0, 100]}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', border: '1px solid #1e293b', padding: '12px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#10b981" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorScore)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
