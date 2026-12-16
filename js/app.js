import { CONCEJOS_ASTURIAS, getConcejoById, findClosestConcejo, resolveSubLocalidad, SUB_LOCALIDADES } from './config/concejos.js?v=3.0.25.18';
import { fetchWeatherData, WEATHER_MODELS, getModelById, getDefaultModel } from './services/weatherApi.js?v=3.0.38.70';
import { fetchLiveRadarEcho } from './services/radarService.js?v=3.0.38.60';
import { getPreferences, savePreferences, toggleFavorite, isFavorite, getCachedWeather, saveCachedWeather } from './utils/storage.js?v=3.0.23.63';
import { renderCurrentWeather } from './components/currentCard.js?v=3.0.38.57';
import { renderMarineCard, scrollTideChartToNow } from './components/marineCard.js?v=3.0.25.10';
import { renderSurfCard } from './components/surfCard.js?v=3.0.25.2';
import { renderRoutesCard } from './components/routesCard.js?v=3.0.38.21';
import { renderCyclingCard } from './components/cyclingCard.js?v=3.0.38.23';
import { renderMountainCard, fetchMountainResortsWeather } from './components/mountainCard.js?v=3.0.38.50';
import { renderTourismCard, hydrateTourismAgendaWeather } from './components/tourismCard.js?v=3.0.38.56';
import { renderForecast, renderHourlyForecastBlock } from './components/forecastView.js?v=3.0.38.57';
import { renderWeatherChart } from './components/chartsView.js?v=3.0.38.48';
import { renderAstronomyView } from './components/astronomyCard.js?v=3.0.38.30';
import { initAsturiasMap, playRadarAnimation, focusConcejoOnMap, resizeMap, resetMapCenter, locateUserGps, toggleRadarFullscreen, updateRadarForecastStrip } from './components/mapRadar.js?v=3.0.38.80';
import { getWeatherInfo } from './utils/weatherIcons.js?v=3.0.38.51';
import { getAsturWeatherSvg } from './utils/weatherAsturIcons.js?v=3.0.38.51';
import { getPixelWeatherSvg } from './utils/weatherPixelIcons.js?v=2.0.0';
import { getNeonWeatherSvg } from './utils/weatherNeonIcons.js?v=3.0.38.51';
import { getSketchWeatherSvg } from './utils/weatherSketchIcons.js?v=3.0.38.51';
import { getGlassWeatherSvg } from './utils/weatherGlassIcons.js?v=3.0.38.51';
import { getFuturoWeatherSvg } from './utils/weatherFuturoIcons.js?v=3.0.38.51';
import { getHalloweenWeatherSvg } from './utils/weatherHalloweenIcons.js?v=3.0.38.51';
import { getPapaNoelWeatherSvg } from './utils/weatherPapaNoelIcons.js?v=3.0.38.51';
import { getReyesWeatherSvg } from './utils/weatherReyesIcons.js?v=3.0.38.51';
import { getExplanationHtml, WEATHER_EXPLANATIONS } from './utils/weatherExplanations.js?v=3.0.24.40';
import { getTourismPlanExplanation } from './utils/tourismData.js?v=3.0.38.56';
import { getRouteExplanation, fetchRoutesBatchWeather } from './utils/routesData.js?v=3.0.38.21';
import { getCyclingRouteExplanation } from './utils/cyclingData.js?v=3.0.38.22';
import { checkConcejoFolixa } from './utils/festivosData.js?v=2.0.0';
import { WEATHER_PHENOMENA, PHENOMENA_CATEGORIES } from './utils/weatherPhenomena.js?v=2.0.0';
import { WEBCAMS_ASTURIAS } from './utils/webcamsData.js?v=2.0.0';
import { initGyroGlass } from './utils/gyroGlass.js?v=3.0.25.4';
import { triggerSeismicRefresh, getSeismicStatus } from './utils/seismicDetector.js?v=2.2.38';
import { evaluateWeatherAlerts } from './utils/weatherAlerts.js?v=3.0.38.38';
import { openShareModal } from './utils/shareCardGenerator.js?v=3.0.23.59';
import { toggleWeatherSpeech, stopWeatherSpeech } from './utils/weatherSpeaker.js?v=2.0.0';
import { getClimatologyContext, renderClimatologyModalBody } from './utils/climatologyData.js?v=3.0.25.22';
import { fetchConcejosRainBatch, syncActiveConcejoRain } from './utils/radarRainService.js?v=3.0.38.27';
import { renderRadarRankingCard, renderRadarRankingModalHtml } from './components/radarRankingCard.js?v=3.0.38.27';

const APP_MODULES = [
  { id: 'live', icon: '📊', title: 'Estación en Vivo', desc: 'Sensores en tiempo real, previsión horaria y curvas interactivas', key: '1' },
  { id: 'forecast', icon: '📅', title: 'Pronóstico a 10 Días', desc: 'Predicción diaria completa con desglose de noche, mañana y tarde', key: '2' },
  { id: 'radar', icon: '📡', title: 'Radar en Directo', desc: 'Seguimiento de lluvia y tormentas en tiempo real vía satélite', key: '3' },
  { id: 'marine', icon: '🏖️', title: 'Playas & Mareas', desc: 'Mareógrafo 72h, fases lunares, estado de baño, bandera y calas', key: '4' },
  { id: 'surf', icon: '🏄‍♂️', title: 'Surf & Rompientes', desc: 'Swell, período, viento offshore/onshore, picos bautizados y fondos', key: '5' },
  { id: 'routes', icon: '🥾', title: 'Rutas & Senderismo', desc: 'Confort de marcha, índice de barro en sendas y catálogo de rutas asturianas', key: '6' },
  { id: 'cycling', icon: '🚴', title: 'Ciclismo & Viento', desc: 'Orientación de marcha, viento relativo en contra/favor y puertos de carretera', key: '7' },
  { id: 'mountain', icon: '🏔️', title: 'Cordillera & Nieve', desc: 'Estado de puertos de montaña, cota de nieve y esquí', key: '8' },
  { id: 'astronomy', icon: '🔭', title: 'Astronomía & Cosmos', desc: 'Eclipses, lluvias de estrellas, fases lunares y visibilidad en Asturias', key: '9' },
  { id: 'tourism', icon: '🗺️', title: 'Planes & Ocio', desc: 'Asesor meteorológico inteligente: qué hacer según el cielo en tu comarca', key: '0' }
];

export const CURRENT_APP_VERSION = '3.0.38.81';
// Control inteligente de Auto-Prompt del Changelog (Doctrina de No-Fatiga al Usuario - Feedback Lendo):
// Solo se incrementa ante cambios visuales grandes, módulos nuevos o novedades perceptibles.
// En ajustes finos, calibraciones matemáticas y parches internos se mantiene para no fatigar al usuario con modales.
export const CURRENT_CHANGELOG_PROMPT_VERSION = '3.0.38.63';

class MeteoAsturiasApp {
  constructor() {
    this.prefs = getPreferences();
    const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const urlConcejo = urlParams ? (urlParams.get('concejo') || urlParams.get('c')) : null;
    this.nativeAndroidCoords = null;
    if (urlParams && urlParams.get('nlat') && urlParams.get('nlon')) {
      const nLat = parseFloat(urlParams.get('nlat'));
      const nLon = parseFloat(urlParams.get('nlon'));
      if (!isNaN(nLat) && !isNaN(nLon)) {
        this.nativeAndroidCoords = { lat: nLat, lon: nLon, ts: Date.now() };
        try {
          localStorage.setItem('meteoastur_native_coords', JSON.stringify(this.nativeAndroidCoords));
        } catch (e) { }
        if (!urlConcejo && this.prefs.autoLocation !== false) {
          const closestNative = findClosestConcejo(nLat, nLon);
          if (closestNative) {
            this.prefs.lastConcejo = closestNative.id;
            this.prefs.lastLocalidad = resolveSubLocalidad(closestNative.id, nLat, nLon);
            this.prefs.lastCoords = { lat: nLat, lon: nLon };
            savePreferences(this.prefs);
          }
        }
      }
    } else {
      try {
        const savedNative = localStorage.getItem('meteoastur_native_coords');
        if (savedNative) {
          this.nativeAndroidCoords = JSON.parse(savedNative);
        }
      } catch (e) { }
    }
    this.currentConcejo = (urlConcejo && getConcejoById(urlConcejo)) || getConcejoById(this.prefs.lastConcejo) || CONCEJOS_ASTURIAS[0];
    this.currentModel = getModelById(this.prefs.model) || getDefaultModel();
    this.weatherData = null;
    this.compareConcejoB = getConcejoById(this.currentConcejo.id === 'gijon' ? 'oviedo' : 'gijon');
    this.compareWeatherDataB = null;
    this.activeTab = 'live';
    this.selectedHikingRouteId = null;
    this.selectedRoutesDay = null;
    this.selectedRoutesFilter = 'all';
    this.routesWeatherCache = null;
    this.isLoadingRoutesWeather = false;
    this.selectedTourismPlanId = null;
    this.selectedTourismDay = null;
    this.selectedCyclingRouteId = null;
    this.selectedSurfBeachName = null;
    this.selectedMarineBeachName = null;
    this.selectedCyclingHour = null;
    this.selectedCyclingDay = null;
    this.selectedCyclingSpeed = 24;
    this.mountainResortsWeather = null;
    this.selectedMountainResortId = 'pajares';
    this.selectedMountainTab = 'ski';
    this._mountainFetchInFlight = false;
    this.autoRefreshTimer = null;
    this.deferredInstallPrompt = null;
    this.previewHalloweenMode = false;
    this.userCoords = this.prefs.lastCoords || null;
    this.activeLocalidad = this.prefs.lastLocalidad || null;
    this.radarRainMap = null;
    this.selectedRadarRainDay = 0;
    this.selectedRadarRainOrder = 'dry';
    this.selectedRadarRainStartHour = 0;
    this.selectedRadarRainEndHour = 24;
    this.isLoadingRadarRain = false;

    this.init();
  }

  async init() {
    // Bloqueo estricto de memoria de scroll del navegador para arrancar siempre arriba
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    this.setupSplashScreen();
    this.updateSearchTriggerDisplay();
    this.updateModelTriggerDisplay();
    this.renderFavoritesMenu();
    this.setupNavModal();
    this.setupIconThemesModal();
    this.setupModelModal();
    this.setupExplainModal();
    this.setupPhenomenaModal();
    this.setupWebcamsModal();
    this.setupAutoLocationModal();
    this.setupEmergencyModal();
    this.updateGpsButtonDisplay();
    this.setupEventListeners();
    this.setupQuickSearch();
    this.setupPwaInstall();
    this.setupKeyboardShortcuts();
    this.setupSwipeNavigation();
    this.setupLiveClock();
    this.setupNetworkMonitor();
    initGyroGlass();
    this.setupHapticFeedback();
    this.setupFullscreen();
    this.setupScrollToTop();
    this.setupModuleChipsNav();
    this.initParticleCanvas();

    this.hourlyViewMode = 'cards';
    window.__meteoasturHourlyViewMode = 'cards';
    try { localStorage.removeItem('meteoastur_hourly_view'); } catch (e) { }

    // Auto-apertura inmediata del modal de Novedades si hay nueva versión (Doctrina Constitucional 13)
    this.setupWelcomeVideoModal();
    this.checkWelcomeVideoAutoPrompt();
    this.checkChangelogAutoPrompt();
    this.checkAutoLocationPrompt();

    // 1. Carga instantánea desde caché local (0 ms) para que los botones y tarjetas aparezcan de inmediato
    const cached = getCachedWeather(this.currentConcejo.id, this.currentModel.id);
    if (cached) {
      this.weatherData = cached;
      this.renderAllComponents();
      this.updateLastUpdatedTime(cached.timestamp);
    } else {
      this.renderSkeletonLoading();
    }

    // Comprobar si se abrió desde un acceso directo PWA (hash URL)
    this.handleInitialHash();

    // Auto-ubicación inteligente silenciosa al iniciar siempre (a menos que se haya desactivado expresamente)
    if (this.prefs.autoLocation !== false) {
      this.locateUser({ silent: true });
    }

    // Notificación de simulacro secreto de Halloween (Ley Constitucional 12)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('test') === 'halloween') {
      setTimeout(() => {
        this.showToast('🎃 Simulacro de Halloween activo (Ley Constitucional 12)');
      }, 1200);
    }

    // Cargar datos actualizados en segundo plano/red
    await this.loadWeather(this.currentConcejo.id);




    // Inicializar mapa Leaflet
    try {
      initAsturiasMap('map-container', (concejoId) => {
        this.switchConcejo(concejoId);
      });
      if (this.currentConcejo) {
        focusConcejoOnMap(this.currentConcejo.lat, this.currentConcejo.lon, this.currentConcejo.name);
      }
    } catch (e) {
      console.warn('[MeteoAstur] Error inicializando mapa:', e);
    }


    // Auto-refresco cada 10 minutos en segundo plano (previsión completa) + pulso ligero de radar cada 3 minutos
    if (this.prefs.autoRefresh) {
      this.autoRefreshTimer = setInterval(() => {
        this.loadWeather(this.currentConcejo.id);
      }, 10 * 60 * 1000);

      this.radarPulseTimer = setInterval(() => {
        this.checkLiveRadarUpdate();
      }, 3 * 60 * 1000);
    }

