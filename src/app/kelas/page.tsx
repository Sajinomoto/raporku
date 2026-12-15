"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Kelas } from "@/types/database";
import { 
  Layers, 
  Plus, 
  Edit3, 
  Trash2, 
  X,
  CalendarDays,
  ChevronRight,
  Users,
  AlertCircle,
  Tag,
  GraduationCap,
  FileSpreadsheet,
  BookOpenCheck
} from "lucide-react";

export default function KelasPage() {
  const [classes, setClasses] = useState<Kelas[]>([]);
  const [studentCounts, setStudentCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formId, setFormId] = useState("");
  const [formNama, setFormNama] = useState("");
  const [formTahun, setFormTahun] = useState("2026/2027");
  const [formDeskripsi, setFormDeskripsi] = useState("");
  const [formJenjang, setFormJenjang] = useState("SD");
  const [formJurusan, setFormJurusan] = useState("UMUM");
  const [formProgramTag, setFormProgramTag] = useState("");
  const [confirmDeleteClass, setConfirmDeleteClass] = useState<Kelas | null>(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      // Fetch classes
      const { data: classesData, error: classesError } = await supabase
        .from("kelas")
        .select("*")
        .order("nama_kelas", { ascending: true });

      if (classesError) throw classesError;

      // Fetch students to map count of students in each class
      const { data: studentsData, error: studentsError } = await supabase
        .from("siswa")
        .select("kelas_id")
        .range(0, 99999);

      if (studentsError) throw studentsError;

      const counts: Record<string, number> = {};
      studentsData?.forEach((student) => {
        if (student.kelas_id) {
          counts[student.kelas_id] = (counts[student.kelas_id] || 0) + 1;
        }
      });

      setClasses(classesData || []);
      setStudentCounts(counts);
    } catch (err) {
      console.error("Error fetching classes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNama.trim()) return;

    try {
      const payload = {
        nama_kelas: formNama,
        tahun_ajaran: formTahun,
        deskripsi: formDeskripsi || null,
        jenjang: formJenjang,
        jurusan: formJurusan,
        program_tag: formProgramTag.trim() || null,
      };

      if (isEditing) {
        const { error } = await supabase
          .from("kelas")
          .update(payload)
          .eq("id", formId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("kelas")
          .insert(payload);

        if (error) throw error;
      }

      // Reset
      setShowForm(false);
      setIsEditing(false);
      setFormNama("");
      setFormDeskripsi("");
      setFormJenjang("SD");
      setFormJurusan("UMUM");
      setFormProgramTag("");
      fetchClasses();
    } catch (err) {
      console.error("Error saving class:", err);
    }
  };

  const handleEditClass = (kelas: Kelas) => {
    setFormId(kelas.id);
    setFormNama(kelas.nama_kelas);
    setFormTahun(kelas.tahun_ajaran);
    setFormDeskripsi(kelas.deskripsi || "");
    setFormJenjang(kelas.jenjang || "SD");
    setFormJurusan(kelas.jurusan || "UMUM");
    setFormProgramTag(kelas.program_tag || "");
    setIsEditing(true);
    setShowForm(true);
  };

  const executeDeleteClass = async (id: string) => {
    try {
      const { error } = await supabase
        .from("kelas")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setConfirmDeleteClass(null);
      fetchClasses();
    } catch (err) {
      console.error("Error deleting class:", err);
    }
  };

  return (
    <div className="p-8 flex-1 flex flex-col space-y-6 bg-cool-gray text-zinc-900">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-strong-blue tracking-tight">Manajemen Kelas</h2>
          <p className="text-xs text-zinc-600 mt-1 font-medium">Buat, kelola, dan pantau data kelas, jurusan, program, dan siswa.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/panduan-input-nilai"
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-zinc-100 text-strong-blue border border-strong-blue/30 rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer"
            title="Panduan Input Nilai"
          >
            <BookOpenCheck size={16} className="text-mustard" /> Panduan
          </Link>
          <Link
            href="/import"
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-zinc-100 text-strong-blue border border-strong-blue/30 rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer"
          >
            <FileSpreadsheet size={16} className="text-mustard" /> Import Excel
          </Link>
          <button
            onClick={() => {
              setIsEditing(false);
              setFormNama("");
              setFormDeskripsi("");
              setFormJenjang("SD");
              setFormJurusan("UMUM");
              setFormProgramTag("");
              setShowForm(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-strong-blue hover:bg-[#001D6E] text-white rounded-lg text-sm font-semibold transition-all shadow-lg shadow-strong-blue/10 cursor-pointer"
          >
            <Plus size={16} /> Tambah Kelas
          </button>
        </div>
      </div>

      {/* Class List Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20 bg-white border border-zinc-200 rounded-xl text-zinc-500 shadow-xs">
          Memuat data kelas...
        </div>
      ) : classes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-zinc-200 rounded-xl text-center p-6 shadow-xs">
          <Layers className="text-zinc-400 mb-4" size={48} />
          <h3 className="font-bold text-zinc-800 text-base">Belum ada kelas</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs font-medium">Silakan tambahkan kelas baru untuk mulai mengelompokkan siswa.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((kelas) => (
            <div
              key={kelas.id}
              className="bg-white border border-zinc-200 rounded-xl p-5 pb-6 hover:border-strong-blue/30 shadow-sm hover:shadow-lg hover:-translate-y-1 active:scale-[0.99] transition-all duration-300 relative group flex flex-col justify-between min-h-[190px] cursor-pointer"
            >
              <Link href={`/kelas/${kelas.id}`} className="absolute inset-0 z-0 rounded-xl" />
              
              <div className="z-10 pointer-events-none">
                <div className="flex justify-between items-start">
                  <h3 className="font-black text-zinc-900 text-lg tracking-tight group-hover:text-strong-blue transition-colors">
                    {kelas.nama_kelas}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      kelas.jenjang === "SD"
                        ? "bg-sky-500/10 text-sky-600 border border-sky-500/20"
                        : kelas.jenjang === "SMP"
                        ? "bg-amber-500/10 text-[#A67800] border border-amber-500/20"
                        : "bg-red-500/10 text-red-600 border border-red-500/20"
                    }`}>
                      {kelas.jenjang || "SD"}
                    </span>
                    {kelas.jurusan && kelas.jurusan !== "UMUM" && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-600 border border-purple-500/20">
                        {kelas.jurusan}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-zinc-500 font-medium">
                  <div className="flex items-center gap-1">
                    <CalendarDays size={12} className="text-strong-blue" />
                    <span>Tahun: {kelas.tahun_ajaran}</span>
                  </div>
                  <span className="text-zinc-300">|</span>
                  <div className="flex items-center gap-1">
                    <Users size={12} className="text-strong-blue" />
                    <span>{studentCounts[kelas.id] || 0} Siswa</span>
                  </div>
                  {kelas.program_tag && (
                    <>
                      <span className="text-zinc-300">|</span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-mustard bg-mustard/15 px-2 py-0.5 rounded border border-mustard/30">
                        <Tag size={10} />
                        {kelas.program_tag}
                      </span>
                    </>
                  )}
                </div>

                {kelas.deskripsi && (
                  <p className="text-xs text-zinc-600 mt-2.5 line-clamp-2 italic leading-relaxed font-medium">
                    "{kelas.deskripsi}"
                  </p>
                )}
              </div>

              <div className="flex justify-between items-center z-10 mt-4 border-t border-zinc-100 pt-3">
                <span className="text-xs font-bold text-strong-blue flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                  Detail Kelas <ChevronRight size={14} />
                </span>

                {/* Actions */}
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      handleEditClass(kelas);
                    }}
                    className="p-1.5 hover:bg-zinc-100 text-zinc-500 hover:text-strong-blue rounded-md transition-colors cursor-pointer"
                    title="Edit Kelas"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setConfirmDeleteClass(kelas);
                    }}
                    className="p-1.5 hover:bg-red-500/10 text-zinc-500 hover:text-red-600 rounded-md transition-colors cursor-pointer"
                    title="Hapus Kelas"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Class Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-zinc-200 rounded-xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-zinc-200">
              <h3 className="font-bold text-zinc-900 text-base">
                {isEditing ? "Edit Kelas" : "Tambah Kelas Baru"}
              </h3>
              <button 
                onClick={() => setShowForm(false)}
                className="p-1 hover:bg-zinc-100 text-zinc-400 hover:text-zinc-800 rounded-lg cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSaveClass} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500">Nama Kelas</label>
                <input
                  type="text"
                  required
                  placeholder="Misal: 12 SMA IPA REG A, 06 SD REG A"
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-strong-blue focus:ring-1 focus:ring-strong-blue"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-500">Jenjang</label>
                  <select
                    value={formJenjang}
                    onChange={(e) => {
                      setFormJenjang(e.target.value);
                      if (e.target.value !== "SMA") setFormJurusan("UMUM");
                    }}
                    required
                    className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-strong-blue focus:ring-1 focus:ring-strong-blue"
                  >
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                    <option value="SMA">SMA</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-500">Jurusan</label>
                  <select
                    value={formJurusan}
                    onChange={(e) => setFormJurusan(e.target.value)}
                    className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-strong-blue focus:ring-1 focus:ring-strong-blue"
                  >
                    <option value="UMUM">UMUM</option>
                    <option value="IPA">IPA</option>
                    <option value="IPS">IPS</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-500">Tahun Ajaran</label>
                  <input
                    type="text"
                    required
                    placeholder="Misal: 2026/2027"
                    value={formTahun}
                    onChange={(e) => setFormTahun(e.target.value)}
                    className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-strong-blue focus:ring-1 focus:ring-strong-blue"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-500">Program Tag (Opsional)</label>
                  <input
                    type="text"
                    placeholder="Misal: Reguler, Excellent"
                    value={formProgramTag}
                    onChange={(e) => setFormProgramTag(e.target.value)}
                    className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-strong-blue focus:ring-1 focus:ring-strong-blue"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500">Deskripsi (Opsional)</label>
                <textarea
                  placeholder="Deskripsi singkat mengenai kelas..."
                  value={formDeskripsi}
                  onChange={(e) => setFormDeskripsi(e.target.value)}
                  rows={2}
                  className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-strong-blue focus:ring-1 focus:ring-strong-blue"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-transparent hover:bg-zinc-100 text-zinc-500 hover:text-zinc-800 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-strong-blue hover:bg-[#001D6E] text-white rounded-lg text-xs font-semibold transition-all shadow-md shadow-strong-blue/10 cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Kelas */}
      {confirmDeleteClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-zinc-200 rounded-xl w-full max-w-sm shadow-2xl overflow-hidden animate-scale-up">
            <div className="p-5 border-b border-zinc-200 bg-zinc-50 flex items-center gap-2">
              <AlertCircle className="text-red-500" size={18} />
              <h3 className="font-extrabold text-zinc-900 text-sm">Konfirmasi Hapus Kelas</h3>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-xs text-zinc-600 leading-relaxed font-medium">
                Apakah Anda yakin ingin menghapus kelas <strong className="text-zinc-900">{confirmDeleteClass.nama_kelas}</strong>?
              </p>
              <p className="text-[11px] text-zinc-400 font-medium">
                Siswa di kelas ini tidak akan dihapus, melainkan dikeluarkan dari kelas (status menjadi "Belum Ada Kelas").
              </p>
            </div>
            <div className="p-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteClass(null)}
                className="px-3.5 py-2 hover:bg-zinc-200 text-zinc-500 hover:text-zinc-800 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => executeDeleteClass(confirmDeleteClass.id)}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
