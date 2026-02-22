import { motion } from 'motion/react';

export function WeatherSkeleton() {
  return (
    <div className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-slate-200 rounded-[2.5rem] p-8 text-slate-900 shadow-xl overflow-hidden relative">
      {/* Background Glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/5 blur-[80px] rounded-full" />
      <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/5 blur-[80px] rounded-full" />

      <div className="relative z-10 animate-pulse">
        <div className="flex justify-between items-start mb-8">
          <div className="space-y-3">
            <div className="h-10 w-48 bg-slate-200 rounded-xl" />
            <div className="h-5 w-32 bg-slate-100 rounded-lg" />
          </div>
          <div className="bg-slate-100 w-16 h-16 rounded-2xl border border-slate-200" />
        </div>

        <div className="flex items-center gap-4 mb-10">
          <div className="h-24 w-32 bg-slate-200 rounded-2xl" />
          <div className="h-12 w-px bg-slate-200" />
          <div className="space-y-2">
            <div className="h-7 w-24 bg-slate-200 rounded-lg" />
            <div className="h-4 w-16 bg-slate-100 rounded-md" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 flex flex-col gap-3">
            <div className="h-4 w-20 bg-slate-200 rounded-md" />
            <div className="h-8 w-16 bg-slate-200 rounded-lg" />
          </div>
          
          <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 flex flex-col gap-3">
            <div className="h-4 w-24 bg-slate-200 rounded-md" />
            <div className="h-8 w-20 bg-slate-200 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
