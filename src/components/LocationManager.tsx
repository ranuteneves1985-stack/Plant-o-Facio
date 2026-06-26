/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Location } from "../types";
import { Plus, Trash2, Edit3, MapPin, Check, DollarSign, X } from "lucide-react";

interface LocationManagerProps {
  locations: Location[];
  onAddLocation: (loc: Omit<Location, "id">) => void;
  onEditLocation: (loc: Location) => void;
  onDeleteLocation: (id: string) => void;
}

export const LocationManager: React.FC<LocationManagerProps> = ({
  locations,
  onAddLocation,
  onEditLocation,
  onDeleteLocation,
}) => {
  const [name, setName] = useState("");
  const [color, setColor] = useState("#6366f1");
  const [rateType, setRateType] = useState<"fixed" | "hourly">("fixed");
  const [rateValue, setRateValue] = useState(1000);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const presetColors = [
    "#6366f1", // Indigo
    "#10b981", // Emerald
    "#f59e0b", // Amber
    "#ef4444", // Red
    "#8b5cf6", // Purple
    "#06b6d4", // Cyan
    "#ec4899", // Pink
    "#14b8a6", // Teal
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingId) {
      onEditLocation({
        id: editingId,
        name: name.trim(),
        color,
        defaultRateType: rateType,
        defaultRateValue: rateValue,
      });
      setEditingId(null);
    } else {
      onAddLocation({
        name: name.trim(),
        color,
        defaultRateType: rateType,
        defaultRateValue: rateValue,
      });
    }

    // Reset Form
    setName("");
    setColor("#6366f1");
    setRateType("fixed");
    setRateValue(1000);
  };

  const handleStartEdit = (loc: Location) => {
    setEditingId(loc.id);
    setName(loc.name);
    setColor(loc.color);
    setRateType(loc.defaultRateType);
    setRateValue(loc.defaultRateValue);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName("");
    setColor("#6366f1");
    setRateType("fixed");
    setRateValue(1000);
  };

  const formatBRL = (val: number) => {
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Editor & Creation Form */}
      <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 self-start">
        <h3 className="text-base font-bold text-gray-900 border-b border-gray-50 pb-3 mb-6">
          {editingId ? "Editar Estabelecimento" : "Novo Estabelecimento / Hospital"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Nome Fantasia / Hospital</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Hospital Municipal Central"
              required
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Predefinição de Cor da Agenda</span>
            <div className="flex flex-wrap gap-2">
              {presetColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="w-8 h-8 rounded-full border border-gray-200 transition-transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: c }}
                  title={c}
                >
                  {color === c && <Check className="w-4 h-4 text-white font-black" />}
                </button>
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-8 h-8 p-0 rounded-full border-0 outline-none cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Remuneração Padrão de Plantão</label>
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
              {rateType === "fixed" ? "Valor de Plantão Padrão (R$)" : "Valor por Hora padrão (R$)"}
            </label>
            <input
              type="number"
              value={rateValue}
              onChange={(e) => setRateValue(Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-semibold outline-none"
            />
          </div>

          <div className="flex gap-2 pt-2">
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              className="flex-3 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {editingId ? "Salvar Alterações" : "Cadastrar Local"}
            </button>
          </div>
        </form>
      </div>

      {/* List of Registered Locations */}
      <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-base font-bold text-gray-900 border-b border-gray-50 pb-3 mb-6">
          Locais Cadastrados ({locations.length})
        </h3>

        <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
          {locations.map((loc) => (
            <div
              key={loc.id}
              className="p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-xs transition-all flex items-center justify-between gap-4 relative overflow-hidden"
            >
              {/* Left stripe indicator */}
              <span className="absolute left-0 top-0 bottom-0 w-1.5" style={{ backgroundColor: loc.color }} />

              <div className="pl-2 space-y-1">
                <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                  <span>{loc.name}</span>
                </h4>
                <div className="flex items-center gap-3 text-xs text-gray-500 font-medium">
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-gray-400" />
                    <span>
                      {loc.defaultRateType === "fixed" ? "Val. Fixo: " : "Valor/Hora: "}
                      <strong className="text-gray-700 font-mono">{formatBRL(loc.defaultRateValue)}</strong>
                      {loc.defaultRateType === "hourly" && "/h"}
                    </span>
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5">
                {deleteConfirmId !== loc.id ? (
                  <>
                    <button
                      onClick={() => handleStartEdit(loc)}
                      className="p-2 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 text-gray-500 rounded-lg transition-colors cursor-pointer"
                      title="Editar Local"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(loc.id)}
                      className="p-2 bg-gray-50 hover:bg-red-50 hover:text-red-600 text-gray-500 rounded-lg transition-colors cursor-pointer"
                      title="Excluir Local"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-1 bg-red-50 border border-red-200/50 rounded-lg p-1 animate-fade-in">
                    <span className="text-[10px] font-bold text-red-800 px-1">Apagar?</span>
                    <button
                      onClick={() => {
                        onDeleteLocation(loc.id);
                        setDeleteConfirmId(null);
                      }}
                      className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-[9px] font-bold rounded-md cursor-pointer transition-colors"
                    >
                      Sim
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2 py-1 bg-white hover:bg-gray-100 text-gray-600 border border-gray-200 text-[9px] font-bold rounded-md cursor-pointer transition-colors"
                    >
                      Não
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {locations.length === 0 && (
            <div className="py-16 text-center text-gray-400 text-sm">
              Nenhum hospital ou posto cadastrado ainda. Use o formulário para cadastrar seu primeiro local de trabalho!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
