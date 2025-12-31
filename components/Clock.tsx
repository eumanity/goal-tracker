
import React, { useState, useEffect } from 'react';
import { Clock as ClockIcon, Calendar } from 'lucide-react';

export const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: true, 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm no-print">
      <div className="flex items-center gap-2 text-slate-500 border-r border-slate-100 pr-4">
        <Calendar size={16} className="text-[#001f3f]" />
        <span className="text-xs font-bold uppercase tracking-wider">{formatDate(time)}</span>
      </div>
      <div className="flex items-center gap-2 text-[#001f3f]">
        <ClockIcon size={16} className="text-[#FFD700]" />
        <span className="text-sm font-black font-mono">{formatTime(time)}</span>
      </div>
    </div>
  );
};
