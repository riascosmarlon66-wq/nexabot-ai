import { supabase } from "../lib/supabase.js";

export async function createReservationRecord({
  companyId,
  customerId = null,
  reservationCode,
  customerName,
  customerPhone = null,
  reservationDate,
  reservationTime,
  partySize,
  status = "confirmed",
  notes = null
}) {
  const { data, error } = await supabase
    .from("reservations")
    .insert({
      company_id: companyId,
      customer_id: customerId,
      reservation_code: reservationCode,
      customer_name: customerName,
      customer_phone: customerPhone,
      reservation_date: reservationDate,
      reservation_time: reservationTime,
      party_size: partySize,
      status,
      notes
    })
    .select(
      "id, company_id, customer_id, reservation_code, customer_name, customer_phone, reservation_date, reservation_time, party_size, status, notes, created_at"
    )
    .single();

  if (error) throw error;
  return data;
}

export async function getReservationByCode({ companyId, reservationCode }) {
  const { data, error } = await supabase
    .from("reservations")
    .select(
      "id, company_id, customer_id, reservation_code, customer_name, customer_phone, reservation_date, reservation_time, party_size, status, notes, created_at"
    )
    .eq("company_id", companyId)
    .eq("reservation_code", reservationCode)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}
