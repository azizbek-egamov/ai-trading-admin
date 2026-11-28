import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  BookOpen,
  Plus,
  Play,
  Clock,
  Eye,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  RefreshCw,
  Video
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
          className={`fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl p-4 shadow-xl text-xs font-bold text-white transition animate-fade-in ${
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-200 shadow-2xs">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Treyding Akademiyasi & Darsliklar Boshqaruvi
            </h1>
            <p className="text-xs text-slate-500">
              Yangi va o‘rganuvchi treyderlar uchun video darsliklar va o‘quv materiallari
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadLessons}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Yangilash</span>
          </button>

          <button
            onClick={() => {
              setForm(prev => ({ ...prev, order: lessons.length + 1 }));
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-700 px-4 py-2.5 text-xs font-black text-white hover:from-indigo-500 hover:to-violet-600 shadow-md shadow-indigo-600/20 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Yangi Dars Qo‘shish</span>
          </button>
        </div>
      </div>

      {/* Lessons List Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full p-12 text-center text-xs font-bold text-slate-400">
            Darslar yuklanmoqda...
          </div>
        ) : lessons.length === 0 ? (
          <div className="col-span-full p-12 text-center rounded-3xl border border-slate-200 bg-white">
            <BookOpen className="mx-auto h-10 w-10 text-slate-300 mb-3" />
            <h4 className="text-sm font-bold text-slate-800">Hozircha darslar mavjud emas</h4>
            <p className="text-xs text-slate-500 mt-1">
              "Yangi Dars Qo‘shish" tugmasini bosib birinchi video qo‘llanmani yuklang!
            </p>
          </div>
        ) : (
          lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition overflow-hidden group"
            >
              <div>
                {/* Thumbnail / Video Preview Header */}
                <div className="relative mb-4 aspect-video w-full rounded-2xl bg-slate-100 overflow-hidden border border-slate-200">
                  {lesson.thumbnail_url ? (
                    <img
                      src={lesson.thumbnail_url}
                      alt={lesson.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-indigo-50/50 text-indigo-400">
                      <Video className="h-10 w-10" />
                    </div>
                  )}
                  <span className="absolute top-2.5 left-2.5 rounded-lg bg-slate-900/80 px-2 py-0.5 text-[10px] font-black text-white backdrop-blur-md">
                    #{lesson.order}-Dars
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-slate-900/80 px-2 py-0.5 text-[10px] font-black font-mono text-white backdrop-blur-md flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {lesson.duration_minutes} daq
                  </span>
                </div>

                <div className="mb-2">
                  <span className="rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-black text-indigo-800 uppercase tracking-wider">
                    {lesson.category_display}
                  </span>
                </div>

                <h3 className="text-sm font-black text-slate-900 line-clamp-2 mb-2 leading-snug">
                  {lesson.title}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                  {lesson.description}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                <div className="flex items-center gap-3 text-[11px] text-slate-500 font-medium">
                  <span className="flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5 text-slate-400" />
                    {lesson.views_count} ko‘rildi
                  </span>
                  <span className="text-emerald-700 font-bold">
                    {lesson.is_free ? 'Bepul Dars' : 'Pullik'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href={lesson.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl p-2 text-indigo-600 hover:bg-indigo-50 transition"
                    title="Videoni ko'rish"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <button
                    onClick={() => handleDelete(lesson.id)}
                    className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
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

      {/* CREATE LESSON MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-fade-in">
          <div className="relative w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Yangi Dars Qo‘shish
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    Yosh treyderlar va o‘rganuvchilar uchun
                  </span>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLesson} className="space-y-4">
              
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Dars Nomi *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Masalan: Forex noldan boshlash: Pip, Lot va Leverij..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Kategoriya
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:outline-hidden"
                  >
                    <option value="BEGINNER">🟢 Noldan Boshlash</option>
                    <option value="TECHNICAL">📈 Texnik Tahlil</option>
                    <option value="RISK_MGMT">🛡️ Risk-Menejment</option>
                    <option value="STRATEGY">🎯 Savdo Strategiyalari</option>
                    <option value="PSYCHOLOGY">🧠 Psixologiya</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Davomiyligi (daq)
                  </label>
                  <input
                    type="number"
                    value={form.duration_minutes}
                    onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })}
                    placeholder="15"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono font-bold text-slate-900 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Tartib raqami (#)
                  </label>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                    placeholder="1"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono font-bold text-slate-900 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Video Havolasi (YouTube Embed yoki URL) *
                </label>
                <input
                  type="text"
                  required
                  value={form.video_url}
                  onChange={(e) => setForm({ ...form, video_url: e.target.value })}
                  placeholder="https://www.youtube.com/embed/..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Muqova Rasmi (Thumbnail URL)
                </label>
                <input
                  type="text"
                  value={form.thumbnail_url}
                  onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Dars Tavsifi *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Ushbu darsda o'rganiladigan asosiy tushunchalar..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Asosiy Qoidalar / Xulosalar (Har bir qator bitta qoida)
                </label>
                <textarea
                  rows={2}
                  value={form.key_takeaways}
                  onChange={(e) => setForm({ ...form, key_takeaways: e.target.value })}
                  placeholder="• 1-qoida...&#10;• 2-qoida..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-700 px-5 py-2.5 text-xs font-black text-white hover:from-indigo-500 hover:to-violet-600 shadow-md shadow-indigo-600/20 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{actionLoading ? 'Saqlanmoqda...' : 'Darsni Saqlash'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
