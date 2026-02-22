import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

interface BackgroundAnimationProps {
  condition: string;
  windSpeed?: number;
  temp?: number;
}

export function BackgroundAnimation({ condition, windSpeed = 5, temp = 20 }: BackgroundAnimationProps) {
  const [elements, setElements] = useState<any[]>([]);
  const [particles, setParticles] = useState<any[]>([]);
  const c = condition.toLowerCase();

  useEffect(() => {
    // Generate random positions for weather elements (rain, snow, etc.)
    const isPrecipitation = c.includes('rain') || c.includes('drizzle') || c.includes('snow') || c.includes('thunderstorm');
    const count = isPrecipitation ? 80 : 25;
    
    const newElements = Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 3 + 2,
      rainDuration: 0.4 + Math.random() * 0.4,
      delay: Math.random() * 5,
      drift: Math.random() * 100 - 50,
      opacity: 0.1 + Math.random() * 0.3,
    }));
    setElements(newElements);

    // Generate temperature-reactive particles
    const particleCount = Math.min(Math.max(Math.floor(temp * 1.5), 10), 60);
    const newParticles = Array.from({ length: particleCount }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: temp > 25 ? Math.random() * 3 + 2 : Math.random() * 2 + 1,
      duration: temp > 25 ? Math.random() * 2 + 1 : Math.random() * 4 + 4,
      delay: Math.random() * 10,
      color: temp > 25 ? 'rgba(255, 200, 100, 0.4)' : 'rgba(200, 230, 255, 0.3)',
      glow: temp > 25 ? '0 0 10px rgba(255, 150, 50, 0.5)' : 'none',
    }));
    setParticles(newParticles);
  }, [condition, c, temp]);

  // Wind influence
  const windAngle = Math.min(Math.max(windSpeed * 2, 5), 35); // Angle between 5 and 35 degrees
  const cloudDuration = Math.max(40 - windSpeed, 10); // Faster clouds with higher wind

  const renderParticles = () => (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={`particle-${p.id}`}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ 
            opacity: [0, 0.6, 0],
            scale: [0.5, 1.2, 0.5],
            y: [0, (Math.random() - 0.5) * 200],
            x: [0, (Math.random() - 0.5) * 200],
          }}
          transition={{ 
            duration: p.duration, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: p.delay 
          }}
          style={{
            position: 'absolute',
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            borderRadius: '50%',
            boxShadow: p.glow,
            filter: 'blur(1px)',
          }}
        />
      ))}
    </div>
  );

  const renderWeatherEffect = () => {
    if (c.includes('thunderstorm')) {
      return (
        <>
          {/* Lightning Flash */}
          <motion.div
            animate={{ 
              opacity: [0, 0, 0, 0.9, 0, 0.6, 0, 0] 
            }}
            transition={{ 
              duration: 5, 
              repeat: Infinity, 
              times: [0, 0.6, 0.61, 0.62, 0.63, 0.64, 0.65, 1],
              repeatDelay: Math.random() * 8
            }}
            className="absolute inset-0 bg-white/30 z-10 backdrop-blur-[2px]"
          />
          {elements.map((el) => (
            <motion.div
              key={el.id}
              initial={{ y: -100, opacity: 0 }}
              animate={{ 
                y: ['-10vh', '110vh'],
                x: [0, windSpeed * 5],
                opacity: [0, el.opacity, el.opacity, 0]
              }}
              transition={{ 
                duration: el.rainDuration * 0.8, 
                repeat: Infinity, 
                ease: "linear",
                delay: el.delay 
              }}
              style={{
                position: 'absolute',
                left: el.left,
                width: '1.5px',
                height: '50px',
                background: 'linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.6))',
                transform: `rotate(${windAngle}deg)`,
              }}
            />
          ))}
        </>
      );
    }

    if (c.includes('rain') || c.includes('drizzle')) {
      return (
        <>
          {elements.map((el) => (
            <motion.div
              key={el.id}
              initial={{ y: -100, opacity: 0 }}
              animate={{ 
                y: ['-10vh', '110vh'],
                x: [0, windSpeed * 3],
                opacity: [0, el.opacity, el.opacity, 0]
              }}
              transition={{ 
                duration: el.rainDuration, 
                repeat: Infinity, 
                ease: "linear",
                delay: el.delay 
              }}
              style={{
                position: 'absolute',
                left: el.left,
                width: '1px',
                height: '35px',
                background: 'linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.4))',
                transform: `rotate(${windAngle}deg)`,
              }}
            />
          ))}
        </>
      );
    }

    if (c.includes('snow')) {
      return (
        <>
          {elements.map((el) => (
            <motion.div
              key={el.id}
              initial={{ y: -20, opacity: 0 }}
              animate={{ 
                y: ['-10vh', '110vh'],
                x: [0, el.drift + (windSpeed * 10)],
                opacity: [0, 0.4, 0.4, 0],
                rotate: [0, 360]
              }}
              transition={{ 
                duration: el.duration * 4 + 10, 
                repeat: Infinity, 
                ease: "linear",
                delay: el.delay 
              }}
              style={{
                position: 'absolute',
                left: el.left,
                width: `${el.size}px`,
                height: `${el.size}px`,
                backgroundColor: 'white',
                borderRadius: '50%',
                filter: 'blur(1px)',
                boxShadow: '0 0 10px white',
              }}
            />
          ))}
        </>
      );
    }

    if (c.includes('clear')) {
      return (
        <>
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.15, 0.25, 0.15],
              rotate: [0, 5, 0]
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[-10%] right-[-5%] w-[70%] aspect-square bg-gradient-to-br from-yellow-300/30 to-orange-400/10 blur-[140px] rounded-full"
          />
          <motion.div
            animate={{ 
              x: [0, 20, 0],
              y: [0, -20, 0],
              opacity: [0.05, 0.1, 0.05]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-[10%] left-[10%] w-[40%] aspect-square bg-blue-400/10 blur-[100px] rounded-full"
          />
        </>
      );
    }

    if (c.includes('cloud')) {
      return (
        <>
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ x: '-30%', opacity: 0 }}
              animate={{ 
                x: ['-30%', '130%'],
                opacity: [0, 0.15, 0.15, 0]
              }}
              transition={{ 
                duration: cloudDuration + i * 8, 
                repeat: Infinity, 
                ease: "linear",
                delay: i * 4 
              }}
              style={{
                position: 'absolute',
                top: `${10 + i * 12}%`,
                width: `${30 + Math.random() * 20}%`,
                height: '25%',
                backgroundColor: 'white',
                filter: 'blur(80px)',
                borderRadius: '50%',
              }}
            />
          ))}
        </>
      );
    }

    if (c.includes('mist') || c.includes('fog') || c.includes('haze')) {
      return (
        <>
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ 
                opacity: [0, 0.2, 0],
                scale: [0.8, 1.2, 0.8],
                x: [0, (Math.random() - 0.5) * 200],
                y: [0, (Math.random() - 0.5) * 100],
              }}
              transition={{ 
                duration: 15 + Math.random() * 10, 
                repeat: Infinity, 
                ease: "easeInOut",
                delay: i * 2 
              }}
              style={{
                position: 'absolute',
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: '50%',
                height: '40%',
                backgroundColor: 'rgba(255, 255, 255, 0.4)',
                filter: 'blur(120px)',
                borderRadius: '50%',
              }}
            />
          ))}
        </>
      );
    }

    return (
      <>
        {elements.slice(0, 15).map((el) => (
          <motion.div
            key={el.id}
            animate={{ 
              scale: [1, 1.8, 1],
              opacity: [0.05, 0.15, 0.05],
              x: [0, Math.random() * 150 - 75],
              y: [0, Math.random() * 150 - 75],
            }}
            transition={{ 
              duration: el.duration * 5, 
              repeat: Infinity, 
              ease: "easeInOut",
              delay: el.delay 
            }}
            style={{
              position: 'absolute',
              left: el.left,
              top: el.top,
              width: `${el.size * 25}px`,
              height: `${el.size * 25}px`,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              filter: 'blur(70px)',
              borderRadius: '50%',
            }}
          />
        ))}
      </>
    );
  };

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {renderParticles()}
      {renderWeatherEffect()}
    </div>
  );
}
