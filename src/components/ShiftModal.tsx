/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Shift, Location } from "../types";
import { X, Calendar, MapPin, Clock, DollarSign, Users, AlertTriangle, Trash2, Bell } from "lucide-react";

interface ShiftModalProps {
  shift?: Shift; // If provided, we are editing
  locations: Location[];
  defaultDate?: string; // If adding, preset date
  onClose: () => void;
  onSave: (shift: Omit<Shift, "id"> & { id?: string }) => void;
  onDelete?: (id: string) => void;
}

export const ShiftModal: React.FC<ShiftModalProps> = ({
  shift,
  locations,
  defaultDate,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState("Plantão Geral");
  const [locationId, setLocationId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("07:00");
  const [durationHours, setDurationHours] = useState(12);
  const [period, setPeriod] = useState<Shift["period"]>("day");
  const [rateType, setRateType] = useState<"fixed" | "hourly">("fixed");
  const [rateValue, setRateValue] = useState(1000);
  const [status, setStatus] = useState<Shift["status"]>("scheduled");
  const [coworker, setCoworker] = useState("");
  const [notes, setNotes] = useState("");
  const [alarmEnabled, setAlarmEnabled] = useState(true);
  const [alarmMinutesBefore, setAlarmMinutesBefore] = useState(60);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Auto calculate based on Rate defaults when Location changes (only if creating a new shift)
  useEffect(() => {
    if (!shift && locationId) {
      const selectedLoc = locations.find((l) => l.id === locationId);
      if (selectedLoc) {
        setRateType(selectedLoc.defaultRateType);
        setRateValue(selectedLoc.defaultRateValue);
      }
    }
  }, [locationId, shift, locations]);

  // Load shift details if editing
  useEffect(() => {
    if (shift) {
      setTitle(shift.title);
      setLocationId(shift.locationId);
      setDate(shift.date);
      setStartTime(shift.startTime);
      setDurationHours(shift.durationHours);
      setPeriod(shift.period);
      setRateType(shift.rateType);
      setRateValue(shift.rateValue);
      setStatus(shift.status);
      setCoworker(shift.coworker || "");
      setNotes(shift.notes || "");
      setAlarmEnabled(shift.alarmEnabled);
      setAlarmMinutesBefore(shift.alarmMinutesBefore);
    } else {
      // Create defaults
      setTitle("Plantão Geral");
      setLocationId(locations[0]?.id || "");
      setDate(defaultDate || new Date().toISOString().split("T")[0]);
      setStartTime("07:00");
      setDurationHours(12);
      setPeriod("day");
      setStatus("scheduled");
      setCoworker("");
      setNotes("");
      setAlarmEnabled(true);
      setAlarmMinutesBefore(60);
    }
  }, [shift, defaultDate, locations]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !locationId || !date) {
      alert("Por favor, preencha os campos essenciais do plantão.");
      return;
    }

    // Recalculate total earnings
    const calculatedTotal = rateType === "fixed" ? rateValue : rateValue * durationHours;

    onSave({
      id: shift?.id,
      title: title.trim(),
      locationId,
      date,
      startTime,
      durationHours,
      period,
      rateType,
      rateValue,
      totalEarnings: calculatedTotal,
      status,
      coworker: coworker.trim() || undefined,
      notes: notes.trim() || undefined,
      alarmEnabled,
      alarmMinutesBefore,
    });
  };

  const calculatedTotal = rateType === "fixed" ? rateValue : rateValue * durationHours;

  const formatBRL = (val: number) => {
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-xl border border-gray-100 overflow-hidden relative">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900 text-base">
            {shift ? "✍ Modificar Plantão Escalonado" : "📅 Adicionar Plantão na Agenda"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 text-gray-400 hover:text-gray-600 rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Título / Tipo de Serviço</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Urgência Geral, UTI, Visita de Leito"
              required
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Estabelicimento / Hospital</label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                required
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
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Data do Plantão</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Hora de entrada</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Duração do Plantão (horas)</label>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all cursor-pointer"
              >
                <option value={6}>6 Horas (Meio-período)</option>
                <option value={12}>12 Horas (Clássico)</option>
                <option value={24}>24 Horas (Plantão Dobro)</option>
                <option value={8}>8 Horas (Rotina)</option>
                <option value={18}>18 Horas</option>
              </select>
            </div>
          </div>

          {/* Pricing settings */}
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Método de Cobrança</label>
              <div className="flex bg-white p-1 rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => setRateType("fixed")}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${rateType === "fixed" ? "bg-indigo-600 text-white" : "text-gray-500"}`}
                >
                  Valor Fixo
                </button>
                <button
                  type="button"
                  onClick={() => setRateType("hourly")}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${rateType === "hourly" ? "bg-indigo-600 text-white" : "text-gray-500"}`}
                >
                  Por Hora
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                {rateType === "fixed" ? "Valor Integrado (R$)" : "Valor por Hora (R$)"}
              </label>
              <input
                type="number"
                value={rateValue}
                onChange={(e) => setRateValue(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full px-3.5 py-1.5 bg-white border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-semibold outline-none"
              />
            </div>
          </div>

          {/* Status Select, Coworker & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Período de Trabalho</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all cursor-pointer"
              >
                <option value="day">🏥 Diurno (Fração Diurna)</option>
                <option value="night">🌙 Noturno (Fração Noturna)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Status de Repasse</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-semibold outline-none transition-all cursor-pointer"
              >
                <option value="scheduled">● Agendado (Prog.)</option>
                <option value="completed">✓ Realizado (Pendente)</option>
                <option value="paid">✓ Pago (Consolidado)</option>
                <option value="canceled">✖ Cancelado/Falta</option>
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Colega de Plantão / Parceiro</label>
              <input
                type="text"
                value={coworker}
                onChange={(e) => setCoworker(e.target.value)}
                placeholder="Ex. Dra. Carolina Santos"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Anotações / Descrição</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observações complementares como troca de leito, materiais ou contatos da enfermaria..."
                rows={2}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-xs font-medium outline-none resize-none transition-all"
              />
            </div>
          </div>

          {/* Alarm controls */}
          <div className="p-3 bg-indigo-50/40 rounded-xl border border-indigo-100/50 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-600 animate-swing" />
              <div>
                <span className="text-xs font-bold text-gray-800 block">Lembrete de Início</span>
                <span className="text-[10px] text-gray-400 block font-medium">Notificar antes da hora de entrada</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={alarmEnabled}
                onChange={(e) => setAlarmEnabled(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              {alarmEnabled && (
                <select
                  value={alarmMinutesBefore}
                  onChange={(e) => setAlarmMinutesBefore(parseInt(e.target.value, 10))}
                  className="px-2 py-1 bg-white border border-gray-200 rounded-lg text-xs font-semibold cursor-pointer outline-none"
                >
                  <option value={30}>30 min</option>
                  <option value={60}>1 hora</option>
                  <option value={120}>2 horas</option>
                  <option value={1440}>1 dia antes</option>
                </select>
              )}
            </div>
          </div>

          {/* Earnings calculator and Actions */}
          <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Faturamento Estimado</span>
              <strong className="text-xl font-bold font-mono text-emerald-600 block">{formatBRL(calculatedTotal)}</strong>
            </div>

            <div className="flex items-center gap-2 self-stretch sm:self-auto">
              {shift && onDelete && (
                <div className="relative flex items-center">
                  {!showDeleteConfirm ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setShowDeleteConfirm(true);
                      }}
                      className="p-2.5 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-xl transition-all cursor-pointer flex items-center justify-center"
                      title="Apagar Plantão"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  ) : (
                    <div className="flex items-center gap-1 bg-red-50 border border-red-200/50 rounded-xl p-1 animate-fade-in">
                      <span className="text-[10px] font-bold text-red-800 px-1.5">Excluir?</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (shift?.id) {
                            onDelete(shift.id);
                          }
                        }}
                        className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                      >
                        Sim
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setShowDeleteConfirm(false);
                        }}
                        className="px-2 py-1.5 bg-white text-gray-600 hover:bg-gray-100 border border-gray-200 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                      >
                        Não
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-gray-150 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="flex-1 sm:flex-initial px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-100 transition-all cursor-pointer"
              >
                Salvar Plantão
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
