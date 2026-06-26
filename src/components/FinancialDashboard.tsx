/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Shift, Location } from "../types";
import { DollarSign, Wallet, Calendar, Hourglass, BarChart3, TrendingUp, PieChart, Info, Plus } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, PieChart as RechartsPieChart, Pie, Cell, AreaChart, Area } from "recharts";

interface FinancialDashboardProps {
  shifts: Shift[];
  locations: Location[];
}

export const FinancialDashboard: React.FC<FinancialDashboardProps> = ({
  shifts,
  locations,
}) => {
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedMonth, setSelectedMonth] = useState<number>(5); // June (0-indexed so 5 = June)

  const monthsBr = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  // Helper date parsing
  const getMonthAndYearFromDate = (dateStr: string) => {
    const parts = dateStr.split("-");
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1; // 0-indexed
    return { year: y, month: m };
  };

  const getFilteredShifts = () => {
    return shifts.filter((s) => {
      const { year: y, month: m } = getMonthAndYearFromDate(s.date);
      return y === selectedYear && m === selectedMonth && s.status !== "canceled";
    });
  };

  const filteredShifts = getFilteredShifts();

  // Metrics
  const totalEarnings = filteredShifts.reduce((acc, s) => acc + s.totalEarnings, 0);
  const totalPaid = filteredShifts
    .filter((s) => s.status === "paid")
    .reduce((acc, s) => acc + s.totalEarnings, 0);
  const totalPending = filteredShifts
    .filter((s) => s.status === "scheduled" || s.status === "completed")
    .reduce((acc, s) => acc + s.totalEarnings, 0);
  const totalHours = filteredShifts.reduce((acc, s) => acc + s.durationHours, 0);

  const formatBRL = (val: number) => {
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  // 1. Data for Earnings by Location (Hospital)
  const locationSummaryData = locations.map((loc) => {
    const locShifts = filteredShifts.filter((s) => s.locationId === loc.id);
    const earned = locShifts.reduce((acc, s) => acc + s.totalEarnings, 0);
    const count = locShifts.length;
    return {
      name: loc.name,
      value: earned,
      count,
      color: loc.color,
    };
  }).filter((item) => item.value > 0);

  // 2. Data for Monthly Trend Chart (Timeline mapping of the year 2026)
  const monthlyTimelineData = Array.from({ length: 12 }, (_, monthIdx) => {
    const monthShifts = shifts.filter((s) => {
      const { year: y, month: m } = getMonthAndYearFromDate(s.date);
      return s.status !== "canceled" && y === selectedYear && m === monthIdx;
    });

    const paid = monthShifts
      .filter((s) => s.status === "paid")
      .reduce((acc, s) => acc + s.totalEarnings, 0);
    const pending = monthShifts
      .filter((s) => s.status === "scheduled" || s.status === "completed")
      .reduce((acc, s) => acc + s.totalEarnings, 0);

    return {
      name: monthsBr[monthIdx].substring(0, 3),
      "Pago": paid,
      "Pendente": pending,
      "Total": paid + pending,
    };
  });

  // Calculate most profitable location string
  const sortedLocations = [...locationSummaryData].sort((a, b) => b.value - a.value);
  const topLocation = sortedLocations[0]?.name || "Nenhum no mês";

  return (
    <div className="space-y-6">
      {/* Filters heading banner */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <span>Relatório Financeiro</span>
          </h2>
          <p className="text-sm text-gray-500 font-medium">
            Acompanhe seus rendimentos e recebimentos mensais
          </p>
        </div>

        {/* Date Filters Selectors */}
        <div className="flex items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
            className="px-3.5 py-2 bg-gray-50 hover:bg-gray-100/80 text-gray-700 rounded-xl text-sm font-semibold border border-gray-200 outline-none transition-all cursor-pointer"
          >
            {monthsBr.map((m, idx) => (
              <option key={idx} value={idx}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="px-3.5 py-2 bg-gray-50 hover:bg-gray-100/80 text-gray-700 rounded-xl text-sm font-semibold border border-gray-200 outline-none transition-all cursor-pointer"
          >
            <option value={2025}>2025</option>
            <option value={2026}>2026</option>
            <option value={2027}>2027</option>
          </select>
        </div>
      </div>

      {/* Financial KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Earned Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Faturamento Estimado</span>
            <span className="text-2xl font-bold font-mono text-gray-900 block">{formatBRL(totalEarnings)}</span>
            <span className="text-[11px] text-gray-400 font-medium block">Total ganho com plantões no mês</span>
          </div>
          <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Total Paid Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Valor Recebido</span>
            <span className="text-2xl font-bold font-mono text-emerald-600 block">{formatBRL(totalPaid)}</span>
            <span className="text-[11px] text-emerald-500 font-medium block">✓ Pagamentos consolidados</span>
          </div>
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {/* Total Outstanding Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">A Receber (Pendente)</span>
            <span className="text-2xl font-bold font-mono text-amber-600 block">{formatBRL(totalPending)}</span>
            <span className="text-[11px] text-amber-500 font-medium block">⌛ Aguardando faturamento/repass</span>
          </div>
          <div className="p-3.5 bg-amber-50 text-amber-600 rounded-xl">
            <Hourglass className="w-6 h-6" />
          </div>
        </div>

        {/* Total Hours Worked Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Horas de Plantão</span>
            <span className="text-2xl font-bold font-mono text-blue-600 block">{totalHours}h</span>
            <span className="text-[11px] text-blue-500 font-medium block">
              Média de {totalHours > 0 ? formatBRL(totalEarnings / totalHours) : "R$ 0"}/hora
            </span>
          </div>
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Trend Area Graph */}
        <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 tracking-tight mb-1 flex items-center gap-1.5 text-sm">
            <span>Fluxo Anual de Ganhos ({selectedYear})</span>
          </h3>
          <p className="text-xs text-gray-400 font-medium mb-6">Comparativo mensal entre valores recebidos e pendentes</p>
          
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTimelineData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(value: number) => [formatBRL(value)]}
                  contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}
                />
                <Legend iconType="circle" />
                <Bar dataKey="Pago" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Pendente" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Share by Location Pie Graph */}
        <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-gray-900 tracking-tight mb-1 flex items-center gap-1.5 text-sm">
              <PieChart className="w-4 h-4 text-indigo-500" />
              <span>Participação por Local</span>
            </h3>
            <p className="text-xs text-gray-400 font-medium mb-6">Percentual do faturamento total do mês</p>

            {locationSummaryData.length > 0 ? (
              <div className="h-[180px] flex items-center justify-center relative">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={locationSummaryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {locationSummaryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [formatBRL(value)]}
                      contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9" }}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
                {/* Visual indicator of highest earning */}
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Principal</span>
                  <span className="text-xs font-bold text-gray-600 truncate max-w-[100px] mt-0.5">
                    {topLocation}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-gray-400 text-xs">
                Nenhum faturamento registrado para este mês.
              </div>
            )}
          </div>

          {/* Color list legend */}
          <div className="space-y-1.5 mt-4 pt-4 border-t border-gray-50 flex flex-col justify-end">
            {locationSummaryData.slice(0, 3).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs font-medium text-gray-600">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="truncate">{item.name}</span>
                </div>
                <span className="font-mono text-gray-400">{formatBRL(item.value)}</span>
              </div>
            ))}
            {locationSummaryData.length > 3 && (
              <div className="text-[10px] text-center text-gray-400 font-medium pt-1">
                + {locationSummaryData.length - 3} outros locais
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Comprehensive Workplace List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 tracking-tight text-sm">
            Demonstrativo Consolidado por Estabelecimento ({monthsBr[selectedMonth]})
          </h3>
          <span className="text-xs font-semibold text-gray-400">Filtrando mês vigente</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-400 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Local / Hospital</th>
                <th className="py-3 px-4 text-center">Qtd. de Plantões</th>
                <th className="py-3 px-4 text-right">Rendimentos Pagos</th>
                <th className="py-3 px-4 text-right">Pendentes de Repasse</th>
                <th className="py-3 px-4 text-right">Faturamento Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {locations.map((loc) => {
                const locShifts = filteredShifts.filter((s) => s.locationId === loc.id);
                const locPaid = locShifts
                  .filter((s) => s.status === "paid")
                  .reduce((acc, s) => acc + s.totalEarnings, 0);
                const locPending = locShifts
                  .filter((s) => s.status === "scheduled" || s.status === "completed")
                  .reduce((acc, s) => acc + s.totalEarnings, 0);
                const locTotal = locPaid + locPending;
                
                if (locShifts.length === 0) return null;

                return (
                  <tr key={loc.id} className="hover:bg-gray-50/50 transition-colors font-medium text-gray-600">
                    <td className="py-3.5 px-4 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: loc.color }} />
                      <span className="text-gray-900 font-semibold">{loc.name}</span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-gray-700">{locShifts.length}</td>
                    <td className="py-3.5 px-4 text-right text-emerald-600 font-mono">{formatBRL(locPaid)}</td>
                    <td className="py-3.5 px-4 text-right text-amber-600 font-mono">{formatBRL(locPending)}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-gray-900 font-mono">{formatBRL(locTotal)}</td>
                  </tr>
                );
              })}
              {filteredShifts.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400 text-xs font-semibold">
                    Sem movimentações financeiras registradas neste período.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
