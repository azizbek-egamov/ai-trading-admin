import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useModalAnimation } from '../hooks/useModalAnimation';
import {
  BookOpen,
  Plus,
  Clock,
  Eye,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  RefreshCw,
  Video,
  X
} from 'lucide-react';

interface AcademyLesson {
  id: number;
  title: string;
  category: string;
  category_display: string;
  video_url: string;
  thumbnail_url: string | null;
  duration_minutes: number;
  description: string;
  key_takeaways: string;
  order: number;
  is_free: boolean;
  views_count: number;
  created_at: string;
}

export const AcademyPage: React.FC = () => {
  const [lessons, setLessons] = useState<AcademyLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'BEGINNER',
    video_url: '',
    thumbnail_url: '',
    duration_minutes: 15,
    description: '',
    key_takeaways: '',
    order: 1,
    is_free: true,
  });

  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const loadLessons = async () => {
    try {
      setLoading(true);
      const res = await api.get('/academy/lessons/');
      setLessons(res.data.results || res.data || []);
    } catch (err) {
      console.error(err);
      showNotification('error', 'Darslarni yuklashda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLessons();
  }, []);

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.video_url || !form.description) {
      showNotification('error', 'Iltimos, dars nomi, video havolasi va tavsifini kiriting!');
      return;
    }

    try {
      setActionLoading(true);
      await api.post('/academy/lessons/', {
        ...form,
        duration_minutes: Number(form.duration_minutes),
        order: Number(form.order),
      });
      showNotification('success', 'Yangi dars muvaffaqiyatli qo‘shildi!');
      setModalOpen(false);
      setForm({
        title: '',
        category: 'BEGINNER',
        video_url: '',
        thumbnail_url: '',
        duration_minutes: 15,
        description: '',
        key_takeaways: '',
        order: lessons.length + 1,
        is_free: true,
      });
      loadLessons();
    } catch (err: any) {
      console.error(err);
      showNotification('error', 'Darsni saqlashda xatolik yuz berdi.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Haqiqatan ham ushbu darslikni o'chirmoqchimisiz?")) return;
    try {
      await api.delete(`/academy/lessons/${id}/`);
      showNotification('success', 'Darslik o‘chirildi.');
      loadLessons();
    } catch (err) {
      showNotification('error', 'O‘chirishda xatolik yuz berdi.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-24 right-6 z-50 flex items-center gap-2 rounded-2xl p-4 shadow-2xl text-xs font-bold text-white transition animate-fade-in ${
            notification.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <AlertTriangle className="h-5 w-5 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-inner">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight font-['Unbounded',sans-serif]">
              Treyding Akademiyasi & Darsliklar Boshqaruvi
            </h1>
            <p className="text-xs text-[#7e95b7] font-mono">
              Yangi va o‘rganuvchi treyderlar uchun video darsliklar va o‘quv materiallari
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadLessons}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#080d1a] px-3.5 py-2.5 text-xs font-bold text-[#d6e3f8] hover:text-white hover:bg-white/5 shadow-inner transition cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Yangilash</span>
          </button>

          <button
            onClick={() => {
              setForm(prev => ({ ...prev, order: lessons.length + 1 }));
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/25 transition cursor-pointer transform hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4" />
            <span>Yangi Dars Qo‘shish</span>
          </button>
        </div>
      </div>

      {/* Lessons List Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full p-12 text-center text-xs font-bold text-[#7e95b7] font-mono">
            Darslar yuklanmoqda...
          </div>
        ) : lessons.length === 0 ? (
          <div className="col-span-full p-12 text-center rounded-3xl border border-white/10 bg-[#0c1427]/85 shadow-2xl">
            <BookOpen className="mx-auto h-10 w-10 text-[#5d7396] mb-3" />
            <h4 className="text-sm font-bold text-white">Hozircha darslar mavjud emas</h4>
            <p className="text-xs text-[#7e95b7] mt-1">
              "Yangi Dars Qo‘shish" tugmasini bosib birinchi video qo‘llanmani yuklang!
            </p>
          </div>
        ) : (
          lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl p-5 shadow-2xl hover:border-cyan-500/30 transition overflow-hidden group"
            >
              <div>
                {/* Thumbnail / Video Preview Header */}
                <div className="relative mb-4 aspect-video w-full rounded-2xl bg-[#080d1a] overflow-hidden border border-white/10">
                  {lesson.thumbnail_url ? (
                    <img
                      src={lesson.thumbnail_url}
                      alt={lesson.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-cyan-950/20 text-cyan-400">
                      <Video className="h-10 w-10" />
                    </div>
                  )}
                  <span className="absolute top-2.5 left-2.5 rounded-lg bg-black/80 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md font-mono">
                    #{lesson.order}-Dars
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-black/80 px-2 py-0.5 text-[10px] font-bold font-mono text-cyan-300 backdrop-blur-md flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {lesson.duration_minutes} daq
                  </span>
                </div>

                <div className="mb-2">
                  <span className="rounded-md bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-[10px] font-bold text-cyan-300 uppercase tracking-wider font-mono">
                    {lesson.category_display}
                  </span>
                </div>

                <h3 className="text-sm font-black text-white line-clamp-2 mb-2 leading-snug">
                  {lesson.title}
                </h3>

                <p className="text-xs text-[#8fa2c6] line-clamp-3 leading-relaxed mb-4">
                  {lesson.description}
                </p>
              </div>

              <div className="border-t border-white/10 pt-3 flex items-center justify-between">
                <div className="flex items-center gap-3 text-[11px] text-[#7e95b7] font-medium font-mono">
                  <span className="flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5 text-cyan-400" />
                    {lesson.views_count} ko‘rildi
                  </span>
                  <span className="text-emerald-400 font-bold">
                    {lesson.is_free ? 'Bepul Dars' : 'Pullik'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href={lesson.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl p-2 text-cyan-400 hover:bg-white/10 transition"
                    title="Videoni ko'rish"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <button
                    onClick={() => handleDelete(lesson.id)}
                    className="rounded-xl p-2 text-[#7e95b7] hover:bg-rose-500/15 hover:text-rose-400 transition cursor-pointer"
                    title="O'chirish"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

      {/* CREATE LESSON MODAL BILAN SILLIQ ANIMATSIYA */}
      <CreateLessonModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => {
          setModalOpen(false);
          loadLessons();
        }}
      />

    </div>
  );
};

// ============================================================================
// SILLIQ ANIMATSIYALI DARS QO'SHISH MODALI
// ============================================================================
interface CreateLessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const CreateLessonModal: React.FC<CreateLessonModalProps> = ({ isOpen, onClose, onCreated }) => {
  const { isRendered, triggerClose, backdropClasses, cardClasses } = useModalAnimation({
    isOpen,
    onClose,
  });

  const [form, setForm] = useState({
    title: '',
    category: 'BEGINNER',
    video_url: '',
    thumbnail_url: '',
    duration_minutes: 15,
    description: '',
    key_takeaways: '',
    order: 1,
    is_free: true,
  });
  const [loading, setLoading] = useState(false);

  if (!isRendered) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/academy/lessons/create/', form);
      alert("Yangi darslik muvaffaqiyatli qo'shildi!");
      triggerClose();
      onCreated();
    } catch (err: any) {
      alert(err.response?.data?.error || "Dars qo'shishda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) triggerClose(); }}
      className={backdropClasses}
    >
      <div className={`${cardClasses} relative w-full max-w-xl rounded-3xl border border-white/10 bg-[#0c1427]/95 backdrop-blur-2xl p-5 sm:p-7 shadow-2xl my-auto max-h-[92vh] overflow-y-auto text-white`}>
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white font-['Unbounded',sans-serif]">
                Yangi Dars Qo‘shish
              </h3>
              <span className="text-[11px] text-[#7e95b7] font-mono">
                Yosh treyderlar va o‘rganuvchilar uchun
              </span>
            </div>
          </div>
          <button
            onClick={triggerClose}
            className="rounded-lg p-1.5 text-[#8fa2c6] hover:bg-white/10 hover:text-white cursor-pointer transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Dars Nomi *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Masalan: Forex noldan boshlash: Pip, Lot va Leverij..."
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-bold text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Kategoriya
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-bold text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="BEGINNER" className="bg-[#080d1a] text-white">🟢 Noldan Boshlash</option>
                <option value="TECHNICAL" className="bg-[#080d1a] text-white">📈 Texnik Tahlil</option>
                <option value="RISK_MGMT" className="bg-[#080d1a] text-white">🛡️ Risk-Menejment</option>
                <option value="STRATEGY" className="bg-[#080d1a] text-white">🎯 Savdo Strategiyalari</option>
                <option value="PSYCHOLOGY" className="bg-[#080d1a] text-white">🧠 Psixologiya</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Davomiyligi (daq)
              </label>
              <input
                type="number"
                value={form.duration_minutes}
                onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })}
                placeholder="15"
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-mono font-bold text-white focus:border-cyan-500 focus:outline-none shadow-inner"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Tartib raqami (#)
              </label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                placeholder="1"
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-mono font-bold text-white focus:border-cyan-500 focus:outline-none shadow-inner"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Video Havolasi (YouTube Embed yoki URL) *
            </label>
            <input
              type="text"
              required
              value={form.video_url}
              onChange={(e) => setForm({ ...form, video_url: e.target.value })}
              placeholder="https://www.youtube.com/embed/..."
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-mono text-white focus:border-cyan-500 focus:outline-none shadow-inner"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Muqova Rasmi (Thumbnail URL)
            </label>
            <input
              type="text"
              value={form.thumbnail_url}
              onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-mono text-white focus:border-cyan-500 focus:outline-none shadow-inner"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Dars Tavsifi *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Ushbu darsda o'rganiladigan asosiy tushunchalar..."
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] p-3 text-xs text-white focus:border-cyan-500 focus:outline-none shadow-inner"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Asosiy Qoidalar / Xulosalar (Har bir qator bitta qoida)
            </label>
            <textarea
              rows={2}
              value={form.key_takeaways}
              onChange={(e) => setForm({ ...form, key_takeaways: e.target.value })}
              placeholder="• 1-qoida...&#10;• 2-qoida..."
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] p-3 text-xs text-white focus:border-cyan-500 focus:outline-none shadow-inner"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={triggerClose}
              className="rounded-xl px-4 py-2.5 text-xs font-bold text-[#8fa2c6] hover:text-white hover:bg-white/5 cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/25 transition cursor-pointer transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{loading ? 'Saqlanmoqda...' : 'Darsni Saqlash'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
