// Utilitas periode untuk rapor (filter nilai berdasarkan tanggal_pembelajaran).
export type ReportPeriod =
  | { mode: "all" }
  | { mode: "semester"; semester: "Ganjil" | "Genap"; tahunAjaran: string }
  | { mode: "bulan"; year: number; month: number }; // month 0-11

export const BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/** Ambil tahun ajaran awal dari string "2026/2027" -> 2026 */
function extractStartYear(tahunAjaran: string): number {
  const match = tahunAjaran.match(/(\d{4})/);
  return match ? Number(match[1]) : new Date().getFullYear();
}

/**
 * Hitung rentang tanggal (inklusif) untuk periode.
 * - Semester Ganjil: 1 Jul – 31 Des (tahun ajaran awal)
 * - Semester Genap : 1 Jan – 30 Jun (tahun ajaran awal + 1)
 * - Bulan          : tanggal 1 – akhir bulan
 */
export function getPeriodRange(period: ReportPeriod): { start: Date; end: Date } | null {
  if (period.mode === "all") return null;

  if (period.mode === "bulan") {
    const start = new Date(period.year, period.month, 1, 0, 0, 0, 0);
    const end = new Date(period.year, period.month + 1, 0, 23, 59, 59, 999);
    return { start, end };
  }

  const startYear = extractStartYear(period.tahunAjaran);
  if (period.semester === "Ganjil") {
    return {
      start: new Date(startYear, 6, 1, 0, 0, 0, 0), // 1 Juli
      end: new Date(startYear, 11, 31, 23, 59, 59, 999), // 31 Desember
    };
  }
  return {
    start: new Date(startYear + 1, 0, 1, 0, 0, 0, 0), // 1 Januari
    end: new Date(startYear + 1, 5, 30, 23, 59, 59, 999), // 30 Juni
  };
}

/** Filter array nilai berdasarkan tanggal_pembelajaran di dalam rentang periode. */
export function filterGradesByPeriod<T extends { tanggal_pembelajaran: string | null }>(
  grades: T[],
  period: ReportPeriod
): T[] {
  const range = getPeriodRange(period);
  if (!range) return grades;

  return grades.filter((g) => {
    if (!g.tanggal_pembelajaran) return false;
    const d = new Date(g.tanggal_pembelajaran);
    if (Number.isNaN(d.getTime())) return false;
    return d >= range.start && d <= range.end;
  });
}

/** Label periode untuk ditampilkan di kop rapor (bahasa Indonesia). */
export function getPeriodLabel(period: ReportPeriod): string | null {
  if (period.mode === "all") return null;

  if (period.mode === "bulan") {
    return `${BULAN_ID[period.month]} ${period.year}`;
  }
  return `Semester ${period.semester} ${period.tahunAjaran}`;
}

/** Suffix untuk nama file: "Oktober-2026" / "Ganjil-2026-2027" / null utk all. */
export function getPeriodFileSuffix(period: ReportPeriod): string | null {
  if (period.mode === "all") return null;

  if (period.mode === "bulan") {
    return `${BULAN_ID[period.month]}-${period.year}`;
  }
  return `${period.semester}-${period.tahunAjaran.replace(/\//g, "-")}`;
}
