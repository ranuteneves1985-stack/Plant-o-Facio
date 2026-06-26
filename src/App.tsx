/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Shift, Location, SwapOffer } from "./types";
import { DEFAULT_LOCATIONS, getMockShifts, DEFAULT_SWAPS } from "./data/mockData";
import { CalendarView } from "./components/CalendarView";
import { FinancialDashboard } from "./components/FinancialDashboard";
import { RosterGenerator } from "./components/RosterGenerator";
import { LocationManager } from "./components/LocationManager";
import { SwapBoard } from "./components/SwapBoard";
import { BackupManager } from "./components/BackupManager";
import { ShiftModal } from "./components/ShiftModal";

import {
  Calendar as CalendarIcon,
  Layers,
  MapPin,
  Share2,
  Shield,
  TrendingUp,
  Sparkles,
  AlertCircle,
  Heart,
  Check,
  CheckCircle2,
  Clock,
  Briefcase,
  Palette,
  Sun,
  Moon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const THEMES = ['indigo', 'emerald', 'rose', 'violet', 'amber', 'sky'];

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    "calendar" | "financials" | "roster" | "locations" | "swaps" | "settings"
  >("calendar");

  // Core schedules and parameters state
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [swaps, setSwaps] = useState<SwapOffer[]>([]);

  // Theme state
  const [theme, setTheme] = useState<string>(() => localStorage.getItem("plantao_facil_theme") || "indigo");
  const [isAppDarkMode, setIsAppDarkMode] = useState<boolean>(() => localStorage.getItem("plantao_facil_dark_mode") === "true");
  const [isThemeDropdownOpen, setIsThemeDropdownOpen] = useState(false);

  // Modals state
  const [activeModalDate, setActiveModalDate] = useState<string | null>(null);
  const [editingShift, setEditingShift] = useState<Shift | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load from local storage
  useEffect(() => {
    localStorage.setItem("plantao_facil_theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("plantao_facil_dark_mode", String(isAppDarkMode));
  }, [isAppDarkMode]);

  const THEME_COLORS: Record<string, string> = {
    indigo: 'bg-indigo-500',
    emerald: 'bg-emerald-500',
    rose: 'bg-rose-500',
    violet: 'bg-violet-500',
    amber: 'bg-amber-500',
    sky: 'bg-sky-500',
  };

  const handleCycleTheme = () => {
    const currentIndex = THEMES.indexOf(theme);
    const nextIndex = (currentIndex + 1) % THEMES.length;
    setTheme(THEMES[nextIndex]);
  };

  // Load from local storage
  useEffect(() => {
    try {
      const storedShifts = localStorage.getItem("plantao_facil_shifts");
      const storedLocations = localStorage.getItem("plantao_facil_locations");
      const storedSwaps = localStorage.getItem("plantao_facil_swaps");

      if (storedShifts) {
        setShifts(JSON.parse(storedShifts));
      } else {
        const demoShifts = getMockShifts();
        setShifts(demoShifts);
        localStorage.setItem("plantao_facil_shifts", JSON.stringify(demoShifts));
      }

      if (storedLocations) {
        setLocations(JSON.parse(storedLocations));
      } else {
        setLocations(DEFAULT_LOCATIONS);
        localStorage.setItem("plantao_facil_locations", JSON.stringify(DEFAULT_LOCATIONS));
      }

      if (storedSwaps) {
        setSwaps(JSON.parse(storedSwaps));
      } else {
        setSwaps(DEFAULT_SWAPS);
        localStorage.setItem("plantao_facil_swaps", JSON.stringify(DEFAULT_SWAPS));
      }
    } catch (err) {
      console.error("Erro carregando LocalStorage: ", err);
    }
  }, []);

  // Save helper functions
  const saveShiftsToStorage = (updatedShifts: Shift[]) => {
    setShifts(updatedShifts);
    localStorage.setItem("plantao_facil_shifts", JSON.stringify(updatedShifts));
  };

  const saveLocationsToStorage = (updatedLocs: Location[]) => {
    setLocations(updatedLocs);
    localStorage.setItem("plantao_facil_locations", JSON.stringify(updatedLocs));
  };

  const saveSwapsToStorage = (updatedSwaps: SwapOffer[]) => {
    setSwaps(updatedSwaps);
    localStorage.setItem("plantao_facil_swaps", JSON.stringify(updatedSwaps));
  };

  // Modals Handlers
  const handleOpenAddShift = (day: string) => {
    setEditingShift(undefined);
    setActiveModalDate(day);
    setIsModalOpen(true);
  };

  const handleOpenEditShift = (shift: Shift) => {
    setEditingShift(shift);
    setActiveModalDate(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingShift(undefined);
    setActiveModalDate(null);
  };

  // CRUD Shift operations
  const handleSaveShift = (shiftData: Omit<Shift, "id"> & { id?: string }) => {
    if (shiftData.id) {
      // Editing Mode
      const updated = shifts.map((s) =>
        s.id === shiftData.id ? { ...s, ...shiftData } as Shift : s
      );
      saveShiftsToStorage(updated);
    } else {
      // Creating Mode
      const newShift: Shift = {
        ...shiftData,
        id: "shift_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      };
      saveShiftsToStorage([...shifts, newShift]);
    }
    handleCloseModal();
  };

  const handleDeleteShift = (id: string) => {
    const updated = shifts.filter((s) => s.id !== id);
    saveShiftsToStorage(updated);
    handleCloseModal();
  };

  // Scale Automation callback
  const handleGenerateRoster = (generatedList: Omit<Shift, "id">[]) => {
    const preparedList: Shift[] = generatedList.map((g, idx) => ({
      ...g,
      id: "sh_gen_" + Date.now() + "_" + idx + "_" + Math.floor(Math.random() * 200),
    }));
    const updated = [...shifts, ...preparedList];
    saveShiftsToStorage(updated);
  };

  // CRUD Work Locations
  const handleAddLocation = (locData: Omit<Location, "id">) => {
    const newLoc: Location = {
      ...locData,
      id: "loc_" + Date.now(),
    };
    saveLocationsToStorage([...locations, newLoc]);
  };

  const handleEditLocation = (locData: Location) => {
    const updated = locations.map((l) => (l.id === locData.id ? locData : l));
    saveLocationsToStorage(updated);
  };

  const handleDeleteLocation = (id: string) => {
    const updated = locations.filter((l) => l.id !== id);
    saveLocationsToStorage(updated);
  };

  // CRUD Swap requests
  const handleAddSwap = (swapData: Omit<SwapOffer, "id">) => {
    const newSwap: SwapOffer = {
      ...swapData,
      id: "swap_" + Date.now(),
    };
    saveSwapsToStorage([...swaps, newSwap]);
  };

  const handleDeleteSwap = (id: string) => {
    const updated = swaps.filter((sw) => sw.id !== id);
    saveSwapsToStorage(updated);
  };

  // Settings & Backups callback handlers
  const handleImportBackup = (backupData: {
    shifts: Shift[];
    locations: Location[];
    swaps: SwapOffer[];
  }) => {
    saveShiftsToStorage(backupData.shifts);
    saveLocationsToStorage(backupData.locations);
    saveSwapsToStorage(backupData.swaps);
  };

  const handleClearAllData = () => {
    saveShiftsToStorage([]);
    saveLocationsToStorage([]);
    saveSwapsToStorage([]);
  };

  const handleClearShiftsOnly = () => {
    saveShiftsToStorage([]);
  };

  const handleResetToDemo = () => {
    const demoShifts = getMockShifts();
    saveShiftsToStorage(demoShifts);
    saveLocationsToStorage(DEFAULT_LOCATIONS);
    saveSwapsToStorage(DEFAULT_SWAPS);
  };

  return (
    <div className={`min-h-screen flex flex-col antialiased selection:bg-indigo-600 selection:text-white pb-12 ${theme !== 'indigo' ? `theme-${theme} ` : ''} ${isAppDarkMode ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
      {/* Visual top bar header */}
      <header className={`border-b sticky top-0 z-40 shadow-xs ${isAppDarkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-150 transition-transform hover:scale-105">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className={`text-lg font-black tracking-tight leading-none ${isAppDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                Plantão Fácil
              </h1>
              <p className={`text-[10px] font-bold mt-1 tracking-wider uppercase ${isAppDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                Escalas de Saúde
              </p>
            </div>
          </div>

          {/* Ad-free Premium badge for extreme satisfaction */}
          <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 border rounded-full text-xs font-bold leading-none select-none ${isAppDarkMode ? 'bg-emerald-900/30 border-emerald-800 text-emerald-400' : 'bg-emerald-50 border-emerald-100 text-emerald-800'}`}>
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Versão Premium Livre de Propaganda</span>
          </div>

          {/* User information display */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setIsThemeDropdownOpen(!isThemeDropdownOpen)}
                className={`p-1.5 rounded-lg transition-colors ${isAppDarkMode ? 'text-gray-400 hover:text-indigo-400 hover:bg-gray-800' : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                title="Escolher Cor do Tema"
              >
                <Palette className="w-5 h-5" />
              </button>
              {isThemeDropdownOpen && (
                <div className={`absolute right-0 mt-2 p-2 rounded-xl border shadow-lg z-50 flex gap-2 ${isAppDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                  {THEMES.map(t => (
                    <button
                      key={t}
                      onClick={() => { setTheme(t); setIsThemeDropdownOpen(false); }}
                      className={`w-6 h-6 rounded-full cursor-pointer ring-offset-2 transition-all ${THEME_COLORS[t]} ${theme === t ? (isAppDarkMode ? 'ring-2 ring-gray-400 ring-offset-gray-800' : 'ring-2 ring-gray-400') : 'hover:scale-110'}`}
                      title={t}
                    />
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => setIsAppDarkMode(!isAppDarkMode)}
              className={`p-1.5 rounded-lg transition-colors ${isAppDarkMode ? 'text-amber-400 hover:bg-gray-800' : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
              title="Trocar Fundo (Claro/Escuro)"
            >
              {isAppDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="text-right hidden md:block">
                <span className={`text-xs font-bold block max-w-[170px] truncate leading-none ${isAppDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  ranuteneves1985@gmail.com
                </span>
                <span className="text-[10px] text-emerald-500 font-semibold italic mt-0.5 block">
                  Privacidade Ativa
                </span>
              </div>
              <div className={`w-8 h-8 rounded-full font-mono text-xs font-bold flex items-center justify-center border ${isAppDarkMode ? 'bg-indigo-900/30 text-indigo-400 border-indigo-800' : 'bg-indigo-50 text-indigo-700 border-indigo-100'}`}>
                R
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main dashboard body and sub-modules */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 mt-6 w-full space-y-6">
        {/* Navigation tabs selector */}
        <div className={`flex flex-wrap gap-1.5 p-1 rounded-2xl border shadow-sm max-w-fit ${isAppDarkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'}`}>
          <button
            onClick={() => setActiveTab("calendar")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer
              ${activeTab === "calendar" ? "bg-indigo-600 text-white shadow-sm" : (isAppDarkMode ? "text-gray-400 hover:text-gray-200 hover:bg-gray-800" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50")}
            `}
          >
            <CalendarIcon className="w-4.5 h-4.5 shrink-0" />
            <span>Escala & Agenda</span>
          </button>

          <button
            onClick={() => setActiveTab("financials")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer
              ${activeTab === "financials" ? "bg-indigo-600 text-white shadow-sm" : (isAppDarkMode ? "text-gray-400 hover:text-gray-200 hover:bg-gray-800" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50")}
            `}
          >
            <TrendingUp className="w-4.5 h-4.5 shrink-0" />
            <span>Rendimentos</span>
          </button>

          <button
            onClick={() => setActiveTab("roster")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer
              ${activeTab === "roster" ? "bg-indigo-600 text-white shadow-sm" : (isAppDarkMode ? "text-gray-400 hover:text-gray-200 hover:bg-gray-800" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50")}
            `}
          >
            <Layers className="w-4.5 h-4.5 shrink-0" />
            <span>Gerar Escala</span>
          </button>

          <button
            onClick={() => setActiveTab("locations")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer
              ${activeTab === "locations" ? "bg-indigo-600 text-white shadow-sm" : (isAppDarkMode ? "text-gray-400 hover:text-gray-200 hover:bg-gray-800" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50")}
            `}
          >
            <Briefcase className="w-4.5 h-4.5 shrink-0" />
            <span>Postos de Trabalho</span>
          </button>

          <button
            onClick={() => setActiveTab("swaps")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer
              ${activeTab === "swaps" ? "bg-indigo-600 text-white shadow-sm" : (isAppDarkMode ? "text-gray-400 hover:text-gray-200 hover:bg-gray-800" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50")}
            `}
          >
            <Share2 className="w-4.5 h-4.5 shrink-0" />
            <span>Mural Trocas</span>
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer
              ${activeTab === "settings" ? "bg-indigo-600 text-white shadow-sm" : (isAppDarkMode ? "text-gray-400 hover:text-gray-200 hover:bg-gray-800" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50")}
            `}
          >
            <Shield className="w-4.5 h-4.5 shrink-0" />
            <span>Backup & Ajuda</span>
          </button>
        </div>

        {/* Dynamic active frame */}
        <div className="pt-2">
          {activeTab === "calendar" && (
            <CalendarView
              shifts={shifts}
              locations={locations}
              onAddShift={handleOpenAddShift}
              onEditShift={handleOpenEditShift}
              isAppDarkMode={isAppDarkMode}
            />
          )}

          {activeTab === "financials" && (
            <FinancialDashboard shifts={shifts} locations={locations} />
          )}

          {activeTab === "roster" && (
            <RosterGenerator locations={locations} onGenerate={handleGenerateRoster} />
          )}

          {activeTab === "locations" && (
            <LocationManager
              locations={locations}
              onAddLocation={handleAddLocation}
              onEditLocation={handleEditLocation}
              onDeleteLocation={handleDeleteLocation}
            />
          )}

          {activeTab === "swaps" && (
            <SwapBoard
              shifts={shifts}
              locations={locations}
              swaps={swaps}
              onAddSwap={handleAddSwap}
              onDeleteSwap={handleDeleteSwap}
            />
          )}

          {activeTab === "settings" && (
            <BackupManager
              shifts={shifts}
              locations={locations}
              swaps={swaps}
              onImportBackup={handleImportBackup}
              onClearAllData={handleClearAllData}
              onClearShiftsOnly={handleClearShiftsOnly}
              onResetToDemo={handleResetToDemo}
            />
          )}
        </div>
      </main>

      {/* Renders Shift popup Modal dynamically */}
      {isModalOpen && (
        <ShiftModal
          shift={editingShift}
          locations={locations}
          defaultDate={activeModalDate || undefined}
          onClose={handleCloseModal}
          onSave={handleSaveShift}
          onDelete={handleDeleteShift}
        />
      )}
    </div>
  );
}
