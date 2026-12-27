import { getAsturWeatherSvg } from './weatherAsturIcons.js?v=3.0.38.51';
import { getPixelWeatherSvg } from './weatherPixelIcons.js?v=3.0.38.85';
import { getNeonWeatherSvg } from './weatherNeonIcons.js?v=3.0.38.51';
import { getSketchWeatherSvg } from './weatherSketchIcons.js?v=3.0.38.51';
import { getGlassWeatherSvg } from './weatherGlassIcons.js?v=3.0.38.51';
import { getFuturoWeatherSvg } from './weatherFuturoIcons.js?v=3.0.38.51';
import { getHalloweenWeatherSvg } from './weatherHalloweenIcons.js?v=3.0.38.51';
import { getPapaNoelWeatherSvg } from './weatherPapaNoelIcons.js?v=3.0.38.51';
import { getReyesWeatherSvg } from './weatherReyesIcons.js?v=3.0.38.51';

/**
 * Mapeo de códigos meteorológicos WMO a descripciones en asturiano/castellano, iconos y clases
 */
export const WMO_CODES = {
  0: { label: 'Despejado / Soleyeru', icon: '☀️', svgKey: 'clear-day', lucide: 'sun', bg: 'clear-day', isRain: false, isSnow: false },
  1: { label: 'Mayormente soleado / Despejáu', icon: '🌤️', svgKey: 'mostly-clear-day', lucide: 'sun-medium', bg: 'clear-day', isRain: false, isSnow: false },
  2: { label: 'Sol y nubes / Claros', icon: '⛅', svgKey: 'partly-cloudy-day', lucide: 'cloud-sun', bg: 'partly-cloudy', isRain: false, isSnow: false },
  3: { label: 'Nublado / Cubiertu', icon: '☁️', svgKey: 'cloudy', lucide: 'cloud', bg: 'cloudy', isRain: false, isSnow: false },
  45: { label: 'Niebla / Borrina', icon: '🌫️', svgKey: 'fog', lucide: 'cloud-fog', bg: 'fog', isRain: false, isSnow: false },
  48: { label: 'Niebla con escarcha', icon: '🌫️', svgKey: 'fog', lucide: 'cloud-fog', bg: 'fog', isRain: false, isSnow: false },
  51: { label: 'Orbayu llixeru (Llovizna ligera)', icon: '🌦️', svgKey: 'drizzle', lucide: 'cloud-drizzle', bg: 'drizzle', isRain: true, isSnow: false },
  53: { label: 'Orbayu moderado', icon: '🌦️', svgKey: 'drizzle', lucide: 'cloud-drizzle', bg: 'drizzle', isRain: true, isSnow: false },
  55: { label: 'Orbayu trupu (Llovizna densa)', icon: '🌧️', svgKey: 'drizzle', lucide: 'cloud-drizzle', bg: 'drizzle', isRain: true, isSnow: false },
  56: { label: 'Llovizna helada ligera', icon: '🌧️', svgKey: 'drizzle', lucide: 'cloud-drizzle', bg: 'drizzle', isRain: true, isSnow: false },
  57: { label: 'Llovizna helada densa', icon: '🌧️', svgKey: 'drizzle', lucide: 'cloud-drizzle', bg: 'drizzle', isRain: true, isSnow: false },
  61: { label: 'Lluvia débil', icon: '🌧️', svgKey: 'drizzle', lucide: 'cloud-drizzle', bg: 'drizzle', isRain: true, isSnow: false },
  63: { label: 'Lluvia moderada', icon: '🌧️', svgKey: 'rain', lucide: 'cloud-rain', bg: 'rain', isRain: true, isSnow: false },
  65: { label: 'Lluvia fuerte / Bastinazu', icon: '🌧️', svgKey: 'heavy-rain', lucide: 'cloud-rain-wind', bg: 'heavy-rain', isRain: true, isSnow: false },
  66: { label: 'Lluvia helada ligera', icon: '🌧️', svgKey: 'rain', lucide: 'cloud-rain', bg: 'rain', isRain: true, isSnow: false },
  67: { label: 'Lluvia helada fuerte', icon: '🌧️', svgKey: 'heavy-rain', lucide: 'cloud-rain-wind', bg: 'heavy-rain', isRain: true, isSnow: false },
  68: { label: 'Aguanieve ligera (Lluvia con nieve)', icon: '🌨️', svgKey: 'sleet', lucide: 'cloud-sleet', bg: 'rain', isRain: true, isSnow: true },
  69: { label: 'Aguanieve moderada o fuerte', icon: '🌨️', svgKey: 'sleet', lucide: 'cloud-sleet', bg: 'heavy-rain', isRain: true, isSnow: true },
  71: { label: 'Nevada ligera / Falispos', icon: '🌨️', svgKey: 'snow-light', lucide: 'snowflake', bg: 'snow', isRain: false, isSnow: true },
  73: { label: 'Nevada moderada', icon: '🌨️', svgKey: 'snow', lucide: 'snowflake', bg: 'snow', isRain: false, isSnow: true },
  75: { label: 'Nevadona fuerte / Copiosa', icon: '❄️', svgKey: 'heavy-snow', lucide: 'snowflake', bg: 'snow', isRain: false, isSnow: true },
  77: { label: 'Granizo menudo / Cinarra', icon: '🌨️', svgKey: 'hail', lucide: 'cloud-hail', bg: 'snow', isRain: false, isSnow: true },
  80: { label: 'Chubascos con sol / Llueve y fai sol', icon: '🌦️', svgKey: 'showers', lucide: 'cloud-sun-rain', bg: 'drizzle', isRain: true, isSnow: false },
  81: { label: 'Chubascos moderados', icon: '🌧️', svgKey: 'rain', lucide: 'cloud-rain', bg: 'rain', isRain: true, isSnow: false },
  82: { label: 'Chubascos violentos / Bastinazu', icon: '⛈️', svgKey: 'storm', lucide: 'cloud-lightning', bg: 'heavy-rain', isRain: true, isSnow: false },
  83: { label: 'Chubascos de aguanieve ligeros', icon: '🌨️', svgKey: 'sleet', lucide: 'cloud-sleet', bg: 'rain', isRain: true, isSnow: true },
  84: { label: 'Chubascos de aguanieve fuertes', icon: '🌨️', svgKey: 'sleet', lucide: 'cloud-sleet', bg: 'heavy-rain', isRain: true, isSnow: true },
  85: { label: 'Chubascos de nieve ligeros', icon: '🌨️', svgKey: 'snow-light', lucide: 'snowflake', bg: 'snow', isRain: false, isSnow: true },
  86: { label: 'Chubascos de nieve fuertes / Nevadona', icon: '❄️', svgKey: 'heavy-snow', lucide: 'snowflake', bg: 'snow', isRain: false, isSnow: true },
  89: { label: 'Chubascos de granizo', icon: '🌨️', svgKey: 'hail', lucide: 'cloud-hail', bg: 'heavy-rain', isRain: true, isSnow: false },
  90: { label: 'Chubascos de pedriscu fuerte', icon: '⛈️', svgKey: 'hail', lucide: 'cloud-hail', bg: 'heavy-rain', isRain: true, isSnow: false },
  95: { label: 'Tormenta', icon: '⛈️', svgKey: 'storm', lucide: 'cloud-lightning', bg: 'storm', isRain: true, isSnow: false },
  96: { label: 'Tormenta con granizo', icon: '⛈️', svgKey: 'hail', lucide: 'cloud-lightning', bg: 'storm', isRain: true, isSnow: false },
  99: { label: 'Tormenta con pedriscu violento', icon: '⛈️', svgKey: 'hail', lucide: 'cloud-lightning', bg: 'storm', isRain: true, isSnow: false }
};

