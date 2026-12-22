import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLength);
}

function normalizePhone(value: string) {
  return value.replace(/[^\d+]/g, "").slice(0, 24);
}

async function sha256(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

function isAvailabilityRangeCovered(
  startDate: string,
  endDate: string,
  ranges: Array<{ start_date: string; end_date: string }>,
) {
  let coveredUntil = startDate;
  const sortedRanges = [...ranges].sort((first, second) =>
    first.start_date.localeCompare(second.start_date)
  );

  for (const range of sortedRanges) {
    if (range.end_date <= coveredUntil) continue;
    if (range.start_date > coveredUntil) return false;
    coveredUntil = range.end_date;
    if (coveredUntil >= endDate) return true;
  }
  return false;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { status: 200, headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const allowedOrigin = Deno.env.get("BOOKING_ALLOWED_ORIGIN");
  const origin = request.headers.get("origin");
  if (!allowedOrigin) {
    console.error("BOOKING_ALLOWED_ORIGIN is not configured.");
    return json({ error: "Booking service unavailable" }, 500);
  }
  if (!origin || origin !== allowedOrigin) {
    return json({ error: "Origin not allowed" }, 403);
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > 16384) {
    return json({ error: "Request too large" }, 413);
  }

  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  if (payload.website) {
    return json({ error: "Request rejected" }, 400);
  }

  const listingId = cleanText(payload.listing_id, 128);
  const customerName = cleanText(payload.customer_name, 120);
  const customerWhatsapp = normalizePhone(cleanText(payload.customer_whatsapp, 24));
  const message = cleanText(payload.message, 2000);
  const preferredDateRaw = cleanText(payload.preferred_date, 10);
  const startDateRaw = cleanText(payload.start_date, 10);
  const endDateRaw = cleanText(payload.end_date, 10);

  if (!listingId || customerName.length < 2) {
    return json({ error: "Invalid booking details" }, 400);
  }

  const digits = customerWhatsapp.replace(/\D/g, "");
  if (!/^[+]?[\d\s().-]+$/.test(customerWhatsapp) || digits.length < 7 || digits.length > 15) {
    return json({ error: "Invalid WhatsApp number" }, 400);
  }

  let preferredDate: string | null = null;
  if (preferredDateRaw) {
    if (!isValidIsoDate(preferredDateRaw)) {
      return json({ error: "Invalid preferred date" }, 400);
    }
    const today = new Date().toISOString().slice(0, 10);
    if (preferredDateRaw < today) {
      return json({ error: "Preferred date must not be in the past" }, 400);
    }
    preferredDate = preferredDateRaw;
  }

  let startDate: string | null = null;
  let endDate: string | null = null;
  if (Boolean(startDateRaw) !== Boolean(endDateRaw)) {
    return json({ error: "Choose both start and end dates" }, 400);
  }
  if (startDateRaw && endDateRaw) {
    if (!isValidIsoDate(startDateRaw) || !isValidIsoDate(endDateRaw) || endDateRaw <= startDateRaw) {
      return json({ error: "Invalid date range" }, 400);
    }
    if (startDateRaw < new Date().toISOString().slice(0, 10)) {
      return json({ error: "Start date must not be in the past" }, 400);
    }
    startDate = startDateRaw;
    endDate = endDateRaw;
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Missing Supabase server environment.");
    return json({ error: "Booking service unavailable" }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwardedFor || request.headers.get("cf-connecting-ip") || "unknown";
  const ipHash = await sha256(ip);
  const listingHash = await sha256(`${ipHash}:${listingId}`);

  const ipLimit = await supabase.rpc("consume_booking_rate_limit", {
    p_key: `ip:${ipHash}`,
    p_window_seconds: 3600,
    p_max_requests: 5,
  });
  if (ipLimit.error || ipLimit.data !== true) {
    return json({ error: "Too many booking requests. Try again later." }, 429);
  }

  const listingLimit = await supabase.rpc("consume_booking_rate_limit", {
    p_key: `listing:${listingHash}`,
    p_window_seconds: 3600,
    p_max_requests: 3,
  });
  if (listingLimit.error || listingLimit.data !== true) {
    return json({ error: "Too many booking requests for this listing. Try again later." }, 429);
  }

  const listing = await supabase
    .from("listings")
    .select("id,title,status,category")
    .eq("id", listingId)
    .eq("status", "published")
    .maybeSingle();

  if (listing.error) {
    console.error("Listing validation failed.", listing.error);
    return json({ error: "Booking service unavailable" }, 500);
  }
  if (!listing.data) {
    return json({ error: "Listing not available" }, 404);
  }

  const category = String(listing.data.category || "").trim().toLowerCase().replace(/[_-]+/g, " ");
  const requiresAvailability = ["car", "cars", "car rental", "car rentals", "hotel", "hotels"]
    .includes(category);
  const isHouseRental = [
    "house",
    "houses",
    "house for rent",
    "houses for rent",
    "house rental",
    "house rentals",
    "houses and apartments",
    "houses & apartments",
  ].includes(category);
  const requiresDateRange = requiresAvailability || isHouseRental;

  if (requiresDateRange && (!startDate || !endDate)) {
    return json({ error: "Choose a start and end date" }, 400);
  }
  if (!requiresDateRange && (startDate || endDate)) {
    return json({ error: "Date ranges are only supported for car, hotel, and house listings" }, 400);
  }

  // House dates are requests only; only car and hotel dates use configured availability.
  if (requiresAvailability && startDate && endDate) {
    const availability = await supabase
      .from("listing_availability_ranges")
      .select("start_date,end_date")
      .eq("listing_id", String(listing.data.id))
      .lt("start_date", endDate)
      .gt("end_date", startDate);

    if (availability.error) {
      console.error("Could not verify requested dates.", availability.error);
      return json({ error: "Availability service unavailable" }, 500);
    }
    if (!isAvailabilityRangeCovered(startDate, endDate, availability.data || [])) {
      return json({ error: "Selected dates are not available" }, 409);
    }
  }

  const insert = await supabase
    .from("booking_requests")
    .insert({
      listing_id: String(listing.data.id),
      listing_title: listing.data.title,
      customer_name: customerName,
      customer_whatsapp: customerWhatsapp,
      preferred_date: preferredDate,
      start_date: startDate,
      end_date: endDate,
      message,
      status: "pending",
    })
    .select("id")
    .single();

  if (insert.error) {
    console.error("Booking insert failed.", insert.error);
    return json({ error: "Could not save booking request" }, 500);
  }

  return json({ ok: true, id: insert.data.id }, 201);
});
