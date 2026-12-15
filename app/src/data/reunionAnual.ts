export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  description: string;
  tag: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  image: string;
  year?: string;
  caption: string;
}

export interface Attendee {
  id: string;
  name: string;
  confirmed: boolean;
  friendId?: string;
}

export const EVENT_DATE_ISO = '2026-12-30T00:00:00';

export const EVENT_PROMO_VIDEO = {
  src: '/media/video_promocional.mp4',
  poster: '/images/vagales_logo.png',
};

export const DJ_GEREMY_MEDIA = {
  name: 'DJ Geremy',
  role: 'Invitado Especial • Set Exclusivo en Vivo',
  bio: 'Preparando los mejores beats y remixes para cerrar el año como se debe en la Reunión Anual Vagal.',
  videoSrc: '/media/DJ_GEREMY.mp4',
  videoPoster: '/images/vagales_logo.png',
};

export const SCHEDULE_ITEMS: ScheduleItem[] = [
  {
    id: 'bienvenida',
    time: '18:00',
    title: 'Recepción & Bienvenida Vagal',
    description: 'Llegada de los miembros, entrega de identificaciones y fotos iniciales.',
    tag: 'Inicio',
  },
  {
    id: 'retas',
    time: '19:30',
    title: 'Torneo Relámpago & Retas',
    description: 'Competencias amistosas, dinámicas grupales y revanchas del año.',
    tag: 'Gaming',
  },
  {
    id: 'cena',
    time: '21:00',
    title: 'Cena Anual & Premiación Vagal',
    description: 'Comida grupal, entrega de premios a los mejores momentos y memes del año.',
    tag: 'Premios',
  },
  {
    id: 'dj-geremy',
    time: '22:30',
    title: 'Show Especial: DJ Geremy',
    description: 'Set en vivo con música, luces y el ambiente principal de la noche.',
    tag: 'Invitado Especial',
  },
  {
    id: 'cierre',
    time: '01:00',
    title: 'Brindis & Cierre',
    description: 'Foto oficial de la Reunión Anual Vagal y despedida hasta el próximo año.',
    tag: 'Cierre',
  },
];

export const ATTENDEES: Attendee[] = [
  { id: 'dani-marin', name: 'Dani Marin', confirmed: true, friendId: 'sergio' },
  { id: 'leybert-quijije', name: 'Leybert Quijije', confirmed: true, friendId: 'shaika' },
  { id: 'pepo-murillo', name: 'Pepo Murillo', confirmed: true },
  { id: 'andrew-loor', name: 'Andrew Loor', confirmed: true, friendId: 'andrew' },
  { id: 'nayib-macias', name: 'Nayib Macias', confirmed: true, friendId: 'nayib' },
  { id: 'william', name: 'William', confirmed: true, friendId: 'william' },
  { id: 'subiaga', name: 'Subiaga', confirmed: true, friendId: 'subiaga' },
  { id: 'eduardo', name: 'Eduardo Marín', confirmed: true, friendId: 'eduardo' },
  { id: 'jarley', name: 'Jarley Chica', confirmed: true, friendId: 'jarley' },
  { id: 'jim', name: 'Jim', confirmed: true, friendId: 'jim' },
  { id: 'miguel-cedeno', name: 'Miguel Cedeño', confirmed: true, friendId: 'miguel' },
  { id: 'yonkani-cedeno', name: 'Yonkani Cedeño', confirmed: true, friendId: 'yonkani' },
  { id: 'ruso', name: 'Ruso', confirmed: true, friendId: 'jose' },
  { id: 'jordan', name: 'Jordan', confirmed: true, friendId: 'jordan' },
  { id: 'geremy', name: 'Geremy', confirmed: true, friendId: 'jeremy' },
  { id: 'david-castillo', name: 'David Castillo', confirmed: false, friendId: 'david' },
];

export const PREVIOUS_MEETINGS_PHOTOS: GalleryItem[] = [
  {
    id: 'reunion-1',
    title: 'Reunión Anual 2025',
    year: '2025',
    image: '/images/pop_up.jpeg',
    caption: 'El squad reunido celebrando el cierre de temporada.',
  },
];

export const YEAR_MEMES: GalleryItem[] = [
  {
    id: 'meme-1',
    title: 'Cuando dicen "una más y nos vamos"',
    image: '/images/pop_up.jpeg',
    caption: '3 horas después seguimos en lobby.',
  },
];
