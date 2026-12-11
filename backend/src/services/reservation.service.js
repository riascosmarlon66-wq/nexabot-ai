import crypto from "node:crypto";
import { getCompanyById } from "../repositories/company.repository.js";
import {
  createReservationRecord,
  getReservationByCode
} from "../repositories/reservation.repository.js";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^\d{2}:\d{2}(?::\d{2})?$/;

function normalizeRequiredText(value, field) {
  const normalized = typeof value === "string" ? value.trim() : "";
  if (!normalized) throw new Error(`${field} es obligatorio`);
  return normalized;
}

function validateDate(value) {
  const date = normalizeRequiredText(value, "reservationDate");
  if (!DATE_PATTERN.test(date)) {
    throw new Error("reservationDate debe usar formato YYYY-MM-DD");
  }
  return date;
}

function validateTime(value) {
  const time = normalizeRequiredText(value, "reservationTime");
  if (!TIME_PATTERN.test(time)) {
    throw new Error("reservationTime debe usar formato HH:MM");
  }
  return time.length === 5 ? `${time}:00` : time;
}

function validatePartySize(value) {
  const partySize = Number(value);
  if (!Number.isInteger(partySize) || partySize < 1 || partySize > 50) {
    throw new Error("partySize debe ser un entero entre 1 y 50");
  }
  return partySize;
}

function buildReservationCode() {
  return `RES-${crypto.randomUUID().split("-")[0].toUpperCase()}`;
}

export async function createReservation(input, dependencies = {}) {
  const loadCompany = dependencies.getCompanyById ?? getCompanyById;
  const insertReservation = dependencies.createReservationRecord ?? createReservationRecord;

  const companyId = normalizeRequiredText(input.companyId, "companyId");
  const company = await loadCompany(companyId);
  if (!company) throw new Error("Empresa no disponible");

  const reservation = await insertReservation({
    companyId,
    customerId: input.customerId || null,
    reservationCode: buildReservationCode(),
    customerName: normalizeRequiredText(input.customerName, "customerName"),
    customerPhone:
      typeof input.customerPhone === "string" && input.customerPhone.trim()
        ? input.customerPhone.trim()
        : null,
    reservationDate: validateDate(input.reservationDate),
    reservationTime: validateTime(input.reservationTime),
    partySize: validatePartySize(input.partySize),
    status: "confirmed",
    notes:
      typeof input.notes === "string" && input.notes.trim()
        ? input.notes.trim()
        : null
  });

  return {
    ...reservation,
    company_name: company.name
  };
}

export async function findReservation(input, dependencies = {}) {
  const loadCompany = dependencies.getCompanyById ?? getCompanyById;
  const loadReservation = dependencies.getReservationByCode ?? getReservationByCode;

  const companyId = normalizeRequiredText(input.companyId, "companyId");
  const reservationCode = normalizeRequiredText(input.reservationCode, "reservationCode").toUpperCase();

  const company = await loadCompany(companyId);
  if (!company) throw new Error("Empresa no disponible");

  return loadReservation({ companyId, reservationCode });
}