/**
 * Umbrales de radiación solar y UV calibrados estacionalmente para Asturias (latitud ~43.5° N)
 * Evita la trampa astronómica de exigir índices UV o radiación veraniega en otoño o invierno.
 */
export function getSeasonalSolarThresholds(date = new Date()) {
  const month = date.getMonth(); // 0: Ene, 1: Feb, ..., 8: Sep, 9: Oct, 11: Dic
  // Invierno (Dic, Ene, Feb): Sol bajo (máx solar ~23° a 30°). UV máx teórico despejado: 1.5 - 2.5
  if (month === 11 || month === 0 || month === 1) {
    return {
      uvStrict: 1.8,
      uvModerate: 1.4,
      swGlobalHigh: 220,
      directMinResol: 110,
      directMinSun: 180
    };
  }
  // Otoño medio / Primavera temprana (Nov, Mar): Sol medio-bajo. UV máx teórico despejado: ~3.0 - 4.0
  if (month === 10 || month === 2) {
    return {
      uvStrict: 2.2,
      uvModerate: 1.6,
      swGlobalHigh: 260,
      directMinResol: 130,
      directMinSun: 220
    };
  }
  // Primavera / Principios de otoño (Abr, Sep, Oct): UV máx teórico despejado: ~4.5 - 6.0
  if (month === 3 || month === 8 || month === 9) {
    return {
      uvStrict: 3.0,
      uvModerate: 2.2,
      swGlobalHigh: 340,
      directMinResol: 170,
      directMinSun: 280
    };
  }
  // Verano pleno (May, Jun, Jul, Ago): Sol alto (hasta 70°). UV máx teórico despejado: 7.5 - 9.0
  return {
    uvStrict: 4.2,
    uvModerate: 3.2,
    swGlobalHigh: 420,
    directMinResol: 200,
    directMinSun: 340
  };
}

