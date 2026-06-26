/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Shift, Location, SwapOffer } from "../types";
import { Copy, Plus, Send, Share2, Clipboard, User, Phone, CheckCircle, Tag, Layers, RefreshCw } from "lucide-react";

interface SwapBoardProps {
  shifts: Shift[];
  locations: Location[];
  swaps: SwapOffer[];
  onAddSwap: (swap: Omit<SwapOffer, "id">) => void;
  onDeleteSwap: (id: string) => void;
}

export const SwapBoard: React.FC<SwapBoardProps> = ({
  shifts,
  locations,
  swaps,
  onAddSwap,
  onDeleteSwap,
}) => {
  // Post swap offer states
  const [title, setTitle] = useState("");
  const [selectedShiftId, setSelectedShiftId] = useState("");
  const [description, setDescription] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [type, setType] = useState<SwapOffer["type"]>("swap");

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"board" | "generator">("generator");

  // Format date helper
  const getBrazilianWeekdayAndDate = (dateStr: string) => {
    const parts = dateStr.split("-");
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const dateObj = new Date(y, m, d);

    return dateObj.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "short"
    });
  };

  // 1. Submit custom board offer
  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !contactInfo.trim()) return;

    let finalLocName = "Hospital Geral";
    let finalShiftDetails = "";

    if (selectedShiftId) {
      const sh = shifts.find((s) => s.id === selectedShiftId);
      if (sh) {
        const loc = locations.find((l) => l.id === sh.locationId);
        finalLocName = loc?.name || "Hospital Geral";
        finalShiftDetails = ` em ${getBrazilianWeekdayAndDate(sh.date)} (${sh.startTime})`;
      }
    }

    onAddSwap({
      title: title.trim(),
      originalShiftDate: selectedShiftId ? shifts.find(s => s.id === selectedShiftId)?.date || "" : new Date().toISOString().split("T")[0],
      originalShiftTime: selectedShiftId ? shifts.find(s => s.id === selectedShiftId)?.startTime || "" : "07:00",
      locationName: finalLocName,
      description: description.trim(),
      contactInfo: contactInfo.trim(),
      type,
      createdAt: new Date().toISOString(),
    });

    // Reset Form
    setTitle("");
    setSelectedShiftId("");
    setDescription("");
    setContactInfo("");
    alert("Proposta postada com sucesso no seu mural de trocas!");
  };

  // 2. Generate sharing text string for clipboard (Instant WhatsApp feature)
  const handleCopyGeneratorText = (sh: Shift, templateType: "swap" | "donation" | "looking") => {
    const loc = locations.find((l) => l.id === sh.locationId);
    const dateStrFormatted = getBrazilianWeekdayAndDate(sh.date);
    
    let header = "";
    if (templateType === "donation") {
      header = `📢 *PASSO PLANTÃO (DISPONÍVEL)*`;
    } else if (templateType === "swap") {
      header = `🔄 *OPORTUNIDADE DE TROCA DE PLANTÃO*`;
    } else {
      header = `🔎 *PROCURA-SE PARCEIRO / COBRANÇA DE ESCALA*`;
    }

    const messageText = `${header}
-----------------------------
🏥 *Local:* ${loc?.name || "A combinar"}
📅 *Data:* ${dateStrFormatted} (${sh.date.split("-").reverse().join("/")})
⏰ *Horário:* ${sh.startTime} (${sh.durationHours}h de duração)
💼 *Tipo:* ${sh.title}
${sh.notes ? `📝 *Observação:* ${sh.notes}` : ""}
📱 *Contato:* ${contactInfo || "[Insira seu celular/nome]"}

_Gerado automaticamente pelo aplicativo ad-free *Plantão Fácil*_`;

    navigator.clipboard.writeText(messageText);
    setCopiedId(sh.id + "_" + templateType);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const upcomingShifts = shifts.filter(
    (s) => s.status === "scheduled" && new Date(s.date + "T00:00:00") >= new Date("2026-06-20T00:00:00")
  ).sort((a,b)=> new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-6">
      {/* Introduction */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
            <Share2 className="w-5 h-5 text-indigo-600 animate-pulse" />
            <span>Mural e Compartilhador de Trocas</span>
          </h2>
          <p className="text-sm text-gray-500 font-medium mt-0.5">
            Gere textos formatados para enviar no WhatsApp ou acompanhe propostas de troca de escala.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-200">
          <button
            onClick={() => setActiveTab("generator")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${activeTab === "generator" ? "bg-white shadow-xs text-indigo-600" : "text-gray-500"}`}
          >
            Gerador WhatsApp
          </button>
          <button
            onClick={() => setActiveTab("board")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${activeTab === "board" ? "bg-white shadow-xs text-indigo-600" : "text-gray-500"}`}
          >
            Quadro de Propostas
          </button>
        </div>
      </div>

      {activeTab === "generator" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Instructions and setup */}
          <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 self-start space-y-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider block border-b border-gray-50 pb-2">
              Gerador de Texto WhatsApp
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Muitos médicos e enfermeiras realizam trocas de escala diretamente por grupos de WhatsApp. Escolha um dos seus plantões programados, insira seu contato, e clique em copiar no modelo ideal.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Seu Contato para Exibição</label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Ex: Dra. Julia (11) 99999-5555"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
              />
            </div>
          </div>

          {/* Active Upcoming Shifts selector for Clipboard sharing */}
          <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider block border-b border-gray-50 pb-2 mb-4">
              Selecione um Plantão para Compartilhar
            </h3>

            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
              {upcomingShifts.map((sh) => {
                const loc = locations.find((l) => l.id === sh.locationId);
                return (
                  <div
                    key={sh.id}
                    className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-xs transition-all relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <span className="absolute left-0 top-0 bottom-0 w-1.5" style={{ backgroundColor: loc?.color }} />
                    
                    <div className="pl-2 space-y-1">
                      <h4 className="font-bold text-gray-900 text-sm">
                        {sh.title}
                      </h4>
                      <p className="text-xs text-gray-600 font-medium">
                        🏥 {loc?.name} • 📅 {getBrazilianWeekdayAndDate(sh.date)} • ⏰ {sh.startTime} ({sh.durationHours}h)
                      </p>
                      {sh.notes && (
                        <p className="text-[10px] text-gray-400 italic">"{sh.notes}"</p>
                      )}
                    </div>

                    {/* Quick action buttons for different templates */}
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleCopyGeneratorText(sh, "donation")}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all flex items-center gap-1 cursor-pointer
                          ${copiedId === sh.id + "_donation" ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"}
                        `}
                      >
                        {copiedId === sh.id + "_donation" ? <CheckCircle className="w-3.5 h-3.5" /> : <Clipboard className="w-3.5 h-3.5" />}
                        <span>{copiedId === sh.id + "_donation" ? "Copiado!" : "Doar"}</span>
                      </button>

                      <button
                        onClick={() => handleCopyGeneratorText(sh, "swap")}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all flex items-center gap-1 cursor-pointer
                          ${copiedId === sh.id + "_swap" ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"}
                        `}
                      >
                        {copiedId === sh.id + "_swap" ? <CheckCircle className="w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5" />}
                        <span>{copiedId === sh.id + "_swap" ? "Copiado!" : "Trocar"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {upcomingShifts.length === 0 && (
                <div className="py-20 text-center text-gray-400 text-sm">
                  Não possui plantões futuros agendados na escala para gerar textos. Crie uma escala ou add plantões no calendário primeiro.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Post swap offer */}
          <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 self-start space-y-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider block border-b border-gray-50 pb-2">
              Postar nova proposta no Mural
            </h3>

            <form onSubmit={handleSubmitOffer} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Título Principal / Vaga</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Urgência Geral - Sábado"
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Selecione Shift de referência (opcional)</label>
                <select
                  value={selectedShiftId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedShiftId(id);
                    const selectedS = shifts.find((sh) => sh.id === id);
                    if (selectedS) {
                      const loc = locations.find((l) => l.id === selectedS.locationId);
                      setDescription(`Olá! Busco troca para o plantão de ${selectedS.title} no ${loc?.name || "Hospital"}. Data: ${selectedS.date.split("-").reverse().join("/")} às ${selectedS.startTime} (${selectedS.durationHours}h).`);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none cursor-pointer"
                >
                  <option value="">Nenhum - Digitar livremente</option>
                  {shifts.filter(s => s.status !== "canceled").map((s) => {
                    const loc = locations.find((l) => l.id === s.locationId);
                    return (
                      <option key={s.id} value={s.id}>
                        {s.date.split("-").reverse().join("/")} - {s.title} ({loc?.name})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Tipo de Proposta</label>
                <div className="flex bg-gray-50 p-1.5 rounded-xl border border-gray-200">
                  <button
                    type="button"
                    onClick={() => setType("swap")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${type === "swap" ? "bg-white shadow-xs text-indigo-600" : "text-gray-500"}`}
                  >
                    Trocar Escala
                  </button>
                  <button
                    type="button"
                    onClick={() => setType("donation")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${type === "donation" ? "bg-white shadow-xs text-indigo-600" : "text-gray-500"}`}
                  >
                    Doador / Vaga
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Descrição da Proposta</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descreva as condições da troca..."
                  required
                  rows={3}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-xs font-medium outline-none resize-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Informações de Contato</label>
                <input
                  type="text"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="Nome e telefone para contato"
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-indigo-600 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Postar no Mural
              </button>
            </form>
          </div>

          {/* Mural list of props */}
          <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider block border-b border-gray-50 pb-2 mb-4">
              Quadro de Propostas Recentes ({swaps.length})
            </h3>

            <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
              {swaps.map((sw) => (
                <div
                  key={sw.id}
                  className="p-4 rounded-xl border border-gray-100 bg-gray-50/20 hover:bg-white hover:shadow-xs transition-shadow relative overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{sw.title}</h4>
                        <span className="text-[10px] text-gray-400 font-semibold font-mono">
                          {sw.locationName}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize leading-none
                          ${sw.type === "swap" ? "bg-purple-50 text-purple-700 border-purple-100" : "bg-blue-50 text-blue-700 border-blue-100"}
                        `}
                      >
                        {sw.type === "swap" ? "Troca" : "Doação / Vaga"}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed mb-4 bg-gray-50/50 p-3 rounded-lg border border-gray-100">
                      {sw.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-50 pt-2.5 mt-2.5 text-xs text-gray-500 font-medium">
                    <span className="flex items-center gap-1 truncate text-indigo-700">
                      <User className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                      <span className="truncate">{sw.contactInfo}</span>
                    </span>

                    {/* Delete button option */}
                    <button
                      onClick={() => onDeleteSwap(sw.id)}
                      className="text-gray-400 hover:text-red-600 text-[10px] font-semibold tracking-wider hover:underline"
                    >
                      Remover Proposta
                    </button>
                  </div>
                </div>
              ))}

              {swaps.length === 0 && (
                <div className="py-20 text-center text-gray-400 text-sm">
                  Nenhuma proposta ativa no mural de trocas. Crie propostas utilizando o formulário lateral para divulgar com os colegas de equipe.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
