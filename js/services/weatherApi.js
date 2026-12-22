import { fetchLiveRadarEcho, fetchLiveSatelliteCloudCover } from './radarService.js?v=3.0.38.88';

/**
 * Catálogo Oficial de Modelos Meteorológicos de Alta Resolución
 */
export const WEATHER_MODELS = [
  {
    id: 'best_match',
    apiModel: '',
    name: 'Auto Híbrido de Consenso',
    agency: 'Combinación Inteligente AROME + ECMWF',
    flag: '🌟',
    resolution: '1 - 3 km',
    tag: 'Calibrado Cantábrico',
    runCadence: 'Consenso dinámico en tiempo real (AROME 1.3 km + ECMWF 9 km)',
    description: 'Algoritmo inteligente de consenso cantábrico con soberanía de AROME (1.3 km) en tiempo real y protección estricta contra falsos claros o desfases frontales de ECMWF.',
    bestFor: 'Máxima fidelidad en costa y valles con protección estricta anti-orballu fantasma y blindaje frontal.'
  },
  {
    id: 'ecmwf_ifs025',
    apiModel: 'ecmwf_ifs',
    name: 'ECMWF IFS (Europa)',
    agency: 'Centro Europeo de Predicción a Plazo Medio',
    flag: '🇪🇺',
    resolution: '9 km',
    tag: 'Referencia Mundial',
    runCadence: 'Pasadas cada 6 h (00z, 06z, 12z, 18z) • Retardo cálculo ~4-5 h',
    description: 'El modelo numérico global más prestigioso, robusto y fiable del mundo para medio y corto plazo.',
    bestFor: 'Evolución de frentes atlánticos, presiones y tendencias a 3-7 días.'
  },
  {
    id: 'meteofrance_seamless',
    apiModel: 'meteofrance_seamless',
    name: 'AROME Cantábrico (Francia/España)',
    agency: 'Météo-France (Consorcio ALADIN)',
    flag: '🇫🇷',
    resolution: '1.3 km',
    tag: 'Hiper-Resolución',
    runCadence: 'Pasadas cada 3 h • Retardo cálculo ~3-4 h (propenso a desfases en frentes)',
    description: 'Modelo de altísima resolución adaptado al Cantábrico. Modela con enorme fidelidad microclimas, valles y brisas de costa.',
    bestFor: 'Valles profundos, nieblas costeras y orografía de Picos de Europa.'
  },
  {
    id: 'icon_seamless',
    apiModel: 'icon_seamless',
    name: 'DWD ICON-EU (Alemania)',
    agency: 'Servicio Meteorológico Alemán (DWD)',
    flag: '🇩🇪',
    resolution: '7 km',
    tag: 'Rápida Actualización',
    runCadence: 'Pasadas cada 3-6 h • Rápida disponibilidad (~2-3 h de retardo)',
    description: 'Modelo europeo de alta frecuencia con excelente tratamiento de nubosidad, chubascos y rachas de viento.',
    bestFor: 'Detección de rachas súbitas de viento y chubascos rápidos.'
  },
  {
    id: 'gfs_seamless',
    apiModel: 'gfs_seamless',
    name: 'NOAA GFS (EE. UU.)',
    agency: 'Administración Nacional Oceánica y Atmosférica (EE. UU.)',
    flag: '🇺🇸',
    resolution: '13 km',
    tag: 'Global Clásico',
    runCadence: 'Pasadas cada 6 h (00z, 06z, 12z, 18z) • Retardo cálculo ~4 h',
    description: 'El modelo numérico global de referencia de la Administración Nacional Oceánica y Atmosférica de EE. UU.',
    bestFor: 'Comparativa sinóptica y contraste internacional entre modelos.'
  },
  {
    id: 'ukmo_seamless',
    apiModel: 'ukmo_seamless',
    name: 'UK Met Office (Reino Unido)',
    agency: 'Servicio Meteorológico Nacional Británico',
    flag: '🇬🇧',
    resolution: '10 km',
    tag: 'Frentes Atlánticos',
    runCadence: '2 pasadas principales (00z, 12z) • Retardo cálculo ~4 h',
    description: 'El modelo británico de referencia histórica para borrascas profundas del Atlántico Norte y temporales en el Golfo de Vizcaya.',
    bestFor: 'Evolución de frentes borrascosos que entran por el Cantábrico y mar picado.'
  },
  {
    id: 'gem_seamless',
    apiModel: 'gem_seamless',
    name: 'GEM (Canadá)',
    agency: 'Centro Meteorológico Canadiense (Environment Canada)',
    flag: '🇨🇦',
    resolution: '15 km',
    tag: 'Especialista Polar',
    runCadence: '2 pasadas principales (00z, 12z) • Retardo cálculo ~4 h',
    description: 'Modelo global de Canadá altamente reconocido por su precisión identificando advecciones de aire ártico marítimo, olas de frío polar y ciclogénesis.',
    bestFor: 'Entradas frías invernales, nevadas en cotas medias-bajas y contraste polar.'
  },
  {
    id: 'jma_seamless',
    apiModel: 'jma_seamless',
    name: 'JMA (Japón)',
    agency: 'Agencia Meteorológica de Japón (Tokio)',
    flag: '🇯🇵',
    resolution: '10 km',
    tag: 'Humedad Oceánica',
    runCadence: 'Pasadas cada 6 h (00z, 06z, 12z, 18z) • Retardo cálculo ~4 h',
    description: 'Modelo numérico japonés de gran prestigio por su cálculo de la humedad marítima, frentes cálidos y lluvia convectiva oceánica.',
    bestFor: 'Evaluación de saturación de humedad, lloviznas marítimas y nubosidad baja.'
  }
];

export function getModelById(id) {
  if (!id) return WEATHER_MODELS[0];
  return WEATHER_MODELS.find(m => m.id === id) || WEATHER_MODELS[0];
}

export function getDefaultModel() {
  return WEATHER_MODELS[0];
}

/**
 * Envoltorio fetch() con AbortController (compatible con iOS/Android antiguos)
 * para garantizar que ningún servicio secundario lento congele la carga principal.
 */