export function getWeatherInfo(code, isDay = 1, precipitation = null, pop = null, directIrradiance = null, uvIndex = null, shortwaveRadiation = null, cloudCover = null, humidity = null, visibility = null, isCoast = false, windDirection = null) {
  let base = WMO_CODES[code] || { label: 'Variable', icon: '⛅', svgKey: 'cloudy', lucide: 'cloud', bg: 'cloudy', isRain: false, isSnow: false };

  const isNight = isDay === 0 || isDay === false;
  let isSolarPhantomDrizzle = false;

  // 1. Si es de noche, adaptar los iconos solares base a nocturnos
  if (isNight) {
    if (code === 0) {
      base = { ...base, label: 'Despejado / Cielo Nocturno', icon: '🌙', svgKey: 'clear-night', bg: 'clear-night' };
    } else if (code === 1) {
      base = { ...base, label: 'Poco nuboso de noche', icon: '🌙', svgKey: 'mostly-clear-night', bg: 'mostly-clear-night' };
    } else if (code === 2) {
      base = { ...base, label: 'Parcialmente nublado', icon: '☁️🌙', svgKey: 'partly-cloudy-night', bg: 'partly-cloudy-night' };
    } else if (code === 3) {
      base = { ...base, label: 'Nublado de noche', icon: '☁️', svgKey: 'cloudy', bg: 'cloudy' };
    }
  }

  // 2. Graduación y coherencia de lluvia física (LA PROBABILIDAD NUNCA INVENTA LLUVIA)
  if (precipitation !== null || pop !== null || humidity !== null) {
    const p = precipitation != null ? Math.max(0, parseFloat(precipitation)) : 0;
    const hasPop = pop !== null && pop !== undefined;
    const prob = hasPop ? Math.max(0, parseFloat(pop)) : null;
    const h = humidity != null ? parseFloat(humidity) : null;
    const cc = cloudCover != null ? parseFloat(cloudCover) : null;
    const irr = directIrradiance != null ? parseFloat(directIrradiance) : 0;
    const vis = visibility != null ? parseFloat(visibility) : null;
    const uvVal = uvIndex != null ? parseFloat(uvIndex) : 0;
    const swVal = shortwaveRadiation != null ? parseFloat(shortwaveRadiation) : 0;
    // Detección de sol activo real (exige radiación solar directa efectiva y cielo no cerrado)
    const hasActiveSun = !isNight && ((irr >= 120 && (cc === null || cc < 80)) || ((code === 1 || code === 2) && (cc === null || cc < 75)));
    // Detección de cielo aclarando / nublado luminoso (Banco de Ventana Lendo):
    // La luz difusa/directa atraviesa el estrato nuboso (irr >= 120 W/m² o swVal >= 200 W/m²), indicando cese de lluvia.
    const isBrightOvercast = !isNight && (irr >= 120 || swVal >= 200);

    // Lluvia física real medible en pluviómetro:
    // 1. Para códigos WMO de tiempo seco (0: despejado, 1: mayormente soleado, 2: claros, 3: nublado, 45/48: niebla),
    //    una micro-traza aislada de 0.1 mm solo se convalida como lluvia física activa si la humedad relativa
    //    en superficie acompaña con saturación (h >= 90%). Con h < 90% y código seco, 0.1 mm es virga.
    // 2. Para códigos de llovizna (51-57), micro-cantidades (< 0.5 mm) requieren humedad atmosférica >= 85%.
    //    Con aire seco en superficie (h < 85%), las micro-gotas se evaporan en los 1.000 m de caída (virga).
    // 3. INMUNIDAD SOLAR FRENTE A FALSO ORBAYU (Feedback Lendo - Precisión 15h 0.5mm/81%):
    //    Solo se considera llovizna fantasma si hace sol de verdad (cielo no cubierto), la lluvia es una
    //    micro-traza (< 0.25 mm) y la probabilidad del ensamble es baja o moderada (< 60%).
    //    Si la probabilidad es alta (>= 60%) o la precipitación alcanza 0.3-0.5 mm con cielo cubierto, la lluvia es física y real.
    const isDrySkyCode = code <= 3 || code === 45 || code === 48;
    const isDrizzleCode = (code >= 51 && code <= 57) || base.svgKey === 'drizzle';
    const isDryTraceVirga = isDrySkyCode && p <= 0.1 && h !== null && h < 90;
    const isDryDrizzleVirga = isDrizzleCode && p < 1.0 && h !== null && h < 70;
    const isTracePrecip = p < 0.25;
    const isLowOrModeratePop = !hasPop || prob < 60;
    isSolarPhantomDrizzle = hasActiveSun && isTracePrecip && isLowOrModeratePop && (isDrizzleCode || (p > 0 && p < 0.25)) && !base.isSnow && code !== 95;
    const isPhysicallyRaining = p >= 0.1 && !isDryTraceVirga && !isDryDrizzleVirga && !isSolarPhantomDrizzle;
    let isExplicitRainCode = (base.isRain || base.svgKey === 'drizzle' || base.svgKey === 'rain' || base.svgKey === 'storm') && !isSolarPhantomDrizzle;

    // FILTRO ANTI-ORBAYU FANTASMA (Feedback Lendo / Ley 12):
    // Solo anula llovizna si la probabilidad estadística es baja o nula (prob < 40% o sin pop) y:
    // a) El pluviómetro marca estrictamente 0.0 mm (< 0.1 mm) con humedad < 94%, o
    // b) El pluviómetro marca < 1.0 mm pero la humedad en superficie es seca (h < 85% virga).
    // Si la probabilidad del ensamble es alta (prob >= 40%), se respeta la lluvia y jamás se anula a 'Nublado'.
    const isUnconfirmedByEnsemble = !hasPop || prob < 40;
    const isDarkClosedOvercastDrizzle = isDrizzleCode && cc !== null && cc >= 85 && irr < 80 && (h === null || h >= 82);
    const isZeroPrecipDryHum = !isPhysicallyRaining && isDrizzleCode && h !== null && h < 70;
    if ((isSolarPhantomDrizzle || (isUnconfirmedByEnsemble && (isZeroPrecipDryHum || isDryDrizzleVirga))) && !isDarkClosedOvercastDrizzle) {
      isExplicitRainCode = false;
      base = {
        label: isNight ? 'Nublado de noche' : 'Nublado / Cubiertu',
        icon: '☁️',
        svgKey: 'cloudy',
        lucide: 'cloud',
        bg: isNight ? 'partly-cloudy-night' : 'cloudy',
        isRain: false,
        isSnow: false
      };
    }

    // DETECTOR ASTURIANO DE ORBAYU DE NIEBLA / MEONA (Feedback Lendo):
    // Resuelve el punto ciego de los modelos numéricos donde el pluviómetro marca 0.0 mm (< 0.1 mm)
    // y el código en bruto es 3 (Cubierto) o 45/48 (Niebla), pero la atmósfera está en condensación líquida activa:
    // Humedad extrema (h >= 94%), cielo cerrado (cc >= 85% o código 3/45/48), ausencia de radiación solar directa
    // y techo bajo con visibilidad reducida (<= 2500 m, o h >= 95% si no hay sensor de visibilidad).
    // Banco de Ventana Real Lendo (Ley 27): Si el código es 3 (Cubierto) pero ves el Gorfolí a 13 km, NO es niebla.
    // Para clasificar Niebla / Borrina en superficie, el código oficial de la OMM debe ser explícitamente 45 o 48,
    // o bien la visibilidad real debe estar corroborada con cota de niebla efectiva sin cielo nublado alto ordinario.
    const isExplicitFogSky = code === 45 || code === 48;
    const hasNoSunBeam = irr < 80;
    const isFogMistCondition = vis !== null ? (vis <= 2500) : (h !== null && h >= 95);
    const isFogMeonaActive = !isPhysicallyRaining && !isExplicitRainCode && isExplicitFogSky && h !== null && h >= 94 && hasNoSunBeam && isFogMistCondition;

    if (isFogMeonaActive) {
      // Coherencia visual estricta y honestidad matemática (Feedback Lendo):
      // Si la probabilidad es baja o nula (prob < 20%) y no cae lluvia medible (p < 0.1 mm),
      // se clasifica fielmente como Niebla / Borrina húmeda con icono de niebla (fog) y sin gotas,
      // erradicando la contradicción de mostrar una gota de lluvia cuando la probabilidad es 0% y la lluvia 0.0 mm.
      // Solo si el ensamble respalda probabilidad de lluvia (prob >= 20%), se clasifica como Orbayu meón (drizzle).
      if (hasPop && prob >= 20) {
        isExplicitRainCode = true;
        base = {
          label: isNight ? 'Orbayu meón nocturno (Llovizna fina)' : 'Orbayu meón (Llovizna fina)',
          icon: isNight ? '🌧️' : '🌦️',
          svgKey: 'drizzle',
          lucide: 'cloud-drizzle',
          bg: 'drizzle',
          isRain: true,
          isSnow: false
        };
      } else {
        isExplicitRainCode = false;
        base = {
          label: isNight ? 'Niebla cerrada / Borrina húmeda' : 'Niebla / Borrina húmeda',
          icon: '🌫️🫧',
          svgKey: 'wet-fog',
          lucide: 'cloud-fog',
          bg: 'fog',
          isRain: false,
          isSnow: false
        };
      }
    }

    // Triángulo de Verificación y Banco de Ventana Lendo:
    // La probabilidad estadística horaria (PoP) NUNCA inventa lluvia ni orballo activo sobre códigos secos (<= 3).
    // Si no hay precipitación física (p < 0.1) ni código de lluvia, el estado base seco (Nublado / Claros) se preserva intacto.
    const isHighProbCantabrianRain = false;

    if (isHighProbCantabrianRain) {
      isExplicitRainCode = true;
      base = {
        label: isNight ? 'Orbayu / Llovizna nocturna' : (prob >= 75 ? 'Lluvia / Orbayu activo' : 'Orbayu / Llovizna probable'),
        icon: isNight ? '🌧️' : '🌦️',
        svgKey: 'drizzle',
        lucide: 'cloud-drizzle',
        bg: 'drizzle',
        isRain: true,
        isSnow: false
      };
    } else if (!isPhysicallyRaining && !isExplicitRainCode) {
      // El estado base (despejado, parcialmente nublado, cubierto, etc.) se preserva intacto
    }
    // REGLA 2: Si el modelo traía un código de lluvia pero la probabilidad es ínfima (< 20%) y no cae lluvia física (p < 0.1):
    // anular a 'Nublado' para evitar falsas alarmas
    else if (hasPop && prob < 20 && !isPhysicallyRaining && !isFogMeonaActive && code !== 61 && code !== 63 && code !== 65 && code !== 81 && code !== 82 && code !== 95 && code !== 96 && code !== 99) {
      if (isExplicitRainCode) {
        base = {
          label: isNight ? 'Nublado de noche' : 'Nublado / Cubiertu',
          icon: '☁️',
          svgKey: 'cloudy',
          lucide: 'cloud',
          bg: isNight ? 'partly-cloudy-night' : 'cloudy',
          isRain: false,
          isSnow: false
        };
      }
    }
    // REGLA 3: Solo se califica como precipitación si hay agua/nieve física cayendo (p >= 0.1 mm) o código confirmado
    else if (isPhysicallyRaining || isExplicitRainCode || base.isSnow) {
      const isHail = code === 77 || code === 89 || code === 90 || code === 96 || code === 99 || base.svgKey === 'hail';
      const isSleet = code === 68 || code === 69 || code === 83 || code === 84 || base.svgKey === 'sleet';
      const isSnow = (code >= 71 && code <= 75) || code === 85 || code === 86 || base.isSnow;
      const isStorm = code === 95;

      // 🧊 Caso A: Granizo / Pedriscu (suele ser siempre fuerte y peligroso)
      if (isHail) {
        base = {
          label: (code === 96 || code === 99) ? 'Tormenta con granizo' : (code === 90 ? 'Chubasco de pedriscu fuerte' : 'Granizo / Pedriscu'),
          icon: '⛈️',
          svgKey: 'hail',
          lucide: 'cloud-hail',
          bg: (code === 96 || code === 99) ? 'storm' : 'heavy-rain',
          isRain: true,
          isSnow: false
        };
      }
      // 🌧️❄️ Caso B: Aguanieve (Lluvia con nieve mezclada)
      else if (isSleet) {
        base = {
          label: 'Aguanieve (Lluvia con nieve)',
          icon: '🌨️',
          svgKey: 'sleet',
          lucide: 'cloud-sleet',
          bg: p >= 2.5 ? 'heavy-rain' : 'rain',
          isRain: true,
          isSnow: true
        };
      }
      // ❄️ Caso C: Nieve graduada por el pluviómetro
      else if (isSnow) {
        if (p >= 2.5 || code === 75 || code === 86) {
          base = {
            label: 'Nevadona fuerte / Copiosa',
            icon: '❄️',
            svgKey: 'heavy-snow',
            lucide: 'snowflake',
            bg: 'snow',
            isRain: false,
            isSnow: true
          };
        } else if (p >= 0.8 || code === 73) {
          base = {
            label: 'Nevada moderada',
            icon: '🌨️',
            svgKey: 'snow',
            lucide: 'snowflake',
            bg: 'snow',
            isRain: false,
            isSnow: true
          };
        } else {
          base = {
            label: 'Nevada ligera / Falispos',
            icon: '🌨️',
            svgKey: 'snow-light',
            lucide: 'snowflake',
            bg: 'snow',
            isRain: false,
            isSnow: true
          };
        }
      }
      // ⛈️ Caso D: Tormenta eléctrica pura (WMO 95) -> con rayo
      else if (isStorm) {
        base = {
          label: 'Tormenta eléctrica',
          icon: '⛈️',
          svgKey: 'storm',
          lucide: 'cloud-lightning',
          bg: 'storm',
          isRain: true,
          isSnow: false
        };
      }
      // 🌧️🌊 Caso E: Lluvia fuerte / Bastinazu (>= 4.5 mm o códigos 65 / 82) -> 5 gotas densas SIN RAYO
      else if (p >= 4.5 || code === 65 || code === 82) {
        base = {
          label: 'Lluvia fuerte / Bastinazu',
          icon: '🌧️',
          svgKey: 'heavy-rain',
          lucide: 'cloud-rain-wind',
          bg: 'heavy-rain',
          isRain: true,
          isSnow: false
        };
      }
      // 🌧️ Caso F: Lluvia moderada (p >= 0.5 mm o códigos 63 / 81)
      else if (p >= 0.5 || code === 63 || code === 81) {
        // Si es de día y hay sol activo o claros mientras cae el chaparrón, es chubasco con sol
        if (code === 80 || (!isNight && (hasActiveSun || (cc !== null && cc <= 70) || code === 1 || code === 2) && p < 2.5)) {
          base = {
            label: 'Chubascos con sol / Llueve y fai sol',
            icon: '🌦️',
            svgKey: 'showers',
            lucide: 'cloud-sun-rain',
            bg: 'drizzle',
            isRain: true,
            isSnow: false
          };
        } else {
          base = {
            label: 'Lluvia moderada',
            icon: '🌧️',
            svgKey: 'rain',
            lucide: 'cloud-rain',
            bg: 'rain',
            isRain: true,
            isSnow: false
          };
        }
      }
      // 🌦️ Caso F.1: Chubasco con sol ligero (código 80 o lluvia física diurna con sol/claros)
      else if (code === 80 || (!isNight && (hasActiveSun || (cc !== null && cc <= 70) || code === 1 || code === 2) && p < 2.5)) {
        base = {
          label: 'Chubascos con sol / Llueve y fai sol',
          icon: '🌦️',
          svgKey: 'showers',
          lucide: 'cloud-sun-rain',
          bg: 'drizzle',
          isRain: true,
          isSnow: false
        };
      }
      // 💧 Caso G: Orbayu / Lluvia débil / Llovizna ligera (p < 0.5 mm)
      else {
        const isSaturatedFineDrizzle = !isPhysicallyRaining && h !== null && h >= 94;
        let drizzleLabel = isNight ? 'Orbayu nocturno ligero' : 'Orbayu / Llovizna ligera';
        if (code === 61 || (p >= 0.1 && p < 0.5)) {
          drizzleLabel = isNight ? 'Lluvia débil nocturna' : 'Lluvia débil / Orbayu';
        } else if (isSaturatedFineDrizzle) {
          drizzleLabel = isNight ? 'Orbayu meón nocturno (Llovizna fina)' : 'Orbayu meón (Llovizna fina)';
        }
        base = {
          label: drizzleLabel,
          icon: isNight ? '🌧️' : '🌦️',
          svgKey: 'drizzle',
          lucide: 'cloud-drizzle',
          bg: 'drizzle',
          isRain: true,
          isSnow: false
        };
      }
    }
  }

  // 3. Calibración Solar Inteligente Estacional & Detector Asturiano de Resol
  // Si es de día y no cae precipitación física en el suelo (p < 0.1 mm):
  // - Adapta los umbrales de radiación UV y global al ciclo astronómico estacional en Asturias.
  // - Diferencia físicamente entre la "panza de burro" blanquecina (radiación directa casi nula)
  //   y el "resol" real (radiación directa perpendicular perforando el velo nuboso).
  if (!isNight) {
    const irr = directIrradiance != null ? parseFloat(directIrradiance) : 0;
    const uv = uvIndex != null ? parseFloat(uvIndex) : 0;
    const sw = shortwaveRadiation != null ? parseFloat(shortwaveRadiation) : 0;
    const p = precipitation != null ? Math.max(0, parseFloat(precipitation)) : 0;
    const cc = cloudCover != null ? parseFloat(cloudCover) : null;
    const h = humidity != null ? parseFloat(humidity) : null;
    const thresholds = getSeasonalSolarThresholds();

    // Detección física de haz solar directo (direct normal irradiance)
    const hasDirectBeam = irr >= thresholds.directMinResol;
    let hasRealSolarLight = false;
    let isResol = false;

    const hasPotentResol = irr >= thresholds.directMinResol || (irr >= 100 && sw >= thresholds.swGlobalHigh);
    const isDirectSunBreaks = irr >= thresholds.directMinSun || (irr >= 180 && sw >= thresholds.swGlobalHigh);

    if (cc !== null && cc >= 75) {
      // Cobertura nubosa alta (75% a 100% de nubes):
      // Mantenemos el bloqueo de "panza de burro" (manto cerrado + poca radiación o humedad saturada >= 88%),
      // pero si la radiación solar directa perfora claramente el velo nuboso fino (hasPotentResol)
      // con humedad < 88%, permitimos clasificar fielmente como 'Resol / Sol tamizáu'.
      const isSolidOvercast = (cc >= 85 || (code === 3 && cc >= 80)) && !(hasPotentResol && (h === null || h < 88));
      if (!isSolidOvercast && hasPotentResol) {
        hasRealSolarLight = true;
        isResol = true;
      } else {
        hasRealSolarLight = false;
        isResol = false;
      }
    } else {
      // Cobertura < 75% o sin dato de nubosidad: desempate por radiación para claros
      hasRealSolarLight = (irr >= 90 || uv >= thresholds.uvModerate || sw >= thresholds.swGlobalHigh);
      isResol = false;
    }

    // SOBERANÍA ABSOLUTA DEL AGUA: El Resol por definición ocurre en tiempo seco (sin lluvia ni llovizna).
    // Si hay llovizna o precipitación física activa y el sol asoma o hay gran luminosidad difusa,
    // se clasifica fielmente como 'Orbayu con sol / Llueve y fai sol' (🌦️).
    const isDrizzleCode = (code >= 51 && code <= 57) || base.svgKey === 'drizzle';
    const isRainActive = (base.isRain || isDrizzleCode || p >= 0.1) && !isSolarPhantomDrizzle;

    if (isRainActive && hasRealSolarLight && !isNight) {
      base = {
        label: 'Orbayu con sol / Llueve y fai sol',
        icon: '🌦️',
        svgKey: 'showers',
        lucide: 'cloud-sun-rain',
        bg: 'drizzle',
        isRain: true,
        isSnow: false,
        isSolarCalibrated: true,
        isResol: false
      };
    } else if (!isRainActive && (p < 0.1 || isSolarPhantomDrizzle) && hasRealSolarLight && isResol) {
      // Diferenciación física canónica (Feedback Lendo - Ley 27 & Banco de Ventana):
      // Si la radiación solar directa alcanza nivel de haz limpio (isDirectSunBreaks), el sol no está velado;
      // hay claros en el cielo y el sol brilla acompañado de nubes: "Sol y nubes / Claros" (⛅)
      if (isDirectSunBreaks) {
        base = {
          label: 'Sol y nubes / Claros',
          icon: '⛅',
          svgKey: 'partly-cloudy-day',
          lucide: 'cloud-sun',
          bg: 'partly-cloudy',
          isRain: false,
          isSnow: false,
          isSolarCalibrated: true,
          isResol: false
        };
      } else {
        base = {
          label: 'Resol / Sol tamizáu',
          icon: '🌥️',
          svgKey: 'resol',
          lucide: 'cloud-sun',
          bg: 'partly-cloudy',
          isRain: false,
          isSnow: false,
          isSolarCalibrated: true,
          isResol: true
        };
      }
    } else if (!isRainActive && (p < 0.1 || isSolarPhantomDrizzle) && hasRealSolarLight && (base.svgKey === 'cloudy' || code === 3 || base.svgKey === 'fog' || (cc !== null && code <= 2))) {
      // REGLA DEL LITORAL ASTURIANO & LEY DEL NORDESTE (Feedback Lendo - Ley 27 & Banco de Ventana):
      // En la rasa litoral asturiana (isCoast), un cielo azul 100% limpio sin ninguna nube (como Sevilla) es excepcional y
      // requiere viento seco del Nordeste (NE: 20° a 75°) o Sur (Foehn: 160° a 220°) con nubosidad casi nula (cc <= 10%).
      // Si no se da esa certeza total en la costa, el cielo soleado se representa siempre con "alguna nube con el sol"
      // (🌤️ Mayormente soleado o ⛅ Sol y nubes), erradicando los falsos "despejados de postal sevillana" sin nubes.
      const isCoastZone = isCoast === true || isCoast === 'coast';
      const isNordesteOrSur = windDirection !== null && ((windDirection >= 20 && windDirection <= 75) || (windDirection >= 160 && windDirection <= 220));
      const canBeCompletelyClear = !isCoastZone || (isNordesteOrSur && cc !== null && cc <= 10);

      const isClearSky = canBeCompletelyClear && cc !== null && cc <= 15 && (irr >= 150 || code === 0);
      const isMostlyClearSky = !isClearSky && cc !== null && cc <= 28 && code <= 1;
      base = {
        label: isClearSky ? 'Despejado / Soleyeru' : (isMostlyClearSky ? 'Mayormente soleado / Despejáu' : 'Sol y nubes / Claros'),
        icon: isClearSky ? '☀️' : (isMostlyClearSky ? '🌤️' : '⛅'),
        svgKey: isClearSky ? 'clear-day' : (isMostlyClearSky ? 'mostly-clear-day' : 'partly-cloudy-day'),
        lucide: isClearSky ? 'sun' : 'cloud-sun',
        bg: (isClearSky || isMostlyClearSky) ? 'clear-day' : 'partly-cloudy',
        isRain: false,
        isSnow: false,
        isSolarCalibrated: true,
        isResol: false
      };
    }

    // SIMETRÍA FÍSICA INVERSA (BLINDAJE ANTI-FALSO SOL / PANZA DE BURRO / NIEBLA COSTERA):
    // Si el modelo numérico traía un código de sol (0, 1 o 2) pero las lecturas en tierra
    // demuestran que NO hay radiación solar directa activa (irr < 80 W/m² y sw < 180 W/m²):
    // 1) Caso cubierto cerrado (cc >= 80%) -> 'Nublado / Cubiertu'
    // 2) Caso estratos / panza de burro costera con humedad casi saturada (h >= 90% y cc >= 35%) -> 'Parcialmente nublado / Intervalos nubosos' (o 'Nublado' si cc >= 70%)
    // Erradica los falsos soles cuando en la costa asturiana el cielo está encapotado por nubes bajas.
    const isSolarCode = code === 0 || code === 1 || code === 2 || base.svgKey === 'clear-day' || base.svgKey === 'mostly-clear-day';
    const hasNoDirectSun = irr < 80 && sw < 180;
    
    if (p < 0.1 && isSolarCode && hasNoDirectSun) {
      const isOvercastBlocked = cc !== null && cc >= 80;
      const isCoastalStratusCover = (h !== null && h >= 88 && cc !== null && cc >= 20);

      if (isOvercastBlocked || (isCoastalStratusCover && cc >= 70)) {
        base = {
          label: 'Nublado / Cubiertu',
          icon: '☁️',
          svgKey: 'cloudy',
          lucide: 'cloud',
          bg: 'cloudy',
          isRain: false,
          isSnow: false,
          isSolarCalibrated: true,
          isResol: false
        };
      } else if (isCoastalStratusCover) {
        base = {
          label: 'Parcialmente nublado / Intervalos nubosos',
          icon: '⛅',
          svgKey: 'partly-cloudy-day',
          lucide: 'cloud-sun',
          bg: 'partly-cloudy',
          isRain: false,
          isSnow: false,
          isSolarCalibrated: true,
          isResol: false
        };
      }
    }
  }

  // Blindaje de Costa: En litoral sin viento de Nordeste o Sur, un código base 0 se suaviza para llevar "alguna nube con el sol"
  if (!isNight && (isCoast === true || isCoast === 'coast') && base.svgKey === 'clear-day') {
    const isNordesteOrSur = windDirection !== null && ((windDirection >= 20 && windDirection <= 75) || (windDirection >= 160 && windDirection <= 220));
    const ccVal = cloudCover != null ? parseFloat(cloudCover) : 0;
    if (!isNordesteOrSur || ccVal > 10) {
      base = {
        ...base,
        label: 'Mayormente soleado / Despejáu',
        icon: '🌤️',
        svgKey: 'mostly-clear-day',
        lucide: 'sun-medium'
      };
    }
  }

  return base;
}

