import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  Disc3,
  Video,
  CheckCircle2,
  HelpCircle,
  Image as ImageIcon,
  Laugh,
  Sparkles,
  X,
} from 'lucide-react';
import { friends } from '../data/friends';
import {
  EVENT_DATE_ISO,
  EVENT_PROMO_VIDEO,
  DJ_GEREMY_MEDIA,
  SCHEDULE_ITEMS,
  ATTENDEES,
  PREVIOUS_MEETINGS_PHOTOS,
  YEAR_MEMES,
  type GalleryItem,
} from '../data/reunionAnual';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function getTimeLeft(): TimeLeft {
  const target = new Date(EVENT_DATE_ISO).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    arrived: false,
  };
}

export default function ReunionAnual() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft);
  const [attendanceFilter, setAttendanceFilter] = useState<'all' | 'confirmed' | 'pending'>('all');
  const [galleryTab, setGalleryTab] = useState<'photos' | 'memes'>('photos');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [showPromoModal, setShowPromoModal] = useState(true);
  const [promoVideoError, setPromoVideoError] = useState(false);
  const [djVideoError, setDjVideoError] = useState(false);

  const handleClosePromo = () => {
    setShowPromoModal(false);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const confirmedMembers = ATTENDEES.filter((a) => a.confirmed);
  const pendingMembers = ATTENDEES.filter((a) => !a.confirmed);

  const displayedMembers =
    attendanceFilter === 'confirmed'
      ? confirmedMembers
      : attendanceFilter === 'pending'
      ? pendingMembers
      : ATTENDEES;

  const galleryItems = galleryTab === 'photos' ? PREVIOUS_MEETINGS_PHOTOS : YEAR_MEMES;

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-20">
      {/* HERO & COUNTDOWN */}
      <section className="relative rounded-3xl border border-[#00ff88]/20 bg-gradient-to-b from-[#00ff88]/10 via-[#0d1117] to-[#0a0a0a] p-8 sm:p-12 overflow-hidden">
        <div className="relative z-10 text-center max-w-4xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-xs sm:text-sm font-semibold tracking-wider uppercase"
          >
            <Sparkles size={16} />
            <span>Evento Principal • Una vez al año</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="text-4xl sm:text-6xl font-black tracking-tight text-white font-['Orbitron']"
          >
            REUNIÓN ANUAL <span className="text-[#00ff88]">VAGAL</span>
          </motion.h1>

          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto">
            El punto de encuentro oficial de Vagales Corp para cerrar el año juntos.
            <span className="block text-[#00ff88] font-semibold mt-1">
              30 de Diciembre • Cuenta regresiva oficial
            </span>
          </p>

          <div>
            <button
              type="button"
              onClick={() => setShowPromoModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00ff88]/15 hover:bg-[#00ff88]/25 border border-[#00ff88]/40 text-[#00ff88] text-sm font-semibold transition-colors"
            >
              <Video size={18} />
              Ver Video Promocional
            </button>
          </div>

          {timeLeft.arrived ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-8 py-8 px-6 rounded-2xl bg-[#00ff88]/15 border-2 border-[#00ff88] shadow-[0_0_40px_rgba(0,255,136,0.25)]"
            >
              <p className="text-3xl sm:text-5xl font-black text-[#00ff88] tracking-widest font-['Orbitron']">
                EL DIA HA LLEGADO
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 max-w-2xl mx-auto">
              {[
                { label: 'Días', value: timeLeft.days },
                { label: 'Horas', value: timeLeft.hours },
                { label: 'Minutos', value: timeLeft.minutes },
                { label: 'Segundos', value: timeLeft.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl bg-black/60 border border-[#00ff88]/25 p-4 sm:p-5 backdrop-blur-md"
                >
                  <div className="text-3xl sm:text-5xl font-black text-[#00ff88] font-['Orbitron'] tabular-nums">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-400 uppercase tracking-widest mt-1">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* INVITADO ESPECIAL: DJ GEREMY */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/25 text-[#00ff88]">
            <Disc3 size={24} className="animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-['Orbitron']">
              Invitado Especial: <span className="text-[#00ff88]">{DJ_GEREMY_MEDIA.name}</span>
            </h2>
            <p className="text-sm text-gray-400">{DJ_GEREMY_MEDIA.role}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
          <p className="text-sm text-gray-300 text-center max-w-2xl mx-auto">{DJ_GEREMY_MEDIA.bio}</p>

          {!djVideoError ? (
            <video
              controls
              poster={DJ_GEREMY_MEDIA.videoPoster}
              onError={() => setDjVideoError(true)}
              className="w-full max-w-sm mx-auto aspect-[9/16] rounded-xl bg-black object-contain border border-white/10"
            >
              <source src={DJ_GEREMY_MEDIA.videoSrc} type="video/mp4" />
              Tu navegador no soporta la reproducción de video.
            </video>
          ) : (
            <div className="w-full max-w-sm mx-auto aspect-[9/16] rounded-xl bg-black/70 border border-dashed border-[#00ff88]/30 flex flex-col items-center justify-center text-center p-6 space-y-2">
              <Video size={32} className="text-[#00ff88]/70" />
              <p className="text-sm text-gray-300 font-medium">
                Video de DJ Geremy
              </p>
              <p className="text-xs text-gray-500">
                Coloca el archivo en <code className="text-[#00ff88]">public/media/DJ_GEREMY.mp4</code>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CRONOGRAMA DE EVENTOS */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/25 text-[#00ff88]">
            <Calendar size={24} />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-['Orbitron']">
              Cronograma de Eventos
            </h2>
            <p className="text-sm text-gray-400">Actividades programadas para el 30 de diciembre</p>
          </div>
        </div>

        <div className="space-y-4">
          {SCHEDULE_ITEMS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 hover:border-[#00ff88]/30 transition-colors"
            >
              <div className="flex items-center gap-2 text-[#00ff88] font-bold font-['Orbitron'] min-w-[100px]">
                <Clock size={16} />
                <span>{item.time}</span>
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/20">
                    {item.tag}
                  </span>
                </div>
                <p className="text-sm text-gray-400">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ASISTENCIAS DE MIEMBROS */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-['Orbitron']">
              Asistencias de Miembros
            </h2>
            <p className="text-sm text-gray-400">
              {confirmedMembers.length} confirmados • {pendingMembers.length} por confirmar
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10 self-start">
            {[
              { id: 'all', label: `Todos (${ATTENDEES.length})` },
              { id: 'confirmed', label: `Confirmados (${confirmedMembers.length})` },
              { id: 'pending', label: `Por confirmar (${pendingMembers.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setAttendanceFilter(tab.id as 'all' | 'confirmed' | 'pending')}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                  attendanceFilter === tab.id
                    ? 'bg-[#00ff88] text-black font-bold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedMembers.map((attendee) => {
            const matchedFriend = attendee.friendId
              ? friends.find((f) => f.id === attendee.friendId)
              : undefined;
            const initials = attendee.name
              .split(' ')
              .map((part) => part[0])
              .slice(0, 2)
              .join('')
              .toUpperCase();

            return (
              <div
                key={attendee.id}
                className={`flex items-center justify-between gap-3 rounded-2xl p-4 border transition-colors ${
                  attendee.confirmed
                    ? 'border-yellow-400/40 bg-yellow-400/[0.06]'
                    : 'border-amber-500/20 bg-amber-500/[0.03]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {matchedFriend ? (
                    <img
                      src={matchedFriend.foto}
                      alt={attendee.name}
                      className={`w-12 h-12 rounded-full object-cover border shrink-0 ${
                        attendee.confirmed ? 'border-yellow-400/60' : 'border-white/15'
                      }`}
                    />
                  ) : (
                    <div
                      className={`w-12 h-12 rounded-full border font-bold flex items-center justify-center shrink-0 ${
                        attendee.confirmed
                          ? 'bg-yellow-400/15 border-yellow-400/40 text-yellow-300'
                          : 'bg-[#00ff88]/15 border-[#00ff88]/30 text-[#00ff88]'
                      }`}
                    >
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-white font-semibold truncate">{attendee.name}</p>
                    {matchedFriend && (
                      <p className="text-xs text-gray-400 truncate">@{matchedFriend.nickname}</p>
                    )}
                  </div>
                </div>

                {attendee.confirmed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-yellow-300 bg-yellow-400/15 border border-yellow-400/30 px-2.5 py-1 rounded-full shrink-0">
                    <CheckCircle2 size={14} />
                    VIP
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full shrink-0">
                    <HelpCircle size={14} />
                    Por confirmar
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* GALERÍA: REUNIONES ANTERIORES Y MEMES DEL AÑO */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-['Orbitron']">
              Recuerdos & Memes del Año
            </h2>
            <p className="text-sm text-gray-400">
              Fotos de reuniones anteriores y los mejores memes realizados este año
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10 self-start">
            <button
              onClick={() => setGalleryTab('photos')}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                galleryTab === 'photos'
                  ? 'bg-[#00ff88] text-black font-bold'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ImageIcon size={15} />
              Reuniones Anteriores
            </button>
            <button
              onClick={() => setGalleryTab('memes')}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                galleryTab === 'memes'
                  ? 'bg-[#00ff88] text-black font-bold'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Laugh size={15} />
              Memes del Año
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleryItems.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setSelectedItem(item)}
              whileHover={{ y: -4 }}
              className="text-left group rounded-2xl overflow-hidden border border-white/10 bg-white/[0.03] hover:border-[#00ff88]/40 transition-all"
            >
              <div className="aspect-video w-full overflow-hidden bg-black">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-white font-bold truncate">{item.title}</h3>
                  {item.year && (
                    <span className="text-xs px-2 py-0.5 rounded bg-[#00ff88]/10 text-[#00ff88]">
                      {item.year}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 line-clamp-2">{item.caption}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* POP-UP VIDEO PROMOCIONAL */}
      <AnimatePresence>
        {showPromoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClosePromo}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-2xl bg-[#0d1117] border border-[#00ff88]/30 overflow-hidden p-4 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[#00ff88] font-bold font-['Orbitron']">
                  <Video size={20} />
                  <span>La fiesta más esperada del año</span>
                </div>
                <button
                  onClick={handleClosePromo}
                  className="p-2 rounded-full bg-black/70 text-white hover:text-[#00ff88] transition-colors"
                  aria-label="Cerrar"
                >
                  <X size={20} />
                </button>
              </div>

              {!promoVideoError ? (
                <video
                  controls
                  autoPlay
                  poster={EVENT_PROMO_VIDEO.poster}
                  onError={() => setPromoVideoError(true)}
                  className="w-full aspect-video rounded-xl bg-black object-contain border border-white/10"
                >
                  <source src={EVENT_PROMO_VIDEO.src} type="video/mp4" />
                  Tu navegador no soporta la reproducción de video.
                </video>
              ) : (
                <div className="w-full aspect-video rounded-xl bg-black/70 border border-dashed border-[#00ff88]/30 flex flex-col items-center justify-center text-center p-6 space-y-2">
                  <Video size={32} className="text-[#00ff88]/70" />
                  <p className="text-sm text-gray-300 font-medium">
                    Video promocional de la reunión
                  </p>
                  <p className="text-xs text-gray-500">
                    Coloca el archivo en <code className="text-[#00ff88]">public/media/video_promocional.mp4</code>
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full rounded-2xl bg-[#0d1117] border border-[#00ff88]/30 overflow-hidden"
            >
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/70 text-white hover:text-[#00ff88] transition-colors"
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
              <img
                src={selectedItem.image}
                alt={selectedItem.title}
                className="w-full max-h-[70vh] object-contain bg-black"
              />
              <div className="p-5 space-y-1">
                <h3 className="text-lg font-bold text-white">{selectedItem.title}</h3>
                <p className="text-sm text-gray-400">{selectedItem.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
