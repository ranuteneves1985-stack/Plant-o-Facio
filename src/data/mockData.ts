/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Location, Shift, SwapOffer } from "../types";

export const DEFAULT_LOCATIONS: Location[] = [
  {
    id: "loc_1",
    name: "Hospital Central",
    color: "#6366f1", // Indigo
    defaultRateType: "hourly",
    defaultRateValue: 80, // R$80/hour
  },
  {
    id: "loc_2",
    name: "Clínica São Lucas",
    color: "#10b981", // Emerald
    defaultRateType: "fixed",
    defaultRateValue: 1000, // R$1000 per 12h shift
  },
  {
    id: "loc_3",
    name: "Urgência Unimed",
    color: "#f59e0b", // Amber
    defaultRateType: "fixed",
    defaultRateValue: 1200, // R$1200 / shift
  },
  {
    id: "loc_4",
    name: "Pronto Socorro Municipal",
    color: "#ef4444", // Red
    defaultRateType: "hourly",
    defaultRateValue: 75, // R$75/hour
  }
];

export const getMockShifts = (): Shift[] => {
  // We use 2026 as reference year since current local time is June 2026
  return [
    {
      id: "shift_1",
      title: "Urgência Geral",
      locationId: "loc_1",
      date: "2026-06-01",
      startTime: "07:00",
      durationHours: 12,
      period: "day",
      rateType: "hourly",
      rateValue: 80,
      totalEarnings: 960,
      status: "paid",
      coworker: "Dr. Marcelo Costa",
      notes: "Plantão tranquilo, sem intercorrências graves.",
      alarmEnabled: true,
      alarmMinutesBefore: 60,
    },
    {
      id: "shift_2",
      title: "Plantão UTI Noturno",
      locationId: "loc_2",
      date: "2026-06-03",
      startTime: "19:00",
      durationHours: 12,
      period: "night",
      rateType: "fixed",
      rateValue: 1000,
      totalEarnings: 1000,
      status: "paid",
      coworker: "Dra. Juliana Prado",
      notes: "Troca de ventilação mecânica no leito 4.",
      alarmEnabled: true,
      alarmMinutesBefore: 120,
    },
    {
      id: "shift_3",
      title: "Pronto Atendimento",
      locationId: "loc_3",
      date: "2026-06-06",
      startTime: "08:00",
      durationHours: 12,
      period: "day",
      rateType: "fixed",
      rateValue: 1200,
      totalEarnings: 1200,
      status: "completed",
      coworker: "Dr. André Santos",
      notes: "Assinei a folha de plantão na administração.",
      alarmEnabled: false,
      alarmMinutesBefore: 60,
    },
    {
      id: "shift_4",
      title: "Escala Rotativa",
      locationId: "loc_4",
      date: "2026-06-08",
      startTime: "07:00",
      durationHours: 24,
      period: "day",
      rateType: "hourly",
      rateValue: 75,
      totalEarnings: 1800,
      status: "completed",
      coworker: "Dra. Amanda Silva",
      notes: "Verificar repasses do SUS no fim do mês.",
      alarmEnabled: true,
      alarmMinutesBefore: 90,
    },
    {
      id: "shift_5",
      title: "Urgência Geral",
      locationId: "loc_1",
      date: "2026-06-12",
      startTime: "07:00",
      durationHours: 12,
      period: "day",
      rateType: "hourly",
      rateValue: 80,
      totalEarnings: 960,
      status: "scheduled",
      coworker: "Dr. Marcelo Costa",
      notes: "Esperando confirmação de escalonamento.",
      alarmEnabled: true,
      alarmMinutesBefore: 60,
    },
    {
      id: "shift_6",
      title: "Plantão UTI Noturno",
      locationId: "loc_2",
      date: "2026-06-15",
      startTime: "19:00",
      durationHours: 12,
      period: "night",
      rateType: "fixed",
      rateValue: 1000,
      totalEarnings: 1000,
      status: "scheduled",
      coworker: "Dra. Luciana Mendes",
      notes: "",
      alarmEnabled: false,
      alarmMinutesBefore: 60,
    },
    {
      id: "shift_7",
      title: "Pronto Atendimento",
      locationId: "loc_3",
      date: "2026-06-20", // Today!
      startTime: "08:00",
      durationHours: 12,
      period: "day",
      rateType: "fixed",
      rateValue: 1200,
      totalEarnings: 1200,
      status: "scheduled",
      coworker: "Dr. Pedro Alves",
      notes: "Plantão em andamento.",
      alarmEnabled: true,
      alarmMinutesBefore: 60,
    },
    {
      id: "shift_8",
      title: "Urgência Geral",
      locationId: "loc_1",
      date: "2026-06-25",
      startTime: "07:00",
      durationHours: 12,
      period: "day",
      rateType: "hourly",
      rateValue: 80,
      totalEarnings: 960,
      status: "scheduled",
      coworker: "Dr. Marcelo Costa",
      notes: "",
      alarmEnabled: true,
      alarmMinutesBefore: 60,
    },
    {
      id: "shift_9",
      title: "Plantão UTI Noturno",
      locationId: "loc_2",
      date: "2026-06-28",
      startTime: "19:00",
      durationHours: 12,
      period: "night",
      rateType: "fixed",
      rateValue: 1000,
      totalEarnings: 1000,
      status: "scheduled",
      coworker: "Dra. Juliana Prado",
      notes: "",
      alarmEnabled: true,
      alarmMinutesBefore: 120,
    }
  ];
};

export const DEFAULT_SWAPS: SwapOffer[] = [
  {
    id: "swap_1",
    title: "Vaga Urgência",
    originalShiftDate: "2026-06-22",
    originalShiftTime: "07:00 às 19:00",
    locationName: "Hospital Central",
    description: "Preciso doar este plantão diurno de 12 horas por motivos pessoais. Pago R$ 80/hora ou podemos combinar troca na semana seguinte.",
    contactInfo: "Contato: Dra. Carla (11) 98765-4321",
    type: "donation",
    createdAt: "2026-06-19T10:00:00Z"
  },
  {
    id: "swap_2",
    title: "Busco Permuta Sexta",
    originalShiftDate: "2026-06-26",
    originalShiftTime: "19:00 às 07:00",
    locationName: "Clínica São Lucas",
    description: "Troco meu plantão noturno de sexta (26/06) por qualquer noite de terça ou quarta no mesmo hospital.",
    contactInfo: "Falar com Dr. Roberto pelo WhatsApp: (11) 91234-5678",
    type: "swap",
    createdAt: "2026-06-20T08:30:00Z"
  }
];