function fetchWithTimeout(url, options = {}, timeoutMs = 5000) {
  if (typeof AbortController === 'undefined') {
    return fetch(url, options);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

/**
 * Servicio de datos meteorológicos, marinos y de calidad del aire con Open-Meteo
 */
export async function fetchWeatherData(lat, lon, isCoast = false, modelParam = '', altitude = 0) {
  try {
    // 1. Meteorología Completa de Alta Resolución (con soporte para modelo específico)
    const modelQuery = modelParam ? `&models=${encodeURIComponent(modelParam)}` : '';
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,direct_normal_irradiance,uv_index,shortwave_radiation&minutely_15=precipitation,weather_code&forecast_minutely_15=12&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,rain,snowfall,snow_depth,weather_code,pressure_msl,surface_pressure,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,is_day,freezing_level_height,direct_normal_irradiance,shortwave_radiation,cape&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant&timezone=Europe%2FMadrid&forecast_days=10${modelQuery}`;

    const weatherPromise = fetchWithTimeout(weatherUrl, {}, 9000)
      .catch(async (fetchErr) => {
        if (modelQuery) {
          console.warn(`[MeteoAstur] Fallo de red/timeout en modelo ${modelParam} (${fetchErr.message}), aplicando fallback a best_match`);
          const fallbackUrl = weatherUrl.replace(modelQuery, '');
          return fetchWithTimeout(fallbackUrl, {}, 8000);
        }
        throw fetchErr;
      })
      .then(async r => {
        if (!r.ok) {
          if (modelQuery) {
            console.warn(`[MeteoAstur] Modelo ${modelParam} saturado (${r.status}), aplicando fallback automático a best_match`);
            const fallbackUrl = weatherUrl.replace(modelQuery, '');
            const r2 = await fetchWithTimeout(fallbackUrl, {}, 8000);
            if (r2.ok) return r2.json();
          }
          throw new Error('Error al consultar datos meteorológicos (' + r.status + ')');
        }
        return r.json();
      });

    // 2. Calidad del Aire y Pólenes (Copernicus CAMS Open-Meteo) — timeout 4.5s
    const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,pm10,pm2_5,nitrogen_dioxide,ozone,sulphur_dioxide,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen&timezone=Europe%2FMadrid`;
    const aqiPromise = fetchWithTimeout(aqiUrl, {}, 4500).then(r => r.ok ? r.json() : null).catch(() => null);

    // 3. Datos Marinos y Temperatura del Agua (en costa o referencia cantábrica) — timeout 5s
    const marineLat = isCoast ? lat : 43.58;
    const marineLon = lon;
    const marineUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${marineLat}&longitude=${marineLon}&current=wave_height,wave_direction,wave_period,wind_wave_height,wind_wave_direction,wind_wave_period,swell_wave_height,swell_wave_direction,swell_wave_period,secondary_swell_wave_height,secondary_swell_wave_direction,secondary_swell_wave_period,sea_surface_temperature&hourly=wave_height,wave_direction,wave_period,wind_wave_height,wind_wave_period,swell_wave_height,swell_wave_direction,swell_wave_period,secondary_swell_wave_height,secondary_swell_wave_direction,secondary_swell_wave_period&timezone=Europe%2FMadrid`;
    const marinePromise = fetchWithTimeout(marineUrl, {}, 5000).then(r => r.ok ? r.json() : null).catch(() => null);

    // 4. Filtro de Seguridad y Consenso Cantábrico (AROME + ECMWF) — timeout 5.5s
    // Cuando se usa el modo Auto, se consulta en paralelo ECMWF para blindar contra falsos claros costeros
    // y resolver la asimetría de lluvia (PoP alto con 0.0 mm por corte determinista de AROME)
    const isAutoModel = !modelParam || modelParam === 'best_match';
    const consensusPromise = isAutoModel
      ? fetchWithTimeout(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,cloud_cover,direct_normal_irradiance,shortwave_radiation,precipitation,relative_humidity_2m&hourly=temperature_2m,apparent_temperature,weather_code,cloud_cover,direct_normal_irradiance,shortwave_radiation,precipitation,rain,precipitation_probability,relative_humidity_2m&models=ecmwf_ifs&timezone=Europe%2FMadrid&forecast_days=2`, {}, 5500)
        .then(r => r.ok ? r.json() : null)
        .catch(() => null)
      : Promise.resolve(null);

    // 5. Avisos Oficiales AEMET (desde JSON vivo en rama data actualizado por GitHub Actions, con fallback local) — timeout 4s
    const alertsUrl = `https://raw.githubusercontent.com/zeustata/tiempo/data/data/avisos-asturias.json?_t=${Math.floor(Date.now() / 60000)}`;

    const aemetAlertsPromise = fetchWithTimeout(alertsUrl, { cache: 'no-cache' }, 4000)
      .then(r => {
        if (!r.ok) throw new Error('Alerts fetch failed');
        return r.json();
      })
      .catch(() => {
        return fetchWithTimeout('data/avisos-asturias.json', {}, 3000).then(r => r.ok ? r.json() : null).catch(() => null);
      });

    // 6. Parte Oficial de Nieve (desde JSON vivo en rama data actualizado por GitHub Actions, con fallback local) — timeout 4s
    const snowUrl = `https://raw.githubusercontent.com/zeustata/tiempo/data/data/partes-nieve.json?_t=${Math.floor(Date.now() / 300000)}`;

    const snowReportPromise = fetchWithTimeout(snowUrl, { cache: 'no-cache' }, 4000)
      .then(r => {
        if (!r.ok) throw new Error('Snow report fetch failed');
        return r.json();
      })
      .catch(() => {
        return fetchWithTimeout('data/partes-nieve.json', {}, 3000).then(r => r.ok ? r.json() : null).catch(() => null);
      });

    // 7. Radar Táctico en Vivo (RainViewer) y Satélite Meteosat de Nubes en Vivo (EUMETSAT)
    const radarEchoPromise = fetchLiveRadarEcho(lat, lon).catch(() => null);
    const satCloudPromise = isAutoModel
      ? fetchLiveSatelliteCloudCover(lat, lon).catch(() => null)
      : Promise.resolve(null);

    const [weather, aqi, marine, consensus, aemetAlerts, snowReport, radarEcho, satCloud] = await Promise.all([
      weatherPromise,
      aqiPromise,
      marinePromise,
      consensusPromise,
      aemetAlertsPromise,
      snowReportPromise,
      radarEchoPromise,
      satCloudPromise
    ]);

    if (weather) {
      if (consensus) {
        applyCantabricoConsensus(weather, consensus, radarEcho, satCloud);
      } else {
        applyStandalonePhysicalSovereignty(weather, radarEcho);
      }
      if (isAutoModel) {
        applySatelliteCloudShield(weather, satCloud, radarEcho, altitude);
      }
      harmonizeWeatherPrecipitation(weather);
      if (weather.current) {
        weather.current._radar_level = (radarEcho && radarEcho.hasEcho && radarEcho.echo?.isRain)
          ? radarEcho.echo.level
          : 'dry';
      }
    }

    return {
      success: true,
      weather,
      aqi,
      marine,
      aemetAlerts,
      snowReport,
      timestamp: new Date()
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Filtro de Seguridad y Consenso Cantábrico (AROME + ECMWF):
 * Resuelve la anomalía de mesoescala donde AROME (malla 1.3 km) simula ocasionalmente
 * un "agujero" de claro ficticio en la costa o bahías (nubosidad < 50%, cielo soleado)
 * mientras el modelo de referencia mundial (ECMWF IFS, 9 km) constata que la región
 * está bajo un manto nuboso cerrado y continuo (nubosidad >= 80%).
 * 
 * RESCATE INTELIGENTE DE ORBAYU REAL & BLINDAJE ANTI-ORBALLU FANTASMA:
 * 1. En tiempo actual en vivo (nowcasting):
 *    - AROME mantiene soberanía si no hay condiciones de saturación.
 *    - Si AROME marca seco (< 0.1 mm) por corte determinista o desfase horario, pero ECMWF
 *      marca llovizna activa (código 51-57 o >= 0.1 mm), humedad relativa alta (>= 86%),
 *      cielo cerrado (>= 80%) y ausencia de radiación solar directa, se rescata el Orbayu real.
 * 2. En el pronóstico horario:
 *    - Si ECMWF detecta llovizna (0.1 - 0.4 mm) respaldada por ensamble (PoP >= 40%),
 *      humedad >= 86%, cielo cubierto (>= 80%) y sin haz solar en ECMWF (< 100 W/m²), se valida el Orbayu.
 *    - Si se trata de lluvia frontal mayor (>= 0.5 mm), basta certeza del ensamble (PoP >= 60%) y nubes >= 60%.
 *    - En días secos de panza de burro (humedad < 85% o PoP < 40%), se mantiene el blindaje anti-fantasmas.
 */
/**
 * Obtiene el índice exacto de la hora en curso dentro de weather.hourly.time
 * comparando por prefijo YYYY-MM-DDTHH contra weather.current.time (inmune a DST y husos horarios).
 */
function getCurrentHourlyIndex(weather) {
  const times = weather && weather.hourly && Array.isArray(weather.hourly.time) ? weather.hourly.time : null;
  const curTime = weather && weather.current && typeof weather.current.time === 'string' ? weather.current.time : null;
  if (times && curTime && curTime.length >= 13) {
    const prefix = curTime.slice(0, 13);
    const idx = times.findIndex(t => typeof t === 'string' && t.startsWith(prefix));
    if (idx !== -1) return idx;
  }
  return new Date().getHours();
}

function applyCantabricoConsensus(weather, consensus, radarEcho = null, satCloud = null) {
  if (!weather || !consensus) return;

  // 1. Verificación del tiempo actual en vivo
  if (weather.current && consensus.current) {
    const rawCloud = weather.current.cloud_cover != null ? weather.current.cloud_cover : 100;
    const ecmwfNowIdx = getCurrentHourlyIndex(consensus);
    const ecmwfCloud = Math.max(consensus.current.cloud_cover != null ? consensus.current.cloud_cover : 0, (consensus.hourly && consensus.hourly.cloud_cover && consensus.hourly.cloud_cover[ecmwfNowIdx] != null) ? consensus.hourly.cloud_cover[ecmwfNowIdx] : 0);
    const rawDirectIrr = weather.current.direct_normal_irradiance != null ? parseFloat(weather.current.direct_normal_irradiance) : 0;
    const rawUv = weather.current.uv_index != null ? parseFloat(weather.current.uv_index) : 0;
    const rawSw = weather.current.shortwave_radiation != null ? parseFloat(weather.current.shortwave_radiation) : 0;

    const eDirectIrr = consensus.current.direct_normal_irradiance != null ? parseFloat(consensus.current.direct_normal_irradiance) : 0;
    const eSw = consensus.current.shortwave_radiation != null ? parseFloat(consensus.current.shortwave_radiation) : 0;
    const ePrecip = consensus.current.precipitation != null ? parseFloat(consensus.current.precipitation) : 0;
    const eCode = consensus.current.weather_code != null ? parseInt(consensus.current.weather_code, 10) : 0;
    const rawPrecip = weather.current.precipitation != null ? parseFloat(weather.current.precipitation) : 0;
    const rawCode = weather.current.weather_code != null ? parseInt(weather.current.weather_code, 10) : 0;
    
    // Adopción de humedad máxima en superficie (si el Centro Europeo constata saturación cantábrica >= 94%, se respeta):
    // Conservamos la humedad, nubosidad y DNI de AROME + nubosidad ECMWF para los candados de Rama C.
    const rawHum = weather.current.relative_humidity_2m != null ? parseFloat(weather.current.relative_humidity_2m) : 0;
    weather.current._arome_humidity = rawHum;
    weather.current._arome_cloud = rawCloud;
    weather.current._ecmwf_cloud = ecmwfCloud;
    weather.current._arome_dni = rawDirectIrr;
    weather.current._ecmwf_dni = eDirectIrr;
    const hum = Math.max(
      rawHum,
      consensus.current.relative_humidity_2m != null ? parseFloat(consensus.current.relative_humidity_2m) : 0
    );
    weather.current.relative_humidity_2m = hum;
    if (consensus.current.temperature_2m != null && weather.current.temperature_2m != null && weather.current.is_day === 0 && (weather.current.wind_speed_10m || 0) < 12 && ecmwfCloud >= 80 && (consensus.current.temperature_2m - weather.current.temperature_2m) >= 1.5) {
      weather.current.temperature_2m = Math.round(((weather.current.temperature_2m + consensus.current.temperature_2m) / 2) * 10) / 10;
      if (consensus.current.apparent_temperature != null && weather.current.apparent_temperature != null) {
        weather.current.apparent_temperature = Math.round(((weather.current.apparent_temperature + consensus.current.apparent_temperature) / 2) * 10) / 10;
      }
    }

    const nowHour = getCurrentHourlyIndex(weather);
    const curEPop = (consensus.hourly && consensus.hourly.precipitation_probability && consensus.hourly.precipitation_probability[nowHour] != null) ? consensus.hourly.precipitation_probability[nowHour] : 0;
    const curEPrecip = (consensus.hourly && consensus.hourly.precipitation && consensus.hourly.precipitation[nowHour] != null) ? consensus.hourly.precipitation[nowHour] : 0;
    const curECode = (consensus.hourly && consensus.hourly.weather_code && consensus.hourly.weather_code[nowHour] != null) ? consensus.hourly.weather_code[nowHour] : null;
    const curAromeCode = (weather.hourly && weather.hourly.weather_code && weather.hourly.weather_code[nowHour] != null) ? weather.hourly.weather_code[nowHour] : null;
    const curAromePrecip = (weather.hourly && weather.hourly.precipitation && weather.hourly.precipitation[nowHour] != null) ? weather.hourly.precipitation[nowHour] : 0;
    const curCape = (weather.hourly && weather.hourly.cape && weather.hourly.cape[nowHour] != null) ? weather.hourly.cape[nowHour] : 0;

    // VERIFICACIÓN SOLAR OBJETIVA (BLINDAJE CONTRA EL SOL FICTICIO SIMULADO POR AROME):
    // Cuando AROME simula un falso claro o desfase frontal, calcula matemáticamente radiación directa muy alta (400+ W/m²).
    // Para que el sol sea considerado real y no un mero cálculo de AROME, debe estar respaldado por ECMWF (eDirectIrr >= 80 W/m²)
    // o por una nubosidad moderada en el Centro Europeo (ecmwfCloud <= 50%).
    // Si ECMWF constata manto cubierto (>= 60%) y radiación deprimida (< 100 W/m²), la radiación de AROME se descarta como espejismo numérico.
    const hasTrueSunlight = (rawDirectIrr >= 100 || rawSw >= 200 || rawUv >= 1.0) && ecmwfCloud <= 50 && eDirectIrr >= 150;

    // A) Detección y corrección de Falso Claro (Avance Frontal de ECMWF):
    // Se activa si ECMWF detecta frente en avance o cielo cerrado (ecmwfCloud >= 60%),
    // mientras AROME se ha quedado dormido con un claro ficticio (rawCloud < 50% con divergencia >= 20%),
    // y ECMWF confirma ausencia de haz solar abrasador (eDirectIrr < 250 o ecmwfCloud >= 70).
    const isFalseClear = (rawCloud <= 15 && ecmwfCloud >= 16 && (ecmwfCloud - rawCloud >= 15)) ||
      (rawCloud <= 70 && ecmwfCloud >= 75 && (ecmwfCloud - rawCloud >= 15) && eDirectIrr < 150) ||
      (rawCloud < 50 && ecmwfCloud >= 40 && (ecmwfCloud - rawCloud >= 20));

    if (isFalseClear) {
      weather.current.cloud_cover = ecmwfCloud;
      if (consensus.current.weather_code != null) {
        weather.current.weather_code = consensus.current.weather_code < 50 ? consensus.current.weather_code : (ecmwfCloud >= 80 ? 3 : 2);
      }
      if (consensus.current.direct_normal_irradiance != null) {
        weather.current.direct_normal_irradiance = consensus.current.direct_normal_irradiance;
      }
      if (consensus.current.shortwave_radiation != null) {
        weather.current.shortwave_radiation = consensus.current.shortwave_radiation;
      }
    }

    // A1.1) Rescate Soberano de Cielo Despejado de ECMWF (Ley 27 & Banco de Ventana Caso Real #7):
    // Cuando el Centro Europeo (ECMWF) certifica cielo despejado limpio (ecmwfCloud <= 15% y eCode === 0)
    // con radiación solar directa activa (eDirectIrr >= 150 W/m² o rawDirectIrr >= 150 W/m²) en tiempo seco (sin lluvia),
    // pero AROME/modelo base simula un falso intervalo nuboso (rawCloud >= 35% o código 2):
    // SE ADOPTA EL CIELO DESPEJADO REAL DE ECMWF (erradica nubes fantasma costeras en atardeceres y mañanas).
    const isFalseCloudyInterval = (rawPrecip < 0.1 && ePrecip < 0.1) &&
      ecmwfCloud <= 15 && eCode === 0 &&
      (eDirectIrr >= 150 || rawDirectIrr >= 150) &&
      (rawCloud >= 35 || rawCode === 2);

    if (isFalseCloudyInterval) {
      weather.current.cloud_cover = ecmwfCloud;
      weather.current.weather_code = 0;
      if (consensus.current.direct_normal_irradiance != null && (!weather.current.direct_normal_irradiance || weather.current.direct_normal_irradiance < consensus.current.direct_normal_irradiance)) {
        weather.current.direct_normal_irradiance = consensus.current.direct_normal_irradiance;
      }
      if (consensus.current.shortwave_radiation != null && (!weather.current.shortwave_radiation || weather.current.shortwave_radiation < consensus.current.shortwave_radiation)) {
        weather.current.shortwave_radiation = consensus.current.shortwave_radiation;
      }
    }

    // C) Rescate Soberano de Radiación Solar Real / Resol Perforante de ECMWF (Ley 27):
    // Cuando AROME se queda "a oscuras" o subestima severamente el haz solar (rawDirectIrr < 180 W/m² con cielo encapotado),
    // pero el Centro Europeo (ECMWF) constata que el sol logra perforar el manto con fuerza de resol otoñal
    // (eDirectIrr >= 250 W/m² y eSw >= 320 W/m²):
    // SE ADOPTA LA RADIACIÓN SOLAR REAL DE ECMWF (erradicando la ceguera de AROME en la costa).
    const isSolarRescue = (rawDirectIrr < 180) && (eDirectIrr >= 250 && eSw >= 320);
    if (isSolarRescue) {
      if (consensus.current.direct_normal_irradiance != null) {
        weather.current.direct_normal_irradiance = consensus.current.direct_normal_irradiance;
      }
      if (consensus.current.shortwave_radiation != null) {
        weather.current.shortwave_radiation = consensus.current.shortwave_radiation;
      }
      if (consensus.current.uv_index != null) {
        weather.current.uv_index = consensus.current.uv_index;
      }
    }

    const hasRadarRain = Boolean(radarEcho && radarEcho.hasEcho && radarEcho.echo && radarEcho.echo.isRain);

    // Consenso Seco en tiempo actual (Banco de Ventana Lendo & Triángulo de Verificación 2 de 3):
    // 1) Si ambos modelos marcan seco y el radar está limpio -> Seco.
    // 2) Desempate 2 contra 1 (Escampada confirmada por Radar + Europeo, o Claridad Solar de ECMWF >= 100 W/m²,
    //    o Pluviómetro instantáneo de 15 min en 0.0 mm + Radar seco):
    // Blindaje Gijón (2026-12-11): hasEcmwfSolarDry NUNCA puede activarse si el propio ECMWF marca código de lluvia (>= 50)
    // ni si AROME constata cielo cerrado a oscuras (rawCloud >= 90% y rawDirectIrr < 80 W/m²).
    const isAromeDarkOvercast = rawCloud >= 90 && rawDirectIrr < 80;
    const isEcmwfExplicitRainOvercast = (eCode != null && eCode >= 50) && ePrecip >= 0.1 && hum >= 82 && rawCloud >= 85 && rawDirectIrr < 80;
    const hasEcmwfSolarDry = (eDirectIrr >= 100 || eSw >= 200) && ePrecip < 0.5 && !hasRadarRain && (eCode === null || eCode < 50) && !isAromeDarkOvercast;
    const isEcmwfDryNow = (ePrecip < 0.1 && curEPrecip < 0.1 &&
      (eCode === null || eCode <= 3 || eCode === 45 || eCode === 48) &&
      (curECode === null || curECode <= 3 || curECode === 45 || curECode === 48)) || hasEcmwfSolarDry;

    const isRadarConfirmedClean = Boolean(radarEcho && !hasRadarRain);
    const isExtremeOrbayuMeon = hum >= 94 && rawDirectIrr < 80;
    const is15MinAndRadarDry = !hasRadarRain && !isEcmwfExplicitRainOvercast && rawPrecip < 0.1 && (
      rawCode <= 3 ||
      ePrecip <= 0.1 ||
      (isRadarConfirmedClean && ePrecip <= 0.3 && !isExtremeOrbayuMeon)
    );
    const isRadarAndEcmwfDryVeto = (!hasRadarRain && !isEcmwfExplicitRainOvercast && isEcmwfDryNow && rawPrecip < 1.5) || is15MinAndRadarDry;

    const isBothModelsDryCurrent = ((rawPrecip < 0.1 && ePrecip < 0.1 && curEPrecip < 0.1) &&
      (rawCode <= 3 && (eCode === null || eCode <= 3 || eCode === 45) && (curECode === null || curECode <= 3)) &&
      curEPop < 50 &&
      !hasRadarRain) || isRadarAndEcmwfDryVeto;

    // B) Rescate Soberano de Lluvia / Orbayu Real de ECMWF en tiempo actual:
    // RESGUARDO DE ESCAMPADA INMEDIATA (Feedback de Lendo - Ley 27):
    // Solo se respeta la escampada si ninguno de los modelos prevé lluvia activa (códigos < 50),
    // o si hay veto 2 de 3 (Radar seco + ECMWF seco).
    const isEscampadaActive = !isEcmwfExplicitRainOvercast && (isBothModelsDryCurrent || isRadarAndEcmwfDryVeto || (
      rawPrecip < 0.1 && rawCode <= 3 &&
      ePrecip < 0.2 && curEPrecip < 0.2 &&
      (eCode === null || eCode <= 3) &&
      (curECode === null || curECode <= 3) &&
      curEPop < 50
    ));

    const isCurrentRainRescue = !isBothModelsDryCurrent && !isEscampadaActive && (
      isEcmwfExplicitRainOvercast ||
      (ePrecip >= 0.3) ||
      (curEPrecip >= 0.3 && curEPop >= 60) ||
      ((ePrecip >= 0.1 || curEPrecip >= 0.1) && (rawCode >= 50 || (eCode && eCode >= 50) || (curECode && curECode >= 50) || curEPop >= 60))
    ) && (hum >= 70 || ecmwfCloud >= 65) && !hasTrueSunlight;

    if (isEscampadaActive) {
      weather.current.precipitation = 0;
      if (weather.current.rain != null) weather.current.rain = 0;
      weather.current.weather_code = Math.max(rawCloud, ecmwfCloud) >= 75 ? 3 : 2;
      // Sincronizar también la hora en curso cuando el Radar y ECMWF confirman que está seco ahora mismo
      if (weather.hourly && weather.hourly.precipitation && weather.hourly.precipitation[nowHour] != null) {
        weather.hourly.precipitation[nowHour] = 0;
        if (weather.hourly.rain && weather.hourly.rain[nowHour] != null) {
          weather.hourly.rain[nowHour] = 0;
        }
        if (weather.hourly.weather_code && weather.hourly.weather_code[nowHour] >= 50) {
          weather.hourly.weather_code[nowHour] = weather.current.weather_code;
        }
      }
    } else if (rawPrecip >= 0.1 && ePrecip >= 0.1 && !hasTrueSunlight) {
      const meanP = Math.round(((rawPrecip + ePrecip) / 2) * 10) / 10;
      weather.current.precipitation = meanP;
      if (weather.current.rain != null) weather.current.rain = meanP;
      if (rawCode <= 3) {
        weather.current.weather_code = (eCode && eCode >= 50) ? eCode : ((curECode && curECode >= 50) ? curECode : (meanP >= 0.5 ? 61 : 51));
      }
    } else if (rawPrecip < 0.1 && (ePrecip >= 0.3 || (curEPrecip >= 0.3 && curEPop >= 60)) && ecmwfCloud >= 75 && !hasTrueSunlight) {
      const pRef = Math.max(ePrecip, curEPrecip);
      const rescuedP = Math.round((pRef * 0.7) * 10) / 10;
      weather.current.precipitation = rescuedP;
      if (weather.current.rain != null) weather.current.rain = rescuedP;
      weather.current.weather_code = (eCode && eCode >= 50) ? eCode : ((curECode && curECode >= 50) ? curECode : 51);
      if (ecmwfCloud > rawCloud) weather.current.cloud_cover = ecmwfCloud;
    } else if (rawPrecip >= 0.1 && rawCode <= 3 && Math.max(rawCloud, ecmwfCloud) >= 75 && !hasTrueSunlight) {
      // Coherencia Física Inmediata: si el modelo base en current marca precipitación medible (>= 0.1 mm)
      // pero devuelve weather_code: 3 (Nublado), sincronizamos el código con la precipitación real del modelo
      const targetCode = (curAromeCode && curAromeCode >= 50) ? curAromeCode : ((curECode && curECode >= 50) ? curECode : (rawPrecip >= 0.5 ? 61 : 51));
      weather.current.weather_code = targetCode;
    } else if (isCurrentRainRescue) {
      const rescuedP = Math.max(ePrecip, curEPrecip, 0.1);
      weather.current.precipitation = rescuedP;
      if (weather.current.rain != null) weather.current.rain = rescuedP;
      const targetCode = (eCode && eCode >= 50 && eCode <= 82) ? eCode : ((curECode && curECode >= 50 && curECode <= 82) ? curECode : 51);
      weather.current.weather_code = targetCode;
      if (ecmwfCloud > rawCloud) weather.current.cloud_cover = ecmwfCloud;
    }

    // B1.1) Rescate Soberano de Orbayu Cantábrico en tiempo actual (Saturación, AROME, ECMWF y Ensamble):
    // Resuelve el caso donde el bloque instantáneo de la API marca 0.0 mm por latencia de 15 minutos o microgotas,
    // pero la atmósfera costera está en saturación condensada (humedad >= 90%) o AROME/ECMWF detecta llovizna activa (51-57)
    // con humedad cantábrica (hum >= 70%), cielo cubierto (>= 75%) y sin haz solar abrasador.
    // FILTRO ANTI-FALSO ORBAYU (Banco de Ventana Lendo):
    // Solo se considera que el cielo está abriendo si ambos modelos marcan 0.0 mm
    // Y no hay orballo previsto (códigos <= 3) Y hay claros reales en las nubes
    const isClearingSky = (rawPrecip < 0.1 && ePrecip < 0.1 && curEPrecip < 0.1) &&
      (rawCode <= 3 && (eCode === null || eCode <= 3) && (curECode === null || curECode <= 3)) &&
      curEPop < 50 &&
      (hasTrueSunlight || (Math.max(rawCloud, ecmwfCloud) < 70 && (rawDirectIrr >= 150 || eDirectIrr >= 250)));

    const isAromeConfirmedDrizzle = !isClearingSky && !isBothModelsDryCurrent && (
      (rawCode >= 50 && rawCode <= 57) ||
      (rawPrecip >= 0.1 && (rawCode <= 3 || rawCode >= 50)) ||
      (curAromeCode && curAromeCode >= 50 && curAromeCode <= 57 && curAromePrecip >= 0.1)
    ) && (Math.max(rawCloud, ecmwfCloud) >= 70) && hum >= 65 && !hasTrueSunlight;

    const isEcmwfConfirmedDrizzle = !isClearingSky && !isBothModelsDryCurrent && (
      (eCode && eCode >= 50 && eCode <= 57) ||
      ePrecip >= 0.1 ||
      (curECode && curECode >= 50 && curECode <= 57 && curEPop >= 55) ||
      (curEPrecip >= 0.1 && curEPop >= 55)
    ) && (Math.max(rawCloud, ecmwfCloud) >= 70) && hum >= 70 && !hasTrueSunlight;

    const isOrbayuCondition = !isClearingSky && !isBothModelsDryCurrent && (
      isAromeConfirmedDrizzle ||
      isEcmwfConfirmedDrizzle ||
      (hasRadarRain && Math.max(rawCloud, ecmwfCloud) >= 75)
    );

    if (isOrbayuCondition) {
      weather.current.weather_code = (curAromeCode && curAromeCode >= 50 && curAromeCode <= 57) ? curAromeCode : ((rawCode >= 50 && rawCode <= 57) ? rawCode : ((eCode && eCode >= 50) ? eCode : ((curECode && curECode >= 50) ? curECode : 51))); // Orbayu / Llovizna activa
      if (weather.current.precipitation < 0.1) {
        weather.current.precipitation = Math.min(0.4, Math.max(ePrecip, rawPrecip, 0.1));
        if (weather.current.rain != null) weather.current.rain = weather.current.precipitation;
      }
      if (ecmwfCloud > rawCloud) weather.current.cloud_cover = ecmwfCloud;
    }

    // B2) Filtro Anti-Llovizna Fantasma Solitaria de AROME en tiempo actual (Consenso Bidireccional & Inmunidad Solar):
    const isSolarDrizzleGhost = hasTrueSunlight && rawPrecip > 0 && rawPrecip < 0.5 && ePrecip < 0.1;
    const isPhantomAromeDrizzle = (!isOrbayuCondition && (rawPrecip > 0 && rawPrecip < 1.5 &&
      (rawCode <= 3 || (rawCode >= 50 && rawCode <= 57)) &&
      ePrecip < 0.1 &&
      (eCode <= 3 || eCode === 45) &&
      (!hasRadarRain || hum < 86 || hasTrueSunlight))) || isSolarDrizzleGhost || isRadarAndEcmwfDryVeto;

    if (isPhantomAromeDrizzle) {
      weather.current.precipitation = 0;
      if (weather.current.rain != null) weather.current.rain = 0;
      weather.current.weather_code = Math.max(rawCloud, ecmwfCloud) >= 75 ? 3 : (eCode <= 3 ? eCode : 1);
      if (ecmwfCloud >= 80 && weather.current.cloud_cover < 80) {
        weather.current.cloud_cover = ecmwfCloud;
      }
    }

    // C) SOBERANÍA FÍSICA Y ARMONIZACIÓN DE FALSOS NUBLADOS / RESIDUOS DE LLUVIA:
    const isDryCurrent = ((weather.current.precipitation < 0.1 || !weather.current.precipitation) && !isOrbayuCondition && !isCurrentRainRescue) || isSolarDrizzleGhost || isClearingSky || isBothModelsDryCurrent;
    if (isDryCurrent && (weather.current.weather_code >= 50 || isClearingSky || isBothModelsDryCurrent)) {
      if (rawPrecip < 0.5 || isClearingSky || isBothModelsDryCurrent) {
        weather.current.precipitation = 0;
        if (weather.current.rain != null) weather.current.rain = 0;
      }
      const isUnanimousSun = rawCode <= 1 && (eCode === null || eCode <= 1)
        && rawDirectIrr >= 150 && eDirectIrr >= 150
        && Math.max(rawCloud, ecmwfCloud) < 50;
      if (isUnanimousSun) {
        const avgCloud = Math.round((rawCloud + ecmwfCloud) / 2);
        weather.current.cloud_cover = avgCloud;
        weather.current.weather_code = avgCloud >= 30 ? 2 : 1;
      } else {
        const effectiveCloud = Math.max(rawCloud, ecmwfCloud);
        weather.current.weather_code = effectiveCloud >= 80 ? 3 : (effectiveCloud >= 30 ? 2 : 1);
      }
    }

    // Falso Nublado en tiempo actual (sincronizado con rescate horario: Ley 27 & Banco de Ventana)
    // Si AROME se encapota al 100% (rawCloud >= 80%) en tiempo seco pero ECMWF constata sol/claros (eDirectIrr >= 200 o hasTrueSunlight) con ecmwfCloud <= 70%
    const isFalseOvercast = isDryCurrent && ((hasTrueSunlight && rawCloud >= 75 && ecmwfCloud <= 50) || (rawCloud >= 80 && ecmwfCloud <= 70 && eDirectIrr >= 200 && eCode <= 2));
    if (isFalseOvercast) {
      weather.current.cloud_cover = ecmwfCloud;
      weather.current.weather_code = consensus.current.weather_code != null && consensus.current.weather_code <= 2
        ? consensus.current.weather_code
        : (ecmwfCloud <= 25 ? 0 : 2);
      if (consensus.current.direct_normal_irradiance != null && (!weather.current.direct_normal_irradiance || weather.current.direct_normal_irradiance < consensus.current.direct_normal_irradiance)) {
        weather.current.direct_normal_irradiance = consensus.current.direct_normal_irradiance;
      }
      if (consensus.current.shortwave_radiation != null && (!weather.current.shortwave_radiation || weather.current.shortwave_radiation < consensus.current.shortwave_radiation)) {
        weather.current.shortwave_radiation = consensus.current.shortwave_radiation;
      }
    }

    // D) SOBERANÍA PRUDENTE DEL RADAR TÁCTICO EN VIVO (Con techo anti-banda brillante / Bastinazu fantasma):
    // Si la reflectividad del radar de RainViewer detecta precipitación activa, rescata lluvia;
    // pero si AROME y ECMWF están secos (< 0.3 mm) y no hay convección (CAPE < 40), evita disparar falsos Bastinazos.
    if (radarEcho && radarEcho.hasEcho && radarEcho.echo && radarEcho.echo.isRain) {
      const echo = radarEcho.echo;
      const maxModelPrecip = Math.max(rawPrecip || 0, ePrecip || 0, curEPrecip || 0);
      if (applyRadarIntensityPrudenceCap(weather.current, echo, curCape, maxModelPrecip)) {
        // Rescate de tormenta, chubasco fuerte o moderado calibrado con techo prudente
      } else if (echo.level === 'light_rain') {
        const isSatOvercast = Boolean(satCloud && satCloud.cloudPct >= 75 && satCloud.centerCloudPct >= 60);
        const effectiveSunLight = isSatOvercast ? false : hasTrueSunlight;
        // COLOR AZUL / VERDE DÉBIL (< 25 dBZ):
        // Si los modelos ya constatan escampada seca y el satélite NO confirma manto nuboso cerrado,
        // o hay sol directo confirmado sin cielo cubierto por satélite, NO se fuerza lluvia.
        if (!isSatOvercast && ((rawPrecip < 0.1 && ePrecip < 0.1 && curEPrecip < 0.1 && curEPop < 50) || (effectiveSunLight && Math.max(rawCloud, ecmwfCloud) < 60))) {
          weather.current.precipitation = 0;
          if (weather.current.rain != null) weather.current.rain = 0;
          weather.current.weather_code = Math.max(rawCloud, ecmwfCloud) >= 75 ? 3 : 2;
          weather.current.is_radar_rescued = false;
        } else {
          // El radar físico constata lluvia/orbayu sobre el terreno bajo manto nuboso (o satélite cerrado):
          weather.current.weather_code = 61; // Lluvia débil
          weather.current.precipitation = 0.2; // 0.2 mm estricto (1 gota) para que eco débil jamás escale a Lluvia moderada
          if (weather.current.rain != null) weather.current.rain = 0.2;
          weather.current.cloud_cover = Math.max(weather.current.cloud_cover || 0, isSatOvercast ? satCloud.cloudPct : 80);
          if (isSatOvercast) {
            if (weather.current.direct_normal_irradiance != null) {
              weather.current.direct_normal_irradiance = Math.min(weather.current.direct_normal_irradiance, 35);
            }
            if (weather.current.shortwave_radiation != null) {
              weather.current.shortwave_radiation = Math.min(weather.current.shortwave_radiation, 110);
            }
            weather.current.is_satellite_calibrated = true;
            weather.current.satellite_cloud_pct = satCloud.cloudPct;
          }
          weather.current.is_radar_rescued = true;
          weather.current.radar_rescue_level = echo.level;
          weather.current.radar_rescue_label = 'Lluvia débil / Orbayu';
        }
      }
    }
  }

  // 2. Verificación de pronóstico horario inmediato (primeras 48 horas)
  if (weather.hourly && weather.hourly.time && consensus.hourly && consensus.hourly.time) {
    const isRadarDry = Boolean(radarEcho && (!radarEcho.hasEcho || !(radarEcho.echo && radarEcho.echo.isRain)));
    const nowMs = Date.now();
    const limit = Math.min(weather.hourly.time.length, consensus.hourly.time.length, 48);
    for (let i = 0; i < limit; i++) {
      const slotMs = new Date(weather.hourly.time[i]).getTime();
      const isImmediateRadarWindow = slotMs >= (nowMs - 3600000) && slotMs <= (nowMs + 5400000);
      const rawC = weather.hourly.cloud_cover ? weather.hourly.cloud_cover[i] : 100;
      const ecmwfC = consensus.hourly.cloud_cover ? consensus.hourly.cloud_cover[i] : 0;
      const eDirectIrrH = consensus.hourly.direct_normal_irradiance ? consensus.hourly.direct_normal_irradiance[i] : 0;
      const pop = weather.hourly.precipitation_probability ? (weather.hourly.precipitation_probability[i] || 0) : 0;
      const ePop = consensus.hourly.precipitation_probability ? (consensus.hourly.precipitation_probability[i] || 0) : 0;
      const precip = weather.hourly.precipitation ? (weather.hourly.precipitation[i] || 0) : 0;
      const ePrecipH = consensus.hourly.precipitation ? (consensus.hourly.precipitation[i] || 0) : 0;
      const eCodeH = consensus.hourly.weather_code ? consensus.hourly.weather_code[i] : null;
      const humH = weather.hourly.relative_humidity_2m
        ? weather.hourly.relative_humidity_2m[i]
        : (consensus.hourly.relative_humidity_2m ? consensus.hourly.relative_humidity_2m[i] : 80);

      // A) Armonización de Falso Claro Horario (frentes en avance detectados por ECMWF):
      const isFalseClearH = (rawC <= 15 && ecmwfC >= 16 && (ecmwfC - rawC >= 15)) || (rawC < 50 && ecmwfC >= 40 && (ecmwfC - rawC >= 20));

      if (isFalseClearH) {
        if (weather.hourly.cloud_cover) weather.hourly.cloud_cover[i] = ecmwfC;
        if (weather.hourly.weather_code && consensus.hourly.weather_code) {
          if (weather.hourly.weather_code[i] < 50) weather.hourly.weather_code[i] = consensus.hourly.weather_code[i] < 50 ? consensus.hourly.weather_code[i] : (ecmwfC >= 80 ? 3 : 2);
        }
        if (weather.hourly.direct_normal_irradiance && consensus.hourly.direct_normal_irradiance) {
          weather.hourly.direct_normal_irradiance[i] = consensus.hourly.direct_normal_irradiance[i];
        }
        if (weather.hourly.shortwave_radiation && consensus.hourly.shortwave_radiation) {
          weather.hourly.shortwave_radiation[i] = consensus.hourly.shortwave_radiation[i];
        }
      }

      // A1.1) Rescate Soberano de Cielo Despejado Horario de ECMWF (Ley 27 & Banco de Ventana Caso Real #7):
      const rawCodeH = weather.hourly.weather_code ? weather.hourly.weather_code[i] : null;
      const rawDirectIrrH = weather.hourly.direct_normal_irradiance ? weather.hourly.direct_normal_irradiance[i] : 0;
      const isFalseCloudyIntervalH = (precip < 0.1 && ePrecipH < 0.1) &&
        ecmwfC <= 15 && eCodeH === 0 &&
        (eDirectIrrH >= 150 || rawDirectIrrH >= 150) &&
        (rawC >= 35 || rawCodeH === 2);

      if (isFalseCloudyIntervalH) {
        if (weather.hourly.cloud_cover) weather.hourly.cloud_cover[i] = ecmwfC;
        if (weather.hourly.weather_code) weather.hourly.weather_code[i] = 0;
        if (weather.hourly.direct_normal_irradiance && consensus.hourly.direct_normal_irradiance) {
          weather.hourly.direct_normal_irradiance[i] = consensus.hourly.direct_normal_irradiance[i];
        }
        if (weather.hourly.shortwave_radiation && consensus.hourly.shortwave_radiation) {
          weather.hourly.shortwave_radiation[i] = consensus.hourly.shortwave_radiation[i];
        }
      }

      // A2) Armonización y Rescate de Falso Nublado Horario (Ley 27 & Banco de Ventana Lendo):
      // Si el modelo base se queda "encapotado" al 100% (código 3) pero no llueve en ningún modelo (<0.1 mm)
      // y ECMWF prevé sol/claros con radiación solar directa potente (eDirectIrrH >= 200 W/m² y eCodeH <= 2):
      // SE ADOPTA LA PREVISIÓN SOLEADA REAL DE ECMWF (erradica baches de nubes grises falsas al mediodía).
      const isFalseOvercastH = (precip < 0.1 && ePrecipH < 0.1) && rawC >= 80 && ecmwfC <= 70 && eDirectIrrH >= 200 && eCodeH !== null && eCodeH <= 2;
      if (isFalseOvercastH) {
        if (weather.hourly.cloud_cover) weather.hourly.cloud_cover[i] = ecmwfC;
        if (weather.hourly.weather_code) weather.hourly.weather_code[i] = eCodeH;
        if (weather.hourly.direct_normal_irradiance && consensus.hourly.direct_normal_irradiance) {
          weather.hourly.direct_normal_irradiance[i] = consensus.hourly.direct_normal_irradiance[i];
        }
        if (weather.hourly.shortwave_radiation && consensus.hourly.shortwave_radiation) {
          weather.hourly.shortwave_radiation[i] = consensus.hourly.shortwave_radiation[i];
        }
      }

      // B) Enriquecimiento de Saturación Horaria (ECMWF):
      if (weather.hourly.relative_humidity_2m && consensus.hourly.relative_humidity_2m) {
        const eHumH = consensus.hourly.relative_humidity_2m[i] || 0;
        if (eHumH > (weather.hourly.relative_humidity_2m[i] || 0)) {
          weather.hourly.relative_humidity_2m[i] = eHumH;
        }
      }

      // 1. Verificación solar objetiva horaria
      const eSwH = consensus.hourly.shortwave_radiation ? consensus.hourly.shortwave_radiation[i] : 0;
      const rawSwH = weather.hourly.shortwave_radiation ? weather.hourly.shortwave_radiation[i] : 0;
      const hasHourlySun = rawDirectIrrH >= 100 || eDirectIrrH >= 100 || rawSwH >= 170 || eSwH >= 170;
      const hasTrueSunlightH = ((rawDirectIrrH >= 100 || eDirectIrrH >= 150) && ecmwfC <= 50) || (hasHourlySun && precip < 0.5 && ePrecipH < 0.5);

      if (weather.hourly.temperature_2m && consensus.hourly.temperature_2m && consensus.hourly.temperature_2m[i] != null && weather.hourly.temperature_2m[i] != null && (weather.hourly.is_day ? weather.hourly.is_day[i] === 0 : true) && (weather.hourly.wind_speed_10m ? (weather.hourly.wind_speed_10m[i] || 0) < 12 : true) && ecmwfC >= 80 && (consensus.hourly.temperature_2m[i] - weather.hourly.temperature_2m[i]) >= 1.5) {
        weather.hourly.temperature_2m[i] = Math.round(((weather.hourly.temperature_2m[i] + consensus.hourly.temperature_2m[i]) / 2) * 10) / 10;
        if (weather.hourly.apparent_temperature && consensus.hourly.apparent_temperature && consensus.hourly.apparent_temperature[i] != null) {
          weather.hourly.apparent_temperature[i] = Math.round(((weather.hourly.apparent_temperature[i] + consensus.hourly.apparent_temperature[i]) / 2) * 10) / 10;
        }
      }
      const rawHourlyCode = weather.hourly.weather_code ? weather.hourly.weather_code[i] : 0;

      if (precip >= 0.1 && ePrecipH >= 0.1 && !hasTrueSunlightH) {
        const meanH = Math.round(((precip + ePrecipH) / 2) * 10) / 10;
        if (weather.hourly.precipitation) weather.hourly.precipitation[i] = meanH;
        if (weather.hourly.rain) weather.hourly.rain[i] = meanH;
        if (weather.hourly.weather_code && rawHourlyCode <= 3) {
          weather.hourly.weather_code[i] = (eCodeH && eCodeH >= 50) ? eCodeH : (meanH >= 0.5 ? 61 : 51);
        }
      } else if (precip >= 0.1 && ePrecipH < 0.1 && !hasTrueSunlightH) {
        // Discrepancia Horaria (AROME prevé lluvia en solitario pero el Centro Europeo ECMWF prevé 0.0 mm seco):
        // Se pondera el consenso (40% AROME / 60% ECMWF) para que un pico aislado de AROME sin respaldo europeo
        // no dispare falsas alarmas de "Bastinazu / Lluvia copiosa" (>= 1.5 mm/h).
        const temperedH = ePop < 35 ? 0 : Math.round((precip * 0.35) * 10) / 10;
        if (weather.hourly.precipitation) weather.hourly.precipitation[i] = temperedH;
        if (weather.hourly.rain) weather.hourly.rain[i] = temperedH;
        if (weather.hourly.weather_code) {
          if (temperedH < 0.1) {
            weather.hourly.weather_code[i] = Math.max(rawC, ecmwfC) >= 75 ? 3 : 2;
          } else if (temperedH < 0.5 && rawHourlyCode >= 60) {
            weather.hourly.weather_code[i] = 51; // Degradar a llovizna/orbayu débil
          }
        }
      } else if (precip < 0.1 && !(isRadarDry && isImmediateRadarWindow) && ((ePrecipH >= 0.3 && ecmwfC >= 75) || (ePrecipH >= 0.1 && (eCodeH >= 50 || ePop >= 60) && Math.max(rawC, ecmwfC) >= 75)) && !hasTrueSunlightH) {
        const rescuedH = Math.max(Math.round((ePrecipH * 0.7) * 10) / 10, 0.1);
        if (weather.hourly.precipitation) weather.hourly.precipitation[i] = rescuedH;
        if (weather.hourly.rain) weather.hourly.rain[i] = rescuedH;
        if (weather.hourly.weather_code && eCodeH) weather.hourly.weather_code[i] = eCodeH >= 50 ? eCodeH : 51;
        if (weather.hourly.precipitation_probability) weather.hourly.precipitation_probability[i] = Math.max(pop, ePop, 50);
        if (weather.hourly.cloud_cover) weather.hourly.cloud_cover[i] = Math.max(rawC, ecmwfC, 80);
      }

      // 3. Filtro Anti-Llovizna Fantasma Horaria por Radiación Solar:
      const isSolarHourlyGhost = hasTrueSunlightH && (precip < 0.5 && ePrecipH < 0.5);

      if (isSolarHourlyGhost) {
        if (weather.hourly.precipitation) weather.hourly.precipitation[i] = 0;
        if (weather.hourly.rain) weather.hourly.rain[i] = 0;
        const effectiveC = Math.max(rawC, ecmwfC);
        if (weather.hourly.weather_code) weather.hourly.weather_code[i] = effectiveC >= 80 ? 3 : (effectiveC >= 40 ? 2 : 1);
      }

      // C) Armonización Horaria de Lluvia Residual:
      const isDryHourly = ((weather.hourly.precipitation ? weather.hourly.precipitation[i] : precip) < 0.1 && ((isRadarDry && isImmediateRadarWindow) || !(eCodeH && eCodeH >= 50 && Math.max(rawC, ecmwfC) >= 75 && !hasTrueSunlightH))) || isSolarHourlyGhost;
      if (isDryHourly && weather.hourly.weather_code && weather.hourly.weather_code[i] >= 50) {
        if (weather.hourly.precipitation && precip < 0.5) weather.hourly.precipitation[i] = 0;
        if (weather.hourly.rain && precip < 0.5) weather.hourly.rain[i] = 0;
        const effectiveC = Math.max(rawC, ecmwfC);
        weather.hourly.weather_code[i] = effectiveC >= 80 ? 3 : (effectiveC >= 40 ? 2 : 1);
      }
    }

    // Sincronización bidireccional de la hora en curso (hourly[nowH]) con el estado real de 'Ahora' (current):
    const nowH = getCurrentHourlyIndex(weather);
    if (weather.current && (weather.current.precipitation == null || weather.current.precipitation < 0.1) && weather.current.weather_code <= 3) {
      if (weather.hourly.precipitation && weather.hourly.precipitation[nowH] != null) weather.hourly.precipitation[nowH] = 0;
      if (weather.hourly.rain && weather.hourly.rain[nowH] != null) weather.hourly.rain[nowH] = 0;
      if (weather.hourly.weather_code && weather.hourly.weather_code[nowH] >= 50) {
        weather.hourly.weather_code[nowH] = weather.current.weather_code;
      }
    } else if (weather.current && (weather.current.weather_code >= 50 || (weather.current.precipitation != null && weather.current.precipitation >= 0.1))) {
      const curP = Math.max(weather.current.precipitation || 0, 0.2);
      if (weather.hourly.precipitation && (weather.hourly.precipitation[nowH] || 0) < 0.1) weather.hourly.precipitation[nowH] = curP;
      if (weather.hourly.rain && (weather.hourly.rain[nowH] || 0) < 0.1) weather.hourly.rain[nowH] = curP;
      if (weather.hourly.weather_code && (weather.hourly.weather_code[nowH] == null || weather.hourly.weather_code[nowH] <= 3)) {
        weather.hourly.weather_code[nowH] = weather.current.weather_code >= 50 ? weather.current.weather_code : 61;
      }
    }
  }
}

/**
 * Escudo Bidireccional con Satélite Meteosat (EUMETSAT msg_fes:clm) + Eco Débil de Radar:
 * - Ramas A/B (Anti-Falso Sol): evita falsos "Despejado / Mayormente soleado" cuando el satélite o radar
 *   constatan cielo nuboso o cubierto sobre el concejo.
 * - Rama C (Anti-Falso Nublado, v3.0.38.60): cuando los modelos marcan Nublado (código 3) sin lluvia ni
 *   niebla pero EUMETSAT certifica cielo limpio sobre el punto (centerCloudPct === 0 y cloudPct <= 25 %),
 *   corrige a Poco nuboso (1) o Intervalos (2), bloqueando de noche si hay humedad >= 90 % (riesgo de niebla baja).
 */
export function applySatelliteCloudShield(weather, satCloud, radarEcho = null, altitude = 0) {
  if (!weather || !weather.current) return;

  const cur = weather.current;
  const nowH = getCurrentHourlyIndex(weather);

  // Resincronizar hora actual en hourly si ya venía calibrada por satélite desde la rama radar light_rain
  const syncHourlyCurrent = (syncPrecip = false) => {
    if (!weather.hourly) return;
    if (weather.hourly.cloud_cover && weather.hourly.cloud_cover[nowH] != null) {
      weather.hourly.cloud_cover[nowH] = cur.cloud_cover;
    }
    if (weather.hourly.weather_code && weather.hourly.weather_code[nowH] != null) {
      weather.hourly.weather_code[nowH] = cur.weather_code;
    }
    if (weather.hourly.direct_normal_irradiance && weather.hourly.direct_normal_irradiance[nowH] != null && cur.direct_normal_irradiance != null) {
      weather.hourly.direct_normal_irradiance[nowH] = Math.min(weather.hourly.direct_normal_irradiance[nowH], cur.direct_normal_irradiance);
    }
    if (weather.hourly.shortwave_radiation && weather.hourly.shortwave_radiation[nowH] != null && cur.shortwave_radiation != null) {
      weather.hourly.shortwave_radiation[nowH] = Math.min(weather.hourly.shortwave_radiation[nowH], cur.shortwave_radiation);
    }
    if (syncPrecip && weather.hourly.precipitation && weather.hourly.precipitation[nowH] != null) {
      weather.hourly.precipitation[nowH] = Math.max(weather.hourly.precipitation[nowH] || 0, cur.precipitation || 0);
      if (weather.hourly.rain && weather.hourly.rain[nowH] != null) {
        weather.hourly.rain[nowH] = Math.max(weather.hourly.rain[nowH] || 0, cur.precipitation || 0);
      }
    }
  };

  // No rebajar lluvia ni tormenta ya activa (ni pisar rescates radar ya confirmados)
  if ((cur.weather_code != null && cur.weather_code >= 50) || (cur.precipitation != null && cur.precipitation >= 0.1) || cur.is_radar_rescued) {
    if (cur.is_satellite_calibrated) {
      syncHourlyCurrent(true);
    }
    return;
  }

  // Salvaguarda de alta montaña nevada: evita confundir cumbres nevadas soleadas (>= 1000 m) con nubes
  const curSnowDepth = (weather.hourly && weather.hourly.snow_depth && weather.hourly.snow_depth[nowH] != null) ? weather.hourly.snow_depth[nowH] : 0;
  const isColdSnowRisk = altitude >= 1000 && ((cur.temperature_2m != null && cur.temperature_2m <= 4) || curSnowDepth > 0);
  if (isColdSnowRisk && (cur.cloud_cover ?? 0) < 25) {
    return;
  }

  const satPct = satCloud && typeof satCloud.cloudPct === 'number' ? satCloud.cloudPct : null;
  const centerPct = satCloud && typeof satCloud.centerCloudPct === 'number' ? satCloud.centerCloudPct : null;
  const hasWeakEcho = Boolean(radarEcho && radarEcho.hasWeakCloudEcho);

  // Veto suavizado por cielo abierto respaldado por modelos (día y noche, v3.0.38.58 -> v3.0.38.59):
  // La máscara msg_fes:clm es BINARIA (nube sí / no) y marca como 100% un velo fino de cirros
  // tanto de día (sol directo) como de noche (infrarrojo). Si el consenso AROME + ECMWF certifica
  // cielo abierto (de día: código <= 2 y DNI >= 150 W/m²; de noche: código <= 2 y nubes <= 50 %),
  // el satélite solo puede suavizar 0/1 a 2 (Sol y nubes / Parcialmente nublado con luna),
  // jamás forzar 3 (Nublado cerrado) ni recortar la radiación.
  const curDni = cur.direct_normal_irradiance != null ? parseFloat(cur.direct_normal_irradiance) : 0;
  const isModelSunBacked = cur.weather_code != null && cur.weather_code <= 2 && curDni >= 150;
  const isModelClearNightBacked = cur.is_day === 0
    && cur.weather_code != null && cur.weather_code <= 2
    && (cur.cloud_cover != null ? cur.cloud_cover : 100) <= 50;
  const isModelSkyBacked = isModelSunBacked || isModelClearNightBacked;
  const softenToSunAndClouds = () => {
    if (cur.weather_code != null && cur.weather_code <= 1) {
      cur.weather_code = 2;
      cur.cloud_cover = Math.min(Math.max(cur.cloud_cover || 0, 50), 70);
      cur.satellite_cloud_pct = satPct;
      cur.is_satellite_softened = true;
      syncHourlyCurrent(false);
    }
  };

  // Rama A: Manto cubierto real confirmado por satélite (>= 85% general y >= 75% centro)
  if (satPct !== null && satPct >= 85 && centerPct >= 75) {
    if (isModelSkyBacked && !hasWeakEcho) {
      softenToSunAndClouds();
      return;
    }
    if ((cur.cloud_cover ?? 0) < satPct || (cur.weather_code != null && cur.weather_code <= 2)) {
      cur.cloud_cover = Math.max(cur.cloud_cover || 0, satPct);
      if (cur.direct_normal_irradiance != null) {
        cur.direct_normal_irradiance = Math.min(cur.direct_normal_irradiance, 35);
      }
      if (cur.shortwave_radiation != null) {
        cur.shortwave_radiation = Math.min(cur.shortwave_radiation, 110);
      }
      cur.weather_code = 3;
      cur.is_satellite_calibrated = true;
      cur.satellite_cloud_pct = satPct;
      syncHourlyCurrent(false);
    }
    return;
  }

  // Rama B: Nubosidad parcial-alta satelital (>= 55% y >= 50% centro) o eco Doppler débil sobre el lugar
  if ((satPct !== null && satPct >= 55 && centerPct >= 50) || hasWeakEcho) {
    if (isModelSkyBacked && !hasWeakEcho) {
      softenToSunAndClouds();
      return;
    }
    if ((cur.weather_code != null && cur.weather_code <= 1) || (cur.cloud_cover ?? 0) < 50) {
      const targetCloud = Math.max(cur.cloud_cover || 0, satPct || 75);
      cur.cloud_cover = targetCloud;
      if (cur.direct_normal_irradiance != null) {
        cur.direct_normal_irradiance = Math.min(cur.direct_normal_irradiance, hasWeakEcho ? 45 : 85);
      }
      if (cur.shortwave_radiation != null) {
        cur.shortwave_radiation = Math.min(cur.shortwave_radiation, hasWeakEcho ? 130 : 160);
      }
      cur.weather_code = (hasWeakEcho || targetCloud >= 80) ? 3 : 2;
      cur.is_satellite_calibrated = true;
      cur.satellite_cloud_pct = satPct ?? targetCloud;
      syncHourlyCurrent(false);
    }
    return;
  }

  // Rama C (v3.0.38.60 / v3.0.38.62 / v3.0.38.64 / v3.0.38.70): Anti-Falso Nublado prudente cuando EUMETSAT certifica cielo limpio.
  // Solo actúa sobre código 3 (Nublado sin lluvia ni niebla), sin eco radar y con candado nocturno de niebla baja
  // usando la humedad de alta resolución de AROME (_arome_humidity) para mantener consenso 100 % con el Widget Android.
  // Candado diurno unánime (v3.0.38.70 / v3.0.38.83): si ambos modelos (AROME y ECMWF) coinciden en cielo cerrado (>= 80 %)
  // y al menos uno de los dos marca radiación directa baja (< 150 W/m²), se respeta el código 3 (Nublado) frente a fallos de la máscara binaria clm.
  if (satPct !== null && centerPct !== null && !hasWeakEcho && cur.weather_code === 3 && centerPct === 0 && satPct <= 25) {
    const curHumidity = cur._arome_humidity != null
      ? parseFloat(cur._arome_humidity)
      : (cur.relative_humidity_2m != null ? parseFloat(cur.relative_humidity_2m) : 0);
    const isNocturnalFogRisk = cur.is_day === 0 && curHumidity >= 90;
    const minModelDni = Math.min(cur._arome_dni ?? 999, cur._ecmwf_dni ?? 999);
    const isUnanimousOvercastLowDni = cur.is_day === 1
      && (cur._arome_cloud ?? cur.cloud_cover ?? 0) >= 80
      && (cur._ecmwf_cloud ?? cur.cloud_cover ?? 0) >= 80
      && minModelDni < 150;
    if (!isNocturnalFogRisk && !isUnanimousOvercastLowDni) {
      const modelsHeavyCover = (cur.cloud_cover ?? 100) >= 75;
      if (satPct <= 10 && !modelsHeavyCover) {
        cur.weather_code = 1;
        cur.cloud_cover = Math.min(cur.cloud_cover ?? 100, Math.max(satPct, 15));
      } else {
        cur.weather_code = 2;
        cur.cloud_cover = Math.min(cur.cloud_cover ?? 100, modelsHeavyCover ? 50 : Math.max(satPct, 35));
      }
      cur.is_satellite_cleared = true;
      cur.satellite_cloud_pct = satPct;
      syncHourlyCurrent(false);
    }
  }
}

/**
 * Aplica techo de prudencia a los ecos altos del radar (naranja/rojo/amarillo) cuando
 * los modelos numéricos están secos (< 0.3 mm) y no hay convección (CAPE < 40),
 * evitando falsos "Bastinazos" por banda brillante invernal o retardo de 8-10 min.
 */
function applyRadarIntensityPrudenceCap(current, echo, curCape, maxModelPrecip) {
  const modelsAreDry = maxModelPrecip < 0.3;
  const modelsConfirmHeavy = maxModelPrecip >= 1.0;
  const isConvectiveStorm = (echo.level === 'extreme_storm')
    || (echo.isStorm && (curCape >= 40 || !modelsAreDry))
    || (echo.level === 'heavy_rain' && curCape >= 40);

  if (isConvectiveStorm) {
    current.weather_code = 95;
    current.precipitation = Math.max(current.precipitation || 0, echo.precipEst || 15.0);
    if (current.rain != null) current.rain = current.precipitation;
    current.cloud_cover = Math.max(current.cloud_cover || 0, 95);
    current.is_radar_rescued = true;
    current.radar_rescue_level = 'storm';
    current.radar_rescue_label = 'Tormenta / Lluvia torrencial';
    return true;
  }
  if (echo.isStorm) {
    current.weather_code = 63;
    current.precipitation = Math.max(current.precipitation || 0, 1.8);
    if (current.rain != null) current.rain = current.precipitation;
    current.cloud_cover = Math.max(current.cloud_cover || 0, 88);
    current.is_radar_rescued = true;
    current.radar_rescue_level = 'moderate_rain';
    current.radar_rescue_label = 'Chubasco detectado por radar';
    return true;
  }
  if (echo.level === 'heavy_rain' && (current.weather_code <= 3 || current.precipitation < 2.0)) {
    if (modelsAreDry) {
      current.weather_code = 61;
      current.precipitation = 0.4;
      if (current.rain != null) current.rain = 0.4;
      current.cloud_cover = Math.max(current.cloud_cover || 0, 85);
      current.is_radar_rescued = true;
      current.radar_rescue_level = 'light_rain';
      current.radar_rescue_label = 'Chubasco débil (radar)';
    } else if (!modelsConfirmHeavy) {
      current.weather_code = 63;
      current.precipitation = Math.max(current.precipitation || 0, 1.8);
      if (current.rain != null) current.rain = current.precipitation;
      current.cloud_cover = Math.max(current.cloud_cover || 0, 85);
      current.is_radar_rescued = true;
      current.radar_rescue_level = 'moderate_rain';
      current.radar_rescue_label = 'Lluvia moderada';
    } else {
      current.weather_code = echo.wmoCode || 81;
      current.precipitation = Math.max(current.precipitation || 0, echo.precipEst || 6.0);
      if (current.rain != null) current.rain = current.precipitation;
      current.cloud_cover = Math.max(current.cloud_cover || 0, 90);
      current.is_radar_rescued = true;
      current.radar_rescue_level = echo.level;
      current.radar_rescue_label = echo.label;
    }
    return true;
  }
  if (echo.level === 'moderate_rain' && (current.weather_code <= 3 || current.precipitation < 1.0)) {
    if (modelsAreDry) {
      current.weather_code = 61;
      current.precipitation = 0.3;
      if (current.rain != null) current.rain = 0.3;
      current.cloud_cover = Math.max(current.cloud_cover || 0, 85);
      current.is_radar_rescued = true;
      current.radar_rescue_level = 'light_rain';
      current.radar_rescue_label = 'Chubasco débil (radar)';
    } else {
      current.weather_code = echo.wmoCode || 63;
      current.precipitation = Math.max(current.precipitation || 0, echo.precipEst || 1.8);
      if (current.rain != null) current.rain = current.precipitation;
      current.cloud_cover = Math.max(current.cloud_cover || 0, 85);
      current.is_radar_rescued = true;
      current.radar_rescue_level = echo.level;
      current.radar_rescue_label = echo.label;
    }
    return true;
  }
  return false;
}

/**
 * Soberanía Física Inversa Standalone:
 * Garantiza que incluso si el usuario selecciona un modelo numérico individual (sin consenso ECMWF),
 * el sistema nunca muestre cielo 100% cubierto / nublado si los sensores físicos de radiación y UV
 * demuestran insolación directa en superficie en ausencia de precipitación.
 */
function applyStandalonePhysicalSovereignty(weather, radarEcho = null) {
  if (!weather) return;

  // Radar Táctico en Modo Standalone con techo anti-Bastinazu fantasma
  if (radarEcho && radarEcho.hasEcho && radarEcho.echo && radarEcho.echo.isRain && weather.current) {
    const echo = radarEcho.echo;
    const nowHour = getCurrentHourlyIndex(weather);
    const curCape = (weather.hourly && weather.hourly.cape && weather.hourly.cape[nowHour] != null) ? weather.hourly.cape[nowHour] : 0;
    const hPrecipNow = (weather.hourly && weather.hourly.precipitation && weather.hourly.precipitation[nowHour] != null) ? weather.hourly.precipitation[nowHour] : 0;
    const maxModelPrecip = Math.max(weather.current.precipitation || 0, hPrecipNow || 0);
    if (applyRadarIntensityPrudenceCap(weather.current, echo, curCape, maxModelPrecip)) {
      // Aplicado rescate calibrado con techo prudente
    } else if (echo.level === 'light_rain') {
      const rawP = weather.current.precipitation != null ? parseFloat(weather.current.precipitation) : 0;
      const curCloud = weather.current.cloud_cover != null ? weather.current.cloud_cover : 100;
      const curDirectIrr = weather.current.direct_normal_irradiance != null ? parseFloat(weather.current.direct_normal_irradiance) : 0;
      const curSw = weather.current.shortwave_radiation != null ? parseFloat(weather.current.shortwave_radiation) : 0;
      const hasSun = curDirectIrr >= 100 || curSw >= 200;
      if (rawP < 0.1 || (hasSun && curCloud < 60)) {
        weather.current.precipitation = 0;
        if (weather.current.rain != null) weather.current.rain = 0;
        weather.current.weather_code = curCloud >= 75 ? 3 : 2;
        weather.current.is_radar_rescued = false;
      } else {
        weather.current.weather_code = 61; // Lluvia débil
        weather.current.precipitation = 0.2; // 0.2 mm estricto (1 gota)
        if (weather.current.rain != null) weather.current.rain = 0.2;
        weather.current.cloud_cover = Math.max(weather.current.cloud_cover || 0, 80);
        weather.current.is_radar_rescued = true;
        weather.current.radar_rescue_level = echo.level;
        weather.current.radar_rescue_label = 'Lluvia débil / Orbayu';
      }
    }
  }

  // 0. Sincronización de Nowcasting con la hora en curso:
  // Solo rescata precipitación de la hora en curso si el Radar Doppler en vivo confirma eco real de lluvia (hasRadarRainStandalone).
  // Si el bloque instantáneo de 15 min ('current') ya marca seco (0.0 mm) y el Radar está seco, se respeta la escampada real.
  const hasRadarRainStandalone = Boolean(radarEcho && radarEcho.hasEcho && radarEcho.echo && radarEcho.echo.isRain);
  if (hasRadarRainStandalone && weather.current && weather.hourly && weather.hourly.time) {
    const nowHour = getCurrentHourlyIndex(weather);
    const hPrecip = weather.hourly.precipitation ? (weather.hourly.precipitation[nowHour] || 0) : 0;
    const hCode = weather.hourly.weather_code ? weather.hourly.weather_code[nowHour] : null;
    const curCloud = weather.current.cloud_cover != null ? weather.current.cloud_cover : 100;
    const curDirectIrr = weather.current.direct_normal_irradiance != null ? weather.current.direct_normal_irradiance : 0;

    if (weather.current.precipitation < 0.1 && weather.current.weather_code <= 3 && hCode >= 50 && hPrecip >= 0.1 && curCloud >= 75 && curDirectIrr < 100) {
      weather.current.weather_code = hCode;
      weather.current.precipitation = hPrecip;
      if (weather.current.rain != null) weather.current.rain = hPrecip;
    }
  } else if (!hasRadarRainStandalone && weather.current && (weather.current.precipitation == null || weather.current.precipitation < 0.1) && weather.current.weather_code >= 50) {
    const curCloud = weather.current.cloud_cover != null ? weather.current.cloud_cover : 100;
    weather.current.precipitation = 0;
    if (weather.current.rain != null) weather.current.rain = 0;
    weather.current.weather_code = curCloud >= 80 ? 3 : (curCloud >= 40 ? 2 : 1);
  }

  // 1. En tiempo actual: limpieza de código residual de lluvia sin agua física
  if (weather.current) {
    const rawCloud = weather.current.cloud_cover != null ? weather.current.cloud_cover : 100;
    const rawPrecip = weather.current.precipitation != null ? parseFloat(weather.current.precipitation) : 0;
    const rawDirectIrr = weather.current.direct_normal_irradiance != null ? parseFloat(weather.current.direct_normal_irradiance) : 0;
    const rawUv = weather.current.uv_index != null ? parseFloat(weather.current.uv_index) : 0;
    const rawSw = weather.current.shortwave_radiation != null ? parseFloat(weather.current.shortwave_radiation) : 0;
    const hasSun = rawDirectIrr >= 100 || rawSw >= 200 || rawUv >= 1.2;

    if ((rawPrecip < 0.1 || (hasSun && rawPrecip < 0.5)) && hasSun && weather.current.weather_code >= 50) {
      if (rawPrecip < 0.5) {
        weather.current.precipitation = 0;
        if (weather.current.rain != null) weather.current.rain = 0;
      }
      weather.current.weather_code = rawCloud >= 80 ? 3 : (rawCloud >= 40 ? 2 : 1);
    }
  }

  // 2. En pronóstico horario: limpieza de código residual de lluvia sin agua física
  if (weather.hourly && weather.hourly.time && weather.hourly.weather_code) {
    const limit = Math.min(weather.hourly.time.length, 48);
    for (let i = 0; i < limit; i++) {
      const rawC = weather.hourly.cloud_cover ? weather.hourly.cloud_cover[i] : 100;
      const precip = weather.hourly.precipitation ? (weather.hourly.precipitation[i] || 0) : 0;
      const rawDirectH = weather.hourly.direct_normal_irradiance ? (weather.hourly.direct_normal_irradiance[i] || 0) : 0;
      const rawUvH = weather.hourly.uv_index ? (weather.hourly.uv_index[i] || 0) : 0;
      const rawSwH = weather.hourly.shortwave_radiation ? (weather.hourly.shortwave_radiation[i] || 0) : 0;
      const hasHourlySun = rawDirectH >= 100 || rawSwH >= 200 || rawUvH >= 1.2;

      if ((precip < 0.1 || (hasHourlySun && precip < 0.5)) && hasHourlySun && weather.hourly.weather_code[i] >= 50) {
        if (precip < 0.5) {
          if (weather.hourly.precipitation) weather.hourly.precipitation[i] = 0;
          if (weather.hourly.rain) weather.hourly.rain[i] = 0;
        }
        weather.hourly.weather_code[i] = rawC >= 80 ? 3 : (rawC >= 40 ? 2 : 1);
      }
    }
  }
}

/**
 * Armonización Hidrometeorológica Coherente (QPF-PoP):
 * Filtro de coherencia física y estadística similar al empleado por AccuWeather y eltiempo.es (Pelmorex).
 * Evita la paradoja visual de mostrar 0% de probabilidad cuando el modelo
 * determinista cuantitativo (QPF) prevé lluvia o llovizna apreciable (>= 0.1 mm)
 * o códigos WMO de precipitación activa en Asturias.
 */
function harmonizeWeatherPrecipitation(weather) {
  if (!weather || !weather.hourly || !weather.hourly.time) return;

  const hourly = weather.hourly;
  const hasPop = Array.isArray(hourly.precipitation_probability);
  const hasPrecip = Array.isArray(hourly.precipitation);
  const hasCodes = Array.isArray(hourly.weather_code);

  if (!hasPop || !hasPrecip) return;

  for (let i = 0; i < hourly.time.length; i++) {
    const rawPop = hourly.precipitation_probability[i] || 0;
    const precip = hourly.precipitation[i] || 0;
    const code = hasCodes ? hourly.weather_code[i] : null;

    // Códigos WMO de precipitación: lloviznas, lluvias, nieve, granizo, chubascos, tormentas
    const isPrecipCode = (
      (code >= 51 && code <= 67) ||
      (code >= 71 && code <= 77) ||
      (code >= 80 && code <= 86) ||
      (code >= 95 && code <= 99)
    );

    let minPop = 0;
    if (precip >= 2.0) {
      minPop = 85;
    } else if (precip >= 1.0) {
      minPop = 75;
    } else if (precip >= 0.5) {
      minPop = 65;
    } else if (precip >= 0.2) {
      minPop = 45;
    } else if (precip >= 0.1) {
      minPop = 30;
    } else if (isPrecipCode) {
      minPop = 30;
    }

    if (minPop > 0) {
      hourly.precipitation_probability[i] = Math.max(rawPop, minPop);
    }
  }

  // Sincronizar daily.precipitation_probability_max si existe (coherente con 0.0 mm tras limpieza de lloviznas fantasma)
  if (weather.daily && Array.isArray(weather.daily.time) && Array.isArray(weather.daily.precipitation_probability_max)) {
    const daily = weather.daily;
    for (let d = 0; d < daily.time.length; d++) {
      const dayDateStr = daily.time[d];
      let dayMaxPop = 0;
      let dayPrecipCheck = 0;
      for (let i = 0; i < hourly.time.length; i++) {
        if (hourly.time[i].startsWith(dayDateStr)) {
          const p = hourly.precipitation_probability[i] || 0;
          if (p > dayMaxPop) dayMaxPop = p;
          dayPrecipCheck += (hourly.precipitation[i] || 0);
        }
      }
      daily.precipitation_probability_max[d] = dayPrecipCheck >= 0.1
        ? Math.max(daily.precipitation_probability_max[d] || 0, dayMaxPop)
        : Math.min(dayMaxPop, 25);
    }
  }

  // Sincronización Matemática Integral de Precipitación Diaria (daily.precipitation_sum):
  // Garantiza que el total diario coincida exactamente con la suma discretizada de las 24 horas
  // de hourly.precipitation, resolviendo la discrepancia entre el Pluviómetro, el carrusel de 72h
  // y los tramos de la tarjeta a 10 días (Noche + Mañana + Tarde).
  if (weather.daily && Array.isArray(weather.daily.time) && Array.isArray(weather.daily.precipitation_sum)) {
    const daily = weather.daily;
    for (let d = 0; d < daily.time.length; d++) {
      const dayDateStr = daily.time[d];
      let dayPrecipSum = 0;
      for (let i = 0; i < hourly.time.length; i++) {
        if (hourly.time[i].startsWith(dayDateStr)) {
          dayPrecipSum += (hourly.precipitation[i] || 0);
        }
      }
      daily.precipitation_sum[d] = Math.round(dayPrecipSum * 10) / 10;
      if (d <= 1 && Array.isArray(hourly.temperature_2m) && Array.isArray(daily.temperature_2m_min) && Array.isArray(daily.temperature_2m_max)) {
        const dayTemps = [];
        for (let i = 0; i < hourly.time.length; i++) {
          if (hourly.time[i].startsWith(dayDateStr) && hourly.temperature_2m[i] != null) dayTemps.push(hourly.temperature_2m[i]);
        }
        if (dayTemps.length > 0) {
          daily.temperature_2m_min[d] = Math.min(...dayTemps);
          daily.temperature_2m_max[d] = Math.max(...dayTemps);
        }
      }
    }
  }
}