    // Auto-refresco instantáneo cada vez que abres o desbloqueas la App
    this.setupAutoRefreshOnResume();
  }

  async checkLiveRadarUpdate() {
    if (document.visibilityState !== 'visible' || !this.currentConcejo) return;
    try {
      const fetchLat = this.activeLocalidad?.lat ?? this.currentConcejo.lat;
      const fetchLon = this.activeLocalidad?.lon ?? this.currentConcejo.lon;
      const radarEcho = await fetchLiveRadarEcho(fetchLat, fetchLon);
      if (!radarEcho) return;
      const newLevel = (radarEcho.hasEcho && radarEcho.echo?.isRain) ? radarEcho.echo.level : 'dry';
      const oldLevel = this.weatherData?.weather?.current?._radar_level || 'dry';
      if (newLevel !== oldLevel) {
        console.log(`[MeteoAstur] Cambio de eco radar detectado (${oldLevel} -> ${newLevel}): actualizando...`);
        this.loadWeather(this.currentConcejo.id);
      }
    } catch (e) {
      // Silencioso en segundo plano
    }
  }

  setupAutoRefreshOnResume() {
    let lastRefreshTime = Date.now();

    const refreshIfStale = () => {
      const now = Date.now();
      if (now - lastRefreshTime > 15 * 1000) {
        lastRefreshTime = now;
        console.log('[MeteoAstur] Reanudación detectada: actualizando datos del tiempo y versión...');
        this.loadWeather(this.currentConcejo.id);

        if (this.prefs.autoLocation !== false) {
          this.locateUser({ silent: true });
        }

        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.getRegistration().then(reg => {
            if (reg) reg.update();
          });
        }
        return true;
      }
      return false;
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        if (!refreshIfStale()) {
          requestAnimationFrame(() => this.syncVisibleHourlyChart());
        }
      }
    });

    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        if (!refreshIfStale()) {
          requestAnimationFrame(() => this.syncVisibleHourlyChart());
        }
      }
    });

    window.addEventListener('focus', () => {
      refreshIfStale();
    });
  }

  handleInitialHash() {
    const hash = window.location.hash.replace('#', '');
    if (hash === 'charts') {
      this.switchTab('live');
      this.switchHourlyViewMode('chart');
      setTimeout(() => {
        const el = document.getElementById('live-hourly-container');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return;
    }
    const validTabs = APP_MODULES.map(m => m.id);
    if (validTabs.includes(hash) && hash !== 'live') {
      this.switchTab(hash);
    }
  }

  updateSearchTriggerDisplay() {
    const el = document.getElementById('search-bar-current-name');
    if (el && this.currentConcejo) {
      if (this.activeLocalidad) {
        el.innerHTML = `<strong>${this.currentConcejo.name.split('(')[0].trim()} • <span style="color: var(--primary);">${this.activeLocalidad.name}</span></strong>`;
      } else {
        el.innerHTML = `<strong>${this.currentConcejo.name}</strong>`;
      }
    }
  }

  getModelShortName(modelId) {
    const map = {
      best_match: 'Híbrido',
      ecmwf_ifs025: 'ECMWF',
      meteofrance_seamless: 'AROME',
      icon_seamless: 'ICON',
      gfs_seamless: 'GFS',
      jma_seamless: 'JMA',
      gem_seamless: 'GEM',
      bom_access: 'BOM'
    };
    return map[modelId] || 'Auto';
  }

  getModelBadgeLabel(model) {
    if (!model) return '';
    const map = {
      best_match: '🌟 Híbrido Cantábrico',
      ecmwf_ifs025: '🇪🇺 ECMWF Europa',
      meteofrance_seamless: '🇫🇷 AROME Cantábrico',
      icon_seamless: '🇩🇪 DWD ICON',
      gfs_seamless: '🇺🇸 NOAA GFS',
      jma_seamless: '🇯🇵 JMA Japón',
      gem_seamless: '🇨🇦 GEM Canadá',
      bom_access: '🇦🇺 BOM Australia'
    };
    return map[model.id] || `${model.flag} ${model.name}`;
  }

  updateModelTriggerDisplay() {
    if (!this.currentModel) return;
    const iconEl = document.getElementById('current-model-icon');
    if (iconEl) iconEl.textContent = this.currentModel.flag;

    const headerSubModel = document.getElementById('header-active-model-name');
    if (headerSubModel) {
      headerSubModel.textContent = this.getModelShortName(this.currentModel.id);
    }

    const navModelBadge = document.getElementById('nav-active-model-badge');
    if (navModelBadge) {
      navModelBadge.textContent = this.getModelBadgeLabel(this.currentModel);
    }
  }

  renderFavoritesMenu() {
    const labelEl = document.getElementById('fav-btn-label');
    const modalList = document.getElementById('favorites-modal-list');
    const count = this.prefs.favorites ? this.prefs.favorites.length : 0;

    if (labelEl) {
      labelEl.textContent = `Favs (${count})`;
    }

    if (!modalList) return;

    if (count === 0) {
      modalList.innerHTML = `<div class="fav-modal-empty">No tienes concejos favoritos guardados todavía.<br><br>Pulsa en <strong>⭐ Guardar</strong> en cualquier localidad para tenerla siempre a mano aquí.</div>`;
      return;
    }

    modalList.innerHTML = this.prefs.favorites.map(id => {
      const concejo = getConcejoById(id);
      if (!concejo) return '';
      const isActive = concejo.id === this.currentConcejo.id;
      return `
        <div class="fav-modal-item ${isActive ? 'active' : ''}" data-id="${concejo.id}">
          <div class="fav-modal-item-left">
            <span class="fav-modal-item-badge">${concejo.badge}</span>
            <div class="fav-modal-item-info">
              <span class="fav-modal-item-name">${concejo.name}</span>
              <span class="fav-modal-item-meta">${concejo.altitude} m • ${concejo.region}</span>
            </div>
          </div>
          <button class="fav-modal-remove-btn" data-remove-id="${concejo.id}" title="Quitar de favoritos">🗑️ Quitar</button>
        </div>
      `;
    }).join('');

    const favModal = document.getElementById('favorites-modal');

    modalList.querySelectorAll('.fav-modal-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('fav-modal-remove-btn')) return;
        this.triggerHaptic();
        this.switchConcejo(item.dataset.id);
        if (favModal) favModal.style.display = 'none';
      });
    });

    modalList.querySelectorAll('.fav-modal-remove-btn').forEach(btnRemove => {
      btnRemove.addEventListener('click', (e) => {
        e.stopPropagation();
        this.triggerHaptic();
        this.prefs.favorites = toggleFavorite(btnRemove.dataset.removeId);
        this.updateFavButton();
        this.renderFavoritesMenu();
      });
    });
  }

  openModal(modal) {
    if (!modal) return;
    this.closeAllModals(false);
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    try {
      history.pushState({ modalOpen: true, modalId: modal.id }, '');
    } catch (e) { }
  }

  closeModal(modal) {
    if (!modal || modal.style.display === 'none') return;
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    if (modal.id === 'changelog-modal') {
      try {
        localStorage.setItem('meteoastur_changelog_seen', CURRENT_CHANGELOG_PROMPT_VERSION);
      } catch (e) { }
      if (this.prefs.autoLocation === null || this.prefs.autoLocation === undefined) {
        setTimeout(() => {
          this.promptAutoLocation();
        }, 400);
      }
    }
    if (history.state?.modalOpen) {
      try {
        history.back();
      } catch (e) { }
    }
  }

  openClimaModal() {
    const modal = document.getElementById('clima-modal');
    const body = document.getElementById('clima-modal-body');
    const subtitle = document.getElementById('clima-modal-subtitle');
    if (!modal || !body || !this.weatherData) return;

    this.triggerHaptic();
    const clima = getClimatologyContext(this.currentConcejo, this.weatherData.weather.current, this.weatherData.weather.daily);
    if (!clima) return;

    if (subtitle) {
      subtitle.textContent = `${this.currentConcejo.name} • Normales Oficiales AEMET (1991-2020)`;
    }
    body.innerHTML = renderClimatologyModalBody(clima);
    this.openModal(modal);
  }

  closeAllModals(cleanHistory = true) {
    const modals = document.querySelectorAll('.modal-overlay, #marine-beaches-modal, #surf-spots-modal, #hiking-routes-modal, #cycling-routes-modal, #tourism-plans-modal');
    let anyOpen = false;
    modals.forEach(m => {
      if (m.style.display === 'flex') {
        m.style.display = 'none';
        m.setAttribute('aria-hidden', 'true');
        anyOpen = true;
      }
    });
    if (cleanHistory && anyOpen && history.state?.modalOpen) {
      try {
        history.back();
      } catch (e) { }
    }
  }

  setupEventListeners() {
    // Sistema interactivo universal de ondas táctiles (Ripple Effect)
    document.addEventListener('pointerdown', (e) => {
      const targetBtn = e.target.closest('.btn-header, .section-nav-trigger, .model-nav-trigger, .search-trigger-card, .fav-trigger-card, .btn-close, .version-badge-footer, .nav-module-card, .model-module-card, .hourly-card, .daily-card-rich, .fav-modal-remove-btn');
      if (!targetBtn) return;

      const rect = targetBtn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.5;
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      const ripple = document.createElement('span');
      ripple.className = 'touch-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;

      targetBtn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });

    // Soporte para botón o gesto "Atrás" de Android / Navegador (incluyendo los 5 Bottom Sheets)
    window.addEventListener('popstate', (e) => {
      if (e.state?.modalOpen) return;
      const modals = document.querySelectorAll('.modal-overlay, #marine-beaches-modal, #surf-spots-modal, #hiking-routes-modal, #cycling-routes-modal, #tourism-plans-modal');
      modals.forEach(m => {
        if (m.style.display === 'flex') {
          m.style.display = 'none';
          m.setAttribute('aria-hidden', 'true');
          if (m.id === 'changelog-modal') {
            try {
              localStorage.setItem('meteoastur_changelog_seen', CURRENT_CHANGELOG_PROMPT_VERSION);
            } catch (err) { }
          }
        }
      });
    });

    // Barra interactiva de búsqueda rápida
    const searchTrigger = document.getElementById('main-search-trigger');
    if (searchTrigger) {
      searchTrigger.addEventListener('click', () => {
        if (this.openSearchModal) this.openSearchModal();
      });
      searchTrigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (this.openSearchModal) this.openSearchModal();
        }
      });
    }

    // Botón Favorito
    const favBtn = document.getElementById('btn-toggle-fav');
    if (favBtn) {
      favBtn.addEventListener('click', () => {
        this.triggerHaptic();
        this.prefs.favorites = toggleFavorite(this.currentConcejo.id);
        this.updateFavButton();
        this.renderFavoritesMenu();
      });
    }

    // Modal de Favoritos
    const favMenuBtn = document.getElementById('btn-favorites-menu');
    const favModal = document.getElementById('favorites-modal');
    const closeFavBtn = document.getElementById('btn-close-favorites');

    if (favMenuBtn && favModal) {
      favMenuBtn.addEventListener('click', () => {
        this.triggerHaptic();
        this.renderFavoritesMenu();
        this.openModal(favModal);
      });
    }

    if (closeFavBtn && favModal) {
      closeFavBtn.addEventListener('click', () => {
        this.closeModal(favModal);
      });
    }

    if (favModal) {
      favModal.addEventListener('click', (e) => {
        if (e.target === favModal) {
          this.closeModal(favModal);
        }
      });
    }

    // Botón GPS Ubicación
    const gpsBtn = document.getElementById('btn-gps');
    if (gpsBtn) {
      gpsBtn.addEventListener('click', () => {
        this.triggerHaptic();
        this.locateUser({ silent: false });
      });
    }

    // Botón Pantalla Completa / Ventana
    const fullscreenBtn = document.getElementById('btn-fullscreen');
    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', () => {
        this.toggleFullscreen();
      });
    }

    // Botón y Modal de Estampa Compartible ("MeteoAstur Instant")
    const shareCardBtn = document.getElementById('btn-share-card');
    const shareModal = document.getElementById('share-card-modal');
    const closeShareModalBtn = document.getElementById('btn-close-share-modal');

    const handleOpenShare = () => {
      this.triggerHaptic();
      if (this.currentConcejo && this.weatherData) {
        openShareModal(this.currentConcejo, this.weatherData, this.getEffectiveIconTheme());
      }
    };

    if (shareCardBtn) {
      shareCardBtn.addEventListener('click', handleOpenShare);
    }

    if (closeShareModalBtn && shareModal) {
      closeShareModalBtn.addEventListener('click', () => {
        this.closeModal(shareModal);
      });
    }

    if (shareModal) {
      shareModal.addEventListener('click', (e) => {
        if (e.target === shareModal) {
          this.closeModal(shareModal);
        }
      });
    }

    // Delegación de clic para botones de compartir (ej. en Hero Card)
    document.addEventListener('click', (e) => {
      const shareTrigger = e.target.closest('.btn-open-share-card');
      if (shareTrigger) {
        e.preventDefault();
        handleOpenShare();
      }
    });

    // Delegación de clic para botón de audio locución en Hero Card
    document.addEventListener('click', (e) => {
      const audioTrigger = e.target.closest('.btn-hero-audio');
      if (audioTrigger) {
        e.preventDefault();
        this.triggerHaptic();
        if (this.currentConcejo && this.weatherData) {
          toggleWeatherSpeech(this.currentConcejo, this.weatherData);
        }
      }
    });

    // Modal de Clima y Memoria Histórica Asturiana (Feedback Lendo v3.0.25.20)
    const climaModal = document.getElementById('clima-modal');
    const closeClimaModalBtn = document.getElementById('btn-close-clima-modal');

    if (closeClimaModalBtn && climaModal) {
      closeClimaModalBtn.addEventListener('click', () => {
        this.closeModal(climaModal);
      });
    }

    if (climaModal) {
      climaModal.addEventListener('click', (e) => {
        if (e.target === climaModal) {
          this.closeModal(climaModal);
        }
      });
    }

    document.addEventListener('click', (e) => {
      const climaTrigger = e.target.closest('.btn-open-clima-modal, .btn-open-clima-trigger');
      if (climaTrigger) {
        e.preventDefault();
        this.openClimaModal();
      }
    });

    // Modal de Atajos de Teclado
    const shortcutsBtn = document.getElementById('btn-shortcuts-help');
    const shortcutsModal = document.getElementById('shortcuts-modal');
    const closeModalBtn = document.getElementById('btn-close-modal');

    if (shortcutsBtn && shortcutsModal) {
      shortcutsBtn.addEventListener('click', () => {
        shortcutsModal.style.display = 'flex';
      });
    }

    if (closeModalBtn && shortcutsModal) {
      closeModalBtn.addEventListener('click', () => {
        shortcutsModal.style.display = 'none';
      });
    }

    if (shortcutsModal) {
      shortcutsModal.addEventListener('click', (e) => {
        if (e.target === shortcutsModal) {
          this.closeModal(shortcutsModal);
        }
      });
    }

    // Modal de Changelog / Versiones
    const versionBadge = document.getElementById('app-version-badge');
    const changelogModal = document.getElementById('changelog-modal');
    const closeChangelogBtn = document.getElementById('btn-close-changelog');

    if (versionBadge) {
      versionBadge.textContent = `v${CURRENT_APP_VERSION} 📊`;
    }

    if (versionBadge && changelogModal) {
      versionBadge.addEventListener('click', () => {
        this.triggerHaptic();
        this.openModal(changelogModal);
      });
    }

    if (closeChangelogBtn && changelogModal) {
      closeChangelogBtn.addEventListener('click', () => {
        this.closeModal(changelogModal);
      });
    }

    if (changelogModal) {
      changelogModal.addEventListener('click', (e) => {
        if (e.target === changelogModal) {
          this.closeModal(changelogModal);
        }
      });
    }

    // Desplegable de Fuentes y Aviso Legal en Footer (Ley 11 Ergonomía Móvil)
    const toggleLegalBtn = document.getElementById('btn-toggle-footer-legal');
    const legalPanel = document.getElementById('footer-sources-panel');
    if (toggleLegalBtn && legalPanel) {
      toggleLegalBtn.addEventListener('click', () => {
        this.triggerHaptic();
        const isHidden = legalPanel.style.display === 'none' || !legalPanel.style.display;
        legalPanel.style.display = isHidden ? 'block' : 'none';
        toggleLegalBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
      });
    }

    // Delegación global de botones de apertura de Webcams (playas y montaña)
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-open-webcams-beach, .btn-open-webcams-mountain');
      if (btn) {
        e.preventDefault();
        e.stopPropagation();
        const cat = btn.dataset.webcamCat || 'playas';
        if (this.openWebcamsModal) {
          this.openWebcamsModal(cat);
        }
      }
    });

    // Delegación global para acordeones exclusivos (soporte universal garantizado)
    document.addEventListener('toggle', (e) => {
      if (e.target && e.target.tagName === 'DETAILS' && e.target.hasAttribute('name') && e.target.open) {
        const groupName = e.target.getAttribute('name');
        const container = e.target.parentElement;
        if (container) {
          container.querySelectorAll(`details[name="${groupName}"][open]`).forEach(item => {
            if (item !== e.target) item.removeAttribute('open');
          });
        }
      }
    }, true);

    // Tabs de navegación
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.triggerHaptic();
        this.switchTab(btn.dataset.tab);
      });
    });

    // Conmutador de vista horaria (Tarjetas vs Curvas en Estación en Vivo)
    document.addEventListener('click', (e) => {
      const modeBtn = e.target.closest('.btn-hourly-mode');
      if (modeBtn) {
        e.preventDefault();
        this.triggerHaptic();
        const mode = modeBtn.dataset.mode;
        this.switchHourlyViewMode(mode);
      }
    });

    // Control animación radar
    const playBtn = document.getElementById('btn-radar-play');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        const isPlaying = playRadarAnimation();
        playBtn.innerHTML = isPlaying ? '⏸️ Pausar' : '▶️ Reproducir';
        playBtn.classList.toggle('active', isPlaying);
      });
    }

    // Control centrar mapa en Asturias
    const centerBtn = document.getElementById('btn-radar-center');
    if (centerBtn) {
      centerBtn.addEventListener('click', () => {
        resetMapCenter();
      });
    }

    // Control geolocalización GPS del usuario en radar (Leyes 0 y 11)
    const radarGpsBtn = document.getElementById('btn-radar-gps');
    if (radarGpsBtn && !radarGpsBtn._bound) {
      radarGpsBtn._bound = true;
      radarGpsBtn.addEventListener('click', () => {
        locateUserGps();
      });
    }

    // Control pantalla completa del radar (Leyes 11 y 14)
    const radarFullscreenBtn = document.getElementById('btn-radar-fullscreen');
    if (radarFullscreenBtn && !radarFullscreenBtn._bound) {
      radarFullscreenBtn._bound = true;
      radarFullscreenBtn.addEventListener('click', () => {
        toggleRadarFullscreen();
      });
    }

  }

  setupSplashScreen() {
    const splash = document.getElementById('app-splash-screen');
    if (!splash) return;

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      splash.classList.add('splash-exit');
      window.scrollTo(0, 0);
      setTimeout(() => {
        if (splash && splash.parentNode) {
          splash.remove();
        }
      }, 350);
    };

    // 1. Blindaje 'Tap to Skip' inmediato (< 150 ms)
    splash.addEventListener('click', dismiss);
    splash.addEventListener('touchstart', dismiss, { passive: true });
    window.addEventListener('keydown', dismiss, { once: true });

    // 2. Salida automática cinemática tras 1.800 ms (1,8 s para apreciar el escudo oficial sin prisas)
    setTimeout(dismiss, 1800);
  }

  setupEmergencyModal() {
    const modal = document.getElementById('emergency-alert-modal');
    const btnClose = document.getElementById('btn-close-emergency-modal');
    const btnDismiss = document.getElementById('btn-dismiss-emergency');

    const dismiss = () => {
      if (modal) modal.style.display = 'none';
      if (this.currentEmergencyAlert && this.currentEmergencyAlert.id) {
        try {
          sessionStorage.setItem('meteoastur_emergency_seen_' + this.currentEmergencyAlert.id, 'true');
        } catch (e) { }
      }
      this.hasActiveEmergencyAlert = false;
    };

    if (btnClose) btnClose.addEventListener('click', dismiss);
    if (btnDismiss) btnDismiss.addEventListener('click', dismiss);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) dismiss();
      });
    }
  }

  checkEmergencyRedAlerts(data, concejo) {
    if (!data || !concejo || typeof window === 'undefined') return;

    const urlParams = new URLSearchParams(window.location.search);
    const testMode = urlParams.get('test');

    let emergency = null;

    // 1. Detección por simulacro (Ley 12)
    if (testMode === 'emergencia_roja' || testMode === 'aemet_rojo') {
      emergency = {
        id: 'sim_emergencia_roja',
        title: '🚨 Aviso Rojo Oficial por Temporal Severo',
        location: `Concejo de ${concejo.name} y Comarca`,
        desc: `Simulacro Ley 12: Declarado Aviso Rojo por precipitaciones torrenciales extraordinarias (>120 mm) y rachas huracanadas superiores a 130 km/h en ${concejo.name}.`,
        advices: 'Peligro extremo para vidas y bienes. Evite salir al exterior y evite desplazamientos por carretera. Aléjese de cauces de ríos, ramblas, árboles grandes y cornisas. Siga las instrucciones oficiales del 112 y Protección Civil.',
        meta: [
          { label: 'Nivel', value: 'Rojo (Riesgo Extremo)' },
          { label: 'Vigencia', value: 'Inmediata' },
          { label: 'Protocolo', value: 'Simulacro Ley 12' }
        ]
      };
    } else if (testMode === 'sismo_severo' || testMode === 'sismo_mar') {
      emergency = {
        id: 'sim_sismo_severo',
        title: '🌍 Sismo Notable en la Zona Marítima Cantábrica',
        location: `Mar Cantábrico (~35 km de ${concejo.name})`,
        desc: `Simulacro Ley 12: Detectado movimiento sísmico de <strong>magnitud M 4.2</strong> en la plataforma marina frente a la costa asturiana. Sentido con claridad en poblaciones costeras.`,
        advices: 'Mantenga la calma. Aléjese de objetos pesados, estanterías y ventanas. No utilice ascensores. Si se encuentra cerca de la orilla del mar o escolleras, retírese a cotas altas de inmediato.',
        meta: [
          { label: 'Magnitud', value: 'M 4.2' },
          { label: 'Profundidad', value: '12 km' },
          { label: 'Fuente', value: 'Simulacro Ley 12' }
        ]
      };
    } else {
      // 2. Comprobación real de Avisos Oficiales AEMET
      try {
        const aemetStatus = evaluateWeatherAlerts(data, concejo);
        if (aemetStatus && aemetStatus.hasAlerts && aemetStatus.maxLevel === 'red') {
          const redAlert = (aemetStatus.alerts || []).find(a => a.level === 'red') || aemetStatus.alerts[0];
          emergency = {
            id: 'aemet_red_' + (redAlert.id || redAlert.type || 'alert'),
            title: redAlert.title || '🚨 Aviso Meteorológico Rojo Oficial',
            location: `Zona AEMET: ${aemetStatus.zone.name} • ${concejo.name}`,
            desc: redAlert.desc || 'Situación meteorológica de peligro extremo vigente en la zona.',
            advices: redAlert.recommendation || 'Extrema precaución. Evite desplazamientos innecesarios y siga las recomendaciones de los servicios de emergencia del 112 Asturias.',
            meta: [
              { label: 'Nivel', value: redAlert.levelName || 'Rojo (Riesgo Extremo)' },
              { label: 'Vigencia', value: redAlert.validity || 'Hoy' },
              { label: 'Probabilidad', value: redAlert.probability || 'Alta' }
            ]
          };
        }
      } catch (err) {
        console.warn('[MeteoAstur] Error evaluando alertas AEMET para modal:', err);
      }

      // 3. Comprobación real de Sismo Severo / Notable si no había aviso meteorológico rojo
      if (!emergency) {
        try {
          const seismic = getSeismicStatus(concejo);
          if (seismic && seismic.isActive && (seismic.level === 'severe' || seismic.magnitude >= 3.8)) {
            // Regla de Protección Civil (v2.2.34): El modal emergente de sismo solo salta en las 2 primeras horas (ventana crítica de shock y réplicas)
            const eventTimestamp = seismic.rawTime ? new Date(seismic.rawTime).getTime() : 0;
            const ageHours = eventTimestamp > 0 ? (Date.now() - eventTimestamp) / (3600 * 1000) : 0;
            const isWithinEmergencyWindow = seismic.isSimulation || (ageHours >= 0 && ageHours <= 2.0);

            if (isWithinEmergencyWindow) {
              emergency = {
                id: 'seismic_' + (seismic.rawTime || seismic.magnitude),
                title: '🌍 ' + (seismic.title ? seismic.title.replace(/^🌍\s*/, '') : 'Registro Sísmico Notable en la Zona'),
                location: `${seismic.place} (~${seismic.distanceKm} km de ${concejo.name})`,
                desc: seismic.description || `Sismo de magnitud M ${seismic.magnitude.toFixed(1)} registrado a ~${seismic.distanceKm} km.`,
                advices: 'Mantenga la calma. Inspeccione su vivienda ante posibles desperfectos. En caso de réplicas, protéjase bajo estructuras sólidas y aléjese de cornisas, fachadas o ventanas.',
                meta: [
                  { label: 'Magnitud', value: `M ${seismic.magnitude.toFixed(1)}` },
                  { label: 'Profundidad', value: `${seismic.depth} km` },
                  { label: 'Registro', value: seismic.timeLabel },
                  { label: 'Red', value: seismic.network || 'IGN / EMSC' }
                ]
              };
            }
          }
        } catch (err) {
          console.warn('[MeteoAstur] Error evaluando sismos para modal:', err);
        }
      }
    }

    if (emergency) {
      this.currentEmergencyAlert = emergency;
      this.hasActiveEmergencyAlert = true;

      // Cerrar changelog si estuviera abierto para no solapar
      const changelog = document.getElementById('changelog-modal');
      if (changelog) changelog.style.display = 'none';

      // Verificar si ya fue confirmado en esta sesión
      let seen = false;
      try {
        seen = sessionStorage.getItem('meteoastur_emergency_seen_' + emergency.id);
      } catch (e) { }

      if (!seen) {
        this.showEmergencyModal(emergency);
      }
    }
  }

  showEmergencyModal(emergency) {
    const modal = document.getElementById('emergency-alert-modal');
    const content = document.getElementById('emergency-modal-content');
    if (!modal || !content) return;

    content.innerHTML = `
      <h3 class="emergency-alert-title">${emergency.title}</h3>
      <div class="emergency-alert-location">📍 ${emergency.location}</div>
      <div class="emergency-alert-desc">${emergency.desc}</div>
      <div class="emergency-alert-advices">
        <strong>🛡️ Recomendaciones de Autoprotección:</strong><br>
        ${emergency.advices}
      </div>
      <div class="emergency-alert-meta">
        ${emergency.meta.map(m => `<span class="emergency-meta-pill"><strong>${m.label}:</strong> ${m.value}</span>`).join('')}
      </div>
    `;

    setTimeout(() => {
      modal.style.display = 'flex';
      const changelog = document.getElementById('changelog-modal');
      if (changelog) changelog.style.display = 'none';
    }, 850);
  }

  setupWelcomeVideoModal() {
    const modal = document.getElementById('welcome-video-modal');
    const coverView = document.getElementById('welcome-cover-view');
    const playerView = document.getElementById('welcome-player-view');
    const video = document.getElementById('welcome-promo-video');
    const btnClose = document.getElementById('btn-close-welcome-video');
    const btnPlay = document.getElementById('btn-play-welcome-video');
    const btnSkip = document.getElementById('btn-skip-welcome-video');
    const btnDone = document.getElementById('btn-done-welcome-video');
    const btnOpenFromSettings = document.getElementById('btn-open-welcome-video');
    const navModal = document.getElementById('nav-modal');

    if (!modal) return;

    const markWelcomeSeen = () => {
      try {
        localStorage.setItem('meteoastur_welcome_seen_v16', '1');
      } catch (e) { }
    };

    const closeWelcomeModal = () => {
      if (video) {
        try {
          video.pause();
          video.currentTime = 0;
        } catch (e) { }
      }
      markWelcomeSeen();
      modal.style.display = 'none';
    };

    const showPlayerAndPlay = () => {
      if (coverView) coverView.style.display = 'none';
      if (playerView) playerView.style.display = 'block';
      if (video) {
        video.removeAttribute('muted');
        video.muted = false;
        video.volume = 1.0;
        try { video.currentTime = 0; } catch (e) { }
        video.play().catch(() => { });
      }
    };

    this.openWelcomeVideoModal = (directPlay = false) => {
      modal.style.display = 'flex';
      if (directPlay) {
        showPlayerAndPlay();
      } else {
        if (coverView) coverView.style.display = 'block';
        if (playerView) playerView.style.display = 'none';
      }
    };

    if (btnPlay) btnPlay.addEventListener('click', showPlayerAndPlay);
    if (btnSkip) btnSkip.addEventListener('click', closeWelcomeModal);
    if (btnDone) btnDone.addEventListener('click', closeWelcomeModal);
    if (btnClose) btnClose.addEventListener('click', closeWelcomeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeWelcomeModal();
    });

    if (btnOpenFromSettings) {
      btnOpenFromSettings.addEventListener('click', () => {
        if (navModal) navModal.style.display = 'none';
        this.openWelcomeVideoModal(true);
      });
    }
  }

  checkWelcomeVideoAutoPrompt() {
    try {
      const params = new URLSearchParams(window.location.search);
      const forceTest = params.get('test_welcome') === '1';
      const appvParam = params.get('appv');
      const appvNum = appvParam !== null ? parseInt(appvParam, 10) : null;

      // En app Android v15 o inferior no disparar bienvenida automática
      if (!forceTest && appvNum !== null && !Number.isNaN(appvNum) && appvNum < 16) {
        return;
      }

      const alreadySeen = localStorage.getItem('meteoastur_welcome_seen_v16') === '1';
      if (!forceTest && alreadySeen) return;

      this._welcomeAutoPromptPending = true;
      setTimeout(() => {
        if (this.hasActiveEmergencyAlert) return;
        const emergencyModal = document.getElementById('emergency-alert-modal');
        if (emergencyModal && emergencyModal.style.display === 'flex') return;
        if (typeof this.openWelcomeVideoModal === 'function') {
          this.openWelcomeVideoModal(false);
        }
      }, 900);
    } catch (e) {
      console.warn('[MeteoAstur] Error al comprobar bienvenida v16:', e);
    }
  }

  checkChangelogAutoPrompt() {
    if (this._welcomeAutoPromptPending) return;
    const CURRENT_CHANGELOG_VERSION = CURRENT_CHANGELOG_PROMPT_VERSION;
    const STORAGE_KEY = 'meteoastur_changelog_seen';
    try {
      const lastSeen = localStorage.getItem(STORAGE_KEY);
      if (lastSeen !== CURRENT_CHANGELOG_VERSION) {
        const changelogModal = document.getElementById('changelog-modal');
        if (changelogModal) {
          setTimeout(() => {
            // Prioridad Absoluta de Protección Civil (v2.2.34): Si hay emergencia roja activa, no mostrar changelog
            if (this.hasActiveEmergencyAlert) return;
            const emergencyModal = document.getElementById('emergency-alert-modal');
            if (emergencyModal && emergencyModal.style.display === 'flex') return;

            // Mostrar modal directamente sin alterar historial en el arranque para evitar que popstate lo cierre
            changelogModal.style.display = 'flex';
          }, 800);
        }
      }
    } catch (e) {
      console.warn('[MeteoAstur] No se pudo verificar versión del changelog en almacenamiento local:', e);
    }
  }

  checkAutoLocationPrompt() {
    if (this.prefs.autoLocation !== null && this.prefs.autoLocation !== undefined) return;
    const STORAGE_KEY = 'meteoastur_changelog_seen';
    try {
      const lastSeen = localStorage.getItem(STORAGE_KEY);
      if (lastSeen !== CURRENT_CHANGELOG_PROMPT_VERSION) {
        // El changelog modal saltará primero; lo encadenamos al cerrarlo para no solapar modales
        return;
      }
    } catch (e) { }

    // Si ya vio el changelog o no saltó, mostrar prompt de auto-ubicación tras breve retardo
    setTimeout(() => {
      this.promptAutoLocation();
    }, 600);
  }

  promptAutoLocation() {
    const modal = document.getElementById('autolocation-modal');
    if (!modal || modal.style.display === 'flex') return;
    this.openModal(modal);
  }

  setupAutoLocationModal() {
    const modal = document.getElementById('autolocation-modal');
    const closeBtn = document.getElementById('btn-close-autolocation');
    const enableBtn = document.getElementById('btn-enable-autolocation');
    const disableBtn = document.getElementById('btn-disable-autolocation');

    if (!modal) return;

    if (enableBtn) {
      enableBtn.addEventListener('click', () => {
        this.triggerHaptic();
        this.prefs.autoLocation = true;
        savePreferences(this.prefs);
        this.updateGpsButtonDisplay();
        this.updateNavAutoLocationBadge();
        this.closeModal(modal);
        // Solicitar GPS de inmediato para situar al usuario
        this.locateUser({ silent: false });
      });
    }

    if (disableBtn) {
      disableBtn.addEventListener('click', () => {
        this.triggerHaptic();
        this.prefs.autoLocation = false;
        savePreferences(this.prefs);
        this.updateGpsButtonDisplay();
        this.updateNavAutoLocationBadge();
        this.closeModal(modal);
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (this.prefs.autoLocation === null || this.prefs.autoLocation === undefined) {
          this.prefs.autoLocation = false;
          savePreferences(this.prefs);
          this.updateGpsButtonDisplay();
          this.updateNavAutoLocationBadge();
        }
        this.closeModal(modal);
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        if (this.prefs.autoLocation === null || this.prefs.autoLocation === undefined) {
          this.prefs.autoLocation = false;
          savePreferences(this.prefs);
          this.updateGpsButtonDisplay();
          this.updateNavAutoLocationBadge();
        }
        this.closeModal(modal);
      }
    });
  }

  updateGpsButtonDisplay() {
    const gpsBtn = document.getElementById('btn-gps');
    const gpsLabel = document.getElementById('gps-btn-label');
    if (!gpsBtn) return;

    const isAuto = this.prefs.autoLocation === true;
    gpsBtn.classList.toggle('auto-active', isAuto);

    if (gpsLabel) {
      gpsLabel.textContent = isAuto ? 'Auto GPS' : 'GPS';
    }
    gpsBtn.title = isAuto
      ? 'Auto-Ubicación Activa: Detecta tu concejo en Asturias al abrir o reanudar. Toca para forzar GPS ahora.'
      : 'Localizar por GPS (Tecla G)';
  }

  updateNavAutoLocationBadge() {
    const textEl = document.getElementById('nav-autoloc-text');
    const iconEl = document.getElementById('nav-autoloc-icon');
    const isAuto = this.prefs.autoLocation === true;
    if (textEl) {
      textEl.innerHTML = `Auto-GPS: <strong>${isAuto ? 'Sí' : 'No'}</strong>`;
    }
    if (iconEl) {
      iconEl.textContent = isAuto ? '📍' : '📌';
    }
  }

  setupQuickSearch() {
    const openSearchBtn = document.getElementById('btn-open-search');
    const searchModal = document.getElementById('search-modal');
    const searchInput = document.getElementById('quick-search-input');
    const closeSearchBtn = document.getElementById('btn-close-search');
    const clearSearchBtn = document.getElementById('btn-clear-search');
    const resultsContainer = document.getElementById('search-results-container');

    if (!searchModal || !searchInput || !resultsContainer) return;

    const renderResults = (filterText = '') => {
      const normalize = (str) => String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const query = normalize(filterText);

      const matched = CONCEJOS_ASTURIAS.filter(c =>
        normalize(c.name).includes(query) ||
        normalize(c.region).includes(query) ||
        normalize(c.badge).includes(query) ||
        normalize(c.id).includes(query)
      );

      // Búsqueda inteligente en pueblos y parroquias estratégicas (v3.0.25.18)
      const matchedVillages = [];
      if (query.length >= 2) {
        Object.entries(SUB_LOCALIDADES).forEach(([cId, list]) => {
          const parentConcejo = getConcejoById(cId);
          if (!parentConcejo) return;
          list.forEach(village => {
            const vNameNorm = normalize(village.name);
            if (vNameNorm.includes(query)) {
              matchedVillages.push({
                village,
                concejo: parentConcejo
              });
            }
          });
        });
      }

      if (matched.length === 0 && matchedVillages.length === 0) {
        resultsContainer.innerHTML = `<div class="search-empty">No se encontraron concejos ni pueblos para "<strong>${filterText}</strong>"</div>`;
        return;
      }

      let html = '';

      if (matchedVillages.length > 0) {
        html += `
          <div class="search-section-header" style="padding: 6px 14px 4px; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--primary); letter-spacing: 0.05em;">
            Pueblos y Parroquias (${matchedVillages.length})
          </div>
        `;
        html += matchedVillages.map(({ village, concejo }) => {
          const isCurrent = concejo.id === this.currentConcejo.id && this.activeLocalidad?.name === village.name;
          const jsonVillage = JSON.stringify(village).replace(/'/g, '&#39;');
          return `
            <div class="search-item search-item-village ${isCurrent ? 'selected' : ''}" data-concejo-id="${concejo.id}" data-village='${jsonVillage}'>
              <div class="search-item-left">
                <span class="search-badge">📍</span>
                <div class="search-info">
                  <span class="search-name">${village.name}</span>
                  <span class="search-region">${village.altitude} m • Concejo de ${concejo.name.split('(')[0].trim()}</span>
                </div>
              </div>
              <div class="search-item-right">
                <span class="search-arrow">➔</span>
              </div>
            </div>
          `;
        }).join('');
      }

      if (matched.length > 0) {
        if (matchedVillages.length > 0) {
          html += `
            <div class="search-section-header" style="padding: 10px 14px 4px; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--text-dim); letter-spacing: 0.05em;">
              Concejos de Asturias (${matched.length})
            </div>
          `;
        }
        html += matched.map(c => {
          const isCurrent = c.id === this.currentConcejo.id && !this.activeLocalidad;
          const isFav = isFavorite(c.id);
          return `
            <div class="search-item ${isCurrent ? 'selected' : ''}" data-id="${c.id}">
              <div class="search-item-left">
                <span class="search-badge">${c.badge}</span>
                <div class="search-info">
                  <span class="search-name">${c.name}</span>
                  <span class="search-region">${c.altitude} m • ${c.region}</span>
                </div>
              </div>
              <div class="search-item-right">
                ${isFav ? '<span class="search-fav-star">⭐</span>' : ''}
                <span class="search-arrow">➔</span>
              </div>
            </div>
          `;
        }).join('');
      }

      resultsContainer.innerHTML = html;

      resultsContainer.querySelectorAll('.search-item').forEach(item => {
        item.addEventListener('click', () => {
          this.triggerHaptic();
          const concejoId = item.dataset.concejoId || item.dataset.id;
          let targetVillage = null;
          if (item.dataset.village) {
            try {
              targetVillage = JSON.parse(item.dataset.village);
            } catch (e) {
              console.warn('[Search] Error parseando datos de pueblo:', e);
            }
          }
          this.switchConcejo(concejoId, targetVillage);
          this.closeModal(searchModal);
        });
      });
    };

    const openSearch = () => {
      this.triggerHaptic();
      this.openModal(searchModal);
      searchInput.value = '';
      if (clearSearchBtn) clearSearchBtn.style.display = 'none';
      renderResults('');
      setTimeout(() => searchInput.focus(), 50);
    };

    if (openSearchBtn) {
      openSearchBtn.addEventListener('click', openSearch);
    }

    if (closeSearchBtn) {
      closeSearchBtn.addEventListener('click', () => {
        this.closeModal(searchModal);
      });
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearSearchBtn.style.display = 'none';
        renderResults('');
        searchInput.focus();
      });
    }

    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) {
        this.closeModal(searchModal);
      }
    });

    searchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      if (clearSearchBtn) clearSearchBtn.style.display = val ? 'block' : 'none';
      renderResults(val);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const firstItem = resultsContainer.querySelector('.search-item');
        if (firstItem) {
          firstItem.click();
        }
      }
    });

    this.openSearchModal = openSearch;
  }

  setupModelModal() {
    const triggerBtn = document.getElementById('btn-open-model-modal');
    const modal = document.getElementById('model-modal');
    const closeBtn = document.getElementById('btn-close-model');
    const grid = document.getElementById('model-modal-grid');

    if (!modal || !grid) return;

    const renderModelItems = () => {
      grid.innerHTML = WEATHER_MODELS.map(m => {
        const isActive = m.id === this.currentModel.id;
        return `
          <div class="model-module-card ${isActive ? 'active' : ''}" data-model-id="${m.id}">
            <div style="display: flex; gap: 14px; align-items: flex-start; width: 100%; min-width: 0;">
              <span style="font-size: 1.6rem; line-height: 1; flex-shrink: 0;">${m.flag}</span>
              <div style="display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0;">
                <div class="model-module-header-row">
                  <span class="model-module-name">${m.name}</span>
                  <span class="model-tag-pill">${m.resolution}</span>
                  ${m.tag ? `<span class="model-tag-pill" style="background: rgba(56, 189, 248, 0.2); color: #38bdf8; border-color: rgba(56, 189, 248, 0.4);">${m.tag}</span>` : ''}
                </div>
                <span class="model-module-agency">${m.agency}</span>
                ${m.runCadence ? `<span class="model-module-cadence">⏱️ ${m.runCadence}</span>` : ''}
                <span class="model-module-desc">${m.description}</span>
                <span class="model-module-ideal">🎯 ${m.bestFor}</span>
              </div>
            </div>
            ${isActive ? '<span class="model-module-check">✓</span>' : ''}
          </div>
        `;
      }).join('');

      grid.querySelectorAll('.model-module-card').forEach(card => {
        card.addEventListener('click', () => {
          this.triggerHaptic();
          this.switchModel(card.dataset.modelId);
          this.closeModal(modal);
        });
      });
    };

    if (triggerBtn) {
      triggerBtn.addEventListener('click', () => {
        this.triggerHaptic();
        renderModelItems();
        this.openModal(modal);
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.closeModal(modal);
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeModal(modal);
      }
    });
  }

  async switchModel(modelId) {
    const selected = getModelById(modelId);
    if (!selected) return;

    this.currentModel = selected;
    this.prefs.model = selected.id;
    savePreferences(this.prefs);

    this.updateModelTriggerDisplay();

    // Recargar datos meteorológicos inmediatamente con el nuevo modelo
    await this.loadWeather(this.currentConcejo.id);
    if (this.compareConcejoB) {
      this.loadCompareData(this.compareConcejoB.id);
    }
  }

  setupNavModal() {
    const triggerBtn = document.getElementById('btn-open-nav-modal');
    const modal = document.getElementById('nav-modal');
    const closeBtn = document.getElementById('btn-close-nav');

    if (!modal) return;

    const updateNavHeaderThemeBadge = () => {
      const badgeTheme = document.getElementById('badge-active-icon-theme');
      if (badgeTheme) {
        const theme = this.getEffectiveIconTheme();
        const themeNames = {
          classic: '📱 Emojis Clásicos',
          astur: '🎭 Emojis Emotivos',
          futuroClasico: '✨ Futuro Clásico',
          futuro: '✨ Futuro Clásico',
          tesla: '✨ Futuro Clásico',
          glass: '💎 Liquid Glass 3D',
          pixel: '👾 Pixel Art Retro',
          neon: '✨ Minimalista Neón',
          sketch: '✏️ Dibujo a Mano',
          halloween: '🎃 Especial Halloween',
          papanoel: '🎅 Especial Papá Noel',
          reyes: '👑 Especial Reyes Magos',
        };
        badgeTheme.textContent = themeNames[theme] || '📱 Emojis Clásicos';
      }
    };

    const toggleAutoLocBtn = document.getElementById('btn-toggle-autolocation-nav');
    if (toggleAutoLocBtn) {
      toggleAutoLocBtn.addEventListener('click', () => {
        this.triggerHaptic();
        this.prefs.autoLocation = !this.prefs.autoLocation;
        savePreferences(this.prefs);
        this.updateGpsButtonDisplay();
        this.updateNavAutoLocationBadge();
        if (this.prefs.autoLocation) {
          this.locateUser({ silent: false });
        }
      });
    }

    const forceUpdateBtn = document.getElementById('btn-force-update-nav');
    if (forceUpdateBtn) {
      forceUpdateBtn.addEventListener('click', async () => {
        this.triggerHaptic();
        const badge = document.getElementById('nav-update-badge');
        const icon = document.getElementById('nav-update-icon');
        if (badge) badge.textContent = '⏳ Purgando y descargando...';
        if (icon) icon.classList.add('nav-update-spinning');
        forceUpdateBtn.style.pointerEvents = 'none';
        forceUpdateBtn.style.opacity = '0.75';

        try {
          if ('caches' in window) {
            const cacheNames = await caches.keys();
            await Promise.all(cacheNames.map(name => caches.delete(name)));
          }
          if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            for (const r of regs) {
              await r.unregister();
            }
          }
        } catch (err) {
          console.warn('[Cache Purge] Error limpiando:', err);
        }

        // Timestamp anti-caché radical para destruir cualquier caché persistente de Chrome/Android
        setTimeout(() => {
          const cleanUrl = new URL(window.location.origin + window.location.pathname);
          cleanUrl.searchParams.set('v', Date.now().toString());
          window.location.replace(cleanUrl.toString());
        }, 350);
      });
    }

    if (triggerBtn) {
      triggerBtn.addEventListener('click', () => {
        this.triggerHaptic();
        updateNavHeaderThemeBadge();
        this.updateNavAutoLocationBadge();
        this.updateModelTriggerDisplay();
        this.openModal(modal);
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.closeModal(modal);
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeModal(modal);
      }
    });

    this.renderNavItems = () => {
      updateNavHeaderThemeBadge();
      this.updateNavAutoLocationBadge();
      this.updateModelTriggerDisplay();
    };
    this.updateNavHeaderThemeBadge = updateNavHeaderThemeBadge;
  }

  setupIconThemesModal() {
    const triggerBtn = document.getElementById('btn-open-icon-themes');
    const modal = document.getElementById('icon-themes-modal');
    const closeBtn = document.getElementById('btn-close-icon-themes');

    const previewComic = document.getElementById('preview-comic-icons');
    const previewFuturo = document.getElementById('preview-futuro-icons');
    const previewGlass = document.getElementById('preview-glass-icons');
    const previewPixel = document.getElementById('preview-pixel-icons');
    const previewNeon = document.getElementById('preview-neon-icons');
    const previewSketch = document.getElementById('preview-sketch-icons');
    const previewHalloween = document.getElementById('preview-halloween-icons');
    const previewPapaNoel = document.getElementById('preview-papanoel-icons');
    const previewReyes = document.getElementById('preview-reyes-icons');
    const btnToggleHalloween = document.getElementById('btn-toggle-halloween-test');

    if (!modal) return;

    // Renderizar miniaturas SVG dinámicas para cada colección (incluyendo los 4 escenarios de sol/nubes/resol)
    if (previewComic) {
      previewComic.innerHTML = `
        <span class="preview-svg" title="Soleado">${getAsturWeatherSvg('sun', 28)}</span>
        <span class="preview-svg" title="Mayormente soleado">${getAsturWeatherSvg('mostly-clear-day', 28)}</span>
        <span class="preview-svg" title="Nubes y claros">${getAsturWeatherSvg('partly-cloudy-day', 28)}</span>
        <span class="preview-svg" title="Resol / Sol tamizáu">${getAsturWeatherSvg('resol', 28)}</span>
        <span class="preview-svg" title="Nublado">${getAsturWeatherSvg('cloud', 28)}</span>
        <span class="preview-svg" title="Lluvia">${getAsturWeatherSvg('rain', 28)}</span>
      `;
    }

    if (previewFuturo) {
      previewFuturo.innerHTML = `
        <span class="preview-svg" title="Soleado">${getFuturoWeatherSvg('sun', 28)}</span>
        <span class="preview-svg" title="Mayormente soleado">${getFuturoWeatherSvg('mostly-clear-day', 28)}</span>
        <span class="preview-svg" title="Nubes y claros">${getFuturoWeatherSvg('partly-cloudy-day', 28)}</span>
        <span class="preview-svg" title="Resol / Sol tamizáu">${getFuturoWeatherSvg('resol', 28)}</span>
        <span class="preview-svg" title="Nublado">${getFuturoWeatherSvg('cloud', 28)}</span>
        <span class="preview-svg" title="Lluvia">${getFuturoWeatherSvg('rain', 28)}</span>
      `;
    }

    if (previewGlass) {
      previewGlass.innerHTML = `
        <span class="preview-svg" title="Soleado">${getGlassWeatherSvg('sun', 28)}</span>
        <span class="preview-svg" title="Mayormente soleado">${getGlassWeatherSvg('mostly-clear-day', 28)}</span>
        <span class="preview-svg" title="Nubes y claros">${getGlassWeatherSvg('partly-cloudy-day', 28)}</span>
        <span class="preview-svg" title="Resol / Sol tamizáu">${getGlassWeatherSvg('resol', 28)}</span>
        <span class="preview-svg" title="Nublado">${getGlassWeatherSvg('cloud', 28)}</span>
        <span class="preview-svg" title="Lluvia">${getGlassWeatherSvg('rain', 28)}</span>
      `;
    }

    if (previewPixel) {
      previewPixel.innerHTML = `
        <span class="preview-svg" title="Soleado">${getPixelWeatherSvg('sun', 28)}</span>
        <span class="preview-svg" title="Mayormente soleado">${getPixelWeatherSvg('mostly-clear-day', 28)}</span>
        <span class="preview-svg" title="Nubes y claros">${getPixelWeatherSvg('partly-cloudy-day', 28)}</span>
        <span class="preview-svg" title="Resol / Sol tamizáu">${getPixelWeatherSvg('resol', 28)}</span>
        <span class="preview-svg" title="Nublado">${getPixelWeatherSvg('cloud', 28)}</span>
        <span class="preview-svg" title="Lluvia">${getPixelWeatherSvg('rain', 28)}</span>
      `;
    }

    if (previewNeon) {
      previewNeon.innerHTML = `
        <span class="preview-svg" title="Soleado">${getNeonWeatherSvg('sun', 28)}</span>
        <span class="preview-svg" title="Mayormente soleado">${getNeonWeatherSvg('mostly-clear-day', 28)}</span>
        <span class="preview-svg" title="Nubes y claros">${getNeonWeatherSvg('partly-cloudy-day', 28)}</span>
        <span class="preview-svg" title="Resol / Sol tamizáu">${getNeonWeatherSvg('resol', 28)}</span>
        <span class="preview-svg" title="Nublado">${getNeonWeatherSvg('cloud', 28)}</span>
        <span class="preview-svg" title="Lluvia">${getNeonWeatherSvg('rain', 28)}</span>
      `;
    }

    if (previewSketch) {
      previewSketch.innerHTML = `
        <span class="preview-svg" title="Soleado">${getSketchWeatherSvg('sun', 28)}</span>
        <span class="preview-svg" title="Mayormente soleado">${getSketchWeatherSvg('mostly-clear-day', 28)}</span>
        <span class="preview-svg" title="Nubes y claros">${getSketchWeatherSvg('partly-cloudy-day', 28)}</span>
        <span class="preview-svg" title="Resol / Sol tamizáu">${getSketchWeatherSvg('resol', 28)}</span>
        <span class="preview-svg" title="Nublado">${getSketchWeatherSvg('cloud', 28)}</span>
        <span class="preview-svg" title="Lluvia">${getSketchWeatherSvg('rain', 28)}</span>
      `;
    }

    if (previewHalloween) {
      previewHalloween.innerHTML = `
        <span class="preview-svg" title="Sol Jack-o'-lantern">${getHalloweenWeatherSvg('sun', 28)}</span>
        <span class="preview-svg" title="Nubes con fantasma">${getHalloweenWeatherSvg('partly-cloudy-day', 28)}</span>
        <span class="preview-svg" title="Resol místico velado">${getHalloweenWeatherSvg('resol', 28)}</span>
        <span class="preview-svg" title="Niebla densa mojada con ectoplasma">${getHalloweenWeatherSvg('wet-fog', 28)}</span>
        <span class="preview-svg" title="Lluvia con araña">${getHalloweenWeatherSvg('rain', 28)}</span>
        <span class="preview-svg" title="Tormenta con castillo gótico">${getHalloweenWeatherSvg('storm', 28)}</span>
      `;
    }

    if (previewPapaNoel) {
      previewPapaNoel.innerHTML = `
        <span class="preview-svg" title="Sol Papá Noel">${getPapaNoelWeatherSvg('sun', 28)}</span>
        <span class="preview-svg" title="Luna Papá Noel">${getPapaNoelWeatherSvg('clear-night', 28)}</span>
        <span class="preview-svg" title="Nube Papá Noel">${getPapaNoelWeatherSvg('cloud', 28)}</span>
        <span class="preview-svg" title="Lluvia Santa">${getPapaNoelWeatherSvg('rain', 28)}</span>
        <span class="preview-svg" title="Nevada Santa">${getPapaNoelWeatherSvg('snow', 28)}</span>
        <span class="preview-svg" title="Tormenta Santa">${getPapaNoelWeatherSvg('storm', 28)}</span>
      `;
    }

    if (previewReyes) {
      previewReyes.innerHTML = `
        <span class="preview-svg" title="Los Tres Reyes Magos">${getReyesWeatherSvg('sun', 28)}</span>
        <span class="preview-svg" title="Noche de Reyes">${getReyesWeatherSvg('clear-night', 28)}</span>
        <span class="preview-svg" title="Nube Real y Tres Cofres">${getReyesWeatherSvg('cloud', 28)}</span>
        <span class="preview-svg" title="Lluvia Cabalgata">${getReyesWeatherSvg('rain', 28)}</span>
        <span class="preview-svg" title="Nevada Real">${getReyesWeatherSvg('snow', 28)}</span>
        <span class="preview-svg" title="Tormenta Reyes">${getReyesWeatherSvg('storm', 28)}</span>
      `;
    }

    const updateActiveThemeCards = () => {
      const currentTheme = this.getEffectiveIconTheme();
      modal.querySelectorAll('.icon-theme-card').forEach(card => {
        const theme = card.dataset.theme;
        card.classList.toggle('active', theme === currentTheme);
      });
      const cardHalloween = document.getElementById('theme-card-halloween');
      if (cardHalloween) {
        const now = new Date();
        const isHalloweenDate = (now.getMonth() === 9 && now.getDate() === 31) || (now.getMonth() === 10 && now.getDate() === 1);
        const urlParams = new URLSearchParams(window.location.search);
        const isTestUrl = urlParams.get('test') === 'halloween';
        const isUnpixelated = isHalloweenDate || isTestUrl || this.previewHalloweenMode;
        cardHalloween.classList.toggle('unpixelated', isUnpixelated);
      }
      const cardPapaNoel = document.getElementById('theme-card-papanoel');
      if (cardPapaNoel) {
        const now = new Date();
        const isPapaNoelDate = (now.getMonth() === 11 && (now.getDate() === 24 || now.getDate() === 25));
        const urlParams = new URLSearchParams(window.location.search);
        const isTestUrl = urlParams.get('test') === 'papanoel' || urlParams.get('test') === 'navidad';
        const isUnpixelated = isPapaNoelDate || isTestUrl || this.previewPapaNoelMode;
        cardPapaNoel.classList.toggle('unpixelated', isUnpixelated);
      }

      const cardReyes = document.getElementById('theme-card-reyes');
      if (cardReyes) {
        const now = new Date();
        const isReyesDate = (now.getMonth() === 0 && (now.getDate() === 5 || now.getDate() === 6));
        const urlParams = new URLSearchParams(window.location.search);
        const isTestUrl = urlParams.get('test') === 'reyes';
        const isUnpixelated = isReyesDate || isTestUrl || this.previewReyesMode;
        cardReyes.classList.toggle('unpixelated', isUnpixelated);
      }
      if (btnToggleHalloween) {
        if (this.previewHalloweenMode) {
          btnToggleHalloween.textContent = '🎃 Quitar prueba';
          btnToggleHalloween.classList.add('active-preview');
        } else {
          btnToggleHalloween.textContent = '🧪 Probar ahora';
          btnToggleHalloween.classList.remove('active-preview');
        }
      }

      if (this.updateNavHeaderThemeBadge) this.updateNavHeaderThemeBadge();
    };




    const selectTheme = (themeId) => {
      this.triggerHaptic();
      try {
        localStorage.setItem('meteoastur_explicit_theme', 'true');
        const now = new Date();
        const isHalloweenDate = (now.getMonth() === 9 && now.getDate() === 31) || (now.getMonth() === 10 && now.getDate() === 1);
        if (isHalloweenDate && themeId !== 'halloween') {
          // El usuario ha elegido explícitamente otro tema durante los días de Halloween
          localStorage.setItem('meteoastur_halloween_optout_' + now.getFullYear(), 'true');
        } else if (themeId === 'halloween') {
          localStorage.removeItem('meteoastur_halloween_optout_' + now.getFullYear());
        }
        const isPapaNoelDate = (now.getMonth() === 11 && (now.getDate() === 24 || now.getDate() === 25));
        if (isPapaNoelDate && themeId !== 'papanoel') {
          localStorage.setItem('meteoastur_papanoel_optout_' + now.getFullYear(), 'true');
        } else if (themeId === 'papanoel') {
          localStorage.removeItem('meteoastur_papanoel_optout_' + now.getFullYear());
        }

        const isReyesDate = (now.getMonth() === 0 && (now.getDate() === 5 || now.getDate() === 6));
        if (isReyesDate && themeId !== 'reyes') {
          localStorage.setItem('meteoastur_reyes_optout_' + now.getFullYear(), 'true');
        } else if (themeId === 'reyes') {
          localStorage.removeItem('meteoastur_reyes_optout_' + now.getFullYear());
        }
      } catch (e) { }
      this.prefs.iconTheme = themeId;
      savePreferences(this.prefs);
      updateActiveThemeCards();
      this.renderAllComponents();
      this.closeModal(modal);
    };

    modal.querySelectorAll('.icon-theme-card').forEach(card => {
      card.addEventListener('click', () => {
        const theme = card.dataset.theme;
        if (theme === 'halloween') {
          const now = new Date();
          const isHalloweenDate = (now.getMonth() === 9 && now.getDate() === 31) || (now.getMonth() === 10 && now.getDate() === 1);
          const urlParams = new URLSearchParams(window.location.search);
          const isTestUrl = urlParams.get('test') === 'halloween';
          if (isHalloweenDate || isTestUrl || this.previewHalloweenMode) {
            selectTheme('halloween');
          } else {
            this.triggerHaptic();
            this.showToast('🕵️‍♂️ Colección clasificada bajo secreto de sumario. ¡Se revelará y activará el 31 de Octubre!');
          }
          return;
        }
        if (theme === 'papanoel') {
          const now = new Date();
          const isPapaNoelDate = (now.getMonth() === 11 && (now.getDate() === 24 || now.getDate() === 25));
          const urlParams = new URLSearchParams(window.location.search);
          const isTestUrl = urlParams.get('test') === 'papanoel' || urlParams.get('test') === 'navidad';
          if (isPapaNoelDate || isTestUrl || this.previewPapaNoelMode) {
            selectTheme('papanoel');
          } else {
            this.triggerHaptic();
            this.showToast('🕵️‍♂️ Colección clasificada bajo secreto de sumario. ¡Se revelará y activará en Nochebuena (24 de Diciembre)!');
          }
          return;
        }

        if (theme === 'reyes') {
          const now = new Date();
          const isReyesDate = (now.getMonth() === 0 && (now.getDate() === 5 || now.getDate() === 6));
          const urlParams = new URLSearchParams(window.location.search);
          const isTestUrl = urlParams.get('test') === 'reyes';
          if (isReyesDate || isTestUrl || this.previewReyesMode) {
            selectTheme('reyes');
          } else {
            this.triggerHaptic();
            this.showToast('🕵️‍♂️ Colección clasificada bajo secreto de sumario. ¡Se revelará y activará en la Noche de Reyes (5 y 6 de Enero)!');
          }
          return;
        }
        if (theme) {
          selectTheme(theme);
        }
      });
    });

    const openThemesModal = () => {
      this.triggerHaptic();
      updateActiveThemeCards();
      this.openModal(modal);
    };

    if (triggerBtn) {
      triggerBtn.addEventListener('click', openThemesModal);
    }

    // Atajo ergonómico directo: pulsar el icono del tiempo en la Hero Card de En Vivo
    document.addEventListener('click', (e) => {
      const heroIconTrigger = e.target.closest('.hero-icon-block, .btn-open-icon-themes-trigger');
      if (heroIconTrigger) {
        e.preventDefault();
        openThemesModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.hero-icon-block, .btn-open-icon-themes-trigger')) {
        e.preventDefault();
        openThemesModal();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.closeModal(modal);
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeModal(modal);
      }
    });

    updateActiveThemeCards();
  }

  getEffectiveIconTheme() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('test') === 'papanoel' || urlParams.get('test') === 'navidad') return 'papanoel';
    if (urlParams.get('test') === 'reyes' || this.previewReyesMode) return 'reyes';
    if (urlParams.get('test') === 'halloween' || this.previewHalloweenMode) return 'halloween';
    const now = new Date();
    // Samhain / Noche de Difuntos: 31 de Octubre (mes 9) y 1 de Noviembre (mes 10)
    const isHalloween = (now.getMonth() === 9 && now.getDate() === 31) || (now.getMonth() === 10 && now.getDate() === 1);
    if (isHalloween) {
      const isOptOut = localStorage.getItem('meteoastur_halloween_optout_' + now.getFullYear()) === 'true';
      if (!isOptOut) {
        return 'halloween';
      }
    }
    // Especial Papá Noel (24 y 25 de Diciembre: Nochebuena y Navidad)
    const isPapaNoel = (now.getMonth() === 11 && (now.getDate() === 24 || now.getDate() === 25));
    if (isPapaNoel) {
      const isOptOut = localStorage.getItem('meteoastur_papanoel_optout_' + now.getFullYear()) === 'true';
      if (!isOptOut && (!this.prefs.iconTheme || this.prefs.iconTheme === 'papanoel' || localStorage.getItem('meteoastur_explicit_theme') !== 'true')) {
        return 'papanoel';
      }
    }

    // Especial Reyes Magos (5 y 6 de Enero: Víspera/Cabalgata y Día de Reyes)
    const isReyes = (now.getMonth() === 0 && (now.getDate() === 5 || now.getDate() === 6));
    if (isReyes) {
      const isOptOut = localStorage.getItem('meteoastur_reyes_optout_' + now.getFullYear()) === 'true';
      if (!isOptOut && (!this.prefs.iconTheme || this.prefs.iconTheme === 'reyes' || localStorage.getItem('meteoastur_explicit_theme') !== 'true')) {
        return 'reyes';
      }
    }
    return this.prefs.iconTheme || 'astur';
  }

  showToast(message, duration = 3200) {
    let toast = document.getElementById('meteo-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'meteo-toast';
      toast.style.cssText = `
        position: fixed;
        bottom: 84px;
        left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: rgba(15, 23, 42, 0.95);
        color: #fff;
        padding: 11px 20px;
        border-radius: 9999px;
        font-size: 0.88rem;
        font-weight: 600;
        box-shadow: 0 10px 25px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.18);
        z-index: 99999;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.25s ease, transform 0.25s ease;
        max-width: 90vw;
        text-align: center;
        backdrop-filter: blur(8px);
      `;
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });
    if (this._toastTimeout) clearTimeout(this._toastTimeout);
    this._toastTimeout = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
    }, duration);
  }

  setupExplainModal() {
    const modal = document.getElementById('explain-modal');
    const closeBtn = document.getElementById('btn-close-explain');
    const titleEl = document.getElementById('explain-modal-title');
    const subtitleEl = document.getElementById('explain-modal-subtitle');
    const contentEl = document.getElementById('explain-modal-content');

    if (!modal) return;

    // Delegación global de evento para cualquier botón didáctico en la app
    document.addEventListener('click', (e) => {
      // 1. Fichas de Planes Turísticos y Ocio Climático (Módulo 10)
      const tourismBtn = e.target.closest('.btn-explain-tourism, [data-explain-tourism]');
      if (tourismBtn) {
        this.triggerHaptic();
        const planId = tourismBtn.dataset.explainTourism;
        const planTopic = getTourismPlanExplanation(planId);
        if (planTopic) {
          if (titleEl) titleEl.innerHTML = `${planTopic.icon} ${planTopic.title}`;
          if (subtitleEl) subtitleEl.textContent = planTopic.subtitle;
          if (contentEl) {
            contentEl.innerHTML = `
              <div class="explain-content-wrapper">
                <div class="explain-top-badge-row">
                  <span class="explain-icon-large">${planTopic.icon}</span>
                  <div class="explain-badge-tag">${planTopic.badge}</div>
                </div>
                <div class="explain-sections-list">
                  ${planTopic.sections.map(sec => `
                    <div class="explain-card-block">
                      <h4 class="explain-block-title">${sec.icon} ${sec.heading}</h4>
                      <div class="explain-block-text">${sec.text}</div>
                      ${sec.actionButtons && sec.actionButtons.length > 0 ? `
                        <div class="explain-actions-row">
                          ${sec.actionButtons.map(act => `
                            <a href="${act.url}" target="_blank" rel="noopener noreferrer" class="btn-explain-action">
                              ${act.label}
                            </a>
                          `).join('')}
                        </div>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>
                <div class="explain-footer-note">
                  🗺️ <em>MeteoAstur Lode • Guía didáctica de turismo y clima en Asturias</em>
                </div>
              </div>
            `;
          }
          this.openModal(modal);
          return;
        }
      }

      // 1b. Fichas Técnicas y Didácticas de Rutas & Senderismo
      const routeBtn = e.target.closest('.btn-explain-route, [data-explain-route]');
      if (routeBtn) {
        this.triggerHaptic();
        const routeId = routeBtn.dataset.explainRoute;
        const routeTopic = getRouteExplanation(routeId);
        if (routeTopic) {
          if (titleEl) titleEl.innerHTML = `${routeTopic.icon} ${routeTopic.title}`;
          if (subtitleEl) subtitleEl.textContent = routeTopic.subtitle;
          if (contentEl) {
            contentEl.innerHTML = `
              <div class="explain-content-wrapper">
                <div class="explain-top-badge-row">
                  <span class="explain-icon-large">${routeTopic.icon}</span>
                  <div class="explain-badge-tag">${routeTopic.badge}</div>
                </div>
                <div class="explain-sections-list">
                  ${routeTopic.sections.map(sec => `
                    <div class="explain-card-block">
                      <h4 class="explain-block-title">${sec.icon} ${sec.heading}</h4>
                      <div class="explain-block-text">${sec.text}</div>
                      ${sec.actionButtons && sec.actionButtons.length > 0 ? `
                        <div class="explain-actions-row">
                          ${sec.actionButtons.map(act => `
                            <a href="${act.url}" target="_blank" rel="noopener noreferrer" class="btn-explain-action">
                              ${act.label}
                            </a>
                          `).join('')}
                        </div>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>
                <div class="explain-footer-note">
                  🥾 <em>MeteoAstur Lode • Catálogo Oficial de Sendas de Asturias y Seguridad en Montaña</em>
                </div>
              </div>
            `;
          }
          this.openModal(modal);
          return;
        }
      }

      // 1b-2. Fichas Técnicas y Consejos de Ciclismo en Ruta
      const cyclingBtn = e.target.closest('.btn-explain-cycling, [data-explain-cycling]');
      if (cyclingBtn) {
        this.triggerHaptic();
        const routeId = cyclingBtn.dataset.explainCycling;
        const cyclingTopic = getCyclingRouteExplanation(routeId);
        if (cyclingTopic) {
          if (titleEl) titleEl.innerHTML = `${cyclingTopic.icon} ${cyclingTopic.title}`;
          if (subtitleEl) subtitleEl.textContent = cyclingTopic.subtitle;
          if (contentEl) {
            contentEl.innerHTML = `
              <div class="explain-content-wrapper">
                <div class="explain-top-badge-row">
                  <span class="explain-icon-large">${cyclingTopic.icon}</span>
                  <div class="explain-badge-tag">${cyclingTopic.badge}</div>
                </div>
                <div class="explain-sections-list">
                  ${cyclingTopic.sections.map(sec => `
                    <div class="explain-card-block">
                      <h4 class="explain-block-title">${sec.icon} ${sec.heading}</h4>
                      <div class="explain-block-text">${sec.text}</div>
                      ${sec.actionButtons && sec.actionButtons.length > 0 ? `
                        <div class="explain-actions-row">
                          ${sec.actionButtons.map(act => `
                            <a href="${act.url}" target="_blank" rel="noopener noreferrer" class="btn-explain-action">
                              ${act.label}
                            </a>
                          `).join('')}
                        </div>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>
                <div class="explain-footer-note">
                  🚴 <em>MeteoAstur Lode • Catálogo Oficial de Rutas Ciclistas Circulares y Seguridad Vial</em>
                </div>
              </div>
            `;
          }
          this.openModal(modal);
          return;
        }
      }

      // 1c. Fichas Didácticas de Folixas y Fiestas Locales Asturianas
      const folixaBtn = e.target.closest('.btn-explain-folixa, [data-explain-folixa]');
      if (folixaBtn) {
        this.triggerHaptic();
        const folixaStatus = checkConcejoFolixa(this.currentConcejo);
        const f = folixaStatus ? folixaStatus.festivo : null;
        if (f) {
          if (titleEl) titleEl.innerHTML = `${f.icon || '🎉'} ${f.name}`;
          if (subtitleEl) subtitleEl.textContent = `${this.currentConcejo.name} • ${f.tag || 'Fiesta Patronal'}`;
          if (contentEl) {
            const sections = f.sections && f.sections.length > 0 ? f.sections : [
              { icon: '📜', heading: 'Tradición e Historia', text: f.tradition || 'Celebración popular asturiana de honda raigambre.' },
              { icon: '🥘', heading: 'Gastronomía de Prao', text: f.gastronomy || 'Platos típicos asturianos y sidra natural.' },
              { icon: '🎪', heading: 'Plan Fiestero & Clima', text: f.tipClima || 'Disfruta de la verbena y actividades al aire libre.' }
            ];

            contentEl.innerHTML = `
              <div class="explain-content-wrapper">
                <div class="explain-top-badge-row">
                  <span class="explain-icon-large">${f.icon || '🎉'}</span>
                  <div class="explain-badge-tag">${f.tag || 'Fiesta Patronal'}</div>
                </div>
                <div class="explain-sections-list">
                  ${sections.map(sec => `
                    <div class="explain-card-block">
                      <h4 class="explain-block-title">${sec.icon} ${sec.heading}</h4>
                      <div class="explain-block-text">${sec.text}</div>
                    </div>
                  `).join('')}
                </div>
                <div class="explain-footer-note">
                  🎉 <em>MeteoAstur Lode • Calendario de Folixas y Fiestas de los 78 Concejos de Asturias</em>
                </div>
              </div>
            `;
          }
          this.openModal(modal);
          return;
        }
      }

      // Salvaguarda: ignorar si el botón está destinado al Diccionario de Fenómenos o accesos especiales (radar, seísmos)
      if (e.target.closest('.btn-open-phenomena, .link-open-phenomena, [data-phenomenon], .btn-radar-shortcut, .btn-seismic-shortcut')) return;

      // 2. Sensores y Explicaciones Meteorológicas Estándar
      const btn = e.target.closest('.btn-explain-sensor, .btn-explain-sensor-compact, .btn-explain-clima, .climatology-badge, [data-explain]');
      if (!btn) return;

      this.triggerHaptic();
      const topicKey = btn.dataset.explain || 'barometer';
      const topic = WEATHER_EXPLANATIONS[topicKey] || WEATHER_EXPLANATIONS.barometer;

      if (titleEl) titleEl.innerHTML = `💡 ${topic.title}`;
      if (subtitleEl) subtitleEl.textContent = topic.subtitle;
      if (contentEl) contentEl.innerHTML = getExplanationHtml(topicKey);

      this.openModal(modal);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.closeModal(modal);
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeModal(modal);
      }
    });

    // Enlace directo desde las explicaciones hacia el Diccionario de Fenómenos
    document.addEventListener('click', (e) => {
      const link = e.target.closest('.link-open-phenomena');
      if (!link) return;
      e.preventDefault();
      e.stopPropagation();
      const targetId = link.dataset.phenomenon || null;
      if (this.openPhenomenaModal) {
        this.openPhenomenaModal(targetId);
      }
    });

    // Acceso directo al Radar Cantábrico desde el banner de tormenta
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-radar-shortcut');
      if (!btn) return;
      e.preventDefault();
      this.triggerHaptic();
      this.switchTab('radar');
    });

    // Delegación global para interruptor deslizante segmentado de previsión de surf (Horario 3h vs Extendido 7 Días)
    document.addEventListener('click', (e) => {
      const switchOption = e.target.closest('.surf-switch-option');
      if (!switchOption) return;

      this.triggerHaptic();
      const targetTab = switchOption.dataset.surfTab;
      const segmentedSwitch = document.getElementById('surf-segmented-switch');
      if (segmentedSwitch) {
        segmentedSwitch.dataset.active = targetTab;
      }

      document.querySelectorAll('.surf-switch-option').forEach(b => b.classList.remove('active'));
      switchOption.classList.add('active');

      const timelineView = document.getElementById('surf-timeline-view');
      const dailyView = document.getElementById('surf-daily-view');
      if (timelineView && dailyView) {
        if (targetTab === 'daily') {
          timelineView.style.display = 'none';
          dailyView.style.display = 'block';
        } else {
          timelineView.style.display = 'block';
          dailyView.style.display = 'none';
        }
        const carousel = document.getElementById('surf-cards-carousel');
        if (carousel) {
          const slide2 = carousel.querySelector('.surf-carousel-slide[data-slide-index="2"]');
          if (slide2) {
            const h = (slide2.firstElementChild || slide2).offsetHeight;
            if (h > 0) carousel.style.height = (h + 8) + 'px';
          }
        }
      }
    });

    // Delegación global para interruptor deslizante de Playas y Mareas (Curva 72h vs Marea Semanal 7 Días)
    document.addEventListener('click', (e) => {
      const switchOption = e.target.closest('.tide-switch-option');
      if (!switchOption) return;

      this.triggerHaptic();
      const targetTab = switchOption.dataset.tideTab;
      const segmentedSwitch = document.getElementById('tide-segmented-switch');
      if (segmentedSwitch) {
        segmentedSwitch.dataset.active = targetTab;
      }

      document.querySelectorAll('.tide-switch-option').forEach(b => b.classList.remove('active'));
      switchOption.classList.add('active');

      const curveView = document.getElementById('tide-curve-view');
      const weeklyView = document.getElementById('tide-weekly-view');
      if (curveView && weeklyView) {
        if (targetTab === 'weekly') {
          curveView.style.display = 'none';
          weeklyView.style.display = 'block';
        } else {
          curveView.style.display = 'block';
          weeklyView.style.display = 'none';
          scrollTideChartToNow();
          this.bindCarouselDots('weekly-tides-carousel', 'weekly-tides-dots', '.tide-day-card');
          this.bindCarouselDots('tide-today-carousel', 'tide-today-dots', '.tide-mini-pill');
        }
      }
    });

    // Delegación global para acordeón exclusivo de playas, spots de surf, rutas y astronomía (autocierre de persianas previas)
    document.addEventListener('toggle', (e) => {
      const details = e.target.closest('.beach-accordion-card, .route-accordion-card, .astro-accordion-card');
      if (!details || !details.open) return;

      const container = details.closest('.beaches-grid, .surf-spots-grid, .routes-accordion-container, .astronomy-events-grid') || details.parentElement;
      if (!container) return;

      container.querySelectorAll('.beach-accordion-card[open], .route-accordion-card[open], .astro-accordion-card[open]').forEach(other => {
        if (other !== details) {
          other.open = false;
        }
      });
    }, true);

    // Delegación global para interruptor deslizante de Cordillera (Estaciones & Esquí vs Puertos & Carreteras)
    document.addEventListener('click', (e) => {
      const switchOption = e.target.closest('.mountain-switch-option');
      if (!switchOption) return;

      this.triggerHaptic();
      const targetTab = switchOption.dataset.mountainTab;
      this.selectedMountainTab = targetTab === 'passes' ? 'passes' : 'ski';
      const segmentedSwitch = document.getElementById('mountain-segmented-switch');
      if (segmentedSwitch) {
        segmentedSwitch.dataset.active = targetTab;
      }

      document.querySelectorAll('.mountain-switch-option').forEach(b => b.classList.remove('active'));
      switchOption.classList.add('active');

      const skiView = document.getElementById('mountain-ski-view');
      const passesView = document.getElementById('mountain-passes-view');
      if (skiView && passesView) {
        if (targetTab === 'passes') {
          skiView.style.display = 'none';
          passesView.style.display = 'block';
        } else {
          skiView.style.display = 'block';
          passesView.style.display = 'none';
        }
      }
    });

    // Delegación global para selector de Estaciones de Esquí (Pills/Chips)
    document.addEventListener('click', (e) => {
      const resortPill = e.target.closest('.resort-select-pill');
      if (!resortPill) return;

      this.triggerHaptic();
      const resortId = resortPill.dataset.resortId;
      this.selectedMountainResortId = resortId;

      document.querySelectorAll('.resort-select-pill').forEach(b => b.classList.remove('active'));
      resortPill.classList.add('active');

      if (this.mountainResortsWeather && this.weatherData && this.currentConcejo) {
        const mountainContainer = document.getElementById('panel-mountain');
        if (mountainContainer) {
          mountainContainer.innerHTML = renderMountainCard(
            this.weatherData,
            this.currentConcejo,
            this.getEffectiveIconTheme(),
            this.mountainResortsWeather,
            this.selectedMountainResortId,
            this.selectedMountainTab
          );
          this.initSkiCotasCarousels();
          return;
        }
      }

      document.querySelectorAll('.resort-forecast-card').forEach(card => {
        const isMatch = card.id === `resort-panel-${resortId}`;
        card.style.display = isMatch ? 'flex' : 'none';
        if (isMatch) {
          card.classList.add('active');
          const c = card.querySelector('.ski-7days-carousel');
          if (c) void c.offsetWidth;
          const cotaC = card.querySelector('.ski-cotas-carousel');
          if (cotaC) void cotaC.offsetWidth;
        } else {
          card.classList.remove('active');
        }
      });
    });

    // Delegación global para filtro rápido de Puertos de Montaña por sector (v3.0.25)
    document.addEventListener('click', (e) => {
      const passPill = e.target.closest('.pass-sector-filter-pill');
      if (!passPill) return;

      this.triggerHaptic();
      const sector = passPill.dataset.passSector || 'all';
      document.querySelectorAll('.pass-sector-filter-pill').forEach(b => {
        const isAct = b === passPill;
        b.classList.toggle('active', isAct);
        b.style.background = isAct ? 'rgba(56, 189, 248, 0.22)' : 'rgba(15, 23, 42, 0.72)';
        b.style.borderColor = isAct ? 'rgba(56, 189, 248, 0.65)' : 'rgba(148, 163, 184, 0.25)';
        b.style.color = isAct ? '#38bdf8' : '#cbd5e1';
        b.style.boxShadow = isAct ? '0 0 12px rgba(56, 189, 248, 0.25)' : 'none';
      });

      document.querySelectorAll('#mountain-passes-view [data-sector-group]').forEach(block => {
        if (sector === 'all' || block.dataset.sectorGroup === sector) {
          block.style.display = 'block';
        } else {
          block.style.display = 'none';
        }
      });
    });
  }

  setupPhenomenaModal() {
    const modal = document.getElementById('phenomena-modal');
    const closeBtn = document.getElementById('btn-close-phenomena');
    const listContainer = document.getElementById('phenomena-list-container');
    const triggerInNav = document.getElementById('btn-open-phenomena');
    const triggerInRadar = document.getElementById('btn-radar-phenomena');

    if (!modal || !listContainer) return;

    let expandedId = null;

    // Renderizado directo de las tarjetas con acordeón interactivo
    const renderList = () => {
      listContainer.innerHTML = WEATHER_PHENOMENA.map(p => {
        const isExpanded = p.id === expandedId;
        return `
          <div class="phenomena-card ${isExpanded ? 'expanded' : ''}" id="phenomenon-card-${p.id}" data-id="${p.id}">
            <div class="phenomena-header">
              <div class="phenomena-header-left">
                <span class="phenomena-icon">${p.icon}</span>
                <div class="phenomena-header-info">
                  <div class="phenomena-title-row">
                    <h4 class="phenomena-title">${p.title}</h4>
                    <span class="phenomena-tag">${p.tag}</span>
                  </div>
                  <p class="phenomena-summary">${p.summary}</p>
                </div>
              </div>
              <span class="phenomena-chevron">▶</span>
            </div>
            <div class="phenomena-details">
              <div class="phenomena-section-box">
                <h5 class="phenomena-section-title">💡 ¿Qué es exactamente?</h5>
                <div class="phenomena-section-body">${p.whatIs}</div>
              </div>
              <div class="phenomena-section-box">
                <h5 class="phenomena-section-title">⚙️ ¿Cómo se forma?</h5>
                <div class="phenomena-section-body">${p.howItForms}</div>
              </div>
              <div class="phenomena-section-box">
                <h5 class="phenomena-section-title">🏔️ ¿Qué tiempo deja en Asturias?</h5>
                <div class="phenomena-section-body">${p.asturiasEffect}</div>
              </div>
              <div class="phenomena-section-box">
                <h5 class="phenomena-section-title">🔍 Astucia y Curiosidad</h5>
                <div class="phenomena-section-body">${p.curiosity}</div>
              </div>
            </div>
          </div>
        `;
      }).join('');

      // Delegación de eventos para acordeón al hacer clic en el encabezado
      listContainer.querySelectorAll('.phenomena-header').forEach(header => {
        header.addEventListener('click', () => {
          this.triggerHaptic();
          const card = header.closest('.phenomena-card');
          const id = card.dataset.id;
          expandedId = expandedId === id ? null : id;
          renderList();
          if (expandedId) {
            const el = document.getElementById(`phenomenon-card-${expandedId}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });
      });
    };

    // Función de apertura unificada (puede abrir con un fenómeno preseleccionado)
    const openPhenomena = (targetId = null) => {
      this.triggerHaptic();
      expandedId = targetId || null; // Todas cerradas por defecto salvo que se pase una específica
      renderList();
      this.openModal(modal);
      if (expandedId) {
        setTimeout(() => {
          const el = document.getElementById(`phenomenon-card-${expandedId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 120);
      }
    };

    this.openPhenomenaModal = openPhenomena;

    if (triggerInNav) {
      triggerInNav.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openPhenomena();
      });
    }

    if (triggerInRadar) {
      triggerInRadar.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openPhenomena();
      });
    }

    // Delegación global para botones con .btn-open-phenomena o .link-open-phenomena
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-open-phenomena, .link-open-phenomena, [data-phenomenon]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const id = btn.dataset.phenomenon || null;
      openPhenomena(id);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.closeModal(modal);
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeModal(modal);
      }
    });

    renderList();
  }

  setupWebcamsModal() {
    const modal = document.getElementById('webcams-modal');
    const closeBtn = document.getElementById('btn-close-webcams');
    const listContainer = document.getElementById('webcams-list-container');
    const searchInput = document.getElementById('webcam-search-input');
    const clearSearchBtn = document.getElementById('btn-clear-webcam-search');
    const switchContainer = document.getElementById('webcams-switch');
    const triggerInNav = document.getElementById('btn-open-webcams');
    const triggerHeader = document.getElementById('btn-open-webcams-header');

    if (!modal || !listContainer) return;

    let activeCategory = 'playas';
    let searchQuery = '';

    const normalize = (str) => String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

    const renderList = () => {
      const q = normalize(searchQuery);
      const filtered = WEBCAMS_ASTURIAS.filter(w => {
        const matchesCategory = q.length > 0 ? true : w.category === activeCategory;
        const matchesQuery = !q || (
          normalize(w.name).includes(q) ||
          normalize(w.concejo).includes(q) ||
          normalize(w.location).includes(q) ||
          normalize(w.desc).includes(q) ||
          normalize(w.type).includes(q)
        );
        return matchesCategory && matchesQuery;
      });

      if (filtered.length === 0) {
        listContainer.innerHTML = `
          <div class="search-empty" style="text-align: center; padding: 24px; color: #94a3b8;">
            <span style="font-size: 2rem; display: block; margin-bottom: 6px;">📹</span>
            No se encontraron cámaras para "<strong>${searchQuery}</strong>"
          </div>
        `;
        return;
      }

      listContainer.innerHTML = filtered.map(w => `
        <div class="webcam-card-item">
          <div class="webcam-card-left">
            <span class="webcam-card-icon">${w.icon}</span>
            <div class="webcam-card-info">
              <div class="webcam-card-title-row">
                <span class="webcam-card-name">${w.name}</span>
                <span class="webcam-badge-tag">${w.type}</span>
              </div>
              <div class="webcam-card-meta">${w.location} • <em>${w.desc}</em></div>
              <div class="webcam-card-source">Fuente: <strong>${w.provider}</strong></div>
            </div>
          </div>
          <a href="${w.url}" target="_blank" rel="noopener noreferrer" class="webcam-card-action-btn" title="Ver cámara en directo de ${w.name}">
            <span>Ver Cámara</span>
            <span style="font-size: 0.95rem;">↗</span>
          </a>
        </div>
      `).join('');
    };

    renderList();

    // Conmutador segmentado de categoría (Playas vs Montaña)
    if (switchContainer) {
      switchContainer.querySelectorAll('.webcam-switch-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          this.triggerHaptic();
          switchContainer.querySelectorAll('.webcam-switch-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeCategory = btn.dataset.category;
          switchContainer.dataset.active = activeCategory;
          renderList();
        });
      });
    }

    // Buscador interactivo
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        if (clearSearchBtn) clearSearchBtn.style.display = searchQuery ? 'block' : 'none';
        renderList();
      });
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        renderList();
      });
    }

    // Función de apertura con categoría opcional
    this.openWebcamsModal = (category = null) => {
      this.triggerHaptic();
      if (category) {
        activeCategory = category;
        if (switchContainer) {
          switchContainer.querySelectorAll('.webcam-switch-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.category === category);
          });
          switchContainer.dataset.active = category;
        }
      }
      this.openModal(modal);
      renderList();
    };

    if (triggerInNav) {
      triggerInNav.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.openWebcamsModal();
      });
    }

    if (triggerHeader) {
      triggerHeader.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.openWebcamsModal();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.closeModal(modal));
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeModal(modal);
    });
  }

  switchTab(targetTab, direction = null) {
    if (targetTab === 'charts') {
      this.switchTab('live');
      this.switchHourlyViewMode('chart');
      setTimeout(() => {
        const el = document.getElementById('live-hourly-container');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return;
    }

    const tabList = APP_MODULES.map(m => m.id);
    const oldIndex = tabList.indexOf(this.activeTab);
    const newIndex = tabList.indexOf(targetTab);
    const mod = APP_MODULES.find(m => m.id === targetTab) || APP_MODULES[0];

    // Determinar dirección del deslizamiento lateral
    let animClass = 'slide-from-right';
    if (direction === 'backward' || (direction === null && newIndex < oldIndex && newIndex !== -1)) {
      animClass = 'slide-from-left';
    }

    // Sincronizar resaltado y auto-centrado de la barra horizontal rápida de pestañas
    const chipsContainer = document.getElementById('module-chips-scroll');
    document.querySelectorAll('.module-chip').forEach(chip => {
      const isMatch = chip.dataset.tab === targetTab;
      chip.classList.toggle('active', isMatch);
      if (isMatch && chipsContainer) {
        try {
          const chipLeft = chip.offsetLeft;
          const chipWidth = chip.offsetWidth;
          const containerWidth = chipsContainer.offsetWidth;
          chipsContainer.scrollTo({
            left: chipLeft - (containerWidth / 2) + (chipWidth / 2),
            behavior: 'smooth'
          });
        } catch (e) { }
      }
    });

    // Actualizar paneles de contenido con animación de deslizamiento
    document.querySelectorAll('.tab-panel').forEach(p => {
      const isTarget = p.id === 'panel-' + targetTab;
      p.classList.remove('active', 'slide-from-right', 'slide-from-left');
      if (isTarget) {
        p.classList.add('active', animClass);
      }
    });

    this.activeTab = targetTab;
    window.location.hash = targetTab;

    // Reseteo cenital universal (Doctrina de Ergonomía Móvil): Cada pestaña arranca limpia arriba del todo (top: 0, left: 0)
    window.scrollTo({ left: 0, top: 0, behavior: 'instant' });

    if (targetTab === 'radar') {
      setTimeout(() => resizeMap(), 50);
      setTimeout(() => resizeMap(), 280);
      this.ensureRadarRainData();
    }

    if (targetTab === 'live') {
      try {
        // Restaurar modo Tarjetas por defecto y resetear carruseles a su inicio (Feedback Lendo v3.0.38.6)
        this.switchHourlyViewMode('cards');
        const hourlyScroll = document.getElementById('hourly-cards-view');
        if (hourlyScroll) hourlyScroll.scrollLeft = 0;
        const hourlyDaysBar = document.getElementById('hourly-days-bar');
        if (hourlyDaysBar) {
          const dayPills = hourlyDaysBar.querySelectorAll('.hourly-day-pill');
          dayPills.forEach((p, i) => {
            p.classList.toggle('active', i === 0);
            p.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
          });
        }
        const sensorsCarousel = document.getElementById('sensors-carousel');
        if (sensorsCarousel) sensorsCarousel.scrollLeft = 0;
        const heroWidgets = document.getElementById('hero-widgets-carousel');
        if (heroWidgets) {
          heroWidgets.scrollLeft = 0;
          const heroPills = document.querySelectorAll('#hero-widgets-pills-bar .hero-widget-pill');
          heroPills.forEach((p, i) => {
            p.classList.toggle('active', i === 0);
            p.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
          });
        }
      } catch (e) { }
    }

    if (targetTab === 'marine') {
      scrollTideChartToNow();
      // Auto-reinicio de carruseles de mareas al día actual (Feedback Lendo v3.0.38.7)
      try {
        const weeklyTides = document.getElementById('weekly-tides-carousel');
        if (weeklyTides) weeklyTides.scrollLeft = 0;
        const tideToday = document.getElementById('tide-today-carousel');
        if (tideToday) tideToday.scrollLeft = 0;
      } catch (e) { }
    }

    if (targetTab === 'forecast') {
      // Auto-reinicio de carrusel de previsión 10 días a hoy (Feedback Lendo v3.0.38.7)
      try {
        const forecastCarousel = document.getElementById('forecast-10d-carousel');
        if (forecastCarousel) forecastCarousel.scrollLeft = 0;
      } catch (e) { }
    }

    if (targetTab === 'astronomy') {
      renderAstronomyView('panel-astronomy', 'all', this.weatherData, this.currentConcejo);
      // Auto-reinicio de carrusel interactivo del cosmos al slide inicial (Feedback Lendo v3.0.38.7)
      try {
        const cosmosCarousel = document.getElementById('cosmos-widgets-carousel');
        if (cosmosCarousel) cosmosCarousel.scrollLeft = 0;
      } catch (e) { }
    }

    if (targetTab === 'tourism' && this.weatherData && this.currentConcejo) {
      const tourismContainer = document.getElementById('panel-tourism');
      if (tourismContainer && !tourismContainer.innerHTML.trim()) {
        tourismContainer.innerHTML = renderTourismCard(this.weatherData, this.currentConcejo, this.selectedTourismPlanId, this.selectedTourismDay);
        this.initTourismCardEvents();
      }
    }

    if (targetTab === 'mountain') {
      this.loadMountainResortsWeather();
      const wakeCarousels = () => {
        const carousels = document.querySelectorAll('.ski-7days-carousel, .ski-cotas-carousel');
        carousels.forEach(c => {
          void c.offsetWidth;
          c.scrollLeft = 0;
        });
      };
      setTimeout(wakeCarousels, 50);
      setTimeout(wakeCarousels, 400);
    }

    if (targetTab === 'surf') {
      const wakeSurfCarousels = () => {
        const sc = document.getElementById('surf-cards-carousel');
        if (sc) {
          void sc.offsetWidth;
          sc.scrollLeft = 0;
        }
        // Auto-reinicio de píldoras activas de Surf al primer slide (Calificación)
        const surfPills = document.querySelectorAll('#surf-nav-toolbar .surf-nav-pill');
        surfPills.forEach((p, i) => p.classList.toggle('active', i === 0));
        // Reset de carruseles horarios de surf
        const surfTimeline = document.getElementById('surf-timeline-carousel');
        if (surfTimeline) surfTimeline.scrollLeft = 0;
        const surfDaily = document.getElementById('surf-daily-carousel');
        if (surfDaily) surfDaily.scrollLeft = 0;
      };
      setTimeout(wakeSurfCarousels, 50);
      setTimeout(wakeSurfCarousels, 400);
    }

    // Limpieza de clases de animación tras el deslizamiento para restaurar el renderizado 2D nativo
    setTimeout(() => {
      document.querySelectorAll('.tab-panel').forEach(p => {
        p.classList.remove('slide-from-right', 'slide-from-left');
      });
      document.querySelectorAll('.ski-7days-carousel').forEach(c => {
        void c.offsetWidth;
      });
    }, 380);

    const navModal = document.getElementById('nav-modal');
    if (navModal && navModal.style.display === 'flex') {
      navModal.style.display = 'none';
    }
  }

  syncVisibleHourlyChart() {
    if (this.hourlyViewMode !== 'chart') return;
    if (!this.weatherData || !this.weatherData.weather || !this.weatherData.weather.hourly) return;

    const chartView = document.getElementById('hourly-chart-view');
    if (!chartView || chartView.offsetParent === null) return;

    renderWeatherChart('meteo-chart-canvas', this.weatherData.weather.hourly, null, this.getEffectiveIconTheme());
  }

  switchHourlyViewMode(mode) {
    const cardsView = document.getElementById('hourly-cards-view');
    const daysBar = document.getElementById('hourly-days-bar');
    const chartView = document.getElementById('hourly-chart-view');
    const btnCards = document.getElementById('btn-mode-cards');
    const btnChart = document.getElementById('btn-mode-chart');
    const isChart = mode === 'chart';

    if (btnCards) {
      btnCards.classList.toggle('active', !isChart);
      btnCards.setAttribute('aria-selected', !isChart ? 'true' : 'false');
    }
    if (btnChart) {
      btnChart.classList.toggle('active', isChart);
      btnChart.setAttribute('aria-selected', isChart ? 'true' : 'false');
    }
    if (cardsView) cardsView.style.display = isChart ? 'none' : 'flex';
    if (daysBar) daysBar.style.display = isChart ? 'none' : 'flex';
    if (chartView) chartView.style.display = isChart ? 'block' : 'none';

    this.hourlyViewMode = mode;
    window.__meteoasturHourlyViewMode = mode;

    if (isChart && this.weatherData && this.weatherData.weather && this.weatherData.weather.hourly) {
      setTimeout(() => {
        renderWeatherChart('meteo-chart-canvas', this.weatherData.weather.hourly, 24, this.getEffectiveIconTheme());
      }, 40);
    }
  }

  setupPwaInstall() {
    const installBtn = document.getElementById('btn-install-app');
    if (!installBtn) return;

    installBtn.style.display = 'inline-flex';

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      installBtn.style.display = 'inline-flex';
    });

    installBtn.addEventListener('click', async () => {
      this.triggerHaptic();

      if (this.deferredInstallPrompt) {
        this.deferredInstallPrompt.prompt();
        const choiceResult = await this.deferredInstallPrompt.userChoice;
        if (choiceResult.outcome === 'accepted') {
          console.log('[PWA] Instalación aceptada');
          installBtn.style.display = 'none';
        }
        this.deferredInstallPrompt = null;
      } else {
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        if (isIOS) {
          alert('📱 Para instalar en tu iPhone/iPad:\n\n1. Pulsa el botón "Compartir" de Safari (el icono de cuadrado con flecha hacia arriba).\n2. Selecciona "Añadir a pantalla de inicio".');
        } else {
          alert('📱 Para instalar en tu teléfono Android:\n\n1. Pulsa en los 3 puntos de Chrome (⋮) en la esquina superior derecha.\n2. Toca en "Instalar aplicación" (o "Añadir a pantalla de inicio").\n3. ¡Listo! Se creará el acceso directo como una app independiente.');
        }
      }
    });

    window.addEventListener('appinstalled', () => {
      installBtn.style.display = 'none';
      console.log('[PWA] MeteoAstur Lode instalada con éxito.');
    });
  }

  setupKeyboardShortcuts() {
    const tabList = APP_MODULES.map(m => m.id);

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      const key = e.key.toLowerCase();

      if (e.key >= '1' && e.key <= '9') {
        const index = parseInt(e.key, 10) - 1;
        if (tabList[index]) {
          this.switchTab(tabList[index]);
        }
      } else if (e.key === '0') {
        if (tabList[9]) {
          this.switchTab(tabList[9]);
        }
      } else if (key === 'r') {
        this.loadWeather(this.currentConcejo.id);
      } else if (key === 'f') {
        this.prefs.favorites = toggleFavorite(this.currentConcejo.id);
        this.updateFavButton();
        this.renderFavoritePills();
      } else if (key === 'g') {
        this.locateUser({ silent: false });
      } else if (key === 's' || key === '/') {
        e.preventDefault();
        if (this.openSearchModal) this.openSearchModal();
      } else if (key === 'k') {
        this.toggleFullscreen();
      } else if (e.key === 'Escape') {
        const shortcutsModal = document.getElementById('shortcuts-modal');
        if (shortcutsModal) shortcutsModal.style.display = 'none';
        const changelogModal = document.getElementById('changelog-modal');
        if (changelogModal) changelogModal.style.display = 'none';
        const searchModal = document.getElementById('search-modal');
        if (searchModal) searchModal.style.display = 'none';
        const favModal = document.getElementById('favorites-modal');
        if (favModal) favModal.style.display = 'none';
        const modelModal = document.getElementById('model-modal');
        if (modelModal) modelModal.style.display = 'none';
        const navModal = document.getElementById('nav-modal');
        if (navModal) navModal.style.display = 'none';
        const iconThemesModal = document.getElementById('icon-themes-modal');
        if (iconThemesModal) iconThemesModal.style.display = 'none';
        const explainModal = document.getElementById('explain-modal');
        if (explainModal) explainModal.style.display = 'none';
        const webcamsModal = document.getElementById('webcams-modal');
        if (webcamsModal) webcamsModal.style.display = 'none';
        const phenomenaModal = document.getElementById('phenomena-modal');
        if (phenomenaModal) phenomenaModal.style.display = 'none';
        this.closeAllModals(true);
      }
    });
  }

  setupSwipeNavigation() {
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;

    let mouseStartX = 0;
    let mouseStartY = 0;
    let mouseStartTime = 0;
    let isMouseDown = false;

    const tabList = APP_MODULES.map(m => m.id);

    const isInteractiveZone = (target) => {
      if (!target) return false;
      return target.closest(
        '.hero-widgets-carousel-wrap, .hero-widgets-carousel, .hero-widget-slide, .hero-widgets-pills-bar, .hero-widget-pill, .hero-widgets-dots, .clima-accordion-card, .clima-compact-summary, .mini-thermal-widget, ' +
        '.cosmos-widgets-carousel-wrap, .cosmos-widgets-carousel, .cosmos-widget-slide, .cosmos-widgets-dots, .cosmos-subcard, ' +
        '.astro-year-selector-wrap, .astro-year-pills, .astro-year-pill, .astro-visibility-toolbar, .astro-visibility-toggle, .astro-vis-btn, .astro-year-highlight-card, ' +
        '.sensors-carousel-section, .sensors-nav-toolbar, .sensor-nav-pill, .sensors-carousel, .sensor-card, .sensors-dots-indicator, .carousel-dots-indicator, .sensor-dot, ' +
        '.hourly-scroll-container, .live-hourly-block, .hourly-card, .hourly-day-divider, .hourly-days-bar, .hourly-day-pill, ' +
        '.chart-scroll-viewport, #chart-canvas-wrapper, #meteo-chart-canvas, ' +
        '.chart-smart-digest, .digest-chip, ' +
        '.ski-cotas-carousel-wrapper, .ski-cotas-carousel, .ski-cota-slide, .ski-cotas-pills-bar, .ski-cota-tab-pill, ' +
        '.ski-7days-carousel, .ski-day-card, .passes-sector-filter-bar, .pass-sector-filter-pill, ' +
        '.tide-scroll-viewport, .tide-svg-chart, ' +
        '.weekly-tides-grid, .weekly-tides-card, .tide-day-card, .tide-today-minimal-grid, .tide-mini-pill, ' +
        '.daily-cards-container, .daily-card-rich, .forecast-scroll-hint, ' +
        '.surf-carousel-wrap, .surf-cards-carousel, .surf-carousel-slide, .surf-nav-toolbar, .surf-nav-pill, ' +
        '.surf-timeline-grid, .surf-slot-card, .surf-timeline-scroll-hint, .surf-daily-cards-grid, .surf-daily-card, .surf-dayparts-list, .surf-daily-scroll-hint, ' +
        '.surf-spot-selector-wrap, .surf-spot-trigger, .surf-spots-modal-backdrop, .surf-spots-modal-sheet, .surf-spot-item-card, .surf-beach-spot-card, ' +
        '.beach-selector-wrap, .beach-trigger-btn, .marine-beach-spot-card, .marine-beach-item-card, ' +
        '.routes-modal-backdrop, .routes-modal-sheet, .routes-item-card, .route-daylight-graph-wrap, .cycling-modal-backdrop, .cycling-modal-sheet, .cycling-route-item, .tourism-modal-backdrop, .tourism-modal-sheet, .tourism-item-card, ' +
        '.module-chips-nav, .module-chips-scroll, .module-chip, ' +
        '.favorites-pills, .view-tabs, ' +
        '.beach-controls-toolbar, .beach-filter-dropdown-wrapper, ' +
        '#map-container, .leaflet-container, ' +
        '.modal-overlay, .modal-card, ' +
        'input, textarea, select, button, a'
      );
    };

    // 1. GESTOS TÁCTILES MÓVILES NATIVOS (Smartphone / Tablet)
    document.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      if (isInteractiveZone(e.target)) {
        touchStartX = 0;
        touchStartY = 0;
        return;
      }

      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartTime = Date.now();
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      if (touchStartX === 0 && touchStartY === 0) return;
      if (e.changedTouches.length !== 1) return;
      if (isInteractiveZone(e.target)) {
        touchStartX = 0;
        touchStartY = 0;
        return;
      }

      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const duration = Date.now() - touchStartTime;

      const diffX = touchEndX - touchStartX;
      const diffY = touchEndY - touchStartY;

      touchStartX = 0;
      touchStartY = 0;

      // Criterios de swipe móvil limpio:
      // - Duración < 600ms
      // - Desplazamiento horizontal mínimo de 45px
      // - Trayectoria predominantemente horizontal (diffX > diffY * 1.6)
      if (duration < 600 && Math.abs(diffX) >= 45 && Math.abs(diffX) > Math.abs(diffY) * 1.6) {
        const currentIndex = tabList.indexOf(this.activeTab);
        if (currentIndex === -1) return;

        if (diffX < 0) {
          // Deslizar hacia la izquierda -> Avanza al siguiente módulo (entra desde la derecha)
          if (currentIndex < tabList.length - 1) {
            this.triggerHaptic();
            this.switchTab(tabList[currentIndex + 1], 'forward');
          }
        } else {
          // Deslizar hacia la derecha -> Vuelve al módulo anterior (entra desde la izquierda)
          if (currentIndex > 0) {
            this.triggerHaptic();
            this.switchTab(tabList[currentIndex - 1], 'backward');
          }
        }
      }
    }, { passive: true });

    // 2. SOPORTE DE ARRASTRE CON RATÓN (PC / Escritorio)
    document.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (isInteractiveZone(e.target)) return;

      mouseStartX = e.clientX;
      mouseStartY = e.clientY;
      mouseStartTime = Date.now();
      isMouseDown = true;
    });

    document.addEventListener('mouseup', (e) => {
      if (!isMouseDown) return;
      isMouseDown = false;
      if (isInteractiveZone(e.target)) return;

      const diffX = e.clientX - mouseStartX;
      const diffY = e.clientY - mouseStartY;
      const duration = Date.now() - mouseStartTime;

      if (duration < 600 && Math.abs(diffX) >= 60 && Math.abs(diffX) > Math.abs(diffY) * 1.6) {
        const currentIndex = tabList.indexOf(this.activeTab);
        if (currentIndex === -1) return;

        if (diffX < 0) {
          if (currentIndex < tabList.length - 1) {
            this.triggerHaptic();
            this.switchTab(tabList[currentIndex + 1], 'forward');
          }
        } else {
          if (currentIndex > 0) {
            this.triggerHaptic();
            this.switchTab(tabList[currentIndex - 1], 'backward');
          }
        }
      }
    });
  }

  setupLiveClock() {
    const clockEl = document.getElementById('live-clock');
    if (!clockEl) return;

    this.updateClock = () => {
      if (!navigator.onLine) {
        const syncDate = this.lastSyncTime || (this.weatherData?.timestamp ? new Date(this.weatherData.timestamp) : null);
        const syncStr = syncDate ? syncDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : '--:--';
        clockEl.textContent = '❄️ ' + syncStr;
        clockEl.classList.add('offline');
        clockEl.title = `Modo Offline: Previsión guardada a las ${syncStr}`;
      } else {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        clockEl.textContent = '🕒 ' + timeStr;
        clockEl.classList.remove('offline');
        clockEl.title = 'Hora y fecha en tiempo real';
      }
    };

    this.updateClock();
    setInterval(() => {
      if (navigator.onLine) {
        this.updateClock();
      }
    }, 1000);
  }

  setupNetworkMonitor() {
    const statusEl = document.getElementById('network-status');
    if (!statusEl) return;

    const updateStatus = () => {
      if (navigator.onLine) {
        statusEl.className = 'network-badge online';
        statusEl.textContent = '🟢 Online';
        this.triggerHaptic();
        if (this.currentConcejo) {
          this.loadWeather(this.currentConcejo.id);
        }
      } else {
        statusEl.className = 'network-badge offline';
        statusEl.textContent = '🔴 Offline';
        this.triggerHaptic();
      }
      if (this.updateClock) {
        this.updateClock();
      }
    };

    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    updateStatus();
  }

  setupHapticFeedback() {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    let lastVibeMs = 0;
    const selector = 'button, [role="button"], .tab-btn, .module-chip, .hourly-day-pill, .pill-btn, .action-btn, .hero-widget-pill, summary';

    const pulse = (ms, minGapMs) => {
      const now = Date.now();
      if (now - lastVibeMs < minGapMs) return;
      lastVibeMs = now;
      try {
        navigator.vibrate(ms);
      } catch (_) { }
    };

    // Disparo inmediato en pointerdown (capture: true) para evitar bloqueos por stopPropagation o re-renders
    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      const target = e.target && e.target.closest ? e.target.closest(selector) : null;
      if (!target || target.disabled) return;
      pulse(24, 45);
    }, { capture: true, passive: true });

    // Efecto «rueda de reloj» en carruseles horizontales (16 ms cada ~90 px, también durante la inercia)
    const carouselStepMap = new WeakMap();
    document.addEventListener('scroll', (e) => {
      const el = e.target;
      if (!el || el.nodeType !== 1) return;
      if (el.scrollWidth <= el.clientWidth + 24) return;
      const step = Math.floor(el.scrollLeft / 90);
      const prevStep = carouselStepMap.get(el);
      if (prevStep === undefined) {
        carouselStepMap.set(el, step);
        return;
      }
      if (step !== prevStep) {
        carouselStepMap.set(el, step);
        pulse(16, 80);
      }
    }, { capture: true, passive: true });
  }

  setupFullscreen() {
    const updateBtn = () => {
      const btn = document.getElementById('btn-fullscreen');
      if (!btn) return;
      const isFull = !!(document.fullscreenElement || document.webkitFullscreenElement);
      btn.innerHTML = isFull ? '🗗 Ventana' : '🖥️ Completa';
      btn.title = isFull ? 'Volver a Modo Ventana (Tecla K / Esc)' : 'Ver en Pantalla Completa (Tecla K / F11)';
    };

    document.addEventListener('fullscreenchange', updateBtn);
    document.addEventListener('webkitfullscreenchange', updateBtn);
    updateBtn();
  }

  toggleFullscreen() {
    this.triggerHaptic();
    const isFull = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (!isFull) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => { });
      } else if (document.documentElement.webkitRequestFullscreen) {
        document.documentElement.webkitRequestFullscreen().catch(() => { });
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => { });
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen().catch(() => { });
      }
    }
  }

  setupScrollToTop() {
    const btn = document.getElementById('btn-scroll-top');
    if (!btn) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (window.scrollY > 350) {
            btn.classList.add('visible');
          } else {
            btn.classList.remove('visible');
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    btn.addEventListener('click', () => {
      this.triggerHaptic();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  setupModuleChipsNav() {
    const container = document.getElementById('module-chips-scroll');
    if (!container) return;

    container.addEventListener('click', (e) => {
      const chip = e.target.closest('.module-chip');
      if (!chip || !chip.dataset.tab) return;

      this.triggerHaptic();
      this.switchTab(chip.dataset.tab);
    });
  }

  triggerHaptic() {
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate(12);
      } catch (err) { }
    }
  }

  renderSkeletonLoading() {
    const liveContainer = document.getElementById('panel-live');
    if (!liveContainer || this.weatherData) return;
    liveContainer.innerHTML = `
      <div class="skeleton-card skeleton-hero">
        <div class="skeleton-line skeleton-title"></div>
        <div class="skeleton-line skeleton-sub"></div>
        <div class="skeleton-row">
          <div class="skeleton-box skeleton-temp"></div>
          <div class="skeleton-box skeleton-icon"></div>
        </div>
      </div>
      <div class="skeleton-grid">
        <div class="skeleton-card skeleton-sensor"></div>
        <div class="skeleton-card skeleton-sensor"></div>
        <div class="skeleton-card skeleton-sensor"></div>
        <div class="skeleton-card skeleton-sensor"></div>
      </div>
    `;
  }

  async switchConcejo(concejoId, targetLocalidad = null) {
    stopWeatherSpeech();
    this.currentConcejo = getConcejoById(concejoId) || this.currentConcejo;
    this.selectedHikingRouteId = null; // Auto-resetea para cargar directamente la óptima de la nueva localidad
    this.selectedTourismPlanId = null; // Auto-resetea para cargar directamente la óptima de la nueva localidad
    this.selectedCyclingRouteId = null; // Auto-resetea para cargar directamente la óptima de la nueva localidad
    this.selectedSurfBeachName = null;
    this.selectedMarineBeachName = null; // Auto-resetea para cargar el arenal por defecto de la nueva localidad
    this.prefs.lastConcejo = concejoId;

    // Si viene una localidad específica (ej. desde el buscador de pueblos), la fijamos;
    // de lo contrario, comprobamos si el GPS físico del usuario está cerca de alguna sublocalidad de ese concejo
    if (targetLocalidad) {
      this.activeLocalidad = targetLocalidad;
    } else {
      this.activeLocalidad = this.userCoords ? resolveSubLocalidad(this.currentConcejo.id, this.userCoords.lat, this.userCoords.lon) : null;
    }
    this.prefs.lastLocalidad = this.activeLocalidad;
    savePreferences(this.prefs);

    this.updateSearchTriggerDisplay();
    this.renderFavoritesMenu();
    this.updateFavButton();

    // Comprobar si tenemos datos guardados en caché de este concejo para pintarlo en 0ms
    const cached = getCachedWeather(concejoId, this.currentModel.id);
    if (cached) {
      this.weatherData = cached;
      this.renderAllComponents();
      this.updateLastUpdatedTime(cached.timestamp);
    } else {
      this.renderSkeletonLoading();
    }

    const mapLat = this.activeLocalidad?.lat ?? this.currentConcejo.lat;
    const mapLon = this.activeLocalidad?.lon ?? this.currentConcejo.lon;
    const mapName = this.activeLocalidad ? `${this.currentConcejo.name} (${this.activeLocalidad.name})` : this.currentConcejo.name;
    focusConcejoOnMap(mapLat, mapLon, mapName);
    await this.loadWeather(concejoId);

    // Si el concejo A cambió, refrescar comparador
    if (this.compareConcejoB && this.compareConcejoB.id === this.currentConcejo.id) {
      this.compareConcejoB = getConcejoById(this.currentConcejo.id === 'gijon' ? 'oviedo' : 'gijon');
      this.loadCompareData(this.compareConcejoB.id);
    } else {
      this.renderCompareSection();
    }
  }

  async loadCompareData(concejoBId) {
    this.compareConcejoB = getConcejoById(concejoBId) || this.compareConcejoB;
    const isCoast = this.compareConcejoB.type === 'coast' || this.compareConcejoB.region.includes('Costa');
    const result = await fetchWeatherData(this.compareConcejoB.lat, this.compareConcejoB.lon, isCoast, this.currentModel.apiModel || '', this.compareConcejoB.altitude || 0);
    if (result.success) {
      this.compareWeatherDataB = result;
      this.renderCompareSection();
    }
  }

  renderCompareSection() {
    const compareContainer = document.getElementById('panel-compare');
    if (!compareContainer || !this.weatherData) return;

    compareContainer.innerHTML = renderCompareView(this.currentConcejo, this.weatherData, this.compareConcejoB, this.compareWeatherDataB, this.getEffectiveIconTheme());

    const selectB = document.getElementById('compare-select-b');
    if (selectB) {
      selectB.addEventListener('change', (e) => {
        this.loadCompareData(e.target.value);
      });
    }
  }

  updateFavButton() {
    const favBtn = document.getElementById('btn-toggle-fav');
    const favIcon = document.getElementById('fav-icon-indicator');
    if (!favBtn) return;
    const fav = isFavorite(this.currentConcejo.id);
    if (favIcon) {
      favIcon.textContent = fav ? '⭐' : '☆';
    } else {
      favBtn.innerHTML = `<span class="split-btn-icon">${fav ? '⭐' : '☆'}</span>`;
    }
    favBtn.classList.toggle('active', fav);
  }

  locateUser(options = {}) {
    const { silent = false } = options;
    const gpsBtn = document.getElementById('btn-gps');
    const gpsLabel = document.getElementById('gps-btn-label');
    if (gpsBtn && !silent && gpsLabel) {
      gpsLabel.textContent = 'GPS...';
    }

    const onGeoSuccess = (pos) => {
      this.userCoords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      const closest = findClosestConcejo(pos.coords.latitude, pos.coords.longitude);
      this.updateGpsButtonDisplay();
      if (closest) {
        this.activeLocalidad = resolveSubLocalidad(closest.id, pos.coords.latitude, pos.coords.longitude);

        // Persistir siempre la ubicación exacta en memoria permanente
        this.prefs.lastConcejo = closest.id;
        this.prefs.lastLocalidad = this.activeLocalidad;
        this.prefs.lastCoords = this.userCoords;
        this.prefs.autoLocation = true;
        savePreferences(this.prefs);

        if (closest.id !== this.currentConcejo.id) {
          console.log(`[MeteoAstur] GPS detectó concejo: ${closest.name}`);
          this.switchConcejo(closest.id);
        } else {
          // Si ya estamos en el concejo detectado, refrescar componentes para reflejar la sublocalidad activa (ej. Salinas o La Fresneda)
          this.updateSearchTriggerDisplay();
          this.renderAllComponents();
        }
        if (!silent && gpsLabel) {
          gpsLabel.textContent = '✓ Aquí';
          setTimeout(() => {
            this.updateGpsButtonDisplay();
          }, 1400);
        }
      }
    };

    const tryNativeFallback = (err) => {
      if (this.nativeAndroidCoords && typeof this.nativeAndroidCoords.lat === 'number' && typeof this.nativeAndroidCoords.lon === 'number') {
        onGeoSuccess({
          coords: {
            latitude: this.nativeAndroidCoords.lat,
            longitude: this.nativeAndroidCoords.lon
          }
        });
        return;
      }
      this.updateGpsButtonDisplay();
      if (!silent) {
        alert('No pudimos acceder a tu ubicación GPS. Asegúrate de dar permisos de ubicación precisa en tu dispositivo.');
      } else {
        console.warn('[MeteoAstur] Auto-ubicación silenciosa no pudo obtener coordenadas:', err);
      }
    };

    if (!navigator.geolocation) {
      tryNativeFallback(null);
      return;
    }

    const onGeoError = (firstErr) => {
      // Si el permiso web está bloqueado en caché (code 1) o ya disponemos de coordenadas nativas Android, usamos el respaldo al instante
      if ((firstErr && firstErr.code === 1) || (this.nativeAndroidCoords && typeof this.nativeAndroidCoords.lat === 'number')) {
        tryNativeFallback(firstErr);
        return;
      }
      // Intento secundario con menor precisión si el chip satelital tarda en fijar posición
      navigator.geolocation.getCurrentPosition(
        onGeoSuccess,
        (err) => {
          tryNativeFallback(err);
        },
        { enableHighAccuracy: false, timeout: 4500, maximumAge: 60000 }
      );
    };

    navigator.geolocation.getCurrentPosition(
      onGeoSuccess,
      onGeoError,
      { enableHighAccuracy: true, timeout: 5500, maximumAge: 30000 }
    );
  }

  /**
   * Genera una firma ligera de los datos actuales para detectar si los datos frescos
   * de red son realmente distintos a los que ya están pintados (caché).
   * Evita re-renders innecesarios que causan el parpadeo en móviles.
   */
  _dataSignature(data) {
    if (!data || !data.weather || !data.weather.current) return null;
    const c = data.weather.current;
    return `${Math.round(c.temperature_2m)}|${c.weather_code}|${Math.round(c.wind_speed_10m || 0)}|${Math.round(c.apparent_temperature || 0)}|${c.is_radar_rescued ? 1 : 0}|${c.is_satellite_calibrated ? 1 : 0}|${Math.round((c.precipitation || 0) * 10)}`;
  }

  async loadWeather(concejoId) {
    this.selectedCyclingRouteId = null; // Reset al cambiar localidad para auto-cargar la óptima
    const concejo = getConcejoById(concejoId);
    if (!concejo) return;

    try {
      const isCoast = concejo.type === 'coast' || concejo.region.includes('Costa');
      const fetchLat = this.activeLocalidad?.lat ?? concejo.lat;
      const fetchLon = this.activeLocalidad?.lon ?? concejo.lon;
      const result = await fetchWeatherData(fetchLat, fetchLon, isCoast, this.currentModel.apiModel || '', this.activeLocalidad?.altitude ?? concejo.altitude ?? 0);

      if (result && result.success) {
        // Comparar firma antes de re-renderizar: si los datos son idénticos a los pintados,
        // no hay que destruir y reconstruir el DOM (elimina parpadeo en refrescos sin cambios)
        const sigNew = this._dataSignature(result);
        const sigOld = this._dataSignature(this.weatherData);
        const dataChanged = sigNew !== sigOld;

        this.weatherData = result;
        saveCachedWeather(concejoId, this.currentModel.id, result);

        if (dataChanged) {
          // Solo re-renderizamos si los datos meteorológicos han variado realmente
          this.renderAllComponents();
        }

        this.updateLastUpdatedTime(result.timestamp);
        triggerSeismicRefresh(concejo);
        // Corrector por Radar en Vivo (RainViewer): si Open-Meteo marca seco (<=48) pero el radar detecta eco real encima
        this.applyLiveRadarRainCorrection(fetchLat, fetchLon, concejoId);
      } else {
        console.error('Error cargando tiempo:', result?.error);
      }
    } catch (err) {
      console.error('Excepción en loadWeather:', err);
    }
  }

  /**
   * Corrector por Radar en Vivo (RainViewer):
   * Consulta el píxel real (vecindad 5x5 en zoom 7) sobre las coordenadas del concejo actual.
   * Si Open-Meteo indica estado seco (weather_code <= 48) pero el radar detecta eco real de lluvia,
   * actualiza weather_code a 61/63/65 para que Vivo muestre lluvia real al instante.
   */
  async applyLiveRadarRainCorrection(lat, lon, concejoId) {
    try {
      const cur = this.weatherData?.weather?.current;
      // Actúa si Open-Meteo marca seco (<=48) o si marca llovizna/lluvia débil (51-61) con precipitación >= 0.4mm
      const isDry = cur && cur.weather_code <= 48;
      const isLightModelRain = cur && cur.weather_code >= 51 && cur.weather_code <= 61 && ((cur.precipitation || 0) >= 0.4 || (cur.rain || 0) >= 0.4);
      if (!cur || (!isDry && !isLightModelRain)) return;

      const now = Date.now();
      if (!this._rvMetaCache || now - this._rvMetaCache.ts > 5 * 60 * 1000) {
        const resp = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        if (!resp.ok) return;
        const json = await resp.json();
        const past = json?.radar?.past;
        if (!json?.host || !Array.isArray(past) || !past.length) return;
        this._rvMetaCache = { ts: now, host: json.host, path: past[past.length - 1].path };
      }

      const z = 7;
      const n = Math.pow(2, z);
      const xf = ((lon + 180) / 360) * n;
      const rad = (lat * Math.PI) / 180;
      const yf = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
      const tx = Math.floor(xf), ty = Math.floor(yf);
      const px = Math.floor((xf - tx) * 256), py = Math.floor((yf - ty) * 256);
      const tileUrl = `${this._rvMetaCache.host}${this._rvMetaCache.path}/256/${z}/${tx}/${ty}/2/1_1.png`;

      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = tileUrl;
      });

      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const x0 = Math.max(0, px - 1), y0 = Math.max(0, py - 1);
      const w = Math.min(256 - x0, 3), h = Math.min(256 - y0, 3);
      const data = ctx.getImageData(x0, y0, w, h).data;

      let maxA = 0, bestR = 0, bestG = 0, bestB = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > maxA) {
          maxA = data[i + 3];
          bestR = data[i]; bestG = data[i + 1]; bestB = data[i + 2];
        }
      }

      if (maxA >= 120 && this.currentConcejo?.id === concejoId && this.weatherData?.weather?.current) {
        const c = this.weatherData.weather.current;
        const isDarkBlueIntense = maxA >= 180 && bestB >= 80 && bestR <= 100 && bestB > bestG && bestG < 135;
        const isHeavyEcho = maxA >= 180 && bestR >= 200 && bestG <= 200;
        const isYellowModEcho = maxA >= 180 && bestG >= 180 && bestB < 180;

        if (c.weather_code <= 48) {
          let newCode = 61, estMm = 0.3;
          if (isHeavyEcho) { newCode = 65; estMm = 2.5; }
          else if (isYellowModEcho || isDarkBlueIntense) { newCode = 63; estMm = 1.5; }
          c.weather_code = newCode;
          c.precipitation = Math.max(c.precipitation || 0, estMm);
          c.rain = Math.max(c.rain || 0, estMm);
          c.is_radar_rescued = true;
          console.log(`[MeteoAstur] Radar en vivo detectó lluvia (RGBA ${bestR},${bestG},${bestB},${maxA}) -> weather_code=${newCode}`);
          this.renderAllComponents();
        } else if (c.weather_code >= 51 && c.weather_code <= 61 && ((c.precipitation || 0) >= 0.4 || (c.rain || 0) >= 0.4) && (isDarkBlueIntense || isYellowModEcho || isHeavyEcho)) {
          // Consenso Modelos + Radar intenso: eleva llovizna/débil a lluvia moderada/fuerte real
          const newCode = isHeavyEcho ? 65 : 63;
          const estMm = isHeavyEcho ? 2.5 : 1.8;
          c.weather_code = newCode;
          c.precipitation = Math.max(c.precipitation || 0, estMm);
          c.rain = Math.max(c.rain || 0, estMm);
          c.is_radar_rescued = true;
          console.log(`[MeteoAstur] Consenso Modelos+Radar (RGBA ${bestR},${bestG},${bestB},${maxA}) -> weather_code=${newCode}`);
          this.renderAllComponents();
        }
      }
    } catch (e) {
      // Silencioso: si RainViewer no responde, se mantiene Open-Meteo sin afectar a la app
    }
  }

  async loadMountainResortsWeather() {
    if (this._mountainFetchInFlight) return;
    this._mountainFetchInFlight = true;
    try {
      const resortsMap = await fetchMountainResortsWeather();
      if (resortsMap) {
        this.mountainResortsWeather = resortsMap;
        const mountainContainer = document.getElementById('panel-mountain');
        if (mountainContainer && this.weatherData && this.currentConcejo) {
          mountainContainer.innerHTML = renderMountainCard(
            this.weatherData,
            this.currentConcejo,
            this.getEffectiveIconTheme(),
            this.mountainResortsWeather,
            this.selectedMountainResortId,
            this.selectedMountainTab
          );
          this.initSkiCotasCarousels();
          requestAnimationFrame(() => {
            document.querySelectorAll('.ski-7days-carousel, .ski-cotas-carousel').forEach(c => {
              void c.offsetWidth;
            });
          });
        }
      }
    } catch (err) {
      console.warn('[MeteoAstur] Error cargando estaciones de montaña:', err);
    } finally {
      this._mountainFetchInFlight = false;
    }
  }

  updateLastUpdatedTime(date) {
    if (date) {
      this.lastSyncTime = date instanceof Date ? date : new Date(date);
    }
    const el = document.getElementById('last-updated');
    if (el && this.lastSyncTime) {
      el.textContent = `Actualizado: ${this.lastSyncTime.toLocaleTimeString('es-ES')}`;
    }
    if (this.updateClock) {
      this.updateClock();
    }
  }



  initCyclingCardEvents() {
    // Eliminar posibles modales huérfanos previos en document.body
    document.querySelectorAll('body > #cycling-routes-modal').forEach(m => m.remove());

    // 1. Abrir modal ergonómico compacto (adiós al diálogo nativo gigante de Android)
    const btnOpen = document.getElementById('btn-open-cycling-picker');
    const modal = document.getElementById('cycling-routes-modal');
    const btnClose = document.getElementById('btn-close-cycling-modal');

    // Mover el modal a document.body para que position: fixed sea 100% relativo al viewport (inmune a backdrop-filter padre)
    if (modal && modal.parentElement !== document.body) {
      document.body.appendChild(modal);
    }

    if (btnOpen && modal) {
      btnOpen.addEventListener('click', () => {
        this.triggerHaptic();
        this.openModal(modal);
      });
    }

    if (btnClose && modal) {
      btnClose.addEventListener('click', () => {
        this.triggerHaptic();
        this.closeModal(modal);
      });
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeModal(modal);
        }
      });
    }

    // 2. Selección de ruta en el modal táctil compacto
    document.querySelectorAll('.cycling-route-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const routeId = e.currentTarget.dataset.routeId;
        if (routeId) {
          this.triggerHaptic();
          this.selectedCyclingRouteId = routeId;
          if (modal) {
            this.closeModal(modal);
          }
          this.refreshCyclingPanel();
        }
      });
    });

    // 2b. Conmutador de día (Hoy / Mañana)
    document.querySelectorAll('.btn-cycling-day').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const day = e.currentTarget.dataset.day;
        if (day && day !== this.selectedCyclingDay) {
          this.triggerHaptic();
          this.selectedCyclingDay = day;
          this.selectedCyclingHour = null; // Auto-selecciona la hora más conveniente para ese día
          this.selectedCyclingRouteId = null; // Auto-resetea para cargar directamente la óptima
          this.refreshCyclingPanel();
        }
      });
    });

    // 3. Cambio de hora: auto-carga la ruta ÓPTIMA para esa hora (Instrucción de Lendo)
    document.querySelectorAll('.btn-hour-pill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const hour = parseInt(e.currentTarget.dataset.hour, 10);
        if (!isNaN(hour)) {
          this.triggerHaptic();
          this.selectedCyclingHour = hour;
          this.selectedCyclingRouteId = null; // Auto-resetea para cargar directamente la óptima debajo
          this.refreshCyclingPanel();
        }
      });
    });

    // 4. Cambio de ritmo: auto-carga la ruta ÓPTIMA para ese ritmo (Instrucción de Lendo)
    document.querySelectorAll('.btn-speed-pill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const speed = parseInt(e.currentTarget.dataset.speed, 10);
        if (!isNaN(speed)) {
          this.triggerHaptic();
          this.selectedCyclingSpeed = speed;
          this.selectedCyclingRouteId = null; // Auto-resetea para cargar directamente la óptima debajo
          this.refreshCyclingPanel();
        }
      });
    });
  }

  initRoutesCardEvents() {
    // Eliminar posibles modales huérfanos previos en document.body
    document.querySelectorAll('body > #hiking-routes-modal, body > #hiking-filter-modal').forEach(m => m.remove());

    // 1. Abrir modal ergonómico de selección de sendas (Bottom Sheet)
    const btnOpen = document.getElementById('btn-open-routes-picker');
    const modal = document.getElementById('hiking-routes-modal');
    const btnClose = document.getElementById('btn-close-hiking-modal');

    // Mover el modal a document.body para que position: fixed sea 100% relativo al viewport (inmune a backdrop-filter padre)
    if (modal && modal.parentElement !== document.body) {
      document.body.appendChild(modal);
    }

    if (btnOpen && modal) {
      btnOpen.addEventListener('click', () => {
        this.triggerHaptic();
        this.openModal(modal);
      });
    }

    if (btnClose && modal) {
      btnClose.addEventListener('click', () => {
        this.triggerHaptic();
        this.closeModal(modal);
      });
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeModal(modal);
        }
      });
    }

    // 1b. Conmutador de día (Hoy / Mañana) en Rutas & Senderismo
    document.querySelectorAll('.btn-routes-day').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const day = e.currentTarget.dataset.day;
        if (day && day !== this.selectedRoutesDay) {
          this.triggerHaptic();
          this.selectedRoutesDay = day;
          this.refreshRoutesPanel();
        }
      });
    });

    // 1c. Selector Ergonómico de Preferencias de Rutas (Bottom Sheet Explicativo - Opción 1)
    const btnOpenFilter = document.getElementById('btn-open-routes-filter-picker');
    const filterModal = document.getElementById('hiking-filter-modal');
    const btnCloseFilter = document.getElementById('btn-close-filter-modal');

    if (filterModal && filterModal.parentElement !== document.body) {
      document.body.appendChild(filterModal);
    }

    if (btnOpenFilter && filterModal) {
      btnOpenFilter.addEventListener('click', () => {
        this.triggerHaptic();
        this.openModal(filterModal);
      });
    }

    if (btnCloseFilter && filterModal) {
      btnCloseFilter.addEventListener('click', () => {
        this.triggerHaptic();
        this.closeModal(filterModal);
      });
    }

    if (filterModal) {
      filterModal.addEventListener('click', (e) => {
        if (e.target === filterModal) {
          this.closeModal(filterModal);
        }
      });
    }

    document.querySelectorAll('.routes-filter-option').forEach(opt => {
      opt.addEventListener('click', async (e) => {
        const filter = e.currentTarget.dataset.filter;
        if (filter) {
          this.triggerHaptic();
          if (filterModal) {
            this.closeModal(filterModal);
          }
          this.selectedRoutesFilter = filter;
          // Al cambiar de preferencia, deseleccionamos la senda manual para que cargue la óptima de esa categoría
          this.selectedHikingRouteId = null;
          if (filter !== 'all' && !this.routesWeatherCache) {
            await this.loadRoutesEscampadaWeather();
          } else {
            this.refreshRoutesPanel();
          }
        }
      });
    });

    // 2. Selección de senda en el modal
    document.querySelectorAll('.routes-item-card[data-route-id]').forEach(item => {
      item.addEventListener('click', (e) => {
        const routeId = e.currentTarget.dataset.routeId;
        if (routeId) {
          this.triggerHaptic();
          this.selectedHikingRouteId = routeId;
          if (modal) {
            this.closeModal(modal);
          }
          this.refreshRoutesPanel();
        }
      });
    });

    // 3. Conmutador Plegable / Desplegable de la Gráfica Diurna (Feedback Lendo - Ley 11)
    const btnToggleDaylight = document.getElementById('btn-toggle-daylight-graph');
    const daylightBody = document.getElementById('route-daylight-graph-body');
    if (btnToggleDaylight && daylightBody) {
      btnToggleDaylight.addEventListener('click', () => {
        this.triggerHaptic();
        const isHidden = daylightBody.style.display === 'none';
        daylightBody.style.display = isHidden ? 'block' : 'none';
        btnToggleDaylight.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
        const textSpan = btnToggleDaylight.querySelector('.daylight-toggle-text');
        const arrowSpan = btnToggleDaylight.querySelector('.daylight-toggle-arrow');
        if (textSpan) textSpan.textContent = isHidden ? 'Ocultar' : 'Gráfica';
        if (arrowSpan) arrowSpan.textContent = isHidden ? '▴' : '▾';
      });
    }
  }

  initTourismCardEvents() {
    // Eliminar posibles modales huérfanos previos en document.body
    document.querySelectorAll('body > #tourism-plans-modal').forEach(m => m.remove());

    // 1. Abrir modal ergonómico de planes (Bottom Sheet)
    const btnOpen = document.getElementById('btn-open-tourism-picker');
    const modal = document.getElementById('tourism-plans-modal');
    const btnClose = document.getElementById('btn-close-tourism-modal');

    // Mover el modal a document.body para que position: fixed sea 100% relativo al viewport (inmune a backdrop-filter padre)
    if (modal && modal.parentElement !== document.body) {
      document.body.appendChild(modal);
    }

    if (btnOpen && modal) {
      btnOpen.addEventListener('click', () => {
        this.triggerHaptic();
        this.openModal(modal);
      });
    }

    if (btnClose && modal) {
      btnClose.addEventListener('click', () => {
        this.triggerHaptic();
        this.closeModal(modal);
      });
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeModal(modal);
        }
      });
    }

    // 1b. Conmutador de día (Hoy / Mañana) en Planes & Ocio
    document.querySelectorAll('.btn-tourism-day').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const day = e.currentTarget.dataset.day;
        if (day && day !== this.selectedTourismDay) {
          this.triggerHaptic();
          this.selectedTourismDay = day;
          this.selectedTourismPlanId = null; // Auto-carga el plan recomendado para ese día
          this.refreshTourismPanel();
        }
      });
    });

    // 2. Selección de plan en el modal
    document.querySelectorAll('.tourism-item-card').forEach(item => {
      item.addEventListener('click', (e) => {
        const planId = e.currentTarget.dataset.planId;
        if (planId) {
          this.triggerHaptic();
          this.selectedTourismPlanId = planId;
          if (modal) {
            this.closeModal(modal);
          }
          this.refreshTourismPanel();
        }
      });
    });

    // 2b. Botón rápido "🎲 Otro plan" (rotación entre los planes cercanos acordes al tiempo)
    const btnRandomPlan = document.getElementById('btn-random-tourism-plan');
    if (btnRandomPlan) {
      btnRandomPlan.addEventListener('click', () => {
        try {
          const poolIds = JSON.parse(decodeURIComponent(btnRandomPlan.dataset.poolIds || '[]'));
          const currentId = btnRandomPlan.dataset.currentPlanId;
          if (!Array.isArray(poolIds) || poolIds.length === 0) return;
          const idx = poolIds.indexOf(currentId);
          const nextId = poolIds[(idx + 1) % poolIds.length];
          if (nextId && nextId !== currentId) {
            this.triggerHaptic();
            this.selectedTourismPlanId = nextId;
            this.refreshTourismPanel();
          }
        } catch (err) {
          console.warn('[MeteoAstur] Error rotando plan de ocio:', err);
        }
      });
    }

    // 3. Conmutador de subpestañas en Agenda Meteorológica (Mercados / Próximas Folixas)
    const mkList = document.getElementById('tourism-agenda-markets-list');
    const fxList = document.getElementById('tourism-agenda-folixas-list');
    document.querySelectorAll('.btn-agenda-subtab').forEach(tabBtn => {
      tabBtn.addEventListener('click', (e) => {
        const target = e.currentTarget.dataset.agendaTab;
        if (!target) return;
        this.triggerHaptic();
        document.querySelectorAll('.btn-agenda-subtab').forEach(b => b.classList.toggle('active', b === e.currentTarget));
        if (mkList) mkList.style.display = target === 'markets' ? 'block' : 'none';
        if (fxList) fxList.style.display = target === 'folixas' ? 'block' : 'none';
      });
    });

    // 4. Hidratación asíncrona de previsión Open-Meteo por localidad para Mercados y Folixas
    const activeTourismDay = this.selectedTourismDay || (new Date().getHours() >= 19 ? 'tomorrow' : 'today');
    hydrateTourismAgendaWeather(this.currentConcejo, activeTourismDay, this.getEffectiveIconTheme());
  }

  refreshTourismPanel() {
    try {
      const container = document.getElementById('panel-tourism');
      if (container && this.weatherData && this.currentConcejo) {
        container.innerHTML = renderTourismCard(
          this.weatherData,
          this.currentConcejo,
          this.selectedTourismPlanId,
          this.selectedTourismDay
        );
        this.initTourismCardEvents();
      }
    } catch (e) {
      console.error('[MeteoAstur] Error actualizando panel de turismo:', e);
    }
  }

  refreshRoutesPanel() {
    try {
      const container = document.getElementById('panel-routes');
      if (container && this.weatherData && this.currentConcejo) {
        container.innerHTML = renderRoutesCard(
          this.weatherData,
          this.currentConcejo,
          this.selectedHikingRouteId,
          this.selectedRoutesDay,
          this.selectedRoutesFilter || 'all',
          this.routesWeatherCache
        );
        this.initRoutesCardEvents();
      }
    } catch (e) {
      console.error('[MeteoAstur] Error actualizando panel de rutas:', e);
    }
  }

  async loadRoutesEscampadaWeather() {
    if (this.isLoadingRoutesWeather) return;
    this.isLoadingRoutesWeather = true;
    try {
      const weatherMap = await fetchRoutesBatchWeather();
      if (weatherMap) {
        this.routesWeatherCache = weatherMap;
      }
    } catch (err) {
      console.warn('[MeteoAstur] Error cargando clima en lote de rutas:', err);
    } finally {
      this.isLoadingRoutesWeather = false;
      this.refreshRoutesPanel();
    }
  }

  async ensureRadarRainData() {
    if (!this.radarRainMap && !this.isLoadingRadarRain) {
      this.isLoadingRadarRain = true;
      try {
        const data = await fetchConcejosRainBatch();
        if (data) {
          this.radarRainMap = data;
          if (this.currentConcejo && this.weatherData) {
            syncActiveConcejoRain(this.radarRainMap, this.currentConcejo.id, this.weatherData);
          }
        }
      } catch (e) {
        console.warn('[MeteoAstur] Error cargando lluvia de concejos:', e);
      } finally {
        this.isLoadingRadarRain = false;
      }
    }
    this.refreshRadarRainRanking();
  }

  refreshRadarRainRanking() {
    try {
      const container = document.getElementById('radar-rain-ranking-container');
      if (!container) return;

      if (!this.radarRainMap) {
        container.innerHTML = `
          <div style="background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 16px; text-align: center; margin-top: 14px; color: var(--text-dim); font-size: 0.8rem;">
            <span>⏳ Analizando previsión de lluvia en los 78 concejos (+ 4 enclaves de montaña)...</span>
          </div>
        `;
        return;
      }

      // Sincronización Soberana del concejo activo con la portada (Leyes 0 y 27)
      if (this.currentConcejo && this.weatherData && this.radarRainMap) {
        syncActiveConcejoRain(this.radarRainMap, this.currentConcejo.id, this.weatherData);
      }

      container.innerHTML = renderRadarRankingCard(
        this.radarRainMap,
        this.selectedRadarRainDay,
        this.selectedRadarRainOrder,
        this.currentConcejo ? this.currentConcejo.id : null,
        this.selectedRadarRainStartHour,
        this.selectedRadarRainEndHour
      );

      this.initRadarRainRankingEvents();
    } catch (e) {
      console.error('[MeteoAstur] Error actualizando ranking de lluvia:', e);
    }
  }

  initRadarRainRankingEvents() {
    // 1. Conmutador de Día (Hoy / Mañana / Pasado)
    document.querySelectorAll('.btn-radar-rain-day').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const day = parseInt(e.currentTarget.dataset.day, 10);
        if (!isNaN(day) && day !== this.selectedRadarRainDay) {
          this.triggerHaptic();
          this.selectedRadarRainDay = day;
          this.refreshRadarRainRanking();
        }
      });
    });

    // 2. Conmutador de Orden ('dry' vs 'wet')
    document.querySelectorAll('.btn-radar-rain-order').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const order = e.currentTarget.dataset.order;
        if (order && order !== this.selectedRadarRainOrder) {
          this.triggerHaptic();
          this.selectedRadarRainOrder = order;
          this.refreshRadarRainRanking();
        }
      });
    });

    // 2b. Selector de Rango Horario (De HH:00 a HH:00) y Botón Reset 24h
    const startHourSelect = document.getElementById('radar-rain-start-hour');
    if (startHourSelect) {
      startHourSelect.addEventListener('change', (e) => {
        let val = parseInt(e.target.value, 10);
        if (isNaN(val)) val = 0;
        this.triggerHaptic();
        this.selectedRadarRainStartHour = Math.max(0, Math.min(23, val));
        // Auto-clamp: si la hora inicial alcanza o supera la final, adelantar la final a start+1
        if (this.selectedRadarRainStartHour >= this.selectedRadarRainEndHour) {
          this.selectedRadarRainEndHour = Math.min(24, this.selectedRadarRainStartHour + 1);
        }
        this.refreshRadarRainRanking();
      });
    }

    const endHourSelect = document.getElementById('radar-rain-end-hour');
    if (endHourSelect) {
      endHourSelect.addEventListener('change', (e) => {
        let val = parseInt(e.target.value, 10);
        if (isNaN(val)) val = 24;
        this.triggerHaptic();
        this.selectedRadarRainEndHour = Math.max(1, Math.min(24, val));
        // Auto-clamp: si la hora final es menor o igual a la inicial, retrasar la inicial a end-1
        if (this.selectedRadarRainEndHour <= this.selectedRadarRainStartHour) {
          this.selectedRadarRainStartHour = Math.max(0, this.selectedRadarRainEndHour - 1);
        }
        this.refreshRadarRainRanking();
      });
    }

    const btnResetHours = document.getElementById('btn-radar-rain-reset-hours');
    if (btnResetHours) {
      btnResetHours.addEventListener('click', () => {
        this.triggerHaptic();
        this.selectedRadarRainStartHour = 0;
        this.selectedRadarRainEndHour = 24;
        this.refreshRadarRainRanking();
      });
    }

    // 3. Clic en concejo del Top 5 -> Cambia la estación y va a pestaña 'live'
    document.querySelectorAll('.radar-rain-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const concejoId = e.currentTarget.dataset.concejoId;
        if (concejoId) {
          this.triggerHaptic();
          this.switchConcejo(concejoId);
          this.switchTab('live');
        }
      });
    });

    // 4. Modal completo de los 82 concejos
    const btnOpenModal = document.getElementById('btn-open-radar-rain-modal');
    if (btnOpenModal) {
      btnOpenModal.addEventListener('click', () => {
        this.triggerHaptic();
        this.openRadarRainModal();
      });
    }
  }

  openRadarRainModal() {
    document.querySelectorAll('body > #radar-concejos-modal').forEach(m => m.remove());

    // Sincronización Soberana del concejo activo con la portada (Leyes 0 y 27)
    if (this.currentConcejo && this.weatherData && this.radarRainMap) {
      syncActiveConcejoRain(this.radarRainMap, this.currentConcejo.id, this.weatherData);
    }

    const modalHtml = renderRadarRankingModalHtml(
      this.radarRainMap,
      this.selectedRadarRainDay,
      this.selectedRadarRainOrder,
      this.currentConcejo ? this.currentConcejo.id : null,
      this.selectedRadarRainStartHour,
      this.selectedRadarRainEndHour
    );

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = modalHtml.trim();
    const modalEl = tempDiv.firstElementChild;
    if (!modalEl) return;

    document.body.appendChild(modalEl);
    modalEl.style.display = 'flex';

    const btnClose = modalEl.querySelector('#btn-close-radar-rain-modal');
    if (btnClose) {
      btnClose.addEventListener('click', () => {
        this.triggerHaptic();
        modalEl.remove();
      });
    }
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) {
        modalEl.remove();
      }
    });

    const searchInput = modalEl.querySelector('#radar-rain-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        modalEl.querySelectorAll('.radar-rain-modal-item').forEach(row => {
          const name = row.dataset.name || '';
          row.style.display = (!query || name.includes(query)) ? 'flex' : 'none';
        });
      });
    }

    modalEl.querySelectorAll('.radar-rain-modal-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const concejoId = e.currentTarget.dataset.concejoId;
        if (concejoId) {
          this.triggerHaptic();
          modalEl.remove();
          this.switchConcejo(concejoId);
          this.switchTab('live');
        }
      });
    });
  }

  refreshCyclingPanel() {
    try {
      const container = document.getElementById('panel-cycling');
      if (container && this.weatherData && this.currentConcejo) {
        container.innerHTML = renderCyclingCard(
          this.weatherData,
          this.currentConcejo,
          this.selectedCyclingRouteId,
          this.selectedCyclingHour,
          this.selectedCyclingSpeed,
          this.selectedCyclingDay
        );
        this.initCyclingCardEvents();
      }
    } catch (e) {
      console.error('[MeteoAstur] Error actualizando panel de ciclismo:', e);
    }
  }

  /**
   * Sincroniza la barra inferior de días (#hourly-days-bar) con el scroll del carrusel horario de 72h
   * y permite saltar suavemente al inicio de cada día con un toque.
   */
  initHourlyDaysBar() {
    const scroller = document.getElementById('hourly-cards-view');
    const bar = document.getElementById('hourly-days-bar');
    if (!scroller || !bar) return;

    const pills = Array.from(bar.querySelectorAll('.hourly-day-pill'));
    const cards = Array.from(scroller.querySelectorAll('.hourly-card[data-day-key]'));
    if (!pills.length || !cards.length) return;

    const setActiveDay = (dayKey) => {
      if (!dayKey) return;
      pills.forEach(p => {
        const isMatch = p.dataset.dayKey === dayKey;
        p.classList.toggle('active', isMatch);
        p.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      });
    };

    let clickLockUntil = 0;
    let rafPending = false;

    const syncFromScroll = () => {
      rafPending = false;
      if (Date.now() < clickLockUntil) return;
      if (scroller.scrollLeft <= 6 && pills[0]) {
        setActiveDay(pills[0].dataset.dayKey);
        return;
      }
      if (scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 6 && pills[pills.length - 1]) {
        setActiveDay(pills[pills.length - 1].dataset.dayKey);
        return;
      }
      const refX = scroller.scrollLeft + scroller.clientWidth * 0.45;
      let closestCard = null;
      let minDist = Infinity;
      for (const card of cards) {
        const center = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(center - refX);
        if (dist < minDist) {
          minDist = dist;
          closestCard = card;
        }
      }
      if (closestCard && closestCard.dataset.dayKey) {
        setActiveDay(closestCard.dataset.dayKey);
      }
    };

    scroller.addEventListener('scroll', () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(syncFromScroll);
      }
    }, { passive: true });

    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        this.triggerHaptic();
        const dayKey = pill.dataset.dayKey;
        const target = scroller.querySelector(`.hourly-day-divider[data-day-key="${dayKey}"]`)
          || scroller.querySelector(`.hourly-card[data-day-key="${dayKey}"]`);
        if (!target) return;
        setActiveDay(dayKey);
        clickLockUntil = Date.now() + 480;
        scroller.scrollTo({ left: Math.max(0, target.offsetLeft - 4), behavior: 'smooth' });
      });
    });

    setActiveDay(pills[0].dataset.dayKey);
  }

  renderAllComponents() {
    if (!this.weatherData) return;
    const effectiveTheme = this.getEffectiveIconTheme();

    // ─── FASE 1: Panel en Vivo (inmediata) ─────────────────────────────────────
    // Se renderiza primero y solo el panel-live que es lo que el usuario ve.
    // El hilo principal se libera entre fase 1 y fase 2 gracias al setTimeout(0),
    // eliminando el congelado de animaciones de ~2 segundos en Android.
    try {
      const liveContainer = document.getElementById('panel-live');
      if (liveContainer) {
        liveContainer.innerHTML = renderCurrentWeather(this.weatherData, this.currentConcejo, this.prefs.units, effectiveTheme, this.activeLocalidad);
        this.initSensorsCarousel();
        this.bindCarouselDots('hero-widgets-carousel', 'hero-widgets-pills-bar', '.hero-widget-slide');
        this.initHourlyDaysBar();
      }
      // Verificación de Alertas Rojas de Emergencia (v2.2.34)
      this.checkEmergencyRedAlerts(this.weatherData, this.currentConcejo);
      updateRadarForecastStrip(this.weatherData, this.currentConcejo, effectiveTheme);

      // Resetear carruseles de Vivo al inicio (Feedback Lendo v3.0.38.6)
      try {
        const hourlyScroll = document.getElementById('hourly-cards-view');
        if (hourlyScroll) hourlyScroll.scrollLeft = 0;
        const heroWidgets = document.getElementById('hero-widgets-carousel');
        if (heroWidgets) heroWidgets.scrollLeft = 0;
      } catch (e) { }

      // Si el usuario estaba en Curvas al abrir/reanudar o recargar datos, re-dibujar de inmediato (v3.0.38.47)
      requestAnimationFrame(() => this.syncVisibleHourlyChart());
      setTimeout(() => this.syncVisibleHourlyChart(), 60);
    } catch (e) {
      console.error('[MeteoAstur] Error renderizando Vivo:', e);
    }

    // Aplicar tema atmosférico inmediatamente (afecta al fondo/partículas del panel-live)
    if (this.weatherData.weather && this.weatherData.weather.current) {
      try {
        const cur = this.weatherData.weather.current;
        this.applyDynamicWeatherTheme(cur.weather_code, cur.is_day !== undefined ? cur.is_day : 1);
      } catch (e) {
        console.error('[MeteoAstur] Error aplicando tema atmosférico:', e);
      }
    }

    this.updateFavButton();

    // ─── FASE 2: Resto de módulos (diferida) ───────────────────────────────────
    // Se ejecuta en el siguiente ciclo del event loop (setTimeout 0), liberando
    // el hilo principal entre las dos fases y desbloqueando las animaciones.
    const data = this.weatherData;
    const concejo = this.currentConcejo;
    const prefs = this.prefs;
    const activeTab = this.activeTab;

    setTimeout(() => {
      // 2. Módulo Playas & Mareas
      try {
        const marineContainer = document.getElementById('panel-marine');
        if (marineContainer) {
          marineContainer.innerHTML = renderMarineCard(data, concejo, this.selectedMarineBeachName);
          scrollTideChartToNow();
          this.initMarineBeachesSelectorEvents();
          this.bindCarouselDots('weekly-tides-carousel', 'weekly-tides-dots', '.tide-day-card');
          this.bindCarouselDots('tide-today-carousel', 'tide-today-dots', '.tide-mini-pill');
        }
      } catch (e) {
        console.error('[MeteoAstur] Error renderizando Playas & Mareas:', e);
      }

      // 2bb. Módulo Radar - Termómetro de Lluvia por Concejos
      try {
        if (this.radarRainMap) {
          this.refreshRadarRainRanking();
        }
      } catch (e) {
        console.error('[MeteoAstur] Error actualizando Ranking de Lluvia:', e);
      }

      // 2b. Módulo Surf & Rompientes
      try {
        const surfContainer = document.getElementById('panel-surf');
        if (surfContainer) {
          surfContainer.innerHTML = renderSurfCard(data, concejo, this.selectedSurfBeachName);
          this.initSurfCardsCarousel();
          this.initSurfSpotsSelectorEvents();
          this.bindCarouselDots('surf-timeline-carousel', 'surf-timeline-dots', '.surf-slot-card');
          this.bindCarouselDots('surf-daily-carousel', 'surf-daily-dots', '.surf-daily-card');
        }
      } catch (e) {
        console.error('[MeteoAstur] Error renderizando Surf & Rompientes:', e);
      }

      // 2c. Módulo Rutas & Senderismo (v3.0.36)
      try {
        const routesContainer = document.getElementById('panel-routes');
        if (routesContainer) {
          routesContainer.innerHTML = renderRoutesCard(
            data,
            concejo,
            this.selectedHikingRouteId,
            this.selectedRoutesDay,
            this.selectedRoutesFilter || 'all',
            this.routesWeatherCache
          );
          this.initRoutesCardEvents();
        }
      } catch (e) {
        console.error('[MeteoAstur] Error renderizando Rutas & Senderismo:', e);
      }

      // 2d. Módulo Ciclismo en Ruta & Viento Dinámico (v3.0.24)
      try {
        const cyclingContainer = document.getElementById('panel-cycling');
        if (cyclingContainer) {
          cyclingContainer.innerHTML = renderCyclingCard(data, concejo, this.selectedCyclingRouteId, this.selectedCyclingHour, this.selectedCyclingSpeed, this.selectedCyclingDay);
          this.initCyclingCardEvents();
        }
      } catch (e) {
        console.error('[MeteoAstur] Error renderizando Ciclismo:', e);
      }

      // 3. Módulo Montaña
      try {
        const mountainContainer = document.getElementById('panel-mountain');
        if (mountainContainer) {
          mountainContainer.innerHTML = renderMountainCard(
            data,
            concejo,
            effectiveTheme,
            this.mountainResortsWeather,
            this.selectedMountainResortId,
            this.selectedMountainTab
          );
          this.initSkiCotasCarousels();
          if (this.activeTab === 'mountain') {
            this.loadMountainResortsWeather();
            const wakeCarousels = () => {
              document.querySelectorAll('.ski-7days-carousel, .ski-cotas-carousel').forEach(c => {
                void c.offsetWidth;
              });
            };
            setTimeout(wakeCarousels, 50);
            setTimeout(wakeCarousels, 400);
          }
        }
      } catch (e) {
        console.error('[MeteoAstur] Error renderizando Cordillera & Nieve:', e);
      }

      // 3b. Módulo 10: Turismo & Planes de Ocio Climático
      try {
        const tourismContainer = document.getElementById('panel-tourism');
        if (tourismContainer) {
          tourismContainer.innerHTML = renderTourismCard(data, concejo, this.selectedTourismPlanId, this.selectedTourismDay);
          this.initTourismCardEvents();
        }
      } catch (e) {
        console.error('[MeteoAstur] Error renderizando Planes & Ocio:', e);
      }

      // 4. Pronóstico
      try {
        const forecastContainer = document.getElementById('panel-forecast');
        if (forecastContainer) {
          forecastContainer.innerHTML = renderForecast(data, prefs.units, effectiveTheme);
          this.bindCarouselDots('forecast-10d-carousel', 'forecast-10d-dots', '.daily-card-rich');
        }
      } catch (e) {
        console.error('[MeteoAstur] Error renderizando Pronóstico:', e);
      }

      // 6. Comparador si está activo
      if (activeTab === 'compare') {
        try {
          this.renderCompareSection();
        } catch (e) {
          console.error('[MeteoAstur] Error renderizando Comparador:', e);
        }
      }

      // 7. Módulo Astronomía (si está activo o ya renderizado)
      try {
        const astroContainer = document.getElementById('panel-astronomy');
        if (astroContainer && (activeTab === 'astronomy' || astroContainer.innerHTML.trim())) {
          renderAstronomyView('panel-astronomy', 'all', data, concejo);
        }
      } catch (e) {
        console.error('[MeteoAstur] Error actualizando Astronomía:', e);
      }
    }, 0);
  }


  applyDynamicWeatherTheme(weatherCode, isDay = 1) {
    const cur = this.weatherData?.weather?.current;
    const hourly = this.weatherData?.weather?.hourly;
    const currentHour = new Date().getHours();
    const currentPop = (hourly && hourly.precipitation_probability && hourly.precipitation_probability[currentHour] != null) ? hourly.precipitation_probability[currentHour] : null;
    const directIrr = cur?.direct_normal_irradiance != null ? cur.direct_normal_irradiance : null;
    const currentUv = cur?.uv_index != null ? cur.uv_index : (hourly?.uv_index && hourly.uv_index[currentHour] != null ? hourly.uv_index[currentHour] : null);
    const currentSw = cur?.shortwave_radiation != null ? cur.shortwave_radiation : null;
    const currentCloud = cur?.cloud_cover != null ? cur.cloud_cover : (hourly?.cloud_cover && hourly.cloud_cover[currentHour] != null ? hourly.cloud_cover[currentHour] : null);
    const curVis = cur?.visibility != null ? cur.visibility : (hourly?.visibility && hourly.visibility[currentHour] != null ? hourly.visibility[currentHour] : null);
    const concejo = this.currentConcejo;
    const isCoast = concejo ? (concejo.type === 'coast' || (concejo.region && concejo.region.includes('Costa'))) : false;
    const info = getWeatherInfo(weatherCode, isDay, cur?.precipitation, currentPop, directIrr, currentUv, currentSw, currentCloud, cur?.relative_humidity_2m, curVis, isCoast, cur?.wind_direction_10m);
    const bgType = info ? info.bg : 'cloudy';
    let themeKey = bgType;

    if (bgType === 'clear' || bgType === 'mostly-clear' || bgType === 'partly-cloudy') {
      themeKey = isDay ? `${bgType}-day` : `${bgType}-night`;
    } else if (bgType === 'cloudy') {
      themeKey = isDay ? 'cloudy' : 'cloudy-night';
    }

    document.body.setAttribute('data-weather-theme', themeKey);

    // Ajustar modo de partículas interactivas
    const isClearLike = bgType === 'clear' || bgType === 'clear-day' || bgType === 'clear-night' || bgType === 'mostly-clear' || bgType === 'mostly-clear-day' || bgType === 'mostly-clear-night';
    if (isClearLike && isDay) {
      this.setParticleMode('sun-motes');
    } else if (isClearLike && !isDay) {
      this.setParticleMode('stars');
    } else if (bgType === 'rain' || bgType === 'drizzle') {
      this.setParticleMode('rain');
    } else if (bgType === 'heavy-rain') {
      this.setParticleMode('heavy-rain');
    } else if (bgType === 'snow' || bgType === 'hail') {
      this.setParticleMode('snow');
    } else if (bgType === 'storm') {
      this.setParticleMode('storm');
    } else if (bgType === 'fog') {
      this.setParticleMode('fog');
    } else {
      this.setParticleMode(isDay ? 'clouds-day' : 'clouds-night');
    }
  }

  setParticleMode(mode) {
    this.particleMode = mode;
    if (this.reinitParticles) {
      this.reinitParticles(mode);
    }
  }

  initParticleCanvas() {
    const canvas = document.getElementById('weather-particles-canvas');
    if (!canvas) return;

    // Respetar prefers-reduced-motion: desactivar canvas de partículas completamente
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.style.display = 'none';
      return;
    }

    const ctx = canvas.getContext('2d');

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      resizeMap();
      if (this.reinitParticles) this.reinitParticles(this.particleMode || 'clouds-day');
    });

    // Detectar modo economía (reutiliza la clase .low-perf ya marcada por gyroGlass)
    // Si gyroGlass aún no corrió, hacemos nuestra propia lectura rápida
    const isLowPerf = document.documentElement.classList.contains('low-perf') ||
      (navigator.hardwareConcurrency || 8) <= 4;
    // Factor de reducción de partículas: 60% en móviles lentos
    const perfScale = isLowPerf ? 0.6 : 1.0;

    let particles = [];
    let currentMode = 'clouds-day';
    let lightningFlash = 0;

    const createParticlesForMode = (mode) => {
      currentMode = mode;
      particles = [];

      if (mode === 'sun-motes') {
        const count = Math.round(35 * perfScale);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: 1.5 + Math.random() * 2.5,
            speedY: -0.3 - Math.random() * 0.5,
            speedX: (Math.random() - 0.5) * 0.3,
            alpha: 0.15 + Math.random() * 0.35,
            pulseSpeed: 0.02 + Math.random() * 0.02,
            pulse: Math.random() * Math.PI
          });
        }
      } else if (mode === 'stars') {
        const count = Math.round(75 * perfScale);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height * 0.85,
            radius: 1.0 + Math.random() * 2.0,
            alpha: 0.35 + Math.random() * 0.65,
            twinkleSpeed: 0.03 + Math.random() * 0.04,
            pulse: Math.random() * Math.PI
          });
        }
      } else if (mode === 'snow') {
        const count = Math.round(60 * perfScale);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: 1.8 + Math.random() * 3.5,
            speedY: 0.8 + Math.random() * 1.6,
            sway: Math.random() * Math.PI * 2,
            swaySpeed: 0.02 + Math.random() * 0.02,
            alpha: 0.4 + Math.random() * 0.5
          });
        }
      } else if (mode === 'storm' || mode === 'heavy-rain') {
        const count = Math.round(80 * perfScale);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            speedY: 9 + Math.random() * 8,
            length: 18 + Math.random() * 20,
            alpha: 0.35 + Math.random() * 0.45
          });
        }
      } else if (mode === 'rain') {
        const count = Math.round(60 * perfScale);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            speedY: 5 + Math.random() * 5,
            length: 12 + Math.random() * 16,
            alpha: 0.3 + Math.random() * 0.35
          });
        }
      } else if (mode === 'fog') {
        const count = Math.round(22 * perfScale);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: 40 + Math.random() * 70,
            speedX: 0.15 + Math.random() * 0.25,
            alpha: 0.08 + Math.random() * 0.1
          });
        }
      } else {
        // clouds-day / clouds-night / ambient-drift
        const count = Math.round(45 * perfScale);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: 1.6 + Math.random() * 2.8,
            speedX: 0.25 + Math.random() * 0.5,
            speedY: (Math.random() - 0.5) * 0.25,
            alpha: 0.25 + Math.random() * 0.35
          });
        }
      }
    };

    this.reinitParticles = createParticlesForMode;
    createParticlesForMode('clouds-day');

    let lastFrameTime = 0;
    let isLowPowerMode = false;

    if ('getBattery' in navigator) {
      navigator.getBattery().then(battery => {
        const checkBattery = () => {
          isLowPowerMode = (battery.level <= 0.20 && !battery.charging);
        };
        checkBattery();
        battery.addEventListener('levelchange', checkBattery);
        battery.addEventListener('chargingchange', checkBattery);
      }).catch(() => { });
    }

    function animate(timestamp = 0) {
      if (document.hidden) {
        requestAnimationFrame(animate);
        return;
      }

      // Si la batería es baja (< 20%), limitamos a 25 FPS para alargar la autonomía
      if (isLowPowerMode && timestamp - lastFrameTime < 40) {
        requestAnimationFrame(animate);
        return;
      }
      lastFrameTime = timestamp;

      ctx.clearRect(0, 0, width, height);

      // Destello sutil de relámpago ocasional en modo tormenta
      if (currentMode === 'storm') {
        if (Math.random() < 0.003 && lightningFlash <= 0) {
          lightningFlash = 0.22;
        }
        if (lightningFlash > 0) {
          ctx.fillStyle = `rgba(168, 85, 247, ${lightningFlash})`;
          ctx.fillRect(0, 0, width, height);
          lightningFlash -= 0.015;
        }
      }

      if (currentMode === 'sun-motes') {
        particles.forEach(p => {
          p.pulse += p.pulseSpeed;
          const currentAlpha = p.alpha + Math.sin(p.pulse) * 0.12;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          // Sin shadowBlur: alpha más alto compensa el efecto de brillo sin coste de GPU
          ctx.fillStyle = `rgba(251, 191, 36, ${Math.max(0.07, currentAlpha)})`;
          ctx.fill();

          p.y += p.speedY;
          p.x += p.speedX;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
        });
      } else if (currentMode === 'stars') {
        particles.forEach(p => {
          p.pulse += p.twinkleSpeed;
          const currentAlpha = Math.max(0.12, p.alpha + Math.sin(p.pulse) * 0.35);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          // Sin shadowBlur: alpha compensado para preservar el destello
          ctx.fillStyle = `rgba(224, 242, 254, ${currentAlpha})`;
          ctx.fill();
        });
      } else if (currentMode === 'snow') {
        particles.forEach(p => {
          p.sway += p.swaySpeed;
          ctx.beginPath();
          ctx.arc(p.x + Math.sin(p.sway) * 8, p.y, p.radius, 0, Math.PI * 2);
          // Sin shadowBlur: alpha ligeramente aumentado para compensar
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, p.alpha + 0.1)})`;
          ctx.fill();

          p.y += p.speedY;
          if (p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * width;
          }
        });
      } else if (currentMode === 'rain' || currentMode === 'heavy-rain' || currentMode === 'storm') {
        ctx.strokeStyle = currentMode === 'storm' ? 'rgba(165, 180, 252, 0.5)' : 'rgba(96, 165, 250, 0.4)';
        ctx.lineWidth = currentMode === 'heavy-rain' ? 1.4 : 1;

        particles.forEach(p => {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2, p.y + p.length);
          ctx.stroke();

          p.y += p.speedY;
          p.x -= 0.6;

          if (p.y > height + 20) {
            p.y = -20;
            p.x = Math.random() * width;
          }
        });
      } else if (currentMode === 'fog') {
        particles.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(203, 213, 225, ${p.alpha})`;
          ctx.fill();

          p.x += p.speedX;
          if (p.x > width + p.radius) {
            p.x = -p.radius;
            p.y = Math.random() * height;
          }
        });
      } else {
        // clouds ambient
        ctx.fillStyle = currentMode === 'clouds-day' ? 'rgba(56, 189, 248, 0.25)' : 'rgba(148, 163, 184, 0.2)';
        particles.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();

          p.x += p.speedX;
          p.y += p.speedY;

          if (p.x > width + 10) p.x = -10;
          if (p.y > height + 10) p.y = -10;
          if (p.y < -10) p.y = height + 10;
        });
      }

      requestAnimationFrame(animate);
    }

    animate();
  }

  /**
   * Controlador interactivo para el Carrusel Monotarjeta de Sensores (Ley 18)
   * Sincroniza las píldoras de acceso rápido, balizas de emergencia y paginador de puntos
   */
  initSensorsCarousel() {
    const carousel = document.getElementById('sensors-carousel');
    const toolbar = document.getElementById('sensors-nav-toolbar');
    const dotsContainer = document.getElementById('sensors-dots-indicator');
    if (!carousel) return;

    const pills = toolbar ? toolbar.querySelectorAll('.sensor-nav-pill') : [];
    const dots = dotsContainer ? dotsContainer.querySelectorAll('.sensor-dot') : [];
    const cards = carousel.querySelectorAll('.sensor-card');

    if (!cards.length) return;

    const updateActiveIndicator = (idx) => {
      pills.forEach((p, i) => {
        const isActive = i === idx;
        p.classList.toggle('active', isActive);
        if (isActive && toolbar) {
          try {
            const pillLeft = p.offsetLeft;
            const pillWidth = p.offsetWidth;
            const toolbarWidth = toolbar.offsetWidth;
            toolbar.scrollTo({
              left: pillLeft - (toolbarWidth / 2) + (pillWidth / 2),
              behavior: 'smooth'
            });
          } catch (e) { }
        }
      });
      dots.forEach((d, i) => {
        d.classList.toggle('active', i === idx);
      });
    };

    const scrollToSensor = (index) => {
      const idx = parseInt(index, 10);
      if (cards[idx]) {
        const targetLeft = cards[idx].offsetLeft - carousel.offsetLeft;
        carousel.scrollTo({ left: targetLeft, behavior: 'smooth' });
        updateActiveIndicator(idx);
      }
    };

    pills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        const target = pill.getAttribute('data-sensor-target');
        scrollToSensor(target);
      });
    });

    dots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        const target = dot.getAttribute('data-sensor-target');
        scrollToSensor(target);
      });
    });

    let scrollTimeout = null;
    carousel.addEventListener('scroll', () => {
      if (scrollTimeout) cancelAnimationFrame(scrollTimeout);
      scrollTimeout = requestAnimationFrame(() => {
        const scrollLeft = carousel.scrollLeft;
        const cardWidth = cards[0].offsetWidth || carousel.offsetWidth;
        if (cardWidth > 0) {
          const activeIdx = Math.min(cards.length - 1, Math.max(0, Math.round(scrollLeft / cardWidth)));
          updateActiveIndicator(activeIdx);
        }
      });
    }, { passive: true });

    // Soporte de arrastre suave con ratón en PC (Desktop drag-to-scroll sin fuga de memoria en window)
    let isDragging = false;
    let startX = 0;
    let scrollStart = 0;
    let hasDragged = false;

    const onMouseMove = (e) => {
      if (!isDragging) return;
      const dist = e.pageX - startX;
      if (Math.abs(dist) > 5) hasDragged = true;
      carousel.scrollLeft = scrollStart - dist;
    };

    const onMouseUp = () => {
      if (!isDragging) return;
      isDragging = false;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      carousel.style.scrollBehavior = 'smooth';
      carousel.style.scrollSnapType = 'x mandatory';
      if (hasDragged) {
        const cardWidth = cards[0].offsetWidth || carousel.offsetWidth;
        if (cardWidth > 0) {
          const targetIdx = Math.min(cards.length - 1, Math.max(0, Math.round(carousel.scrollLeft / cardWidth)));
          scrollToSensor(targetIdx);
        }
      }
    };

    carousel.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('button, a, input, select, .btn-explain-sensor')) return;
      isDragging = true;
      hasDragged = false;
      startX = e.pageX;
      scrollStart = carousel.scrollLeft;
      carousel.style.scrollBehavior = 'auto';
      carousel.style.scrollSnapType = 'none';
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }

  /**
   * Controlador ergonómico para el Carrusel Tripartito de Surf (Leyes 11, 14 y 18)
   * Sincroniza las 3 tarjetas maestras (Calificación, Fuerza y Previsión) con sus 3 botones
   */
  initSurfCardsCarousel() {
    const carousel = document.getElementById('surf-cards-carousel');
    const toolbar = document.getElementById('surf-nav-toolbar');
    if (!carousel) return;

    const pills = toolbar ? toolbar.querySelectorAll('.surf-nav-pill') : [];
    const slides = carousel.querySelectorAll('.surf-carousel-slide');
    if (!slides.length) return;

    const syncCarouselHeight = (idx) => {
      const slide = slides[idx];
      if (!slide) return;
      const widget = slide.firstElementChild || slide;
      const h = widget.offsetHeight || widget.scrollHeight;
      if (h > 0) {
        carousel.style.height = (h + 8) + 'px';
      }
    };

    const updateActivePill = (idx) => {
      pills.forEach((p, i) => {
        p.classList.toggle('active', i === idx);
      });
      syncCarouselHeight(idx);
    };

    // Inicializar altura ajustada a la primera tarjeta
    setTimeout(() => syncCarouselHeight(0), 50);

    const scrollToSlide = (index) => {
      const idx = parseInt(index, 10);
      if (slides[idx]) {
        const targetLeft = slides[idx].offsetLeft - carousel.offsetLeft;
        carousel.scrollTo({ left: targetLeft, behavior: 'smooth' });
        updateActivePill(idx);
      }
    };

    pills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        const target = pill.getAttribute('data-surf-target');
        scrollToSlide(target);
      });
    });

    let scrollTimeout = null;
    carousel.addEventListener('scroll', () => {
      if (scrollTimeout) cancelAnimationFrame(scrollTimeout);
      scrollTimeout = requestAnimationFrame(() => {
        const scrollLeft = carousel.scrollLeft;
        let closestIdx = 0;
        let minDiff = Infinity;
        slides.forEach((slide, idx) => {
          const slidePos = slide.offsetLeft - carousel.offsetLeft;
          const diff = Math.abs(scrollLeft - slidePos);
          if (diff < minDiff) {
            minDiff = diff;
            closestIdx = idx;
          }
        });
        updateActivePill(closestIdx);
      });
    }, { passive: true });

    // Soporte de arrastre con ratón en escritorio (Windows drag-to-scroll sin fuga de memoria en window)
    let isDragging = false;
    let startX = 0;
    let scrollStart = 0;
    let hasDragged = false;

    const onMouseMove = (e) => {
      if (!isDragging) return;
      const dist = e.pageX - startX;
      if (Math.abs(dist) > 5) hasDragged = true;
      carousel.scrollLeft = scrollStart - dist;
    };

    const onMouseUp = () => {
      if (!isDragging) return;
      isDragging = false;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      carousel.style.scrollBehavior = 'smooth';
      carousel.style.scrollSnapType = 'x mandatory';
      if (hasDragged) {
        let closestIdx = 0;
        let minDiff = Infinity;
        slides.forEach((slide, idx) => {
          const slidePos = slide.offsetLeft - carousel.offsetLeft;
          const diff = Math.abs(carousel.scrollLeft - slidePos);
          if (diff < minDiff) {
            minDiff = diff;
            closestIdx = idx;
          }
        });
        scrollToSlide(closestIdx);
      }
    };

    carousel.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('button, a, input, select, .btn-explain-sensor, .surf-slot-card, .surf-daily-card, .surf-timeline-grid, .surf-daily-cards-grid')) return;
      isDragging = true;
      hasDragged = false;
      startX = e.pageX;
      scrollStart = carousel.scrollLeft;
      carousel.style.scrollBehavior = 'auto';
      carousel.style.scrollSnapType = 'none';
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }

  /**
   * Controlador ergonómico para el Carrusel Tripartito de Cotas de Esquí (Leyes 11, 14 y 18)
   * Sincroniza las 3 cotas (Cumbre, Media Estación y Base) con sus 3 pastillas selectoras
   */
  initSkiCotasCarousels() {
    ['pajares', 'fuentes', 'san_isidro', 'leitariegos'].forEach(rId => {
      const carousel = document.getElementById(`ski-cotas-carousel-${rId}`);
      const toolbar = document.getElementById(`ski-cotas-pills-${rId}`);
      if (!carousel || !toolbar || carousel.dataset.cotasBound === '1') return;
      carousel.dataset.cotasBound = '1';

      const pills = toolbar.querySelectorAll('.ski-cota-tab-pill');
      const slides = carousel.querySelectorAll('.ski-cota-slide');
      if (!slides.length || !pills.length) return;

      const updateActivePill = (idx) => {
        pills.forEach((p, i) => {
          p.classList.toggle('active', i === idx);
        });
      };

      const scrollToCota = (index) => {
        const idx = parseInt(index, 10);
        if (slides[idx]) {
          const targetLeft = slides[idx].offsetLeft - carousel.offsetLeft;
          carousel.scrollTo({ left: targetLeft, behavior: 'smooth' });
          updateActivePill(idx);
        }
      };

      pills.forEach(pill => {
        pill.addEventListener('click', (e) => {
          e.preventDefault();
          this.triggerHaptic();
          const target = pill.getAttribute('data-cota-idx');
          scrollToCota(target);
        });
      });

      let scrollTimeout = null;
      carousel.addEventListener('scroll', () => {
        if (scrollTimeout) cancelAnimationFrame(scrollTimeout);
        scrollTimeout = requestAnimationFrame(() => {
          const scrollLeft = carousel.scrollLeft;
          let closestIdx = 0;
          let minDiff = Infinity;
          slides.forEach((slide, idx) => {
            const slidePos = slide.offsetLeft - carousel.offsetLeft;
            const diff = Math.abs(scrollLeft - slidePos);
            if (diff < minDiff) {
              minDiff = diff;
              closestIdx = idx;
            }
          });
          updateActivePill(closestIdx);
        });
      }, { passive: true });
    });
  }

  /**
   * Controlador para el Selector Ergonómico de Arenales / Rompientes de Surf (Leyes 11, 14 y 18)
   * Despliega el Bottom Sheet táctil y actualiza en 0ms la tarjeta protagonista elegida
   */
  initSurfSpotsSelectorEvents() {
    // Si ya existía un modal previo huérfano en document.body (de un concejo anterior), lo eliminamos
    const orphanModals = document.querySelectorAll('body > #surf-spots-modal');
    orphanModals.forEach(m => m.remove());

    const btnOpen = document.getElementById('btn-open-surf-spot-picker');
    const modal = document.getElementById('surf-spots-modal');
    const btnClose = document.getElementById('btn-close-surf-spots-modal');

    // Mover el modal a document.body para garantizar que position: fixed sea 100% relativo al viewport
    // eliminando cualquier trampa de backdrop-filter o transforms de contenedores padre
    if (modal && modal.parentElement !== document.body) {
      document.body.appendChild(modal);
    }

    if (btnOpen && modal) {
      btnOpen.addEventListener('click', () => {
        this.triggerHaptic();
        this.openModal(modal);
      });
    }

    if (btnClose && modal) {
      btnClose.addEventListener('click', () => {
        this.triggerHaptic();
        this.closeModal(modal);
      });
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeModal(modal);
        }
      });
    }

    // Selección táctil de rompiente/playa en el modal: recalcula estrellas, viento y energía para ese arenal
    document.querySelectorAll('.surf-spot-item-card').forEach(item => {
      item.addEventListener('click', (e) => {
        const beachName = e.currentTarget.dataset.beachName;
        if (!beachName) return;

        this.triggerHaptic();
        this.selectedSurfBeachName = beachName;

        if (modal) {
          this.closeModal(modal);
        }
        this.refreshSurfPanel();
      });
    });
  }

  refreshSurfPanel() {
    try {
      const surfContainer = document.getElementById('panel-surf');
      if (surfContainer && this.weatherData && this.currentConcejo) {
        surfContainer.innerHTML = renderSurfCard(this.weatherData, this.currentConcejo, this.selectedSurfBeachName);
        this.initSurfCardsCarousel();
        this.initSurfSpotsSelectorEvents();
        this.bindCarouselDots('surf-timeline-carousel', 'surf-timeline-dots', '.surf-slot-card');
        this.bindCarouselDots('surf-daily-carousel', 'surf-daily-dots', '.surf-daily-card');
      }
    } catch (e) {
      console.error('[MeteoAstur] Error refrescando Surf & Rompientes:', e);
    }
  }

  initMarineBeachesSelectorEvents() {
    // Si ya existía un modal previo huérfano en document.body (de un concejo anterior), lo eliminamos
    const orphanModals = document.querySelectorAll('body > #marine-beaches-modal');
    orphanModals.forEach(m => m.remove());

    const btnOpen = document.getElementById('btn-open-beach-picker');
    const modal = document.getElementById('marine-beaches-modal');
    const btnClose = document.getElementById('btn-close-marine-beaches-modal');

    // Mover el modal a document.body para garantizar que position: fixed sea 100% relativo al viewport
    if (modal && modal.parentElement !== document.body) {
      document.body.appendChild(modal);
    }

    if (btnOpen && modal) {
      btnOpen.addEventListener('click', () => {
        this.triggerHaptic();
        this.openModal(modal);
      });
    }

    if (btnClose && modal) {
      btnClose.addEventListener('click', () => {
        this.triggerHaptic();
        this.closeModal(modal);
      });
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeModal(modal);
        }
      });
    }

    // Selección táctil de playa en el modal: recalcula bandera teórica y ficha para la playa elegida
    document.querySelectorAll('.marine-beach-item-card').forEach(item => {
      item.addEventListener('click', (e) => {
        const beachName = e.currentTarget.dataset.beachName;
        if (!beachName) return;

        this.triggerHaptic();
        this.selectedMarineBeachName = beachName;

        if (modal) {
          this.closeModal(modal);
        }
        this.refreshMarinePanel();
      });
    });
  }

  refreshMarinePanel() {
    try {
      const marineContainer = document.getElementById('panel-marine');
      if (marineContainer && this.weatherData && this.currentConcejo) {
        marineContainer.innerHTML = renderMarineCard(this.weatherData, this.currentConcejo, this.selectedMarineBeachName);
        scrollTideChartToNow();
        this.initMarineBeachesSelectorEvents();
        this.bindCarouselDots('weekly-tides-carousel', 'weekly-tides-dots', '.tide-day-card');
        this.bindCarouselDots('tide-today-carousel', 'tide-today-dots', '.tide-mini-pill');
      }
    } catch (e) {
      console.error('[MeteoAstur] Error refrescando Playas & Mareas:', e);
    }
  }
}

