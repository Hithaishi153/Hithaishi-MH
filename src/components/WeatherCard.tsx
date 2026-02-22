import { WeatherData } from '../services/weatherService';
import { Droplets, Wind, Thermometer, CloudSun } from 'lucide-react';
import { motion } from 'motion/react';

interface WeatherCardProps {
  data: WeatherData;
}

export function WeatherCard({ data }: WeatherCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-lg bg-white/80 backdrop-blur-xl border border-slate-200 rounded-[2.5rem] p-6 sm:p-8 text-slate-900 shadow-xl overflow-hidden relative"
    >
      {/* Background Glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 blur-[80px] rounded-full" />
      <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/10 blur-[80px] rounded-full" />

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-4xl font-bold tracking-tight">{data.city}</h2>
              {data.isAiGenerated && (
                <span className="px-2 py-0.5 bg-slate-900/5 border border-slate-900/5 rounded-full text-[10px] uppercase tracking-wider font-bold text-slate-400">
                  AI Generated
                </span>
              )}
            </div>
            <p className="text-slate-500 capitalize font-medium">{data.description}</p>
          </div>
          <div className="bg-slate-900/5 p-3 rounded-2xl border border-slate-900/5">
            <img 
              src={`https://openweathermap.org/img/wn/${data.icon}@2x.png`} 
              alt={data.condition}
              className="w-12 h-12"
            />
          </div>
        </div>

        <div className="flex items-center gap-4 mb-10">
          <span className="text-8xl font-light tracking-tighter">
            {data.temp}°
          </span>
          <div className="h-12 w-px bg-slate-200" />
          <div className="flex flex-col">
            <span className="text-xl font-semibold">{data.condition}</span>
            <span className="text-slate-400 text-sm">Real Feel</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-400">
              <Droplets className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-bold">Humidity</span>
            </div>
            <span className="text-2xl font-semibold">{data.humidity}%</span>
          </div>
          
          <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-400">
              <Wind className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-bold">Wind Speed</span>
            </div>
            <span className="text-2xl font-semibold">{data.windSpeed} <span className="text-sm font-normal text-slate-400">m/s</span></span>
          </div>
        </div>

        {data.forecast && (
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-slate-400 px-1">5-Day Forecast</h3>
            <div className="grid grid-cols-5 gap-2">
              {data.forecast.map((day, idx) => (
                <div key={idx} className="flex flex-col items-center gap-2 p-2 rounded-2xl bg-slate-900/5 border border-slate-900/5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">
                    {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <img 
                    src={`https://openweathermap.org/img/wn/${day.icon}.png`} 
                    alt={day.condition}
                    className="w-8 h-8"
                  />
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-bold">{day.tempMax}°</span>
                    <span className="text-[10px] text-slate-400">{day.tempMin}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
