import { useState, useEffect } from 'react';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { BackgroundAnimation } from './components/BackgroundAnimation';
import { fetchWeather, WeatherData } from './services/weatherService';
import { Toaster, toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { Cloud, Sun, CloudRain, Wind } from 'lucide-react';

const getBackgroundTheme = (condition: string = '', icon: string = '') => {
  const c = condition.toLowerCase();
  const isNight = icon.endsWith('n');

  if (c.includes('clear')) {
    return isNight 
      ? { gradient: 'from-[#0f172a] via-[#1e1b4b] to-[#020617]', base: 'bg-[#0f172a]', text: 'text-white', glow: 'bg-blue-500/10' }
      : { gradient: 'from-[#38bdf8] via-[#7dd3fc] to-[#ffedd5]', base: 'bg-[#38bdf8]', text: 'text-slate-900', glow: 'bg-orange-400/20' };
  }
  if (c.includes('cloud')) {
    return isNight
      ? { gradient: 'from-[#1e293b] via-[#0f172a] to-[#1e293b]', base: 'bg-[#1e293b]', text: 'text-white', glow: 'bg-slate-400/5' }
      : { gradient: 'from-[#94a3b8] via-[#cbd5e1] to-[#f1f5f9]', base: 'bg-[#94a3b8]', text: 'text-slate-900', glow: 'bg-white/20' };
  }
  if (c.includes('rain') || c.includes('drizzle')) {
    return { gradient: 'from-[#312e81] via-[#1e1b4b] to-[#0f172a]', base: 'bg-[#312e81]', text: 'text-white', glow: 'bg-indigo-400/10' };
  }
  if (c.includes('thunderstorm')) {
    return { gradient: 'from-[#2e1065] via-[#4c1d95] to-[#020617]', base: 'bg-[#2e1065]', text: 'text-white', glow: 'bg-fuchsia-500/20' };
  }
  if (c.includes('snow')) {
    return { gradient: 'from-[#e0f2fe] via-[#f0f9ff] to-white', base: 'bg-[#e0f2fe]', text: 'text-slate-900', glow: 'bg-blue-200/30' };
  }
  if (c.includes('mist') || c.includes('fog') || c.includes('haze')) {
    return { gradient: 'from-[#64748b] via-[#94a3b8] to-[#cbd5e1]', base: 'bg-[#64748b]', text: 'text-white', glow: 'bg-white/10' };
  }
  return { gradient: 'from-[#0ea5e9] via-[#38bdf8] to-[#bae6fd]', base: 'bg-[#0ea5e9]', text: 'text-slate-900', glow: 'bg-white/10' };
};

export default function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (city: string) => {
    setIsLoading(true);
    try {
      const data = await fetchWeather(city);
      setWeather(data);
    } catch (error: any) {
      toast.error(error.message || "Something went wrong");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial search for a default city
  useEffect(() => {
    handleSearch('London');
  }, []);

  const theme = getBackgroundTheme(weather?.condition, weather?.icon);

  return (
    <div className={`min-h-screen ${theme.base} flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans transition-colors duration-1000`}>
      <Toaster position="top-center" />
      
      {/* Dynamic Background Elements */}
      <motion.div 
        key={weather?.condition || 'default'}
        initial={{ opacity: 0 }}
        animate={{ 
          opacity: 1,
          scale: [1, 1.05, 1],
        }}
        transition={{ 
          opacity: { duration: 2 },
          scale: { duration: 20, repeat: Infinity, ease: "easeInOut" }
        }}
        className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} pointer-events-none`}
      />

      <BackgroundAnimation 
        condition={weather?.condition || ''} 
        windSpeed={weather?.windSpeed} 
        temp={weather?.temp}
      />
      
      <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] ${theme.glow} blur-[120px] rounded-full animate-pulse`} />
      <div className={`absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] ${theme.glow} blur-[120px] rounded-full animate-pulse`} style={{ animationDelay: '1s' }} />

      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="z-10 w-full flex flex-col items-center gap-8"
      >
        <header className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className={`p-2 ${theme.text === 'text-white' ? 'bg-white/10' : 'bg-slate-900/5'} rounded-xl border border-white/10`}>
              <Cloud className={`w-6 h-6 ${theme.text}`} />
            </div>
            <h1 className={`text-3xl font-bold ${theme.text} tracking-tight`}>WeatherNow</h1>
          </div>
          <p className={`${theme.text === 'text-white' ? 'text-slate-300' : 'text-slate-500'} text-sm max-w-xs mx-auto`}>
            Enter a city name to get real-time weather updates from around the globe.
          </p>
        </header>

        <SearchBar onSearch={handleSearch} isLoading={isLoading} />

        <AnimatePresence mode="wait">
          {weather ? (
            <motion.div
              key={weather.city}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <WeatherCard data={weather} />
            </motion.div>
          ) : !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-12 px-8 bg-slate-900/5 rounded-[2rem] border border-slate-900/5 backdrop-blur-sm"
            >
              <div className="flex justify-center gap-4 mb-4">
                <Sun className="w-6 h-6 text-yellow-500/50" />
                <CloudRain className="w-6 h-6 text-blue-500/50" />
                <Wind className="w-6 h-6 text-slate-900/30" />
              </div>
              <p className="text-slate-500 text-sm">
                {!import.meta.env.VITE_OPENWEATHER_API_KEY 
                  ? "Please configure your OpenWeatherMap API key in the environment variables."
                  : "Search for a city to see the weather details."}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <footer className="absolute bottom-8 text-slate-900/20 text-[10px] uppercase tracking-[0.2em] font-bold z-10">
        Powered by OpenWeatherMap
      </footer>
    </div>
  );
}
