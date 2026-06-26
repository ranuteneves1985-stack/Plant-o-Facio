/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Location {
  id: string;
  name: string;
  color: string; // hex color for calendar marker
  defaultRateType: "fixed" | "hourly";
  defaultRateValue: number; // fixed BRL or hourly rate in BRL
}

export type ShiftStatus = "scheduled" | "completed" | "paid" | "canceled";
export type ShiftPeriod = "day" | "night" | "custom";

export interface Shift {
  id: string;
  title: string;
  locationId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  durationHours: number; // e.g. 12, 24, 6
  period: ShiftPeriod;
  rateType: "fixed" | "hourly";
  rateValue: number;
  totalEarnings: number; // calculated field or overridden
  status: ShiftStatus;
  coworker?: string;
  notes?: string;
  alarmEnabled: boolean;
  alarmMinutesBefore: number;
}

export interface ShiftTemplate {
  title: string;
  locationId: string;
  startTime: string;
  durationHours: number;
  period: ShiftPeriod;
  rateType: "fixed" | "hourly";
  rateValue: number;
  coworker?: string;
  notes?: string;
}

export interface SwapOffer {
  id: string;
  title: string;
  originalShiftDate: string;
  originalShiftTime: string;
  locationName: string;
  description: string;
  contactInfo: string;
  type: "swap" | "donation" | "looking";
  createdAt: string;
}