/**
 * Renderiza el icono meteorológico según el tema activo:
 * - 'astur': Emojis Emotivos (Cómic Astur con caras y micro-detalles) - Por defecto
 * - 'pixel': Pixel Art Retro (8-bits arcade)
 * - 'neon': Minimalista Neón (Glow & Line Art)
 * - 'sketch': Dibujo a Mano (Hand-Drawn Sketch & Acuarela)
 * - 'glass': Liquid Glass 3D translúcido
 * - 'classic': Emojis nativos estándar del sistema
 */
export function renderWeatherIconHtml(weatherInfo, size = 32, theme = 'astur') {
  if (!weatherInfo) return '';
  
  if (theme === 'classic' || !weatherInfo.svgKey) {
    return `<span class="emoji-weather-icon" style="font-size: ${Math.round(size * 0.85)}px; line-height: 1; display: inline-flex; align-items: center; justify-content: center;">${weatherInfo.icon}</span>`;
  }

  let svgHtml = '';
  if (theme === 'futuroClasico' || theme === 'futuro' || theme === 'tesla') {
    svgHtml = getFuturoWeatherSvg(weatherInfo.svgKey, size);
  } else if (theme === 'pixel') {
    svgHtml = getPixelWeatherSvg(weatherInfo.svgKey, size);
  } else if (theme === 'neon') {
    svgHtml = getNeonWeatherSvg(weatherInfo.svgKey, size);
  } else if (theme === 'sketch') {
    svgHtml = getSketchWeatherSvg(weatherInfo.svgKey, size);
  } else if (theme === 'glass') {
    svgHtml = getGlassWeatherSvg(weatherInfo.svgKey, size);
  } else if (theme === 'halloween') {
    svgHtml = getHalloweenWeatherSvg(weatherInfo.svgKey, size);
  } else if (theme === 'navidad' || theme === 'papanoel') {
    svgHtml = getPapaNoelWeatherSvg(weatherInfo.svgKey, size);
  } else if (theme === 'reyes') {
    svgHtml = getReyesWeatherSvg(weatherInfo.svgKey, size);
  } else {
    // Por defecto para 'astur' o cualquier clave personalizada
    svgHtml = getAsturWeatherSvg(weatherInfo.svgKey, size);
  }

  return svgHtml.replace('<svg ', `<svg data-wx="${weatherInfo.svgKey}" `);
}