// Iniciar aplicación al cargar el DOM
MeteoAsturiasApp.prototype.bindCarouselDots = function (carouselId, dotsId, cardSelector) {
  const carousel = document.getElementById(carouselId);
  const dotsContainer = document.getElementById(dotsId);
  if (!carousel || !dotsContainer || carousel.dataset.dotsBound === '1') return;
  carousel.dataset.dotsBound = '1';

  let dots = dotsContainer.querySelectorAll('.sensor-dot, .hero-widget-pill');
  const cards = carousel.querySelectorAll(cardSelector);
  if (!cards.length || !dots.length) return;

  const updateActiveDot = (idx) => {
    dots.forEach((d, i) => {
      const isActive = (i === idx);
      d.classList.toggle('active', isActive);
      if (d.hasAttribute('aria-selected')) {
        d.setAttribute('aria-selected', isActive ? 'true' : 'false');
      }
    });
  };

  const findClosestCardIndex = () => {
    const scrollLeft = carousel.scrollLeft;
    let closestIdx = 0;
    let minDiff = Infinity;
    cards.forEach((card, i) => {
      const cardPos = card.offsetLeft - carousel.offsetLeft;
      const diff = Math.abs(scrollLeft - cardPos);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    });
    return closestIdx;
  };

  const scrollToCard = (index) => {
    const idx = parseInt(index, 10);
    if (cards[idx]) {
      const targetLeft = cards[idx].offsetLeft - carousel.offsetLeft;
      carousel.scrollTo({ left: targetLeft, behavior: 'smooth' });
      updateActiveDot(idx);
    }
  };

  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      e.preventDefault();
      const target = dot.getAttribute('data-sensor-target');
      scrollToCard(target);
    });
  });

  let scrollTimeout = null;
  let lastReportedIdx = -1;
  carousel.addEventListener('scroll', () => {
    if (scrollTimeout) cancelAnimationFrame(scrollTimeout);
    scrollTimeout = requestAnimationFrame(() => {
      const activeIdx = findClosestCardIndex();
      updateActiveDot(activeIdx);
      lastReportedIdx = activeIdx;
    });
  }, { passive: true });

  // Soporte de arrastre suave con ratón en PC (Desktop drag-to-scroll sin fuga de memoria en window)
  let isDragging = false;
  let startX = 0;
  let scrollStart = 0;
  let hasDragged = false;

  const onMouseMove = (e) => {
    if (!isDragging) return;
    const dist = e.pageX - startX;
    if (Math.abs(dist) > 5) hasDragged = true;
    carousel.scrollLeft = scrollStart - dist;
  };

  const onMouseUp = () => {
    if (!isDragging) return;
    isDragging = false;
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    carousel.style.scrollBehavior = 'smooth';
    carousel.style.scrollSnapType = 'x mandatory';
    if (hasDragged) {
      const targetIdx = findClosestCardIndex();
      scrollToCard(targetIdx);
    }
  };

  carousel.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('button, a, input, select, .btn-explain-sensor')) return;
    isDragging = true;
    hasDragged = false;
    startX = e.pageX;
    scrollStart = carousel.scrollLeft;
    carousel.style.scrollBehavior = 'auto';
    carousel.style.scrollSnapType = 'none';
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  });
};
document.addEventListener('DOMContentLoaded', () => {
  window.meteoApp = new MeteoAsturiasApp();
});
