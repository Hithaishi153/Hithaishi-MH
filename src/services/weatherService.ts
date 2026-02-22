import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const weatherCache: Record<string, { data: WeatherData; timestamp: number }> = {};
const CACHE_DURATION = 10 * 60 * 1000;

export interface ForecastDay {
  date: string;
  tempMin: number;
  tempMax: number;
  condition: string;
  icon: string;
}

export interface WeatherData {
  city: string;
  temp: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  icon: string;
  isAiGenerated?: boolean;
  forecast?: ForecastDay[];
}

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

async function fetchWithRetry(city: string, retries = 3, delay = 1000): Promise<WeatherData> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide realistic current weather data and a 5-day forecast for ${city}. Return it in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            city: { type: Type.STRING },
            temp: { type: Type.NUMBER },
            condition: { type: Type.STRING, description: "One word like Clear, Clouds, Rain, Snow" },
            description: { type: Type.STRING },
            humidity: { type: Type.NUMBER },
            windSpeed: { type: Type.NUMBER },
            icon: { type: Type.STRING, description: "OpenWeatherMap icon code like 01d, 02n, etc." },
            forecast: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING, description: "YYYY-MM-DD" },
                  tempMin: { type: Type.NUMBER },
                  tempMax: { type: Type.NUMBER },
                  condition: { type: Type.STRING },
                  icon: { type: Type.STRING },
                },
                required: ["date", "tempMin", "tempMax", "condition", "icon"],
              },
            },
          },
          required: ["city", "temp", "condition", "description", "humidity", "windSpeed", "icon", "forecast"],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    return { ...data, isAiGenerated: true };
  } catch (error: any) {
    if (retries > 0 && error?.message?.includes('429')) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return fetchWithRetry(city, retries - 1, delay * 2);
    }
    throw error;
  }
}

async function fetchWeatherFromGemini(city: string): Promise<WeatherData> {
  const cacheKey = city.toLowerCase().trim();
  const cached = weatherCache[cacheKey];
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  const data = await fetchWithRetry(city);
  weatherCache[cacheKey] = { data, timestamp: Date.now() };
  return data;
}

export async function fetchWeather(city: string): Promise<WeatherData> {
  if (!API_KEY) {
    console.warn("OpenWeatherMap API Key is missing. Falling back to Gemini AI for simulated weather data.");
    return fetchWeatherFromGemini(city);
  }

  try {
    const [weatherRes, forecastRes] = await Promise.all([
      fetch(`${BASE_URL}?q=${city}&units=metric&appid=${API_KEY}`),
      fetch(`${FORECAST_URL}?q=${city}&units=metric&appid=${API_KEY}`)
    ]);
    
    if (!weatherRes.ok || !forecastRes.ok) {
      if (weatherRes.status === 401 || forecastRes.status === 401) {
        console.warn("Invalid OpenWeatherMap API Key. Falling back to Gemini AI.");
        return fetchWeatherFromGemini(city);
      }
      if (weatherRes.status === 404) {
        throw new Error("City not found. Please check the spelling.");
      }
      throw new Error("Failed to fetch weather data.");
    }

    const weatherData = await weatherRes.json();
    const forecastData = await forecastRes.json();

    // Process forecast data to get one entry per day
    const dailyForecast: ForecastDay[] = [];
    const seenDates = new Set<string>();

    for (const item of forecastData.list) {
      const date = item.dt_txt.split(' ')[0];
      if (!seenDates.has(date) && dailyForecast.length < 5) {
        // Find all entries for this date to get min/max
        const dayEntries = forecastData.list.filter((f: any) => f.dt_txt.startsWith(date));
        const tempMin = Math.min(...dayEntries.map((f: any) => f.main.temp_min));
        const tempMax = Math.max(...dayEntries.map((f: any) => f.main.temp_max));
        
        // Use the entry closest to noon for general condition
        const noonEntry = dayEntries.find((f: any) => f.dt_txt.includes('12:00:00')) || dayEntries[0];

        dailyForecast.push({
          date,
          tempMin: Math.round(tempMin),
          tempMax: Math.round(tempMax),
          condition: noonEntry.weather[0].main,
          icon: noonEntry.weather[0].icon,
        });
        seenDates.add(date);
      }
    }

    return {
      city: weatherData.name,
      temp: Math.round(weatherData.main.temp),
      condition: weatherData.weather[0].main,
      description: weatherData.weather[0].description,
      humidity: weatherData.main.humidity,
      windSpeed: weatherData.wind.speed,
      icon: weatherData.weather[0].icon,
      forecast: dailyForecast,
    };
  } catch (error) {
    if (error instanceof Error && error.message === "City not found. Please check the spelling.") {
      throw error;
    }
    console.error("Error fetching from OpenWeatherMap:", error);
    return fetchWeatherFromGemini(city);
  }
}
