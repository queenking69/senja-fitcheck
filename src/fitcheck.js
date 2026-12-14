// Senja FitCheck — original fit-prediction + cost-per-wear layer for virtual try-on shopping.
// Pure functions; Clothsy try-on API is called only when a key is provided, otherwise honest mock mode.

const SIZES = [
  { size: "XS", chest: [78, 84], waist: [60, 66] },
  { size: "S", chest: [84, 90], waist: [66, 72] },
  { size: "M", chest: [90, 96], waist: [72, 78] },
  { size: "L", chest: [96, 104], waist: [78, 86] },
  { size: "XL", chest: [104, 112], waist: [86, 94] },
  { size: "XXL", chest: [112, 122], waist: [94, 104] },
];

/** Recommend size from body measurements (cm) + fit preference. Returns confidence & return-risk. */
export function recommendSize({ chest, waist, fit = "regular" } = {}) {
  if (!(chest > 0) || !(waist > 0)) throw new Error("chest and waist (cm) required");
  const ease = fit === "slim" ? -2 : fit === "relaxed" ? 4 : 1;
  const effChest = chest + ease, effWaist = waist + ease;
  let best = null;
  for (const s of SIZES) {
    const dc = effChest < s.chest[0] ? s.chest[0] - effChest : effChest > s.chest[1] ? effChest - s.chest[1] : 0;
    const dw = effWaist < s.waist[0] ? s.waist[0] - effWaist : effWaist > s.waist[1] ? effWaist - s.waist[1] : 0;
    const dist = dc + dw;
    if (!best || dist < best.dist) best = { size: s.size, dist };
  }
  const between = best.dist > 0;
  return { size: best.size, confidence: between ? "medium" : "high",
    returnRisk: between ? "Sedang — di antara ukuran, pertimbangkan size up untuk bahan non-stretch." : "Rendah — ukuran pas di tengah rentang.",
    note: `Efektif dada ${effChest}cm, pinggang ${effWaist}cm (fit: ${fit}).` };
}

/** Cost-per-wear + sustainability verdict: fights impulse buys that virtual try-on can encourage. */
export function costPerWear({ priceIdr, wearsPerMonth, months = 12, material = "katun" } = {}) {
  if (!(priceIdr > 0) || !(wearsPerMonth > 0)) throw new Error("priceIdr and wearsPerMonth required");
  const totalWears = wearsPerMonth * months;
  const cpw = Math.round(priceIdr / totalWears);
  const eco = { "katun organik": 90, linen: 85, katun: 65, rayon: 55, poliester: 35, "kulit sintetis": 25 }[material] ?? 50;
  const verdict = cpw <= 5000 ? "Layak — biaya per pakai rendah." : cpw <= 15000 ? "Pertimbangkan — pakai lebih sering agar layak." : "Risiko impulsif — biaya per pakai tinggi.";
  return { totalWears, costPerWearIdr: cpw, ecoScore: eco, verdict };
}

/** Consent gate: try-on only with explicit consent, adults only (hackathon responsible-use rule). */
export function consentGate({ consent, age } = {}) {
  if (!consent) return { allowed: false, reason: "Persetujuan pemilik foto wajib sebelum try-on." };
  if (!(age >= 18)) return { allowed: false, reason: "Hanya foto orang dewasa (18+)." };
  return { allowed: true, reason: "OK" };
}

/** Build Clothsy API request; without key returns mock descriptor (never fakes a result image). */
export function tryOnRequest({ personImageUrl, garmentImageUrl, apiKey } = {}) {
  if (!personImageUrl || !garmentImageUrl) throw new Error("personImageUrl and garmentImageUrl required");
  if (!apiKey) return { mode: "mock", message: "CLOTHSY_API_KEY belum diisi — tampilkan pratinjau lokal, jangan klaim hasil AI.", payload: { personImageUrl, garmentImageUrl } };
  return { mode: "live", endpoint: "https://clothsyai.fabricvton.com/docs/api/", headers: { Authorization: "Bearer <CLOTHSY_API_KEY>" },
    payload: { person_image: personImageUrl, garment_image: garmentImageUrl }, note: "Sesuaikan field dengan dokumentasi resmi setelah API key diterima." };
}
