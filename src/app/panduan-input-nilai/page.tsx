"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  FileSpreadsheet,
  Keyboard,
  Upload,
  CheckCircle2,
  ArrowRight,
  Image as ImageIcon,
  Layers,
  Users,
  HelpCircle,
} from "lucide-react";

// Slot screenshot statis — taruh file di public/panduan/ dengan nama ini.
const SHOTS = {
  perSiswa: "/panduan/input-per-siswa.webp",
  gridCepat: "/panduan/grid-cepat.webp",
  importPerSiswa: "/panduan/import-per-siswa.webp",
  importMassal: "/panduan/import-massal.webp",
};

/** Slot gambar dengan fallback bila file screenshot belum tersedia. */
function GuideShot({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 h-48 flex flex-col items-center justify-center gap-2 text-zinc-400">
        <ImageIcon size={28} />
        <span className="text-[11px] font-bold">Contoh tampilan belum tersedia</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="w-full rounded-xl border border-zinc-200 shadow-sm object-contain"
    />
  );
}

const KEY = "inline-flex items-center justify-center rounded-md bg-zinc-100 border border-zinc-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-700 shadow-2xs";

function Accordion({
  id,
  openId,
  onToggle,
  icon,
  title,
  subtitle,
  children,
}: {
  id: string;
  openId: string | null;
  onToggle: (id: string) => void;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const open = openId === id;
  return (
    <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs">
      <button
        type="button"
        onClick={() => onToggle(id)}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-zinc-50/80 transition-colors cursor-pointer"
      >
        <div className="p-2.5 bg-strong-blue/10 text-strong-blue rounded-lg shrink-0">{icon}</div>
        <div className="min-w-0 flex-1">
          <h3 className="font-extrabold text-strong-blue text-sm">{title}</h3>
          <p className="text-[11px] text-zinc-500 font-medium mt-0.5">{subtitle}</p>
        </div>
        <ChevronDown
          size={18}
          className={`text-zinc-400 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="px-4 pb-5 pt-1 space-y-4 border-t border-zinc-100">{children}</div>}
    </div>
  );
}

const STEPS = [
  "Buka menu Kelas di sidebar, lalu pilih kelas yang diinginkan.",
  "Pada tabel siswa, klik ikon ⋯ → pilih Input Nilai & Absen.",
  "Isi Tanggal, Jam, Mata Pelajaran, Materi, Kode Tentor, dan Skor (0–100). Klik + Masukkan Nilai untuk menambah baris baru.",
  "Isi rekap kehadiran (Hadir, Sakit, Izin, Alpa) dan catatan bila perlu, lalu klik Simpan Data.",
];

export default function PanduanInputNilaiPage() {
  const [openId, setOpenId] = useState<string | null>("per-siswa");
  const toggle = (id: string) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <div className="p-8 flex-1 flex flex-col space-y-6 bg-cool-gray text-zinc-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-strong-blue tracking-tight flex items-center gap-2.5">
            <BookOpen className="text-mustard" size={28} />
            Panduan Input Nilai
          </h2>
          <p className="text-xs text-zinc-600 mt-1 font-medium max-w-xl">
            Cara cepat memasukkan nilai dan kehadiran siswa — pilih salah satu dari tiga metode di bawah.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/kelas"
            className="flex items-center gap-2 px-4 py-2.5 bg-strong-blue hover:bg-[#001D6E] text-white rounded-lg text-sm font-bold transition-all shadow-md shadow-strong-blue/10 hover:-translate-y-0.5 active:scale-95"
          >
            <ClipboardCheck size={16} /> Mulai Input Nilai
          </Link>
          <Link
            href="/import"
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-zinc-100 text-emerald-700 border border-emerald-600/30 rounded-lg text-sm font-bold transition-all shadow-xs hover:-translate-y-0.5 active:scale-95"
          >
            <Upload size={16} /> Import Excel
          </Link>
        </div>
      </div>

      {/* Cara input */}
      <div className="space-y-3">
        <h3 className="text-sm font-black text-strong-blue tracking-tight">Tiga Cara Input Nilai</h3>

        {/* Cara 1: Per Siswa */}
        <Accordion
          id="per-siswa"
          openId={openId}
          onToggle={toggle}
          icon={<Users size={18} />}
          title="1. Input Per Siswa"
          subtitle="Cara paling umum — input nilai seorang siswa lewat halaman kelas."
        >
          <ol className="space-y-2">
            {STEPS.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs text-zinc-600 font-medium">
                <span className="w-5 h-5 rounded-full bg-mustard/20 text-[#A67800] font-black text-[10px] flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <GuideShot src={SHOTS.perSiswa} alt="Contoh tampilan input nilai per siswa" />
        </Accordion>

        {/* Cara 2: Grid Cepat */}
        <Accordion
          id="grid-cepat"
          openId={openId}
          onToggle={toggle}
          icon={<Keyboard size={18} />}
          title="2. Grid Cepat (Excel-like)"
          subtitle="Input banyak baris sekaligus dengan navigasi keyboard — tanpa klik-klik."
        >
          <p className="text-xs text-zinc-600 font-medium leading-relaxed">
            Di tab <b>Input Nilai &amp; Absen</b> halaman detail siswa, tabel mendukung navigasi
            keyboard seperti Excel. Satu klik <b>Simpan Data</b> menyimpan semua baris.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 font-medium">
            <span className={KEY}>Enter</span> atau <span className={KEY}>↓</span>
            <span>pindah ke baris berikutnya</span>
            <span className="text-zinc-300">•</span>
            <span className={KEY}>↑</span>
            <span>kembali ke baris sebelumnya</span>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-[11px] text-emerald-700 font-medium">
            Di kolom <b>Skor</b> baris terakhir, tekan <span className={KEY}>Enter</span> untuk
            otomatis menambah baris baru.
          </div>
          <GuideShot src={SHOTS.gridCepat} alt="Contoh tampilan grid cepat input nilai" />
        </Accordion>

        {/* Cara 3: Import Excel */}
        <Accordion
          id="import-excel"
          openId={openId}
          onToggle={toggle}
          icon={<FileSpreadsheet size={18} />}
          title="3. Import Excel"
          subtitle="Unggah banyak nilai sekaligus dari file .xlsx / .xls."
        >
          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5">
              <span className="px-2 py-0.5 rounded bg-strong-blue/10 text-strong-blue text-[10px] font-black shrink-0">A</span>
              <div className="text-xs text-zinc-600 font-medium">
                <b className="text-zinc-800">Per siswa</b> — di tab Input Nilai &amp; Absen, klik{" "}
                <b>Impor Excel</b>, unggah file, tinjau cuplikan, lalu simpan.
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="px-2 py-0.5 rounded bg-mustard/20 text-[#A67800] text-[10px] font-black shrink-0">B</span>
              <div className="text-xs text-zinc-600 font-medium">
                <b className="text-zinc-800">Massal (semua kelas)</b> — buka menu{" "}
                <Link href="/import" className="text-strong-blue font-bold underline underline-offset-2">Import</Link>{" "}
                di sidebar: 1) Unggah File → 2) Konfigurasi (mode Smart/Strict, tahun ajaran) → 3) Preview &amp; Konfirmasi.
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Import per siswa</p>
              <GuideShot src={SHOTS.importPerSiswa} alt="Contoh modal import Excel per siswa" />
            </div>
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Import massal (/import)</p>
              <GuideShot src={SHOTS.importMassal} alt="Contoh halaman Smart Import Excel" />
            </div>
          </div>
        </Accordion>
      </div>

      {/* FAQ */}
      <div className="space-y-3">
        <h3 className="text-sm font-black text-strong-blue tracking-tight flex items-center gap-2">
          <HelpCircle size={16} /> Pertanyaan Umum
        </h3>
        <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-100 shadow-xs">
          {[
            {
              q: "Kapan nilai muncul di rapor?",
              a: "Segera setelah menekan Simpan Data. Rapor (grafik, rata-rata, predikat) tersusun otomatis dari data nilai yang tersimpan.",
            },
            {
              q: "Apa bedanya input di halaman Kelas dan halaman Siswa?",
              a: "Keduanya menyimpan ke tabel nilai yang sama. Input di halaman Kelas lebih praktis untuk input berurutan, sedangkan halaman Siswa cocok saat sedang membuka profil siswa.",
            },
            {
              q: "Bagaimana perbedaan Unduh Sekarang, Per Semester, dan Per Bulan?",
              a: "Unduh Sekarang memuat semua nilai; Per Semester dan Per Bulan memfilter nilai berdasarkan tanggal pembelajaran sesuai periode yang dipilih.",
            },
            {
              q: "Di mana file PDF rapor yang sudah diunduh?",
              a: "Tombol Unduh PDF memakai jalur download browser, jadi file tercatat di daftar download browser Anda dengan nama {Nama Siswa}-Raporku.pdf (plus periode jika dipilih).",
            },
          ].map((item, i) => (
            <details key={i} className="group p-4 open:bg-zinc-50/50 transition-colors">
              <summary className="flex items-center justify-between gap-3 cursor-pointer text-xs font-bold text-zinc-800 list-none">
                {item.q}
                <ChevronDown size={16} className="text-zinc-400 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="text-xs text-zinc-600 font-medium leading-relaxed mt-2">{item.a}</p>
            </details>
          ))}
        </div>
      </div>

      {/* CTA footer */}
      <div className="bg-strong-blue rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="text-white">
          <p className="font-black text-sm flex items-center gap-2">
            <CheckCircle2 size={16} className="text-mustard" /> Siap mulai?
          </p>
          <p className="text-[11px] text-zinc-300 font-medium mt-0.5">
            Pilih kelas untuk langsung menginput nilai &amp; kehadiran siswa.
          </p>
        </div>
        <Link
          href="/kelas"
          className="flex items-center gap-2 px-4 py-2.5 bg-mustard hover:bg-[#E6A600] text-strong-blue rounded-lg text-xs font-black transition-all shadow-md hover:-translate-y-0.5 active:scale-95"
        >
          <Layers size={14} /> Buka Manajemen Kelas <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