export function getWindDirection(degrees) {
  const directions = [
    { name: 'Norte', short: 'N', to: 'S', toName: 'Sur', isSouth: false },
    { name: 'Noreste', short: 'NE', to: 'SO', toName: 'Suroeste', isSouth: false },
    { name: 'Este', short: 'E', to: 'O', toName: 'Oeste', isSouth: false },
    { name: 'Sureste', short: 'SE', to: 'NO', toName: 'Noroeste', isSouth: true },
    { name: 'Sur (Vientu del Sur)', short: 'S', to: 'N', toName: 'Norte', isSouth: true },
    { name: 'Suroeste', short: 'SO', to: 'NE', toName: 'Noreste', isSouth: true },
    { name: 'Oeste', short: 'O', to: 'E', toName: 'Este', isSouth: false },
    { name: 'Noroeste', short: 'NO', to: 'SE', toName: 'Sureste', isSouth: false }
  ];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

export function getUVDescription(uv) {
  if (uv == null || isNaN(uv)) {
    return { level: 'No disponible', color: 'var(--text-dim)', badge: 'bg-gray-500', advice: 'Este modelo numérico no computa el índice UV diario. Puedes consultar el modelo Auto Multi-Modelo para ver la radiación solar.' };
  }
  if (uv <= 2) return { level: 'Bajo', color: '#10b981', badge: 'bg-green-500', advice: 'Riesgo mínimo. Ideal para actividades al aire libre.' };
  if (uv <= 5) return { level: 'Moderado', color: '#f59e0b', badge: 'bg-amber-500', advice: 'Usa gafas y protección en horas centrales.' };
  if (uv <= 7) return { level: 'Alto', color: '#f97316', badge: 'bg-orange-500', advice: 'Protección SPF 30+ y gorra recomendada.' };
  if (uv <= 10) return { level: 'Muy Alto', color: '#ef4444', badge: 'bg-red-500', advice: 'Evita exposición directa al mediodía.' };
  return { level: 'Extremo', color: '#8b5cf6', badge: 'bg-purple-600', advice: '¡Alerta! Busca sombra y máxima protección.' };
}

export function getAQIDescription(aqi) {
  if (aqi == null) return { level: 'Normal', color: '#10b981', label: 'Sin datos de estación' };
  if (aqi <= 20) return { level: 'Excelente', color: '#10b981', label: 'Aire puro cantábrico' };
  if (aqi <= 40) return { level: 'Bueno', color: '#3b82f6', label: 'Condiciones óptimas' };
  if (aqi <= 60) return { level: 'Moderado', color: '#f59e0b', label: 'Aceptable para exteriores' };
  if (aqi <= 80) return { level: 'Pobre', color: '#f97316', label: 'Sensibles: limitar esfuerzo' };
  return { level: 'Muy Desfavorable', color: '#ef4444', label: 'Alerta ambiental' };
}