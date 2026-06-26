/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Shift, Location } from "../types";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, MapPin, Clock, DollarSign, Users, AlertCircle, Sparkles, CheckCircle2, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CalendarViewProps {
  shifts: Shift[];
  locations: Location[];
  onAddShift: (day: string) => void;
  onEditShift: (shift: Shift) => void;
  isAppDarkMode?: boolean;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  shifts,
  locations,
  onAddShift,
  onEditShift,
  isAppDarkMode = false,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 5, 20)); // Base initial date to June 2026 (matching system timestamp)
  const [selectedDateStr, setSelectedDateStr] = useState<string>("2026-06-20");
  const isDarkMode = isAppDarkMode;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthsBr = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  // Days in month
  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  // Day of week of 1st day (0 = Sunday, 6 = Saturday)
  const getFirstDayOfWeek = (y: number, m: number) => new Date(y, m, 1).getDay();

  const daysCount = getDaysInMonth(year, month);
  const firstDayWeeklyIdx = getFirstDayOfWeek(year, month);

  // Navigate calendar months
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const padZero = (num: number) => String(num).padStart(2, "0");

  const formattedDateString = (day: number) => {
    return `${year}-${padZero(month + 1)}-${padZero(day)}`;
  };

  // Compile calendar cells
  const cells: { day: number | null; dateStr: string | null }[] = [];
  
  // Padding for start of week
  for (let i = 0; i < firstDayWeeklyIdx; i++) {
    cells.push({ day: null, dateStr: null });
  }

  // Days of this month
  for (let d = 1; d <= daysCount; d++) {
    cells.push({ day: d, dateStr: formattedDateString(d) });
  }

  // Find shifts relative to a specific date
  const getShiftsByDate = (dateStr: string) => {
    return shifts.filter((s) => s.date === dateStr);
  };

  const selectedShifts = selectedDateStr ? getShiftsByDate(selectedDateStr) : [];

  // Helper info
  const formatBRL = (val: number) => {
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  const getStatusBadge = (status: Shift["status"]) => {
    switch (status) {
      case "scheduled":
        return <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-100 flex items-center gap-1">● Agendado</span>;
      case "completed":
        return <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-100 flex items-center gap-1">✓ Realizado</span>;
      case "paid":
        return <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1">✓ Pago</span>;
      case "canceled":
        return <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 text-gray-500 border border-gray-200 flex items-center gap-1">Cancelado</span>;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Calendar Grid card */}
      <div className={`lg:col-span-7 rounded-2xl shadow-sm border p-6 flex flex-col justify-between transition-colors duration-300 ${isDarkMode ? 'bg-gray-950 border-gray-800 text-gray-100' : 'bg-white border-gray-100 text-gray-900'}`}>
        <div>
          {/* Header Controls */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className={`p-2.5 rounded-xl hidden sm:block ${isDarkMode ? 'bg-indigo-900/40 text-indigo-400' : 'bg-indigo-50 text-indigo-700'}`}>
                <CalendarIcon className="w-5 h-5" />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {/* Seleção Dinâmica de Mês */}
                <select
                  value={month}
                  onChange={(e) => setCurrentDate(new Date(year, parseInt(e.target.value, 10), 1))}
                  className={`px-2.5 py-1.5 border rounded-xl text-sm font-bold outline-none cursor-pointer transition-colors ${
                    isDarkMode ? 'bg-gray-900 hover:bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-900'
                  }`}
                >
                  {monthsBr.map((mName, idx) => (
                    <option key={idx} value={idx}>
                      {mName}
                    </option>
                  ))}
                </select>

                {/* Seleção Dinâmica de Ano */}
                <select
                  value={year}
                  onChange={(e) => setCurrentDate(new Date(parseInt(e.target.value, 10), month, 1))}
                  className={`px-2.5 py-1.5 border rounded-xl text-sm font-bold outline-none cursor-pointer transition-colors ${
                    isDarkMode ? 'bg-gray-900 hover:bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-900'
                  }`}
                >
                  {Array.from({ length: 12 }, (_, i) => 2024 + i).map((yNum) => (
                    <option key={yNum} value={yNum}>
                      {yNum}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className={`flex items-center gap-1 p-1 rounded-xl border ${isDarkMode ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-100'}`}>
              <button
                onClick={handlePrevMonth}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${isDarkMode ? 'hover:bg-gray-800 text-gray-400 hover:text-white' : 'hover:bg-white hover:shadow-xs text-gray-600'}`}
                aria-label="Militar mês anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                onClick={() => setCurrentDate(new Date(2026, 5, 20))}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer ${isDarkMode ? 'hover:bg-gray-800 text-gray-300 hover:text-white' : 'hover:bg-white hover:shadow-xs text-gray-700'}`}
              >
                Hoje
              </button>
              <button
                onClick={handleNextMonth}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${isDarkMode ? 'hover:bg-gray-800 text-gray-400 hover:text-white' : 'hover:bg-white hover:shadow-xs text-gray-600'}`}
                aria-label="Próximo mês"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Weekday Labels */}
          <div className={`grid grid-cols-7 text-center text-xs font-semibold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            <div>Dom</div>
            <div>Seg</div>
            <div>Ter</div>
            <div>Qua</div>
            <div>Qui</div>
            <div>Sex</div>
            <div>Sáb</div>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, index) => {
              const isToday =
                cell.dateStr === "2026-06-20"; // Hardcoded system mock date for pristine display accuracy!
              const isSelected = selectedDateStr === cell.dateStr;
              const hasDate = cell.day !== null;
              const cellShifts = cell.dateStr ? getShiftsByDate(cell.dateStr) : [];

              return (
                <div
                  key={index}
                  onClick={() => {
                    if (cell.dateStr) setSelectedDateStr(cell.dateStr);
                  }}
                  className={`min-h-[76px] p-1.5 flex flex-col justify-between border rounded-xl transition-all cursor-pointer select-none relative
                    ${!hasDate ? "border-transparent bg-transparent cursor-default pointer-events-none" : ""}
                    ${hasDate && isSelected ? (isDarkMode ? "border-indigo-500 bg-indigo-900/40 ring-1 ring-indigo-500" : "border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-500") : (isDarkMode ? "border-gray-800 hover:border-gray-700 hover:bg-gray-800/50" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50/50")}
                    ${hasDate && isToday && !isSelected ? (isDarkMode ? "bg-amber-900/20 border-amber-700/50" : "bg-amber-50/40 border-amber-300") : ""}
                  `}
                >
                  {hasDate && (
                    <>
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-sm font-semibold leading-none flex items-center justify-center rounded-md h-6 w-6 font-mono
                            ${isToday ? "bg-amber-500 text-white font-bold" : isSelected ? (isDarkMode ? "text-indigo-400" : "text-indigo-700") : (isDarkMode ? "text-gray-300" : "text-gray-700")}
                          `}
                        >
                          {cell.day}
                        </span>
                        {cellShifts.length > 0 && (
                          <span className={`text-[10px] font-bold font-mono px-1 rounded ${isDarkMode ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-400"}`}>
                            {cellShifts.length}
                          </span>
                        )}
                      </div>

                      {/* Display shift snippets color-coded */}
                      <div className="space-y-0.5 mt-1 max-h-[50px] overflow-y-auto custom-scrollbar">
                        {cellShifts.map((shift) => {
                          const loc = locations.find((l) => l.id === shift.locationId);
                          const tagColor = loc?.color || "#cbd5e1";
                          const isPaid = shift.status === "paid";
                          const isCanceled = shift.status === "canceled";
                          
                          return (
                            <div
                              key={shift.id}
                              className={`text-[9px] font-medium leading-tight truncate px-1 py-0.5 rounded flex items-center gap-1 border ${isCanceled ? "line-through opacity-50 bg-gray-100/50 border-gray-200" : ""}`}
                              style={{
                                backgroundColor: isCanceled ? undefined : (isPaid ? `${tagColor}15` : `${tagColor}10`),
                                color: isCanceled ? "#94a3b8" : tagColor,
                                borderColor: isCanceled ? undefined : `${tagColor}30`,
                              }}
                              title={`${shift.title} (${shift.period === "day" ? "Dia" : "Noite"})`}
                            >
                              <span
                                className="w-1 h-1 rounded-full shrink-0"
                                style={{ backgroundColor: isCanceled ? "#94a3b8" : tagColor }}
                              />
                              <span className="shrink-0 text-[8px]" role="img" aria-label={shift.period === "day" ? "Dia" : "Noite"}>
                                {shift.period === "day" ? "☀️" : "🌙"}
                              </span>
                              <span className="truncate">{shift.title}</span>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Info Legend */}
        <div className={`mt-6 pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${isDarkMode ? 'border-gray-800 text-gray-400' : 'border-gray-100 text-gray-500'}`}>
          <div className="flex items-center gap-3">
            <span className={`font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Marcadores:</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Pago</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Pendente</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              <span>Agendado</span>
            </div>
          </div>
          <div className={`font-mono text-[10px] ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Selecione um dia para ver ou criar plantões
          </div>
        </div>
      </div>

      {/* Selected Day Details Panel */}
      <div className={`lg:col-span-5 rounded-2xl shadow-sm border p-6 flex flex-col justify-between h-[640px] transition-colors duration-300 ${isDarkMode ? 'bg-gray-950 border-gray-800' : 'bg-white border-gray-100'}`}>
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header of details panel */}
          <div className={`flex items-center justify-between pb-4 border-b mb-4 shrink-0 ${isDarkMode ? 'border-gray-800' : 'border-gray-100'}`}>
            <div>
              <h3 className={`font-bold tracking-tight ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                Escala de Plantões
              </h3>
              <p className="text-xs text-gray-500 font-medium font-mono mt-0.5">
                {selectedDateStr ? (() => {
                  const [y, m, d] = selectedDateStr.split("-").map(Number);
                  const dateObj = new Date(y, m - 1, d);
                  return dateObj.toLocaleDateString("pt-BR", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  });
                })() : "Nenhuma data selecionada"}
              </p>
            </div>

            {selectedDateStr && (
              <button
                onClick={() => onAddShift(selectedDateStr)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer select-none"
              >
                <Plus className="w-4 h-4" />
                Novo
              </button>
            )}
          </div>

          {/* Main scrollable area containing both sections */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-6 custom-scrollbar">
            {/* Section 1: Plantões do Dia Selecionado */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full" />
                  No Dia Selecionado ({selectedShifts.length})
                </span>
                {selectedDateStr && (
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${isDarkMode ? 'text-indigo-400 bg-indigo-900/30 border-indigo-500/30' : 'text-indigo-600 bg-indigo-50/50 border-indigo-100/30'}`}>
                    {(() => {
                      const [y, m, d] = selectedDateStr.split("-").map(Number);
                      const dateObj = new Date(y, m - 1, d);
                      return dateObj.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
                    })()}
                  </span>
                )}
              </div>
              
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {selectedShifts.length > 0 ? (
                    selectedShifts.map((shift) => {
                      const loc = locations.find((l) => l.id === shift.locationId);
                      const locColor = loc?.color || "#6366f1";
                      
                      return (
                        <motion.div
                          key={`day_${shift.id}`}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          onClick={() => onEditShift(shift)}
                          className={`group p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                            shift.status === "canceled" 
                              ? (isDarkMode ? "bg-gray-900 border-gray-800 opacity-70" : "bg-gray-50 border-gray-200 opacity-70") 
                              : (isDarkMode ? "border-gray-800 hover:border-gray-700 bg-gray-900/50 hover:bg-gray-800" : "border-gray-100 hover:border-gray-200 bg-gray-50/30 hover:bg-white hover:shadow-xs")
                          }`}
                        >
                          <span
                            className="absolute left-0 top-0 bottom-0 w-1.5"
                            style={{ backgroundColor: shift.status === "canceled" ? "#94a3b8" : locColor }}
                          />

                          <div className="pl-2">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div>
                                <h4 className={`text-sm font-bold transition-colors flex items-center gap-1.5 ${shift.status === "canceled" ? (isDarkMode ? "line-through text-gray-600" : "line-through text-gray-500") : (isDarkMode ? "text-gray-200 group-hover:text-indigo-400" : "text-gray-900 group-hover:text-indigo-600")}`}>
                                  <span className="text-base" role="img" aria-label={shift.period === "day" ? "Dia" : "Noite"}>
                                    {shift.period === "day" ? "☀️" : "🌙"}
                                  </span>
                                  <span>{shift.title}</span>
                                </h4>
                                <div className="flex items-center gap-1 text-xs mt-0.5">
                                  <MapPin className={`w-3.5 h-3.5 shrink-0 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                                  <span className={shift.status === "canceled" ? (isDarkMode ? "line-through text-gray-500" : "line-through text-gray-400") : (isDarkMode ? "font-medium text-gray-400" : "font-medium text-gray-500")}>{loc?.name || "Local não cadastrado"}</span>
                                </div>
                              </div>
                              {getStatusBadge(shift.status)}
                            </div>

                            {/* Shift Specifics */}
                            <div className={`grid grid-cols-2 gap-2 text-xs font-medium pt-2 border-t mt-2 ${isDarkMode ? 'text-gray-400 border-gray-800/50' : 'text-gray-500 border-gray-50'}`}>
                              <div className="flex items-center gap-1.5">
                                <Clock className={`w-3.5 h-3.5 shrink-0 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                                <span>
                                  {shift.startTime} ({shift.durationHours}h)
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 font-mono text-gray-700">
                                <DollarSign className={`w-3.5 h-3.5 shrink-0 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-500'}`} />
                                <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{formatBRL(shift.totalEarnings)}</span>
                              </div>
                            </div>

                            {/* Coworker & Notes */}
                            {(shift.coworker || shift.notes) && (
                              <div className={`mt-2.5 pt-2 border-t space-y-1 ${isDarkMode ? 'border-gray-800/50' : 'border-gray-50'}`}>
                                {shift.coworker && (
                                  <div className={`flex items-center gap-1.5 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                    <Users className={`w-3.5 h-3.5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                                    <span>Clínico: <strong className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{shift.coworker}</strong></span>
                                  </div>
                                )}
                                {shift.notes && (
                                  <p className={`text-[11px] leading-relaxed italic p-1.5 rounded-lg border ${isDarkMode ? 'text-gray-400 bg-gray-900 border-gray-800' : 'text-gray-400 bg-gray-50 border-gray-100/50'}`}>
                                    "{shift.notes}"
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })
                  ) : (
                    <div className={`py-6 text-center border border-dashed rounded-xl ${isDarkMode ? 'border-gray-800 bg-gray-900/50' : 'border-gray-150 bg-gray-50/20'}`}>
                      <div className={`inline-flex p-2 rounded-full mb-1 ${isDarkMode ? 'bg-gray-800 text-gray-500' : 'bg-gray-50 text-gray-400'}`}>
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <h4 className={`text-xs font-semibold ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Sem plantões neste dia</h4>
                      <p className={`text-[10px] max-w-[200px] mx-auto mt-0.5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        Toque em "Novo" para agendar um plantão especial para esta data.
                      </p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Section 2: Todos os Plantões da Escala */}
            <div className={`pt-4 border-t ${isDarkMode ? 'border-gray-800' : 'border-gray-100'}`}>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                Todos os Plantões da Escala ({shifts.length})
              </span>

              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {shifts.length > 0 ? (
                    [...shifts].sort((a, b) => a.date.localeCompare(b.date)).map((shift) => {
                      const loc = locations.find((l) => l.id === shift.locationId);
                      const locColor = loc?.color || "#6366f1";
                      
                      return (
                        <motion.div
                          key={`all_${shift.id}`}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          onClick={() => onEditShift(shift)}
                          className={`group p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                            shift.status === "canceled" 
                              ? (isDarkMode ? "bg-gray-900 border-gray-800 opacity-70" : "bg-gray-50 border-gray-200 opacity-70") 
                              : (isDarkMode ? "border-gray-800 hover:border-gray-700 bg-gray-900/50 hover:bg-gray-800" : "border-gray-100 hover:border-gray-200 bg-gray-50/30 hover:bg-white hover:shadow-xs")
                          }`}
                        >
                          <span
                            className="absolute left-0 top-0 bottom-0 w-1.5"
                            style={{ backgroundColor: shift.status === "canceled" ? "#94a3b8" : locColor }}
                          />

                          <div className="pl-2">
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${isDarkMode ? 'text-indigo-400 bg-indigo-900/30' : 'text-indigo-600 bg-indigo-50'}`}>
                                {(() => {
                                  const [y, m, d] = shift.date.split("-").map(Number);
                                  const dateObj = new Date(y, m - 1, d);
                                  return dateObj.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
                                })()}
                              </span>
                              <span className="text-[10px] text-gray-400 font-medium">
                                {(() => {
                                  const [y, m, d] = shift.date.split("-").map(Number);
                                  const dateObj = new Date(y, m - 1, d);
                                  return dateObj.toLocaleDateString("pt-BR", { weekday: "short" });
                                })()}
                              </span>
                            </div>

                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div>
                                <h4 className={`text-sm font-bold transition-colors flex items-center gap-1.5 ${shift.status === "canceled" ? (isDarkMode ? "line-through text-gray-600" : "line-through text-gray-500") : (isDarkMode ? "text-gray-200 group-hover:text-indigo-400" : "text-gray-900 group-hover:text-indigo-600")}`}>
                                  <span className="text-base" role="img" aria-label={shift.period === "day" ? "Dia" : "Noite"}>
                                    {shift.period === "day" ? "☀️" : "🌙"}
                                  </span>
                                  <span>{shift.title}</span>
                                </h4>
                                <div className="flex items-center gap-1 text-xs mt-0.5">
                                  <MapPin className={`w-3.5 h-3.5 shrink-0 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                                  <span className={shift.status === "canceled" ? (isDarkMode ? "line-through text-gray-500" : "line-through text-gray-400") : (isDarkMode ? "font-medium text-gray-400" : "font-medium text-gray-500")}>{loc?.name || "Local não cadastrado"}</span>
                                </div>
                              </div>
                              {getStatusBadge(shift.status)}
                            </div>

                            {/* Shift Specifics */}
                            <div className={`grid grid-cols-2 gap-2 text-xs font-medium pt-2 border-t mt-2 ${isDarkMode ? 'text-gray-400 border-gray-800/50' : 'text-gray-500 border-gray-50'}`}>
                              <div className="flex items-center gap-1.5">
                                <Clock className={`w-3.5 h-3.5 shrink-0 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                                <span>
                                  {shift.startTime} ({shift.durationHours}h)
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 font-mono text-gray-700">
                                <DollarSign className={`w-3.5 h-3.5 shrink-0 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-500'}`} />
                                <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{formatBRL(shift.totalEarnings)}</span>
                              </div>
                            </div>

                            {/* Coworker & Notes */}
                            {(shift.coworker || shift.notes) && (
                              <div className={`mt-2.5 pt-2 border-t space-y-1 ${isDarkMode ? 'border-gray-800/50' : 'border-gray-50'}`}>
                                {shift.coworker && (
                                  <div className={`flex items-center gap-1.5 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                    <Users className={`w-3.5 h-3.5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                                    <span>Clínico: <strong className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{shift.coworker}</strong></span>
                                  </div>
                                )}
                                {shift.notes && (
                                  <p className={`text-[11px] leading-relaxed italic p-1.5 rounded-lg border ${isDarkMode ? 'text-gray-400 bg-gray-900 border-gray-800' : 'text-gray-400 bg-gray-50 border-gray-100/50'}`}>
                                    "{shift.notes}"
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })
                  ) : (
                    <div className="py-12 text-center">
                      <div className={`inline-flex p-3 rounded-full mb-3 ${isDarkMode ? 'bg-gray-900 text-gray-500' : 'bg-gray-50 text-gray-400'}`}>
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <h4 className={`text-sm font-semibold ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Sem plantões cadastrados</h4>
                      <p className={`text-xs max-w-[200px] mx-auto mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        Sua escala completa de trabalho está vazia no momento.
                      </p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Badge & Security Certification */}
        <div className={`bg-gradient-to-r p-4 rounded-xl border mt-6 flex items-start gap-3 ${isDarkMode ? 'from-emerald-950 via-teal-950/50 to-blue-950/50 border-emerald-900' : 'from-emerald-50/50 via-teal-50/30 to-blue-50/50 border-emerald-100/30'}`}>
          <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${isDarkMode ? 'bg-emerald-900/50 text-emerald-400' : 'bg-emerald-100 text-emerald-800'}`}>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <h5 className={`text-xs font-bold flex items-center gap-1.5 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
              <span>Versão Sem Anúncios Ativa</span>
              <span className="bg-emerald-600 text-white text-[9px] font-black uppercase px-1 py-0.2 rounded leading-none">PRO</span>
            </h5>
            <p className={`text-[10px] mt-1 leading-relaxed ${isDarkMode ? 'text-emerald-700/70' : 'text-gray-500'}`}>
              O Plantão Fácil original contém anúncios abusivos. Esta versão web customizada oferece controle total sem propagandas, com privacidade local blindada devidamente protegida.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
