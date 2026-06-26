/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Shift, Location } from "../types";
import { Calendar, Compass, HelpCircle, Check, AlertCircle, Play, Layers } from "lucide-react";

interface RosterGeneratorProps {
  locations: Location[];
  onGenerate: (generatedShifts: Omit<Shift, "id">[]) => void;
}

type RecurrenceType = "12x36" | "12x60" | "24x72" | "interval" | "weekly";

export const RosterGenerator: React.FC<RosterGeneratorProps> = ({
  locations,
  onGenerate,
}) => {
  // State for basic shift template
  const [title, setTitle] = useState("Plantão Médico");
  const [locationId, setLocationId] = useState(locations[0]?.id || "");
  const [startTime, setStartTime] = useState("07:00");
  const [durationHours, setDurationHours] = useState(12);
  const [rateType, setRateType] = useState<"fixed" | "hourly">("fixed");
  const [rateValue, setRateValue] = useState(1000);
  const [period, setPeriod] = useState<"day" | "night">("day");
  const [coworker, setCoworker] = useState("");
  const [notes, setNotes] = useState("");

  // Recurrence states
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>("12x36");
  const [customIntervalDays, setCustomIntervalDays] = useState(4);
  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>([]); // 0 = Sun, 1 = Mon ...

  // Time boundaries
  const [startDateStr, setStartDateStr] = useState("2026-06-01");
  const [limitType, setLimitType] = useState<"date" | "count">("count");
  const [endDateStr, setEndDateStr] = useState("2026-06-30");
  const [repeatCount, setRepeatCount] = useState(10);

  // Preview generated shifts
  const [previewShifts, setPreviewShifts] = useState<Omit<Shift, "id">[]>([]);
  const [successMsg, setSuccessMsg] = useState("");

  const weekdaysList = [
    { label: "Dom", value: 0 },
    { label: "Seg", value: 1 },
    { label: "Ter", value: 2 },
    { label: "Qua", value: 3 },
    { label: "Qui", value: 4 },
    { label: "Sex", value: 5 },
    { label: "Sáb", value: 6 },
  ];

  const handleWeekdayToggle = (val: number) => {
    if (selectedWeekdays.includes(val)) {
      setSelectedWeekdays(selectedWeekdays.filter((v) => v !== val));
    } else {
      setSelectedWeekdays([...selectedWeekdays, val]);
    }
  };

  const calculateTotalEarnings = (rateT: "fixed" | "hourly", val: number, dur: number) => {
    return rateT === "fixed" ? val : val * dur;
  };

  const handlePreview = () => {
    const list: Omit<Shift, "id">[] = [];
    const baseDate = new Date(startDateStr + "T00:00:00");
    if (isNaN(baseDate.getTime())) {
      alert("Por favor, insira uma data de início válida.");
      return;
    }

    const calculatedTotal = calculateTotalEarnings(rateType, rateValue, durationHours);

    const makeShiftObject = (dateObj: Date): Omit<Shift, "id"> => {
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, "0");
      const day = String(dateObj.getDate()).padStart(2, "0");
      const dateStr = `${year}-${month}-${day}`;

      return {
        title,
        locationId,
        date: dateStr,
        startTime,
        durationHours,
        period: period as any,
        rateType,
        rateValue,
        totalEarnings: calculatedTotal,
        status: "scheduled",
        coworker: coworker || undefined,
        notes: notes || undefined,
        alarmEnabled: true,
        alarmMinutesBefore: 60,
      };
    };

    // Standard intervals for shift schedules
    let dayIncrement = 1;
    if (recurrenceType === "12x36") {
      dayIncrement = 2; // Rests 36h equals working every 2 days
    } else if (recurrenceType === "12x60") {
      dayIncrement = 3; // Rests 60h equals working every 3 days
    } else if (recurrenceType === "24x72") {
      dayIncrement = 4; // Rests 72h equals working every 4 days
    } else if (recurrenceType === "interval") {
      dayIncrement = customIntervalDays;
    }

    const maxSafetyCount = 1000;
    
    if (recurrenceType === "weekly") {
      if (selectedWeekdays.length === 0) {
        alert("Escolha pelo menos um dia da semana para o agendamento semanal.");
        return;
      }

      let currentDateRunner = new Date(baseDate);
      let count = 0;
      let iterations = 0;
      const maxIterations = limitType === "date" ? 3650 : 365; // Let weekly checks span up to 10 years if requested by date!

      while (iterations < maxIterations && count < (limitType === "count" ? repeatCount : maxSafetyCount)) {
        const currentWd = currentDateRunner.getDay();
        if (selectedWeekdays.includes(currentWd)) {
          // Check limits
          if (limitType === "date") {
            const endLimitDate = new Date(endDateStr + "T00:00:00");
            if (currentDateRunner > endLimitDate) break;
          }
          list.push(makeShiftObject(new Date(currentDateRunner)));
          count++;
        }
        currentDateRunner.setDate(currentDateRunner.getDate() + 1);
        iterations++;
      }
    } else {
      // Interval-based rosters (12x36, 12x60, 24x72, custom interval)
      let currentDateRunner = new Date(baseDate);
      const totalToGenerate = limitType === "count" ? repeatCount : maxSafetyCount;

      for (let i = 0; i < totalToGenerate; i++) {
        if (limitType === "date") {
          const endLimitDate = new Date(endDateStr + "T00:00:00");
          if (currentDateRunner > endLimitDate) break;
        }

        list.push(makeShiftObject(new Date(currentDateRunner)));
        currentDateRunner.setDate(currentDateRunner.getDate() + dayIncrement);
      }
    }

    setPreviewShifts(list);
    setSuccessMsg("");
  };

  const handleImport = () => {
    if (previewShifts.length === 0) return;
    onGenerate(previewShifts);
    setSuccessMsg(`✓ Sucesso! ${previewShifts.length} plantões foram gerados e importados para sua agenda.`);
    setPreviewShifts([]);
  };

  const formatBRL = (val: number) => {
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  return (
    <div className="space-y-6">
      {/* Banner introduction details */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-600 animate-pulse" />
          <span>Gerador de Escalas Automatizado</span>
        </h2>
        <p className="text-sm text-gray-400 font-medium mt-0.5">
          Crie escalas de trabalho de forma automatizada (ex: 12x36, 24x72, semanal ou dias personalizados) em poucos segundos.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Configuration form */}
        <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
          <h3 className="text-base font-bold text-gray-900 border-b border-gray-50 pb-3">
            1. Detalhes & Tipo de Escala
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Título do Plantão</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Plantão Geral"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Posto / Hospital</label>
              <select
                value={locationId}
                onChange={(e) => {
                  const id = e.target.value;
                  setLocationId(id);
                  const selectedLoc = locations.find((l) => l.id === id);
                  if (selectedLoc) {
                    setRateType(selectedLoc.defaultRateType);
                    setRateValue(selectedLoc.defaultRateValue);
                  }
                }}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all cursor-pointer"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Hora de Início</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Duração</label>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all cursor-pointer"
              >
                <option value={6}>6 Horas</option>
                <option value={12}>12 Horas</option>
                <option value={24}>24 Horas</option>
                <option value={8}>8 Horas (Comercial)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Tipo de Remuneração</label>
              <div className="flex bg-gray-50 p-1.5 rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => setRateType("fixed")}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${rateType === "fixed" ? "bg-white shadow-xs text-indigo-600" : "text-gray-500"}`}
                >
                  Fixo total
                </button>
                <button
                  type="button"
                  onClick={() => setRateType("hourly")}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${rateType === "hourly" ? "bg-white shadow-xs text-indigo-600" : "text-gray-500"}`}
                >
                  Por hora
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                {rateType === "fixed" ? "Valor do Plantão (R$)" : "Valor por Hora (R$)"}
              </label>
              <input
                type="number"
                value={rateValue}
                onChange={(e) => setRateValue(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-semibold outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-gray-50">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Padrão de Escala / Recorrência</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(["12x36", "12x60", "24x72", "interval", "weekly"] as RecurrenceType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setRecurrenceType(type);
                      if (type === "24x72") setDurationHours(24);
                      else if (type === "12x36" || type === "12x60") setDurationHours(12);
                    }}
                    className={`py-2 px-1 text-center text-xs font-bold rounded-xl border transition-all cursor-pointer
                      ${recurrenceType === type ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100" : "bg-white border-gray-200 hover:border-gray-300 text-gray-600"}
                    `}
                  >
                    {type === "12x36" && "12x36 (2 dias)"}
                    {type === "12x60" && "12x60 (3 dias)"}
                    {type === "24x72" && "24x72 (4 dias)"}
                    {type === "interval" && "Int. Personalizado"}
                    {type === "weekly" && "Dias Semanais"}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Interval display extra options */}
            {recurrenceType === "interval" && (
              <div className="p-4 bg-indigo-50/40 border border-indigo-100/50 rounded-2xl flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-semibold text-gray-800">Repetir Escala a Cada:</h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">Ex: a cada 5 dias.</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    value={customIntervalDays}
                    onChange={(e) => setCustomIntervalDays(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-16 px-3 py-1.5 bg-white border border-gray-200 focus:border-indigo-600 rounded-lg text-sm font-bold text-center outline-none"
                  />
                  <span className="text-xs font-semibold text-gray-500">dias</span>
                </div>
              </div>
            )}

            {/* Weekly Selector extra options */}
            {recurrenceType === "weekly" && (
              <div className="p-4 bg-indigo-50/40 border border-indigo-100/50 rounded-2xl">
                <span className="text-xs font-bold text-gray-700 block mb-2.5">Quais dias da semana?</span>
                <div className="flex flex-wrap gap-1.5">
                  {weekdaysList.map((wd) => {
                    const active = selectedWeekdays.includes(wd.value);
                    return (
                      <button
                        key={wd.value}
                        type="button"
                        onClick={() => handleWeekdayToggle(wd.value)}
                        className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all border cursor-pointer
                          ${active ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-gray-200 text-gray-500"}
                        `}
                      >
                        {wd.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Time boundaries parameters */}
          <div className="space-y-4 pt-4 border-t border-gray-50">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide">2. Período / Quantidade</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500">Início da escala</label>
                <input
                  type="date"
                  value={startDateStr}
                  onChange={(e) => setStartDateStr(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500">Limitar por</label>
                <div className="flex bg-gray-50 p-1.5 rounded-xl border border-gray-200">
                  <button
                    type="button"
                    onClick={() => setLimitType("count")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${limitType === "count" ? "bg-white shadow-xs text-indigo-600" : "text-gray-500"}`}
                  >
                    Nº de plantões
                  </button>
                  <button
                    type="button"
                    onClick={() => setLimitType("date")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${limitType === "date" ? "bg-white shadow-xs text-indigo-600" : "text-gray-500"}`}
                  >
                    Até data limite
                  </button>
                </div>
              </div>

              {limitType === "date" ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500">Data limite</label>
                  <input
                    type="date"
                    value={endDateStr}
                    onChange={(e) => setEndDateStr(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500">Quantidade de plantões à gerar</label>
                  <input
                    type="number"
                    min={1}
                    value={repeatCount}
                    onChange={(e) => setRepeatCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-semibold outline-none transition-all"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Action generate */}
          <button
            type="button"
            onClick={handlePreview}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            Simular Escala
          </button>
        </div>

        {/* Output Preview area */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900 border-b border-gray-50 pb-3 mb-4">
                3. Pré-visualização da Rota em Massa
              </h3>

              {successMsg && (
                <div className="p-4 bg-emerald-50 border border-emerald-100/50 rounded-2xl text-emerald-800 text-xs font-bold mb-4 flex items-start gap-2">
                  <span>{successMsg}</span>
                </div>
              )}

              {previewShifts.length > 0 ? (
                <>
                  <div className="mb-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    <div className="flex items-center justify-between text-xs text-gray-500 font-semibold mb-1">
                      <span>Total de Plantões Simulados:</span>
                      <span className="font-mono text-gray-800">{previewShifts.length}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500 font-semibold">
                      <span>Rendimento Bruto Acumulado:</span>
                      <strong className="text-emerald-600 font-semibold font-mono">
                        {formatBRL(previewShifts.reduce((acc, s) => acc + s.totalEarnings, 0))}
                      </strong>
                    </div>
                  </div>

                  {/* Individual Shifts generated list */}
                  <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
                    {previewShifts.map((sh, idx) => {
                      const loc = locations.find((l) => l.id === sh.locationId);
                      return (
                        <div
                          key={idx}
                          className="p-3 bg-gray-50/50 rounded-xl border border-gray-100 flex items-center justify-between text-xs gap-4 relative overflow-hidden"
                        >
                          <span
                            className="absolute left-0 top-0 bottom-0 w-1"
                            style={{ backgroundColor: loc?.color }}
                          />
                          <div className="pl-1.5">
                            <span className="font-bold text-gray-800 font-mono block">
                              {sh.date.split("-").reverse().join("/")}
                            </span>
                            <span className="text-[11px] text-gray-400">
                              {sh.startTime} | {sh.durationHours}h • {loc?.name}
                            </span>
                          </div>
                          <span className="font-mono font-bold text-gray-700">
                            {formatBRL(sh.totalEarnings)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="py-20 text-center text-gray-400 flex flex-col items-center justify-center">
                  <div className="p-3 bg-gray-50 rounded-full mb-3 text-gray-300">
                    <HelpCircle className="w-8 h-8 animate-bounce" />
                  </div>
                  <h4 className="text-sm font-bold text-gray-500">Pronto para simular</h4>
                  <p className="text-xs text-gray-400 max-w-[200px] mx-auto mt-1 leading-relaxed">
                    Clique em **"Simular Escala"** e verifique as datas selecionadas antes de consolidar sua escala na agenda.
                  </p>
                </div>
              )}
            </div>

            {/* Import Button */}
            {previewShifts.length > 0 && (
              <button
                type="button"
                onClick={handleImport}
                className="w-full mt-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                Importar {previewShifts.length} Plantões na Agenda
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
