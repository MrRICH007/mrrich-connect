'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { FormEvent, TouchEvent } from 'react';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';
import { Share } from '@capacitor/share';
import { createClient } from '@/lib/supabase';
import LastManStanding from '@/components/LastManStanding';
import {
  Bell, Crown, Hash, Heart, MessageSquare, Repeat, Newspaper, LogIn, LogOut, MessageCircle, Search, ShieldCheck,
  Users, UserRound, Wifi, Pencil, Plus, Send, Smile, ArrowLeft, RefreshCw,
  X, Sparkles, Zap, ArrowDown, Store, Settings, CircleDot, Check, Megaphone, BadgeCheck,
  Mic, Square, Play, Pause, AudioLines, Trash2, Share2, Copy, QrCode, UserPlus, ImagePlus, Link2, Trophy, BarChart3, Download, Phone, Eye, ChevronLeft, ChevronRight, Smartphone, Shirt, BookOpen, Utensils, Home as HomeIcon, BriefcaseBusiness, Grid3X3, Video, CircleHelp, FileText} from 'lucide-react';
const NIGERIAN_SCHOOLS = [
  'Abia State University','Abubakar Tafawa Balewa University','Achievers University','Adekunle Ajasin University','Adeleke University','Admiralty University of Nigeria','Ahmadu Bello University','Ajayi Crowther University','Akwa Ibom State University','Al-Hikmah University','Ambrose Alli University','American University of Nigeria','Anchor University','Arthur Jarvis University','Atiba University','Augustine University','Babcock University','Bauchi State University','Bayero University Kano','Baze University','Bells University of Technology','Benson Idahosa University','Benue State University','Bingham University','Bowen University','Caleb University','Caritas University','Chrisland University','Christopher University','Clifford University','Coal City University','Covenant University','Crawford University','Crescent University','Delta State University','Dennis Osadebay University','Dominican University','Ebonyi State University','Edo State University Uzairue','Edwin Clark University','Ekiti State University','Elizade University','Evangel University','Federal University Gashua','Federal University Of Petroleum Resources, Effurun (FUPRE)','Federal University Gusau','Federal University Kashere','Federal University Lafia','Federal University Lokoja','Federal University Otuoke','Federal University Oye-Ekiti','Federal University of Agriculture Abeokuta','Federal University of Technology Akure','Federal University of Technology Minna','Federal University of Technology Owerri','Federal University Dutse','Federal University Birnin Kebbi','Federal University Dutsin-Ma','Federal University Wukari','Fountain University','Godfrey Okoye University','Gombe State University','Gregory University','Hallmark University','Hezekiah University','Ibrahim Badamasi Babangida University','Igbinedion University','Ignatius Ajuru University of Education','Imo State University','Joseph Ayo Babalola University','Kaduna State University','Kano University of Science and Technology','Kebbi State University of Science and Technology','Kings University','Kogi State University','KolaDaisi University','Kwara State University','Lagos State University','Lagos State University of Education','Landmark University','Lead City University','Madonna University','McPherson University','Michael and Cecilia Ibru University','Michael Okpara University of Agriculture','Modibbo Adama University','Mountain Top University','Nasarawa State University','National Open University of Nigeria','Niger Delta University','Nigerian Army University Biu','Nigerian Defence Academy','Nile University of Nigeria','Nnamdi Azikiwe University','Northwest University Kano','Novena University','Obafemi Awolowo University','Oduduwa University','Olabisi Onabanjo University','Ondo State University of Medical Sciences','Osun State University','Pan-Atlantic University','Paul University','Plateau State University','Redeemer’s University','Renaissance University','Rhema University','Ritman University','Rivers State University','Salem University','Samuel Adegboyega University','Skyline University Nigeria','Sokoto State University','Southwestern University Nigeria','Spiritan University','Summit University','Tai Solarin University of Education','Tansian University','Taraba State University','The University of Africa Toru-Orua','Thomas Adewumi University','Umaru Musa Yar’Adua University','University of Abuja','University of Benin','University of Calabar','University of Cross River State','University of Ibadan','University of Ilorin','University of Jos','University of Lagos','University of Maiduguri','University of Mkar','University of Nigeria Nsukka','University of Port Harcourt','University of Uyo','Usmanu Danfodiyo University','Veritas University','Wellspring University','Wesley University','Western Delta University','Yobe State University','Adamawa State Polytechnic','Auchi Polytechnic','Abia State Polytechnic','Abubakar Tatari Ali Polytechnic','Akanu Ibiam Federal Polytechnic Unwana','Akwa Ibom State Polytechnic','Benue State Polytechnic','Delta State Polytechnic Otefe-Oghara','Delta State Polytechnic Ogwashi-Uku','Edo State Polytechnic Usen','Federal Polytechnic Ado-Ekiti','Federal Polytechnic Bauchi','Federal Polytechnic Bida','Federal Polytechnic Damaturu','Federal Polytechnic Ede','Federal Polytechnic Idah','Federal Polytechnic Ilaro','Federal Polytechnic Kaura Namoda','Federal Polytechnic Mubi','Federal Polytechnic Nasarawa','Federal Polytechnic Nekede','Federal Polytechnic Offa','Federal Polytechnic Oko','Federal Polytechnic Ukana','Gateway ICT Polytechnic','Hassan Usman Katsina Polytechnic','Imo State Polytechnic','Institute of Management and Technology Enugu','Kaduna Polytechnic','Kano State Polytechnic','Kwara State Polytechnic','Lagos State Polytechnic','Moshood Abiola Polytechnic','Niger State Polytechnic','Nuhu Bamalli Polytechnic','Ogun State Institute of Technology','Osun State Polytechnic Iree','Plateau State Polytechnic','Ramat Polytechnic','Rivers State Polytechnic','The Polytechnic Ibadan','Yaba College of Technology','Adeyemi College of Education','Alvan Ikoku Federal College of Education','College of Education Agbor','College of Education Akwanga','College of Education Ekiadolor','College of Education Gindiri','College of Education Hong','College of Education Ikere-Ekiti','College of Education Katsina-Ala','College of Education Minna','College of Education Oro','College of Education Warri','Emmanuel Alayande College of Education','Federal College of Education Abeokuta','Federal College of Education Asaba','Federal College of Education Kano','Federal College of Education Kontagora','Federal College of Education Obudu','Federal College of Education Okene','Federal College of Education Omoku','Federal College of Education Pankshin','Federal College of Education (Technical) Akoka','Federal College of Education (Technical) Bichi','Federal College of Education (Technical) Gombe','Federal College of Education (Technical) Umunze','Federal College of Education Zaria','Kashim Ibrahim College of Education','Lagos State College of Education','Nwafor Orizu College of Education','Tai Solarin College of Education','Isaac Jasper Boro College of Education'
];
const PROFILE_LEVELS = ['100','200','300','400','500','Graduate'];

type Profile = {
  id: string;
  nickname: string;
  level: string | null;
  college: string | null;
  school: string | null;
  avatar_url: string | null;
  premium_status: string;
  department?: string | null;
  bio?: string | null;
  premium_title?: string | null;
  total_online_seconds?: number | null;
};

type DailyQuestionAnswer = { id: string; user_id: string; question_date: string; question_text: string; answer: string; created_at: string; nickname?: string; avatar_url?: string | null };
type DailyQuestionComment = { id: string; answer_id: string; user_id: string; comment: string; created_at: string; nickname?: string };

type ChatMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  message_type?: 'text' | 'voice' | 'image' | 'video';
  media_path?: string | null;
  voice_url?: string;
  created_at: string;
  sender_nickname?: string;
  sender_avatar_url?: string | null;
  reply_to?: {
    sender_id: string;
    sender_nickname: string;
    body: string;
  } | null;
  read_by?: string[];
  delivered_by?: string[];
  local_pending?: boolean;
};

type IncomingRequest = {
  id: string;
  sender_id: string;
  created_at: string;
  sender_nickname: string;
  sender_avatar_url?: string | null;
  sender_premium_status?: string | null;
  sender_premium_title?: string | null;
};

type CommunityGroup = {
  id: string;
  name: string;
  conversation_id: string | null;
  avatar_url: string | null;
  created_by: string;
  member_limit?: number | null;
  allowed_levels?: string[] | null;
  allowed_schools?: string[] | null;
  members_can_message?: boolean | null;
  is_premium_only?: boolean | null;
  description?: string | null;
  join_closed?: boolean | null;
};

type AdCampaign = {
  id: string;
  title: string;
  media_type: string;
  media_path: string;
  target_url: string | null;
  expires_at: string;
};
type ChatMediaViewer = { type: 'image' | 'video'; url: string };

type CommunityAnnouncement = { id: string; author_id: string; caption: string; image_url: string; created_at: string; author_nickname?: string; };
type ContestOption = { id?: string; caption: string; image_path?: string | null; imageFile?: File | null; votes?: number; percentage?: number };
type CommunityContest = { id: string; author_id: string; question: string; cover_image_path: string | null; created_at: string; expires_at: string; author_nickname?: string; options: ContestOption[]; results?: ContestOption[]; voted_option_id?: string | null };

type Conversation = {
  id: string;
  title: string;
  kind: 'person' | 'group';
  otherUserId?: string;
  avatarUrl?: string | null;
  lastMessageAt?: string | null;
  lastMessagePreview?: string;
  lastMessageSenderId?: string | null;
  lastMessageRead?: boolean;
  lastMessageDelivered?: boolean;
};

const CAMPUS_TEXT_DARKS = ['#17202b','#202033','#182a27','#2a2020','#1d2638','#29221b','#1c2530','#2a1d2a'];
function campusTextBackground(id: string) {
  let hash = 0;
  for (let i = 0; i < String(id || 'feed').length; i++) hash = ((hash << 5) - hash + String(id || 'feed').charCodeAt(i)) | 0;
  return CAMPUS_TEXT_DARKS[Math.abs(hash) % CAMPUS_TEXT_DARKS.length];
}

// Original, locally generated instrumental loops. Each track is 30 seconds and
// is bundled once with the app; users do not upload or duplicate these files.
const CAMPUS_FEED_MUSIC = [
  { id: 'soft-focus', title: 'Soft Focus', genre: 'Chill & Lo-fi', file: 'soft-focus.mp3', duration: '0:30' },
  { id: 'blue-hour', title: 'Blue Hour', genre: 'Chill & Lo-fi', file: 'blue-hour.mp3', duration: '0:30' },
  { id: 'bright-days', title: 'Bright Days', genre: 'Upbeat', file: 'bright-days.mp3', duration: '0:30' },
  { id: 'city-lights', title: 'City Lights', genre: 'Upbeat', file: 'city-lights.mp3', duration: '0:30' },
  { id: 'open-skies', title: 'Open Skies', genre: 'Cinematic', file: 'open-skies.mp3', duration: '0:30' },
  { id: 'golden-hour', title: 'Golden Hour', genre: 'Soft & Emotional', file: 'golden-hour.mp3', duration: '0:30' },
  { id: 'afro-sunrise', title: 'Afro Sunrise', genre: 'Afro-inspired', file: 'afro-sunrise.mp3', duration: '0:30' },
  { id: 'midnight-drive', title: 'Midnight Drive', genre: 'Cinematic', file: 'midnight-drive.mp3', duration: '0:30' },
] as const;

const NAV_ITEMS = [
  { name: 'Messages', icon: MessageCircle, hint: 'Your Conversations Will Appear Here.' },
  { name: 'Discover', icon: Search, hint: 'Find People Online' },
  { name: 'Groups', icon: Users, hint: 'Find Your Community' },
  { name: 'Feed', icon: Newspaper, hint: 'Campus Feed' },
  { name: 'My Profile', icon: UserRound, hint: 'Your Profile' },
  { name: 'Requests', icon: Bell, hint: 'Your Message Requests' },
  { name: 'Premium', icon: Crown, hint: 'Unlock Premium Membership' },
];
const EMOJIS = Array.from(new Set((`😀 😃 😄 😁 😆 😅 😂 🤣 🥲 🥹 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤗 🤭 🫢 🫣 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 🫥 😏 😒 🙄 😬 🤥 😔 🫠 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🥵 🥶 🥴 😵 😵‍💫 🤯 🤠 🥳 🥸 😎 🤓 🧐 😕 🫤 😟 🙁 ☹️ 😮 😯 😲 😳 🥺 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 💀 ☠️ 💩 🤡 👻 👽 👾 🤖 🎃 😺 😸 😹 😻 😼 😽 🙀 😿 😾 👋 🤚 🖐️ ✋ 🖖 🫱 🫲 🫳 🫴 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 🫶 👐 🤲 🙏 💅 🤝 💪 🦾 🦿 🦵 🦶 👂 🦻 👃 🧠 🫀 🫁 🦷 🦴 👀 👁️ 👅 👄 🫦 ❤️ 🧡 💛 💚 💙 💜 🖤 🩶 🤍 🤎 💔 ❤️‍🔥 ❤️‍🩹 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 💌 💋 💯 💢 💥 💫 💦 💨 🕳️ 💬 🗨️ 🗯️ 💭 💤 🔥 ✨ ⭐ 🌟 💫 ⚡ ☀️ 🌤️ ⛅ 🌈 ☁️ 🌧️ ⛈️ ❄️ ☃️ 🌊 💧 🌸 🌺 🌻 🌼 🌷 🪻 🌹 🥀 🍀 🌿 🌱 🌴 🌵 🌳 🍁 🍂 🍃 🍄 🪷 🦋 🐝 🐞 🐢 🐬 🐳 🦄 🐱 🐶 🦊 🐼 🐻 🐸 🐵 🦁 🐯 🐮 🐷 🐙 🦖 🐣 🐥 🕊️ 🦅 🦉 🦜 🐧 🦩 🍎 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥥 🥑 🍆 🥕 🌽 🌶️ 🥒 🥬 🥦 🧄 🧅 🍞 🥐 🥨 🧀 🍕 🍔 🍟 🌭 🍿 🧁 🎂 🍰 🍩 🍪 🍫 🍬 🍭 ☕ 🧋 🥤 🍹 🧃 🎉 🎊 🎈 🎁 🏆 🥇 🥈 🥉 ⚽ 🏀 🏈 ⚾ 🎾 🏐 🎮 🎯 🎲 🧩 🎨 🎧 🎤 🎵 🎶 🚀 🛸 🚗 ✈️ 🚁 🚲 🏠 🏡 🏰 💎 👑 🕶️ 💍 🛍️ 📱 💻 💡 📚 ✏️ 📝 📌 🔒 🔑 ❤️‍🔥 💙`).split(/\s+/)));
const CUSTOM_EMOJI_DESIGNS = ['🥹💙','😎🔥','😍✨','😭😂','🤝💯','🫶🏽💛','🤔💭','🥳🎉','😴💤','🙏✨','👑💎','🦋🌸','💪🔥','😇🌟','🤯💥','🐱💖','🤖⚡','💀😂','🥺👉👈','💙✨','🫡🫶','😏🔥','🫠💧','❤️‍🩹🌱'];

async function compressUploadImage(file: File, maxDimension = 1600, quality = 0.82): Promise<File> {
  // Keep vector and animated images intact; canvas conversion would rasterize or remove animation.
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') return file;
  if (typeof createImageBitmap === 'undefined') return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) { bitmap.close(); return file; }
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality));
    if (!blob || blob.size >= file.size) return file;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    return new File([blob], `${baseName}.webp`, { type: 'image/webp', lastModified: Date.now() });
  } catch {
    // Unsupported image formats or browser decoding issues should not block uploads.
    return file;
  }
}

function getExperienceColor(title: string): string {
  const colors: Record<string, string> = { 'Newcomer':'#22c55e', 'Sharp Guy':'#38bdf8', 'Regular':'#a78bfa', 'Oga':'#f59e0b', 'Chairman':'#f472b6', 'Odogwu':'#f97316' };
  return colors[title] || '#94a3b8';
}

function getExperienceTitle(totalOnlineSeconds: number | null | undefined): string {
  const hours = Math.floor(Math.max(0, totalOnlineSeconds || 0) / 3600);
  if (hours >= 1000) return 'Odogwu';
  if (hours >= 500) return 'Chairman';
  if (hours >= 200) return 'Oga';
  if (hours >= 50) return 'Regular';
  if (hours >= 10) return 'Sharp Guy';
  return 'Newcomer';
}


function VoiceNotePlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setPlaying(false);
      }
    } else {
      audio.pause();
    }
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      width: '100%', minWidth: 220, maxWidth: 320,
      padding: '10px 12px', borderRadius: 14,
      border: '1px solid rgba(15,82,186,.35)',
      background: 'linear-gradient(135deg,#101b35,#0b1220)',
      color: '#e2e8f0'
    }}>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={e =>
          setDuration(Number.isFinite(e.currentTarget.duration)
            ? e.currentTarget.duration : 0)
        }
        onTimeUpdate={e => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
      />

      <button
        type="button"
        onClick={() => void togglePlayback()}
        aria-label={playing ? 'Pause voice note' : 'Play voice note'}
        style={{
          width: 40, height: 40, flexShrink: 0,
          display: 'grid', placeItems: 'center',
          border: '1px solid #0F52BA', borderRadius: '50%',
          background: '#0F52BA', color: '#fff'
        }}
      >
        {playing
          ? <Pause size={18} fill="currentColor" />
          : <Play size={18} fill="currentColor" />}
      </button>

      <div style={{ flex: 1, minWidth: 0 }}>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(currentTime, duration || 0)}
          disabled={!duration}
          aria-label="Seek voice note"
          onChange={e => {
            const audio = audioRef.current;
            if (!audio) return;
            audio.currentTime = Number(e.currentTarget.value);
            setCurrentTime(audio.currentTime);
          }}
          style={{
            width: '100%', display: 'block',
            accentColor: '#0F52BA'
          }}
        />
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          color: '#93c5fd', fontSize: 11,
          fontVariantNumeric: 'tabular-nums'
        }}>
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <AudioLines size={18} color="#0F52BA" />
    </div>
  );
}


function ChatEntranceArt({ character }: { character: string }) {
  const isRonaldo = character === 'ronaldo';
  const asset = isRonaldo
    ? '/chat-characters/ronaldo-wave.webp'
    : '/chat-characters/gojo-wave.webp';
  const label = isRonaldo ? 'Cristiano Ronaldo waving' : 'Gojo waving';
  return <img
    className={`rc-character-art rc-character-${character} rc-character-webp rc-character-two-frame-webp`}
    src={asset}
    alt={label}
    draggable={false}
  />;
}

const DEVICE_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const DEVICE_CACHE_FRESH_MS = 3 * 60 * 1000;
function readDeviceCache<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw) as { savedAt: number; value: T };
    if (!entry || Date.now() - entry.savedAt > DEVICE_CACHE_TTL_MS) {
      localStorage.removeItem(key);
      return null;
    }
    return entry.value;
  } catch { return null; }
}
function writeDeviceCache<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), value })); } catch { /* Device storage may be full or unavailable. */ }
}

// Private chat media is cached as binary data in IndexedDB, separately from
// message metadata. Every entry expires at the same 24-hour boundary as the
// server-side media object, so a local copy never extends media retention.
const CHAT_MEDIA_CACHE_DB = 'mrrich-connect-chat-media-v1';
const CHAT_MEDIA_CACHE_STORE = 'media';
const CHAT_MEDIA_CACHE_MAX_BYTES = 50 * 1024 * 1024;
type CachedChatMedia = { id: string; blob: Blob; expiresAt: number; contentType: string };
function openChatMediaCacheDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise(resolve => {
    try {
      const request = indexedDB.open(CHAT_MEDIA_CACHE_DB, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(CHAT_MEDIA_CACHE_STORE)) db.createObjectStore(CHAT_MEDIA_CACHE_STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
}
async function getCachedChatMedia(id: string, expiresAt: number): Promise<Blob | null> {
  const db = await openChatMediaCacheDb();
  if (!db) return null;
  return new Promise(resolve => {
    try {
      const request = db.transaction(CHAT_MEDIA_CACHE_STORE, 'readonly').objectStore(CHAT_MEDIA_CACHE_STORE).get(id);
      request.onsuccess = () => {
        const entry = request.result as CachedChatMedia | undefined;
        if (!entry || entry.expiresAt <= Date.now() || entry.expiresAt !== expiresAt) {
          if (entry) { try { db.transaction(CHAT_MEDIA_CACHE_STORE, 'readwrite').objectStore(CHAT_MEDIA_CACHE_STORE).delete(id); } catch {} }
          resolve(null);
        } else resolve(entry.blob || null);
      };
      request.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}
async function putCachedChatMedia(id: string, blob: Blob, expiresAt: number) {
  if (blob.size > CHAT_MEDIA_CACHE_MAX_BYTES || expiresAt <= Date.now()) return;
  const db = await openChatMediaCacheDb();
  if (!db) return;
  await new Promise<void>(resolve => {
    try {
      const tx = db.transaction(CHAT_MEDIA_CACHE_STORE, 'readwrite');
      tx.objectStore(CHAT_MEDIA_CACHE_STORE).put({ id, blob, expiresAt, contentType: blob.type } satisfies CachedChatMedia);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch { resolve(); }
  });
}
async function purgeExpiredChatMediaCache() {
  const db = await openChatMediaCacheDb();
  if (!db) return;
  await new Promise<void>(resolve => {
    try {
      const tx = db.transaction(CHAT_MEDIA_CACHE_STORE, 'readwrite');
      const store = tx.objectStore(CHAT_MEDIA_CACHE_STORE);
      const request = store.openCursor();
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return;
        const entry = cursor.value as CachedChatMedia;
        if (!entry.expiresAt || entry.expiresAt <= Date.now()) cursor.delete();
        cursor.continue();
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch { resolve(); }
  });
}
function isDeviceCacheFresh(key: string) {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    const entry = JSON.parse(raw) as { savedAt?: number };
    return typeof entry.savedAt === 'number' && Date.now() - entry.savedAt < DEVICE_CACHE_FRESH_MS;
  } catch { return false; }
}
function clearDeviceCacheForUser(userId: string) {
  if (typeof window === 'undefined') return;
  const prefix = `rc-device-cache-v2:${userId}:`;
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix)) localStorage.removeItem(key);
    }
  } catch {}
}


function ProfileAvatarScene({ profile, compact = false }: { profile: Profile; compact?: boolean }) {
  const seed = Array.from(profile.id || profile.nickname || 'member').reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const outfits = [
    { top: '#f3f4f6', bottom: '#25324a', shoes: '#f8fafc' },
    { top: '#dbeafe', bottom: '#171923', shoes: '#e5e7eb' },
    { top: '#e9d5ff', bottom: '#334155', shoes: '#f8fafc' },
    { top: '#fef3c7', bottom: '#1e293b', shoes: '#f1f5f9' },
    { top: '#dcfce7', bottom: '#374151', shoes: '#ffffff' },
  ];
  const outfit = outfits[seed % outfits.length];
  const tags = [
    { label: 'LEVEL', value: profile.level || 'Not set', icon: '✦' },
    { label: 'DEPARTMENT', value: profile.department || 'Not set', icon: '⌘' },
    { label: 'COLLEGE / FACULTY', value: profile.college || 'Not set', icon: '▤' },
    { label: 'SCHOOL', value: profile.school || 'Not set', icon: '⌂' },
  ];
  return (
    <div className={`rc-holo-profile-scene ${compact ? 'is-compact' : ''}`}>
      <div className="rc-holo-scene-glow" />
      <div className="rc-holo-avatar-column">
        <div className="rc-holo-platform"><span /></div>
        <div className="rc-holo-person">
          {profile.avatar_url ? (
            <img className="rc-holo-custom-avatar" src={profile.avatar_url} alt={`${profile.nickname}'s avatar`} />
          ) : (
            <svg viewBox="0 0 240 430" role="img" aria-label="Default white 3D mannequin avatar wearing casual streetwear" className="rc-holo-mannequin">
              <defs>
                <linearGradient id="rc-mannequin-white" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset=".42" stopColor="#edf2fa"/><stop offset=".76" stopColor="#cbd5e1"/><stop offset="1" stopColor="#8b9bb2"/></linearGradient>
                <linearGradient id="rc-mannequin-shadow" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#f8fbff"/><stop offset=".52" stopColor="#dce5f1"/><stop offset="1" stopColor="#8998ad"/></linearGradient>
                <linearGradient id="rc-outfit-top" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor={outfit.top}/><stop offset=".55" stopColor={outfit.top}/><stop offset="1" stopColor="#334155"/></linearGradient>
                <linearGradient id="rc-outfit-bottom" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor={outfit.bottom}/><stop offset=".6" stopColor="#172033"/><stop offset="1" stopColor="#070d19"/></linearGradient>
                <linearGradient id="rc-shoe" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor={outfit.shoes}/><stop offset="1" stopColor="#9aa8ba"/></linearGradient>
                <filter id="rc-mannequin-shadow-blur"><feGaussianBlur stdDeviation="5"/></filter>
              </defs>
              <ellipse cx="120" cy="416" rx="73" ry="8" fill="#020617" opacity=".62" filter="url(#rc-mannequin-shadow-blur)"/>
              <path d="M101 76 Q120 91 139 76 L143 112 Q120 128 97 112Z" fill="url(#rc-mannequin-white)"/>
              <ellipse cx="120" cy="48" rx="35" ry="43" fill="url(#rc-mannequin-white)" stroke="#fff" strokeOpacity=".62" strokeWidth="1.2"/>
              <path d="M91 42 Q95 13 120 10 Q146 12 150 43" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round"/>
              <path d="M91 113 Q92 91 120 89 Q148 91 149 113 L160 137 L80 137Z" fill="#17243b" stroke="#ffffff" strokeOpacity=".25" strokeWidth="2"/>
              <path d="M101 111 Q120 126 139 111 L145 133 Q120 150 95 133Z" fill="#243b5d" stroke="#ffffff" strokeOpacity=".22"/>
              <path d="M84 123 Q68 128 60 151 L42 219 Q38 235 52 241 Q65 246 72 231 L91 177 L91 258 Q120 272 149 258 L149 177 L168 231 Q175 246 188 241 Q202 235 198 219 L180 151 Q172 128 156 123 Q120 108 84 123Z" fill="url(#rc-outfit-top)" stroke="#ffffff" strokeOpacity=".38" strokeWidth="2"/>
              <path d="M90 126 Q120 151 150 126 L145 156 Q120 173 95 156Z" fill="#ffffff" opacity=".13"/>
              <path d="M107 132 L105 174 M133 132 L135 174" stroke="#dbeafe" strokeOpacity=".9" strokeWidth="2.2" strokeLinecap="round"/>
              <circle cx="105" cy="176" r="2.4" fill="#dbeafe"/><circle cx="135" cy="176" r="2.4" fill="#dbeafe"/>
              <path d="M91 204 Q120 197 149 204 L149 247 Q120 256 91 247Z" fill="#0b1426" opacity=".34" stroke="#dbeafe" strokeOpacity=".28" strokeWidth="1.5"/>
              <path d="M98 210 Q120 216 142 210 M98 239 Q120 245 142 239" fill="none" stroke="#dbeafe" strokeOpacity=".25" strokeWidth="1.4"/>
              <path d="M72 158 Q64 184 58 211 M168 158 Q176 184 182 211" fill="none" stroke="#ffffff" strokeOpacity=".18" strokeWidth="3" strokeLinecap="round"/>
              <path d="M83 250 Q120 263 157 250 L155 270 Q120 283 85 270Z" fill="#263650" stroke="#ffffff" strokeOpacity=".3" strokeWidth="1.5"/>
              <path d="M49 220 Q43 237 55 249 Q65 257 73 242 L83 213" fill="none" stroke="url(#rc-mannequin-shadow)" strokeWidth="17" strokeLinecap="round"/>
              <path d="M191 220 Q197 237 185 249 Q175 257 167 242 L157 213" fill="none" stroke="url(#rc-mannequin-shadow)" strokeWidth="17" strokeLinecap="round"/>
              <path d="M54 245 Q64 254 75 242 M186 245 Q176 254 165 242" fill="none" stroke="#e8eef7" strokeWidth="7" strokeLinecap="round"/>
              <path d="M56 252 Q48 264 59 270 Q70 273 78 260 M184 252 Q192 264 181 270 Q170 273 162 260" fill="url(#rc-mannequin-white)"/>
              <path d="M87 268 Q120 278 153 268 L161 373 Q162 386 148 388 L126 388 L120 311 L114 388 L91 388 Q78 386 79 373Z" fill="url(#rc-outfit-bottom)" stroke="#a9b8cc" strokeOpacity=".28" strokeWidth="1.5"/>
              <path d="M120 281 L120 385" stroke="#aebdd0" strokeOpacity=".22" strokeWidth="1.5"/>
              <path d="M86 302 L105 298 L103 342 L82 347Z M135 298 L154 302 L158 347 L137 342Z" fill="#0b1423" stroke="#aab9cc" strokeOpacity=".42" strokeWidth="1.5"/>
              <path d="M85 304 L105 300 L104 312 L84 316Z M136 300 L155 304 L156 316 L136 312Z" fill="#26364f" stroke="#aab9cc" strokeOpacity=".34"/>
              <path d="M87 368 Q99 376 113 370 M127 370 Q141 376 154 368" fill="none" stroke="#aab9cc" strokeOpacity=".3" strokeWidth="2"/>
              <path d="M91 384 L113 384 L116 400 Q115 410 101 412 L67 412 Q59 409 66 399 L82 389Z" fill="url(#rc-shoe)" stroke="#ffffff" strokeWidth="1.6"/>
              <path d="M127 384 L149 384 L158 391 L176 400 Q183 409 172 412 L136 412 Q123 411 124 401Z" fill="url(#rc-shoe)" stroke="#ffffff" strokeWidth="1.6"/>
              <path d="M66 403 Q91 410 115 403 M126 403 Q151 410 176 403" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round"/>
              <path d="M84 390 L103 390 M136 390 L154 390" stroke="#64748b" strokeOpacity=".65" strokeWidth="1.5"/>
              <path d="M86 393 L102 400 M92 391 L107 398 M137 393 L153 400 M143 391 L158 398" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M70 408 L111 408 M135 408 L172 408" stroke="#ffffff" strokeOpacity=".7" strokeWidth="1.4"/>
            </svg>
          )}
        </div>
        <div className="rc-holo-avatar-name">@{profile.nickname || 'member'}</div>
      </div>
      <div className="rc-holo-tags">
        {tags.map(tag => (
          <div className="rc-holo-tag" key={tag.label}>
            <span className="rc-holo-tag-icon">{tag.icon}</span>
            <span className="rc-holo-tag-copy"><small>{tag.label}</small><strong>{tag.value}</strong></span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [supabase] = useState(() => { try { return createClient(); } catch { return null; } });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('auth') === 'signin' ? 'signin' : 'signin'
  );
  const [registration, setRegistration] = useState({ nickname: '', full_name: '', phone: '', department: '', level: '', college: '', school: '', bio: '' });
  const [userId, setUserId] = useState<string | null>(null);
  const cacheOwnerUserIdRef = useRef<string | null>(null);
  const [nickname, setNickname] = useState('');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [myReferralCount, setMyReferralCount] = useState(0);
  const [discoverQuery, setDiscoverQuery] = useState('');
  const [discoverFilter, setDiscoverFilter] = useState<'all' | 'online' | 'school'>('all');
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [status, setStatus] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error' | 'info'>('info');
  const [tab, setTab] = useState('Messages');
  useEffect(() => {
    const requestedTab = new URLSearchParams(window.location.search).get('tab');
    if (requestedTab && NAV_ITEMS.some(item => item.name === requestedTab)) setTab(requestedTab);
  }, []);
  const [requests, setRequests] = useState(0);
  const [sentRequestRecipientIds, setSentRequestRecipientIds] = useState<string[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<IncomingRequest[]>([]);
  const [requestBusy, setRequestBusy] = useState<string | null>(null);
  const [groups, setGroups] = useState<CommunityGroup[]>([]);
  const [joinedGroupIds, setJoinedGroupIds] = useState<string[]>([]);
  const [activeAds, setActiveAds] = useState<AdCampaign[]>([]);
  const [chatMediaViewer, setChatMediaViewer] = useState<ChatMediaViewer | null>(null);
  const [introAd, setIntroAd] = useState<AdCampaign | null>(null);
  const [introAdReady, setIntroAdReady] = useState(false);
  const introAdQueueRef = useRef<AdCampaign[]>([]);
  const introAdAdvanceBusyRef = useRef(false);
  const introAdPreparedForRef = useRef<string | null>(null);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupAvatarUrl, setGroupAvatarUrl] = useState('');
  const [groupInfoGroup, setGroupInfoGroup] = useState<CommunityGroup | null>(null);
  const [groupParticipants, setGroupParticipants] = useState<Array<{user_id:string; role:string; nickname:string; avatar_url:string|null; premium_status:string}>>([]);
  const [groupParticipantsLoading, setGroupParticipantsLoading] = useState(false);
  const [groupParticipantActionId, setGroupParticipantActionId] = useState<string | null>(null);
  const [groupSettingsForm, setGroupSettingsForm] = useState({ member_limit: 'unlimited', allowed_levels: [] as string[], allowed_schools: [] as string[], members_can_message: true, description: '', join_closed: false });
  const [groupAvatarUploading, setGroupAvatarUploading] = useState(false);
  const [profileForm, setProfileForm] = useState({ nickname: '', level: '', college: '', school: '', department: '', bio: '', avatar_url: '', full_name: '', phone: '', premium_title: '', disable_chat_animation: false });
  const [profileExists, setProfileExists] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [showGroup, setShowGroup] = useState(false);
  const [settingsGroup, setSettingsGroup] = useState<CommunityGroup | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [brandFlashNonce, setBrandFlashNonce] = useState(0);
  const selectedConversationIdRef = useRef<string | null>(null);
  useEffect(() => { selectedConversationIdRef.current = selectedConversation?.id ?? null; }, [selectedConversation?.id]);
   const [hideActionsConversationId, setHideActionsConversationId] = useState<string | null>(null);
  const [messageActionsMessageId, setMessageActionsMessageId] = useState<string | null>(null);
  const conversationHoldTimer = useRef<number | null>(null);
  const messageHoldTimer = useRef<number | null>(null);
  const groupParticipantHoldTimer = useRef<number | null>(null);
  const suppressConversationClick = useRef(false);
  const [chatExiting, setChatExiting] = useState(false);
  const pageSwipeStart = useRef<{ x: number; y: number; kind: 'page' | 'chat' } | null>(null);
  const pageSwipeStageRef = useRef<HTMLDivElement | null>(null);
  const [pageSwipeOffset, setPageSwipeOffset] = useState(0);
  const [pageSwipeAnimating, setPageSwipeAnimating] = useState(false);
  const [conversationList, setConversationList] = useState<Conversation[]>([]);
  const [conversationSearch, setConversationSearch] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  // Keep recently opened conversations in memory so returning to a chat feels instant.
  const chatMessageCache = useRef<Record<string, ChatMessage[]>>({});
  const chatFetchSequenceRef = useRef<Record<string, number>>({});
  const chatReceiptRefreshTimerRef = useRef<number | null>(null);
  const chatMessagesCacheConversationIdRef = useRef<string | null>(null);
  const chatMessagesRef = useRef<HTMLDivElement | null>(null);
  const [showScrollToLatest, setShowScrollToLatest] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
 const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
const [editMessageText, setEditMessageText] = useState('');
const [savingEdit, setSavingEdit] = useState(false);
  const touchStartX = useRef<Record<string, number>>({});
  const [draggingMessageId, setDraggingMessageId] = useState<string | null>(null);
  const [dragOffsets, setDragOffsets] = useState<Record<string, number>>({});
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [notificationPromptDismissed, setNotificationPromptDismissed] = useState(false);
  const [notificationPermissionChecked, setNotificationPermissionChecked] = useState(false);
  const [pushSubscriptionReady, setPushSubscriptionReady] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] = useState<any>(null);
  const [appIsInstalled, setAppIsInstalled] = useState(false);
  const [isMobileWeb, setIsMobileWeb] = useState(false);
  const [installNudgeDismissed, setInstallNudgeDismissed] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);

  useEffect(() => {
    if ('storage' in navigator && 'persist' in navigator.storage) {
      void navigator.storage.persist().catch(() => false);
    }
    if ('serviceWorker' in navigator && window.isSecureContext) {
      void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(error => {
        console.warn('Offline app cache could not be registered:', error);
      });
    }
    const displayMode = window.matchMedia('(display-mode: standalone)');
    const isStandalone = displayMode.matches || (navigator as any).standalone === true;
    setAppIsInstalled(isStandalone);
    setIsMobileWeb(!Capacitor.isNativePlatform() && !isStandalone && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPromptEvent(event);
    };
    const handleInstalled = () => {
      setAppIsInstalled(true);
      setInstallPromptEvent(null);
      setShowInstallHelp(false);
    };
    const handleDisplayModeChange = (event: MediaQueryListEvent) => {
      setAppIsInstalled(event.matches);
    };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    displayMode.addEventListener?.('change', handleDisplayModeChange);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
      displayMode.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, []);

  async function installApp() {
    const isAndroid = /Android/i.test(navigator.userAgent);

    // Android browsers cannot silently install an APK. Start the APK download;
    // Android's package installer will ask the user to confirm installation.
    if (isAndroid) {
      const link = document.createElement('a');
      link.href = '/MR-RICH-CONNECT.apk';
      link.download = 'MR-RICH-CONNECT.apk';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setShowInstallHelp(true);
      return;
    }

    // Keep the browser-native PWA install available on supported desktop browsers.
    if (installPromptEvent) {
      await installPromptEvent.prompt();
      const choice = await installPromptEvent.userChoice;
      if (choice?.outcome === 'accepted') setAppIsInstalled(true);
      setInstallPromptEvent(null);
      return;
    }

    setShowInstallHelp(true);
  }
  const [sendingMessage, setSendingMessage] = useState(false);
  const sendDraftLockRef = useRef(false);
  type QueuedTextMessage = { localId: string; conversationId: string; senderId: string; body: string; createdAt: string; nickname: string; avatarUrl: string | null };
  const [offlineMessageQueue, setOfflineMessageQueue] = useState<QueuedTextMessage[]>([]);
  const offlineQueueBusyRef = useRef(false);
  const [questionPopupOpen, setQuestionPopupOpen] = useState(false);
  const [questionExpanded, setQuestionExpanded] = useState(false);
  const [questionDateKey, setQuestionDateKey] = useState('');
  const [questionAnswerDraft, setQuestionAnswerDraft] = useState('');
  const [questionAnswers, setQuestionAnswers] = useState<DailyQuestionAnswer[]>([]);
  const [questionComments, setQuestionComments] = useState<DailyQuestionComment[]>([]);
  const [questionCommentDrafts, setQuestionCommentDrafts] = useState<Record<string,string>>({});
  const [questionAnswerBusy, setQuestionAnswerBusy] = useState(false);
  const [questionCommentBusy, setQuestionCommentBusy] = useState<string | null>(null);
  const [questionHasUnreadAnswers, setQuestionHasUnreadAnswers] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceRecordingSeconds, setVoiceRecordingSeconds] = useState(0);
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [mediaUploadBusy, setMediaUploadBusy] = useState(false);
  const [chatMediaUrls, setChatMediaUrls] = useState<Record<string, string>>({});
  const [chatMediaErrors, setChatMediaErrors] = useState<Record<string, string>>({});
  const [chatMediaNow, setChatMediaNow] = useState(0);
  const chatMediaInputRef = useRef<HTMLInputElement | null>(null);
  const chatComposerTextareaRef = useRef<HTMLTextAreaElement | null>(null);
const [voiceUrls, setVoiceUrls] = useState<Record<string, string>>({});
  const voiceRecorderRef = useRef<MediaRecorder | null>(null);
const voiceStreamRef = useRef<MediaStream | null>(null);
const voiceChunksRef = useRef<Blob[]>([]);
    const [voicePreviewUrl, setVoicePreviewUrl] = useState<string | null>(null);
  const [voicePreviewBlob, setVoicePreviewBlob] = useState<Blob | null>(null);
  const [voicePreviewDuration, setVoicePreviewDuration] = useState(0);
  useEffect(() => {
    if (!isRecordingVoice) return;
    setVoiceRecordingSeconds(0);
    const startedAt = Date.now();
    const timer = window.setInterval(() => setVoiceRecordingSeconds(Math.floor((Date.now() - startedAt) / 1000)), 250);
    return () => window.clearInterval(timer);
  }, [isRecordingVoice]);
  const [draftMessage, setDraftMessage] = useState('');
  const [marketplacePendingListing, setMarketplacePendingListing] = useState<any | null>(null);
  useEffect(() => {
    const textarea = chatComposerTextareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    if (draftMessage.trim()) {
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    } else {
      // Restore the one-row composer height when a long draft is cleared/sent.
      textarea.style.height = '';
    }
  }, [draftMessage]);
  useEffect(() => { if (draftMessage.trim()) sendDraftLockRef.current = false; }, [draftMessage]);

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [conversationBlockStatus, setConversationBlockStatus] = useState<'you' | 'them' | 'both' | null>(null);
  const [chatEntranceCharacter, setChatEntranceCharacter] = useState<string | null>(null);
  useEffect(() => { setChatSearchOpen(false); setChatSearchQuery(''); }, [selectedConversation?.id]);

  const dailyQuestions = [
    'If you could instantly master one skill, what would it be and why?',
    'What is one small thing that makes a campus day better?',
    'Which subject or topic could you talk about for hours?',
    'What is a goal you want to achieve before this semester ends?',
    'If you could start a student club, what would it focus on?',
    'What is the best advice someone has given you?',
    'Would you rather work on a project alone or with a team? Why?',
    'What new place in your city would you like to explore?',
    'What invention would make student life easier?',
    'What is one habit you would like to build this year?',
    'Which book, film, or series has changed how you see something?',
    'What does a successful university experience mean to you?',
    'If you had a free day with no deadlines, how would you spend it?',
    'What is something you wish more people understood about your course?',
  ];
  const localToday = new Date();
  const localDayNumber = Math.floor(Date.UTC(localToday.getFullYear(), localToday.getMonth(), localToday.getDate()) / 86400000);
  const dailyQuestion = dailyQuestions[localDayNumber % dailyQuestions.length];
  useEffect(() => {
    if (!userId) return;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
    setQuestionDateKey(today);
    const seenKey = `rc-question-seen:${userId}:${today}`;
    if (localStorage.getItem(seenKey)) { setQuestionExpanded(false); return; }
    setQuestionPopupOpen(true);
    const timer = window.setTimeout(() => setQuestionPopupOpen(false), 5000);
    localStorage.setItem(seenKey, '1');
    return () => window.clearTimeout(timer);
  }, [userId]);

  // Track answers posted by other members since the user last opened today's question.
  // Realtime updates make the shortcut sparkle without repeatedly polling the database.
  useEffect(() => {
    if (!userId || !questionDateKey || !supabase) return;
    const seenKey = `rc-question-answers-seen:${userId}:${questionDateKey}`;
    const seenAt = localStorage.getItem(seenKey) || new Date(0).toISOString();
    let cancelled = false;
    void supabase.from('daily_question_answers')
      .select('id,user_id,created_at')
      .eq('question_date', questionDateKey)
      .neq('user_id', userId)
      .gt('created_at', seenAt)
      .limit(1)
      .then(({ data, error }) => {
        if (!cancelled && !error) setQuestionHasUnreadAnswers(Boolean(data?.length));
      });
    const channel = supabase.channel(`daily-question-unread-${userId}-${questionDateKey}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'daily_question_answers', filter: `question_date=eq.${questionDateKey}` }, payload => {
        const row = payload.new as { user_id?: string };
        if (row.user_id && row.user_id !== userId) setQuestionHasUnreadAnswers(true);
      })
      .subscribe();
    return () => { cancelled = true; void supabase.removeChannel(channel); };
  }, [userId, questionDateKey, supabase]);

  function openDailyQuestion() {
    if (userId && questionDateKey) {
      localStorage.setItem(`rc-question-answers-seen:${userId}:${questionDateKey}`, new Date().toISOString());
    }
    setQuestionHasUnreadAnswers(false);
    setQuestionPopupOpen(false);
    setQuestionExpanded(true);
  }

  useEffect(() => {
    if (!questionExpanded || !questionDateKey || !supabase) return;
    let cancelled = false;
    void (async () => {
      const { data: answers, error } = await supabase.from('daily_question_answers').select('id,user_id,question_date,question_text,answer,created_at').eq('question_date', questionDateKey).order('created_at', { ascending: false }).limit(100);
      if (error) { if (!cancelled) setStatus(`Question answers are not ready yet. Apply the daily-question SQL migration: ${error.message}`); return; }
      const answerRows = (answers || []) as DailyQuestionAnswer[];
      const userIds = Array.from(new Set(answerRows.map(row => row.user_id)));
      const answerIds = answerRows.map(row => row.id);
      const [{ data: people }, { data: comments }] = await Promise.all([
        userIds.length ? supabase.from('profiles').select('id,nickname,avatar_url').in('id', userIds) : Promise.resolve({ data: [] as any[] }),
        answerIds.length ? supabase.from('daily_question_comments').select('id,answer_id,user_id,comment,created_at').in('answer_id', answerIds).order('created_at', { ascending: true }) : Promise.resolve({ data: [] as any[] })
      ]);
      if (cancelled) return;
      const personMap = new Map<string, any>((people || []).map((person: any) => [person.id, person] as [string, any]));
      setQuestionAnswers(answerRows.map(row => ({ ...row, nickname: (personMap.get(row.user_id) as any)?.nickname || 'Member', avatar_url: (personMap.get(row.user_id) as any)?.avatar_url || null })));
      const commentRows = (comments || []) as DailyQuestionComment[];
      const commentUserIds = Array.from(new Set(commentRows.map(row => row.user_id)));
      const { data: commentPeople } = commentUserIds.length ? await supabase.from('profiles').select('id,nickname').in('id', commentUserIds) : { data: [] as any[] };
      const commentNames = new Map<string, string>((commentPeople || []).map((person: any) => [person.id, person.nickname || 'Member'] as [string, string]));
      setQuestionComments(commentRows.map(row => ({ ...row, nickname: commentNames.get(row.user_id) || 'Member' })));
      const mine = answerRows.find(row => row.user_id === userId);
      setQuestionAnswerDraft(mine?.answer || '');
    })();
    return () => { cancelled = true; };
  }, [questionExpanded, questionDateKey, supabase, userId]);

  async function submitDailyQuestionAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answer = questionAnswerDraft.trim();
    if (!supabase || !userId || !questionDateKey || !answer || questionAnswerBusy) return;
    setQuestionAnswerBusy(true);
    const { data, error } = await supabase.from('daily_question_answers').upsert({ user_id: userId, question_date: questionDateKey, question_text: dailyQuestion, answer, updated_at: new Date().toISOString() }, { onConflict: 'user_id,question_date' }).select('id,user_id,question_date,question_text,answer,created_at').single();
    setQuestionAnswerBusy(false);
    if (error) { setStatus(`Could not publish your answer: ${error.message}`); return; }
    if (data) setQuestionAnswers(old => [{ ...data, nickname: profileForm.nickname || nickname || 'You', avatar_url: profileForm.avatar_url || null }, ...old.filter(row => row.user_id !== userId)]);
    setStatus('Your answer has been published.');
  }

  async function submitDailyQuestionComment(answerId: string) {
    const comment = (questionCommentDrafts[answerId] || '').trim();
    if (!supabase || !userId || !comment || questionCommentBusy) return;
    setQuestionCommentBusy(answerId);
    const { error } = await supabase.from('daily_question_comments').insert({ answer_id: answerId, user_id: userId, comment });
    setQuestionCommentBusy(null);
    if (error) { setStatus(`Could not post comment: ${error.message}`); return; }
    setQuestionCommentDrafts(old => ({ ...old, [answerId]: '' }));
    const { data: freshComments } = await supabase.from('daily_question_comments').select('id,answer_id,user_id,comment,created_at').in('answer_id', questionAnswers.map(row => row.id)).order('created_at', { ascending: true });
    const ids = Array.from(new Set((freshComments || []).map((row: any) => row.user_id)));
    const { data: people } = ids.length ? await supabase.from('profiles').select('id,nickname').in('id', ids) : { data: [] as any[] };
    const names = new Map<string, string>((people || []).map((person: any) => [person.id, person.nickname || 'Member'] as [string, string]));
    setQuestionComments(((freshComments || []) as DailyQuestionComment[]).map(row => ({ ...row, nickname: names.get(row.user_id) || 'Member' })));
  }

  useEffect(() => {
    if (!userId) return;
    const key = `rc-offline-message-queue:${userId}`;
    try { setOfflineMessageQueue(JSON.parse(localStorage.getItem(key) || '[]') as QueuedTextMessage[]); } catch { setOfflineMessageQueue([]); }
  }, [userId]);
  useEffect(() => {
    if (!userId) return;
    try { localStorage.setItem(`rc-offline-message-queue:${userId}`, JSON.stringify(offlineMessageQueue)); } catch { /* Queue remains in memory if storage is unavailable. */ }
  }, [offlineMessageQueue, userId]);

  useEffect(() => {
    if (!supabase || !userId || !navigator.onLine || !offlineMessageQueue.length || offlineQueueBusyRef.current) return;
    let cancelled = false;
    const flush = async () => {
      offlineQueueBusyRef.current = true;
      try {
        for (const queued of offlineMessageQueue) {
          if (cancelled) break;
          const { data, error } = await supabase.from('messages').insert({ conversation_id: queued.conversationId, sender_id: queued.senderId, body: queued.body }).select('id,conversation_id,sender_id,body,created_at').single();
          if (error) break; // Preserve order; retry the remaining queue on the next online event.
          const saved = { ...decodeChatMessage(data as ChatMessage), sender_nickname: queued.nickname, sender_avatar_url: queued.avatarUrl };
          const cached = chatMessageCache.current[queued.conversationId] || readDeviceCache<ChatMessage[]>(`rc-device-cache-v2:${userId}:messages:${queued.conversationId}`) || [];
          const replaced = cached.map(m => m.id === queued.localId ? saved : m);
          chatMessageCache.current[queued.conversationId] = replaced;
          writeDeviceCache(`rc-device-cache-v2:${userId}:messages:${queued.conversationId}`, replaced);
          if (chatMessagesCacheConversationIdRef.current === queued.conversationId) setChatMessages(old => old.map(m => m.id === queued.localId ? saved : m));
          setConversationList(old => old.map(c => c.id === queued.conversationId ? { ...c, lastMessageAt: saved.created_at, lastMessagePreview: saved.body } : c).sort((a,b) => (b.lastMessageAt ? Date.parse(b.lastMessageAt) : 0) - (a.lastMessageAt ? Date.parse(a.lastMessageAt) : 0)));
          setOfflineMessageQueue(old => old.filter(item => item.localId !== queued.localId));
        }
      } finally { offlineQueueBusyRef.current = false; }
    };
    void flush();
    return () => { cancelled = true; };
  }, [offlineMessageQueue, supabase, userId]);
  useEffect(() => {
    const retry = () => { setOfflineMessageQueue(old => [...old]); };
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, []);

  const chatEntranceTimer = useRef<number | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [premiumBusy, setPremiumBusy] = useState(false);
  const [publicProfile, setPublicProfile] = useState<Profile | null>(null);
  const [announcementOpen, setAnnouncementOpen] = useState(false);
  const [announcementComposerOpen, setAnnouncementComposerOpen] = useState(false);
  const [announcements, setAnnouncements] = useState<CommunityAnnouncement[]>([]);
  const [announcementCaption, setAnnouncementCaption] = useState('');
  const [announcementImage, setAnnouncementImage] = useState<File | null>(null);
  const [announcementBusy, setAnnouncementBusy] = useState(false);
  const [contestOpen, setContestOpen] = useState(false);
  const [contestComposerOpen, setContestComposerOpen] = useState(false);
  const [contests, setContests] = useState<CommunityContest[]>([]);
  const [contestQuestion, setContestQuestion] = useState('');
  const [contestExpiresAt, setContestExpiresAt] = useState('');
  const [contestCover, setContestCover] = useState<File | null>(null);
  const [contestOptions, setContestOptions] = useState<ContestOption[]>([{caption:''},{caption:''}]);
  const [contestBusy, setContestBusy] = useState(false);
  const [activeContest, setActiveContest] = useState<CommunityContest | null>(null);
  const [contestVoteBusy, setContestVoteBusy] = useState(false);
  const [contestResults, setContestResults] = useState<ContestOption[] | null>(null);
  const [contestStatsOpen, setContestStatsOpen] = useState(false);
  const [contestStatsBusy, setContestStatsBusy] = useState(false);
  const [contestStatsResults, setContestStatsResults] = useState<ContestOption[] | null>(null);
  const [contestVotedOption, setContestVotedOption] = useState<string | null>(null);
  const [pendingSharedContestId, setPendingSharedContestId] = useState<string | null>(null);
  const [showContestAuth, setShowContestAuth] = useState(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('auth') === 'signin'
  );
  const [forceContestAuth, setForceContestAuth] = useState(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('auth') === 'signin'
  );
  const contestShareBusyRef = useRef<string | null>(null);
  const contestCoverInputRef = useRef<HTMLInputElement | null>(null);
  const [announcementPosition, setAnnouncementPosition] = useState<{ x: number; y: number } | null>(null);
  const announcementDrag = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const announcementWasDragged = useRef(false);
  const [featuresMenuOpen, setFeaturesMenuOpen] = useState(false);
  const [mysteryBoxOpen, setMysteryBoxOpen] = useState(false);
  const [mysteryBoxOpening, setMysteryBoxOpening] = useState(false);
  const [mysteryBoxReveal, setMysteryBoxReveal] = useState<string | null>(null);
  const [mysteryBoxBusy, setMysteryBoxBusy] = useState(false);
  const [mysteryBoxCollection, setMysteryBoxCollection] = useState<number[]>([]);
  const mysterySlotLabels = ['M','R','R','I','C','H'];
  const loadMysteryCollection = useCallback(async () => {
    if (!supabase || !userId) return;
    const { data, error } = await supabase.from('mystery_box_collections').select('slot').eq('user_id', userId).order('slot');
    if (!error) setMysteryBoxCollection((data || []).map((row:any) => Number(row.slot)));
  }, [supabase, userId]);
  useEffect(() => { if (userId) void loadMysteryCollection(); }, [userId, loadMysteryCollection]);
  async function openMysteryBox() {
    const client = supabase;
    if (!client || !userId || mysteryBoxBusy || mysteryBoxCollection.length >= 6) return;
    setMysteryBoxBusy(true); setMysteryBoxOpening(true); setMysteryBoxReveal(null);
    try { if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.([70,35,70]); } catch {}
    window.setTimeout(async () => {
      try {
        const { data, error } = await client.rpc('mystery_box_claim_today');
        if (error) {
          console.error('[MR RICH MYSTERY BOX] Claim failed:', error);
          const message = String(error.message || 'Unknown Supabase error');
          const details = [error.code, error.details, error.hint].filter(Boolean).join(' · ');
          setMysteryBoxReveal(`MYSTERY BOX SERVER ERROR: ${message}${details ? ` (${details})` : ''}`);
          return;
        }
        const result:any = data || {};
        if (Array.isArray(result.collection)) setMysteryBoxCollection(result.collection.map((v:any)=>Number(v)));
        else await loadMysteryCollection();
        setMysteryBoxReveal(result.already_claimed ? 'You have already opened today’s box. Try Again tomorrow.' : result.letter ? `You received ${result.letter}!` : 'TRY AGAIN — no letter this time. Come back tomorrow.');
      } catch (claimError:any) {
        console.error('[MR RICH MYSTERY BOX] Unexpected claim error:', claimError);
        setMysteryBoxReveal(`MYSTERY BOX CLIENT ERROR: ${claimError?.message || 'Unexpected request failure'}`);
      } finally {
        setMysteryBoxOpening(false);
        setMysteryBoxBusy(false);
      }
    }, 520);
  }
  const [lastManStandingOpen, setLastManStandingOpen] = useState(false);
  const [lastManStandingIntro, setLastManStandingIntro] = useState(false);
  useEffect(() => {
    if (!lastManStandingIntro) return;
    const introTimer = window.setTimeout(() => {
      setLastManStandingIntro(false);
      setLastManStandingOpen(true);
    }, 2000);
    return () => window.clearTimeout(introTimer);
  }, [lastManStandingIntro]);
  const [matchMakerOpen, setMatchMakerOpen] = useState(false);
  const [matchFilters, setMatchFilters] = useState({ level: '', department: '', college: '', school: '' });
  const [matchTraits, setMatchTraits] = useState<string[]>([]);
  const [matchGenerated, setMatchGenerated] = useState(false);
  const [unreadAnnouncementCount, setUnreadAnnouncementCount] = useState(0);
  const [statusOpen, setStatusOpen] = useState(false);
  const [statusComposerOpen, setStatusComposerOpen] = useState(false);
  const [statusComposerMode, setStatusComposerMode] = useState<'choose' | 'media' | 'text'>('choose');
  const [statusImagePreview, setStatusImagePreview] = useState('');
  const [statusVideoPreview, setStatusVideoPreview] = useState('');
  const [statusViewerOpen, setStatusViewerOpen] = useState(false);
  const messagesHeaderVisible = !!userId && tab === 'Messages' && !selectedConversation && !statusViewerOpen;
  const wasMessagesHeaderVisibleRef = useRef(false);
  useEffect(() => {
    if (messagesHeaderVisible && !wasMessagesHeaderVisibleRef.current) {
      setBrandFlashNonce(value => value + 1);
    }
    wasMessagesHeaderVisibleRef.current = messagesHeaderVisible;
  }, [messagesHeaderVisible]);
  const [statusRows, setStatusRows] = useState<any[]>([]);
  const [statusCaption, setStatusCaption] = useState('');
  const [statusLink, setStatusLink] = useState('');
  const [statusImage, setStatusImage] = useState<File | null>(null);
  const [statusVideo, setStatusVideo] = useState<File | null>(null);
  const [statusMusicId, setStatusMusicId] = useState<string>('');
  const [feedMusicMuted, setFeedMusicMuted] = useState(false);
  const [feedMusicPlaying, setFeedMusicPlaying] = useState(false);
  const [feedPreviewThumbnailMap, setFeedPreviewThumbnailMap] = useState<Record<string, string>>({});
  const feedPreviewThumbnailCache = useRef<Record<string, string>>({});
  const statusVideoInputRef = useRef<HTMLInputElement | null>(null);
  const [statusLinkOpen, setStatusLinkOpen] = useState(false);
  const statusFileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusBusy, setStatusBusy] = useState(false);
  const [statusViewerIndex, setStatusViewerIndex] = useState(0);
  const [statusViewerItems, setStatusViewerItems] = useState<any[]>([]);
  const [viewedFeedUserIds, setViewedFeedUserIds] = useState<string[]>([]);
  const [viewedFeedIds, setViewedFeedIds] = useState<string[]>([]);
  const [feedViewCounts, setFeedViewCounts] = useState<Record<string, number>>({});
  const [feedRepostCounts, setFeedRepostCounts] = useState<Record<string, number>>({});
  const [feedHeartBurst, setFeedHeartBurst] = useState(false);
  const feedHeartTimer = useRef<number | null>(null);
  const feedTapRef = useRef<{at:number;index:number;x:number;y:number}|null>(null);
  const feedTapTimerRef = useRef<number | null>(null);
  const [statusPaused, setStatusPaused] = useState(false);
  const [feedSwipeOffset, setFeedSwipeOffset] = useState(0);
  const [feedSwipeTargetIndex, setFeedSwipeTargetIndex] = useState<number | null>(null);
  const [feedSwipeDirection, setFeedSwipeDirection] = useState<-1 | 1>(-1);
  const [feedSwipeAnimating, setFeedSwipeAnimating] = useState(false);
  const feedSwipeSettleTimer = useRef<number | null>(null);
  const [feedLikeCounts, setFeedLikeCounts] = useState<Record<string, number>>({});
  const [feedLikedIds, setFeedLikedIds] = useState<string[]>([]);
  const [feedCommentCounts, setFeedCommentCounts] = useState<Record<string, number>>({});
  const [feedComments, setFeedComments] = useState<any[]>([]);
  const [feedCommentDraft, setFeedCommentDraft] = useState('');
  const [feedCommentOpen, setFeedCommentOpen] = useState(false);
  const [feedCommentStatus, setFeedCommentStatus] = useState<any | null>(null);
  const [feedFabPosition, setFeedFabPosition] = useState<{x:number;y:number}|null>(null);
  const feedFabDrag = useRef<{pointerId:number;startX:number;startY:number;originX:number;originY:number}|null>(null);
  const feedFabWasDragged = useRef(false);
  const [feedActionBusy, setFeedActionBusy] = useState(false);
  const feedTouchStart = useRef<{x:number;y:number}|null>(null);
  const feedSwipeTargetRef = useRef<number|null>(null);
  const sharedFeedHandledRef = useRef(false);
  const [marketplaceOpen, setMarketplaceOpen] = useState(false);
  const [marketplaceIntro, setMarketplaceIntro] = useState(false);
  useEffect(() => {
    if (!marketplaceIntro) return;
    const introTimer = window.setTimeout(() => {
      setMarketplaceIntro(false);
      setMarketplaceOpen(true);
    }, 2000);
    return () => window.clearTimeout(introTimer);
  }, [marketplaceIntro]);
  const [marketplaceListings, setMarketplaceListings] = useState<any[]>([]);
  const [marketplaceLoading, setMarketplaceLoading] = useState(false);
  const [marketplaceSearch, setMarketplaceSearch] = useState('');
  const [marketplaceCategory, setMarketplaceCategory] = useState('All');
  const [marketplaceSlide, setMarketplaceSlide] = useState(0);
  const [marketplaceCreateOpen, setMarketplaceCreateOpen] = useState(false);
  const [marketplaceEditingId, setMarketplaceEditingId] = useState<string | null>(null);
  const [marketplaceSelectedListing, setMarketplaceSelectedListing] = useState<any | null>(null);
  const [marketplaceImageIndex, setMarketplaceImageIndex] = useState(0);
  const [marketplaceSellerId, setMarketplaceSellerId] = useState<string | null>(null);
  const [marketplaceSellerListings, setMarketplaceSellerListings] = useState<any[]>([]);
  const [marketplaceSellerProfile, setMarketplaceSellerProfile] = useState<any | null>(null);
  const [marketplaceSellerLoading, setMarketplaceSellerLoading] = useState(false);
  const [marketplaceSaving, setMarketplaceSaving] = useState(false);
  const [marketplaceImages, setMarketplaceImages] = useState<File[]>([]);
  const [marketplaceDraft, setMarketplaceDraft] = useState({ title: '', description: '', price: '', category: 'Electronics', listing_type: 'product', condition: 'Used', location: '', image_url: '', seller_phone: '', negotiable: true });


  const MARKET_CATEGORIES = ['All', 'Electronics', 'Fashion', 'Books', 'Food', 'Accommodation', 'Services', 'Other'];
  const loadMarketplaceListings = useCallback(async () => {
    if (!supabase) return;
    setMarketplaceLoading(true);
    try {
      const { data, error } = await supabase.from('marketplace_listings')
        .select('id,user_id,title,description,price,category,listing_type,condition,location,image_url,image_urls,seller_phone,negotiable,is_featured,created_at')
        .eq('status', 'active').order('created_at', { ascending: false }).limit(60);
      if (error) throw error;
      const rows = data || [];
      const sellerIds = [...new Set(rows.map((item: any) => item.user_id).filter(Boolean))];
      let sellerMap: Record<string, any> = {};
      if (sellerIds.length) {
        const { data: sellers } = await supabase.from('profiles').select('id,nickname,avatar_url,premium_status').in('id', sellerIds);
        sellerMap = Object.fromEntries((sellers || []).map((seller: any) => [seller.id, seller]));
      }
      setMarketplaceListings(rows.map((item: any) => ({ ...item, seller: sellerMap[item.user_id] || null })));
    } catch (error: any) {
      console.warn('Marketplace listings could not be loaded:', error?.message || error);
      setMarketplaceListings([]);
    } finally { setMarketplaceLoading(false); }
  }, [supabase]);
  useEffect(() => {
    if (!supabase || !userId) return;
    const channel = supabase.channel(`rc-marketplace-notifications-${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'marketplace_listings' }, (payload:any) => {
        const listing = payload.new || {};
        if (!listing.id || listing.user_id === userId || listing.status !== 'active') return;
        const title = String(listing.title || 'New marketplace listing');
        setStatus(`New MR RICH MARKET listing: ${title}`); setStatusType('info');
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
          if (Capacitor.isNativePlatform()) { void (async () => { try { const permission = await LocalNotifications.checkPermissions(); if (permission.display === 'granted') await LocalNotifications.schedule({ notifications: [{ id: Math.floor(Date.now() % 2147483000), title: 'New MR RICH MARKET listing', body: title, schedule: { at: new Date(Date.now() + 350) }, extra: { tag: `marketplace-${listing.id}` } }] }); } catch (notificationError) { console.warn('Could not notify about marketplace listing:', notificationError); } })(); }
          if (!Capacitor.isNativePlatform() && typeof Notification !== 'undefined' && Notification.permission === 'granted') { try { new Notification('New MR RICH MARKET listing', { body: title, tag: `marketplace-${listing.id}` }); } catch {} }
        }
        void loadMarketplaceListings();
      }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [supabase, userId, loadMarketplaceListings]);

  useEffect(() => { if (marketplaceOpen || tab === 'Discover') void loadMarketplaceListings(); }, [marketplaceOpen, tab, loadMarketplaceListings]);
  useEffect(() => { if (marketplaceOpen) { setQuestionPopupOpen(false); setQuestionExpanded(false); } }, [marketplaceOpen]);
  const featuredMarketplaceListings = marketplaceListings.filter((item: any) => item.is_featured).length
    ? marketplaceListings.filter((item: any) => item.is_featured)
    : marketplaceListings.slice(0, 5);
  useEffect(() => {
    if (!marketplaceOpen || featuredMarketplaceListings.length < 2) return;
    const timer = window.setInterval(() => setMarketplaceSlide(current => (current + 1) % featuredMarketplaceListings.length), 2000);
    return () => window.clearInterval(timer);
  }, [marketplaceOpen, featuredMarketplaceListings.length]);
  const createMarketplaceListing = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase || !userId || !marketplaceDraft.title.trim() || !marketplaceDraft.price.trim()) return;
    const amount = Number(marketplaceDraft.price.replace(/,/g, ''));
    if (!Number.isFinite(amount) || amount < 0) { setStatus('Enter a valid price in Naira.'); setStatusType('error'); return; }
    if (marketplaceImages.some(file => !file.type.startsWith('image/') || file.size > 5 * 1024 * 1024)) {
      setStatus('Use image files no larger than 5 MB each.'); setStatusType('error'); return;
    }
    setMarketplaceSaving(true);
    try {
      const uploadedImageUrls: string[] = [];
      for (let index = 0; index < marketplaceImages.length; index++) {
        const file = marketplaceImages[index];
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storagePath = `${userId}/${Date.now()}-${index}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from('marketplace-images').upload(storagePath, file, { contentType: file.type, upsert: false });
        if (uploadError) throw uploadError;
        const { data: publicImage } = supabase.storage.from('marketplace-images').getPublicUrl(storagePath);
        if (publicImage?.publicUrl) uploadedImageUrls.push(publicImage.publicUrl);
      }
      if (marketplaceDraft.image_url.trim()) uploadedImageUrls.unshift(marketplaceDraft.image_url.trim());
      const payload = {
        user_id: userId, title: marketplaceDraft.title.trim(), description: marketplaceDraft.description.trim(),
        price: amount, category: marketplaceDraft.category, listing_type: marketplaceDraft.listing_type,
        condition: marketplaceDraft.listing_type === 'service' ? null : marketplaceDraft.condition,
        location: marketplaceDraft.location.trim() || null, seller_phone: marketplaceDraft.seller_phone.trim() || null,
        image_url: uploadedImageUrls[0] || null, image_urls: uploadedImageUrls,
        negotiable: marketplaceDraft.negotiable, status: 'active'
      };
      const existing = marketplaceEditingId ? marketplaceListings.find((row:any) => row.id === marketplaceEditingId) : null;
      const mergedImages = (existing ? [...(existing.image_urls || (existing.image_url ? [existing.image_url] : [])), ...uploadedImageUrls] : uploadedImageUrls).slice(0,5);
      const savePayload = { ...payload, image_url: mergedImages[0] || null, image_urls: mergedImages };
      const result = marketplaceEditingId
        ? await supabase.from('marketplace_listings').update({ title:savePayload.title, description:savePayload.description, price:savePayload.price, category:savePayload.category, listing_type:savePayload.listing_type, condition:savePayload.condition, location:savePayload.location, seller_phone:savePayload.seller_phone, image_url:savePayload.image_url, image_urls:savePayload.image_urls, negotiable:savePayload.negotiable, status:savePayload.status }).eq('id', marketplaceEditingId).eq('user_id', userId)
        : await supabase.from('marketplace_listings').insert(savePayload);
      if (result.error) throw result.error;
      setMarketplaceCreateOpen(false);
      setMarketplaceEditingId(null);
      setMarketplaceImages([]);
      setMarketplaceDraft({ title: '', description: '', price: '', category: 'Electronics', listing_type: 'product', condition: 'Used', location: '', image_url: '', seller_phone: '', negotiable: true });
      setStatus(marketplaceEditingId ? 'Your listing has been updated.' : 'Your listing is now live in MR RICH MARKET.');
      setStatusType('success');
      await loadMarketplaceListings();
    } catch (error: any) {
      setStatus(error?.message || 'Could not publish your listing. Please try again.');
      setStatusType('error');
    } finally { setMarketplaceSaving(false); }
  };
  const openMarketplaceEditor = (item:any) => {
    setMarketplaceEditingId(item.id);
    setMarketplaceDraft({ title:item.title||'', description:item.description||'', price:String(item.price??''), category:item.category||'Other', listing_type:item.listing_type||'product', condition:item.condition||'Used', location:item.location||'', image_url:'', seller_phone:item.seller_phone||'', negotiable:item.negotiable!==false });
    setMarketplaceImages([]);
    setMarketplaceSelectedListing(null);
    setMarketplaceCreateOpen(true);
  };
  const deleteMarketplaceListing = async (item:any) => {
    if (!supabase || !userId || item.user_id !== userId) return;
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    const { error } = await supabase.from('marketplace_listings').delete().eq('id', item.id).eq('user_id', userId);
    if (error) { setStatus(`Could not delete listing: ${error.message}`); setStatusType('error'); return; }
    setMarketplaceSelectedListing(null);
    setStatus('Listing deleted.'); setStatusType('success');
    await loadMarketplaceListings();
  };
  const marketplaceListingTagData = (item:any) => ({id:item.id,title:item.title,price:item.price,image_url:item.image_urls?.[0]||item.image_url||null,category:item.category,listing_type:item.listing_type});
  const messageMarketplaceSeller = (item:any) => {
    const convo=conversationList.find(c=>c.kind==='person'&&c.otherUserId===item.user_id);
    setMarketplaceSelectedListing(null);setMarketplaceOpen(false);setMarketplaceSellerId(null);
    setMarketplacePendingListing(marketplaceListingTagData(item));setDraftMessage('');
    if(convo){setSelectedConversation(convo);setTab('Messages');setReplyTo(null);void markConversationRead(convo.id);}
    else {void sendRequest(item.user_id);setTab('Messages');setStatus('Message request sent. Your listing card is ready above the message composer.');setStatusType('info');}
  };
  const openMarketplaceSeller = async (sellerId:string) => { setMarketplaceSellerId(sellerId); setMarketplaceSelectedListing(null); setMarketplaceSellerLoading(true); setMarketplaceSellerListings([]); setMarketplaceSellerProfile(null); if (!supabase) { setMarketplaceSellerLoading(false); return; } try { const [{data:rows,error},{data:profile}] = await Promise.all([supabase.from('marketplace_listings').select('id,user_id,title,description,price,category,listing_type,condition,location,image_url,image_urls,seller_phone,negotiable,is_featured,created_at').eq('user_id',sellerId).eq('status','active').order('created_at',{ascending:false}),supabase.from('profiles').select('id,nickname,avatar_url,premium_status').eq('id',sellerId).maybeSingle()]); if(error) throw error; setMarketplaceSellerListings(rows||[]); setMarketplaceSellerProfile(profile||marketplaceListings.find((row:any)=>row.user_id===sellerId)?.seller||null); } catch(error:any) { setStatus(error?.message||'Could not load seller listings.'); setStatusType('error'); } finally { setMarketplaceSellerLoading(false); } };
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteToken, setInviteToken] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);
  const [invitePosition, setInvitePosition] = useState<{ x: number; y: number } | null>(null);
  const inviteDrag = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const inviteWasDragged = useRef(false);
  const inviteTokenFromUrl = useRef<string>('');
  const [inviterPreview, setInviterPreview] = useState<{inviter_id:string;nickname:string;avatar_url:string|null;invite_token:string}|null>(null);
  const [inviterPreviewLoading, setInviterPreviewLoading] = useState(false);
  const [groupSchoolSearch, setGroupSchoolSearch] = useState('');

  // Preserve the invitation token through account registration and email confirmation.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('invite');
    const sharedContestId = params.get('contest');
    const authRedirect = params.get('auth') === 'signin';
    if (authRedirect) {
      // This URL is reached only after an unauthenticated visitor chooses Vote.
      // Keep the auth gate active from the first render. Do not sign out here:
      // an asynchronous signOut can race getSession() and restore the contest view.
      setAuthMode('signin');
      setShowContestAuth(true);
      setForceContestAuth(true);
      setStatus('Sign-in/up to vote');
      setStatusType('info');
    }
    if (token && /^[0-9a-f-]{36}$/i.test(token)) {
      inviteTokenFromUrl.current = token;
      // An explicit vote redirect must remain on sign-in, even when an invite
      // token is also present in the URL.
      if (!authRedirect) setAuthMode('signup');
    }
    if (sharedContestId && /^[0-9a-f-]{8}-[0-9a-f-]{4}-[1-8][0-9a-f-]{3}-[89ab][0-9a-f-]{3}-[0-9a-f-]{12}$/i.test(sharedContestId)) {
      setPendingSharedContestId(sharedContestId);
      setContestOpen(true);
      // Shared contest links carry the sender's unique invite token. Signed-out
      // visitors use the normal invitation registration/sign-in screen first.
      if (!authRedirect) {
        // Load the shared contest first. The visitor chooses an answer and
        // taps Vote before we send them to the normal invite signup screen.
        setAuthMode(token ? 'signup' : 'signin');
        setShowContestAuth(false);
      }
      void loadContests();
    }
  }, []);

  // Resolve a shared invite token to the inviter's public-only profile preview.
  // Supabase RPC builders are PromiseLike (not always native Promises), so use
  // async/await with try/catch rather than chaining .catch().
  useEffect(() => {
    const token = inviteTokenFromUrl.current;
    const client = supabase;
    if (!token || !client) return;
    let cancelled = false;
    setInviterPreviewLoading(true);

    void (async () => {
      try {
        const { data, error }: any = await client.rpc('rc_get_inviter_preview', { p_token: token });
        if (cancelled) return;
        if (error) {
          console.warn('Invite preview lookup failed:', error.message);
          setInviterPreview(null);
        } else {
          setInviterPreview(data && typeof data === 'object' ? data : null);
        }
      } catch (error: any) {
        if (!cancelled) {
          console.warn('Invite preview lookup failed:', error);
          setInviterPreview(null);
        }
      } finally {
        if (!cancelled) setInviterPreviewLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [supabase]);

  // Keep the mobile chat aligned with the visible viewport when the keyboard opens.
  const internalHistoryRef = useRef<Array<{ tab: string; conversationId: string | null }>>([]);
  const conversationListRef = useRef<Conversation[]>([]);
  const conversationLoadVersionRef = useRef(0);
  conversationListRef.current = conversationList;
  const internalHistorySignatureRef = useRef('');
  const skipInternalHistoryPushRef = useRef(false);
  const exitBackTapAtRef = useRef(0);

  useEffect(() => {
    const currentSignature = `${tab}|${selectedConversation?.id || ''}`;
    internalHistoryRef.current = [{ tab, conversationId: selectedConversation?.id || null }];
    internalHistorySignatureRef.current = currentSignature;
    window.history.pushState({ mrRichConnectInternal: true }, '', window.location.href);

    const handleBack = () => {
      const stack = internalHistoryRef.current;
      if (stack.length > 1) stack.pop();
      else stack[0] = { tab: 'Messages', conversationId: null };
      const previous = stack[stack.length - 1] || { tab: 'Messages', conversationId: null };
      const targetSignature = `${previous.tab}|${previous.conversationId || ''}`;
      skipInternalHistoryPushRef.current = targetSignature !== internalHistorySignatureRef.current;
      if (previous.conversationId) {
        const previousConversation = conversationListRef.current.find(item => item.id === previous.conversationId);
        if (previousConversation) {
          setTab('Messages');
          setSelectedConversation(previousConversation);
        } else {
          setSelectedConversation(null);
          setTab(previous.tab || 'Messages');
        }
      } else {
        setSelectedConversation(null);
        setTab(previous.tab || 'Messages');
      }
      setShowProfile(false);
      setShowGroup(false);
      setShowEmojiPicker(false);
      setMarketplaceOpen(false);
      setInviteOpen(false);
      setHideActionsConversationId(null);
      setMessageActionsMessageId(null);
      window.history.pushState({ mrRichConnectInternal: true }, '', window.location.href);
    };
    window.addEventListener('popstate', handleBack);
    return () => window.removeEventListener('popstate', handleBack);
  // Install once; the history handler reads current navigation from the refs below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const signature = `${tab}|${selectedConversation?.id || ''}`;
    if (skipInternalHistoryPushRef.current) {
      skipInternalHistoryPushRef.current = false;
      internalHistorySignatureRef.current = signature;
      return;
    }
    if (signature === internalHistorySignatureRef.current) return;
    internalHistorySignatureRef.current = signature;
    internalHistoryRef.current.push({ tab, conversationId: selectedConversation?.id || null });
    window.history.pushState({ mrRichConnectInternal: true }, '', window.location.href);
  }, [tab, selectedConversation?.id]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let listener: { remove: () => Promise<void> } | null = null;
    let cancelled = false;
    void App.addListener('backButton', () => {
      if (introAd) return; // Intro adverts are intentionally non-dismissible for their 5-second display.
      if (chatMediaViewer) { setChatMediaViewer(null); return; }
      if (publicProfile) { setPublicProfile(null); return; }
      if (showProfile) { setShowProfile(false); setEditingProfile(false); return; }
      if (groupInfoGroup) { setGroupInfoGroup(null); setGroupParticipantActionId(null); return; }
      if (settingsGroup) { setSettingsGroup(null); return; }
      if (inviteOpen) { setInviteOpen(false); return; }
      if (announcementOpen) { setAnnouncementOpen(false); setAnnouncementComposerOpen(false); return; }
      if (feedCommentOpen) { setFeedCommentOpen(false); resumeStatusViewer(); return; }
      if (statusViewerOpen) { setStatusViewerOpen(false); return; }
      if (statusComposerOpen) { setStatusComposerOpen(false); setStatusOpen(false); return; }
      if (marketplaceOpen) { setMarketplaceOpen(false); return; }
      if (showEmojiPicker) { setShowEmojiPicker(false); return; }
      if (internalHistoryRef.current.length > 1) {
        exitBackTapAtRef.current = 0;
        window.history.back();
        return;
      }
      if (selectedConversation) { closeConversationWithMotion(); return; }
      if (tab !== 'Messages') { setTab('Messages'); return; }
      const now = Date.now();
      if (now - exitBackTapAtRef.current <= 2000) {
        exitBackTapAtRef.current = 0;
        void App.exitApp();
        return;
      }
      exitBackTapAtRef.current = now;
      setStatus('Press back again within 2 seconds to exit MR RICH CONNECT.');
      setStatusType('info');
    }).then(handle => {
      if (cancelled) void handle.remove();
      else listener = handle;
    }).catch(error => console.warn('Android back-button listener unavailable:', error));
    return () => {
      cancelled = true;
      if (listener) void listener.remove();
    };
  }, [tab, selectedConversation?.id, chatMediaViewer, introAd, publicProfile, showProfile, groupInfoGroup, settingsGroup, inviteOpen, announcementOpen, feedCommentOpen, statusViewerOpen, statusComposerOpen, marketplaceOpen, showEmojiPicker]);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const updateViewport = () => {
      const keyboardOpen = window.innerHeight - viewport.height > 140;
      document.documentElement.style.setProperty('--rc-visual-height', `${viewport.height}px`);
      document.documentElement.style.setProperty('--rc-visual-width', `${viewport.width}px`);
      document.documentElement.style.setProperty('--rc-visual-left', `${Math.max(0, viewport.offsetLeft)}px`);
      document.documentElement.style.setProperty('--rc-visual-offset', `${Math.max(0, viewport.offsetTop)}px`);
      document.documentElement.classList.toggle('rc-keyboard-open', keyboardOpen);
    };
    updateViewport();
    viewport.addEventListener('resize', updateViewport);
    viewport.addEventListener('scroll', updateViewport);
    window.addEventListener('resize', updateViewport);
    return () => {
      viewport.removeEventListener('resize', updateViewport);
      viewport.removeEventListener('scroll', updateViewport);
      window.removeEventListener('resize', updateViewport);
      document.documentElement.style.removeProperty('--rc-visual-height');
      document.documentElement.style.removeProperty('--rc-visual-width');
      document.documentElement.style.removeProperty('--rc-visual-left');
      document.documentElement.style.removeProperty('--rc-visual-offset');
      document.documentElement.classList.remove('rc-keyboard-open');
    };
  }, []);


  // Pin the status overlay to the real visual viewport, not the horizontally
  // swipable application track or the layout viewport.
  async function deleteOwnCampusFeed(item: any) {
    if (!supabase || !userId || !item || item.user_id !== userId || feedActionBusy) return;
    const confirmed = window.confirm('Delete this Campus Feed? This cannot be undone.');
    if (!confirmed) return;
    setFeedActionBusy(true);
    try {
      const { error } = await supabase.from('user_statuses').delete().eq('id', item.id).eq('user_id', userId);
      if (error) throw error;
      const paths = [item.image_path, item.video_path, item.thumbnail_path].filter(Boolean);
      if (paths.length) await supabase.storage.from('status-images').remove(paths);
      const nextItems = statusViewerItems.filter((row:any) => row.id !== item.id);
      setStatusViewerItems(nextItems);
      setStatusRows(rows => rows.filter((row:any) => row.id !== item.id));
      if (!nextItems.length) setStatusViewerOpen(false);
      else setStatusViewerIndex(index => Math.min(index, nextItems.length - 1));
      setStatus('Campus Feed deleted.'); setStatusType('success');
      void loadStatuses();
    } catch (error:any) {
      setStatus(error?.message || 'Could not delete this Campus Feed.'); setStatusType('error');
    } finally { setFeedActionBusy(false); }
  }

  useEffect(() => {
    if (!statusViewerOpen) return;
    const viewport = window.visualViewport;
    const overlay = document.querySelector<HTMLElement>('.rc-status-screen');
    if (!overlay) return;
    const sync = () => {
      const vv = window.visualViewport;
      const width = vv?.width ?? document.documentElement.clientWidth;
      const height = vv?.height ?? window.innerHeight;
      const left = vv?.offsetLeft ?? 0;
      const top = vv?.offsetTop ?? 0;
      Object.assign(overlay.style, {
        position: 'fixed', left: `${left}px`, top: `${top}px`,
        width: `${width}px`, height: `${height}px`,
        minWidth: `${width}px`, maxWidth: `${width}px`,
        minHeight: `${height}px`, maxHeight: `${height}px`,
        right: 'auto', bottom: 'auto', transform: 'none',
        margin: '0', padding: '0', boxSizing: 'border-box'
      });
    };
    sync();
    viewport?.addEventListener('resize', sync);
    viewport?.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    return () => {
      viewport?.removeEventListener('resize', sync);
      viewport?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [statusViewerOpen]);

  useEffect(() => {
    if (!status) return;
    const lower = status.toLowerCase();
    setStatusType(/could not|error|failed|not sent|unable|denied|invalid|need to|must |can't|cannot/.test(lower) ? 'error' : /success|sent\.|saved\.|created\.|accepted\.|signed in|submitted\./.test(lower) ? 'success' : 'info');
    const timer = window.setTimeout(() => setStatus(''), 4200);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function uploadAvatar(file?: File) {
    if (!file || !supabase || !userId) return;
    if (!file.type.startsWith('image/')) { setStatus('Choose an image file for your avatar.'); return; }
    if (file.size > 5 * 1024 * 1024) { setStatus('Avatar images must be 5 MB or smaller.'); return; }
    setAvatarUploading(true);
    try {
      const optimizedFile = await compressUploadImage(file, 640, 0.80);
      const extension = optimizedFile.type === 'image/webp' ? 'webp' : (optimizedFile.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg');
      const path = `${userId}/${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(path, optimizedFile, { upsert: true, contentType: optimizedFile.type || file.type });
      if (uploadError) { setStatus(`Avatar upload failed: ${uploadError.message}`); return; }
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      const { error: saveError } = await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', userId);
      if (saveError) { setStatus(`Image uploaded, but profile save failed: ${saveError.message}`); return; }
      setProfileForm(old => ({ ...old, avatar_url: data.publicUrl }));
      setProfiles(old => old.map(profile => profile.id === userId ? { ...profile, avatar_url: data.publicUrl } : profile));
      setStatus('Profile avatar saved successfully.');
    } catch {
      setStatus('Something went wrong while saving your avatar.');
    } finally {
      setAvatarUploading(false);
    }
  }

  function formatConversationTimestamp(value?: string | null) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  function nicknameColor(id: string) {
    const palette = ['#7dd3fc', '#f9a8d4', '#c4b5fd', '#86efac', '#fcd34d', '#fda4af', '#a5b4fc', '#67e8f9', '#fdba74', '#d9f99d'];
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
    return palette[hash % palette.length];
  }

  useEffect(() => {
    if (userId) return;
    introAdPreparedForRef.current = null;
    introAdQueueRef.current = [];
    setIntroAd(null);
    setIntroAdReady(false);
  }, [userId]);

  const advanceIntroAd = useCallback(async () => {
    if (!supabase || !userId) { setIntroAdReady(false); setIntroAd(null); return; }
    if (introAdAdvanceBusyRef.current) return;
    introAdAdvanceBusyRef.current = true;
    try {
      while (introAdQueueRef.current.length) {
        const candidate = introAdQueueRef.current.shift()!;
        const { data, error } = await supabase.rpc('claim_ad_campaign_view', { p_ad_id: candidate.id });
        if (error) {
          console.warn('Could not claim intro advert view:', error.message);
          continue;
        }
        if (data === true) { setIntroAdReady(false); setIntroAd(candidate); return; }
      }
      setIntroAdReady(false);
      setIntroAd(null);
    } finally {
      introAdAdvanceBusyRef.current = false;
    }
  }, [supabase, userId]);

  // Prepare one-time, per-user intro adverts after active campaigns are loaded.
  // A database RPC atomically claims each advert immediately before it is shown.
  useEffect(() => {
    if (!supabase || !userId || activeAds.length === 0) return;
    const prepareKey = `${userId}:${activeAds.map(ad => ad.id).sort().join(',')}`;
    if (introAdPreparedForRef.current === prepareKey) return;
    let cancelled = false;
    introAdPreparedForRef.current = prepareKey;
    (async () => {
      const eligible = activeAds.filter(ad => Date.parse(ad.expires_at) > Date.now());
      if (!eligible.length) return;
      const { data: seenRows, error: seenError } = await supabase
        .from('ad_campaign_views').select('ad_id').eq('user_id', userId);
      if (cancelled) return;
      if (seenError) {
        console.warn('Could not check intro advert history:', seenError.message);
        if (introAdPreparedForRef.current === prepareKey) introAdPreparedForRef.current = null;
        return;
      }
      const seen = new Set((seenRows || []).map((row: { ad_id: string }) => row.ad_id));
      const unseen = eligible.filter(ad => !seen.has(ad.id));
      if (!unseen.length) return;
      introAdQueueRef.current = [...introAdQueueRef.current, ...unseen.filter(ad => !introAdQueueRef.current.some(queued => queued.id === ad.id))];
      if (!introAd) void advanceIntroAd();
    })();
    return () => { cancelled = true; };
  }, [supabase, userId, activeAds, introAd, advanceIntroAd]);

  // Start the five-second viewing window only after the media has loaded and
  // the full-screen layer has had two paint frames to become visible.
  const markIntroAdReady = useCallback(() => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setIntroAdReady(true));
    });
  }, []);

  useEffect(() => {
    if (!introAd || !introAdReady) return;
    const timer = window.setTimeout(() => { void advanceIntroAd(); }, 5000);
    return () => window.clearTimeout(timer);
  }, [introAd, introAdReady, advanceIntroAd]);

  useEffect(() => {
    if (!introAd) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [introAd]);

  const refreshCommunity = useCallback(async () => {
    if (!supabase) { setIsAdmin(false); return; }
    const profileKey = 'rc-device-cache-v2:public:profiles';
    const groupKey = 'rc-device-cache-v2:public:groups';
    const adsKey = 'rc-device-cache-v2:public:ads';
    const cachedPublicProfiles = readDeviceCache<Profile[]>(profileKey);
    const cachedPublicGroups = readDeviceCache<CommunityGroup[]>(groupKey);
    const cachedPublicAds = readDeviceCache<AdCampaign[]>(adsKey);
    // Paint cached public data immediately; refresh independent resources together.
    if (cachedPublicProfiles) setProfiles(cachedPublicProfiles);
    if (cachedPublicGroups) setGroups(cachedPublicGroups);
    if (cachedPublicAds) setActiveAds(cachedPublicAds);

    const tasks: PromiseLike<any>[] = [supabase.rpc('is_admin')];
    const profileIndex = tasks.length;
    // Always refresh the public directory. The device cache is painted first for
    // instant display, but must never suppress fetching recently registered members.
    const profilePageSize = 500;
    tasks.push((async () => {
      const allRows: Profile[] = [];
      for (let from = 0; ; from += profilePageSize) {
        const { data, error } = await supabase.from('profiles')
          .select('id,nickname,level,college,school,department,bio,avatar_url,premium_status,premium_title,total_online_seconds,disable_chat_animation')
          .order('created_at', { ascending: false })
          .range(from, from + profilePageSize - 1);
        if (error) return { data: allRows.length ? allRows : null, error };
        const pageRows = (data || []) as Profile[];
        allRows.push(...pageRows);
        if (pageRows.length < profilePageSize) break;
      }
      return { data: allRows, error: null };
    })());
    const groupIndex = tasks.length;
    tasks.push(!cachedPublicGroups || !isDeviceCacheFresh(groupKey)
      ? supabase.from('groups').select('id,name,description,join_closed,conversation_id,avatar_url,created_by,member_limit,allowed_levels,allowed_schools,members_can_message').limit(30)
      : Promise.resolve({ data: null }));
    const adsIndex = tasks.length;
    // Always refresh campaigns on app entry so newly-created adverts are not hidden by the device cache.
    tasks.push(supabase.from('ad_campaigns').select('id,title,media_type,media_path,target_url,expires_at').eq('is_enabled', true).lte('starts_at', new Date().toISOString()).gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(1000));
    let requestsIndex = -1, sentIndex = -1, joinedIndex = -1;
    if (userId) {
      requestsIndex = tasks.length;
      tasks.push(supabase.from('message_requests').select('id').eq('recipient_id', userId).eq('status', 'pending'));
      sentIndex = tasks.length;
      tasks.push(supabase.from('message_requests').select('recipient_id,status').eq('sender_id', userId));
      joinedIndex = tasks.length;
      tasks.push(supabase.from('group_members').select('group_id').eq('user_id', userId));
    }
    const results = await Promise.all(tasks);
    setIsAdmin(results[0]?.data === true);
    const profiles = results[profileIndex]?.data;
    if (profiles) { setProfiles(profiles as Profile[]); writeDeviceCache(profileKey, profiles as Profile[]); }
    const groups = results[groupIndex]?.data;
    if (groups) { setGroups(groups as CommunityGroup[]); writeDeviceCache(groupKey, groups as CommunityGroup[]); }
    const ads = results[adsIndex]?.data;
    if (ads) { setActiveAds(ads as AdCampaign[]); writeDeviceCache(adsKey, ads as AdCampaign[]); }
    if (userId) {
      setRequests(results[requestsIndex]?.data?.length ?? 0);
      // Supabase query results are collected through PromiseLike values above. Give
      // the two row collections explicit shapes so TypeScript does not infer unknown[].
      const sent = (results[sentIndex] as { data?: Array<{ recipient_id: string; status: string | null }> } | undefined)?.data ?? [];
      const joined = (results[joinedIndex] as { data?: Array<{ group_id: string }> } | undefined)?.data ?? [];
      setSentRequestRecipientIds(Array.from(new Set<string>(
        sent.filter(item => item.status !== 'declined').map(item => item.recipient_id)
      )));
      setJoinedGroupIds(Array.from(new Set<string>(joined.map(row => row.group_id))));
    } else {
      setSentRequestRecipientIds([]);
      setJoinedGroupIds([]);
      setRequests(0);
    }
  }, [supabase, userId]);

  useEffect(() => {
    if (!supabase || !userId) return;
    const channel = supabase
      .channel(`rc-groups-live-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'groups' }, payload => {
        const updated = (payload.new || payload.old) as Partial<CommunityGroup> | undefined;
        if (!updated?.id) {
          void refreshCommunity();
          return;
        }
        setGroups(current => {
          if (payload.eventType === 'DELETE') return current.filter(group => group.id !== updated.id);
          const next = payload.new as CommunityGroup;
          const index = current.findIndex(group => group.id === next.id);
          if (index < 0) return [...current, next];
          return current.map(group => group.id === next.id ? { ...group, ...next } : group);
        });
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [supabase, userId, refreshCommunity]);

  const loadIncomingRequests = useCallback(async () => {
    if (!supabase || !userId) { setIncomingRequests([]); return; }
    const { data: rows, error } = await supabase.from('message_requests')
      .select('id,sender_id,created_at')
      .eq('recipient_id', userId).eq('status', 'pending')
      .order('created_at', { ascending: false });
    if (error) {
      setStatus(`Could not load message requests: ${error.message}`);
      return;
    }
    const pending = rows ?? [];
    setRequests(pending.length);
    if (pending.length === 0) { setIncomingRequests([]); return; }
    const senderIds = [...new Set(pending.map((r: { sender_id: string }) => r.sender_id))];
    const { data: senders, error: profileError } = await supabase.from('profiles')
      .select('id,nickname,avatar_url,premium_status,premium_title,level,college,school,department,bio,total_online_seconds').in('id', senderIds);
    if (profileError) {
      setStatus(`Requests loaded, but sender profiles could not be read: ${profileError.message}`);
    }
    const senderById = new Map<string, any>((senders ?? []).map((p: any) => [p.id, p] as [string, any]));
    setIncomingRequests(pending.map((r: { id: string; sender_id: string; created_at: string }) => ({
      ...r, sender_nickname: senderById.get(r.sender_id)?.nickname || 'Community member', sender_avatar_url: senderById.get(r.sender_id)?.avatar_url || null, sender_premium_status: senderById.get(r.sender_id)?.premium_status || null, sender_premium_title: senderById.get(r.sender_id)?.premium_title || null
    })));
  }, [supabase, userId]);

  async function respondToRequest(requestId: string, action: 'accept' | 'decline') {
    if (!supabase) return;
    setRequestBusy(requestId);
    const rpcName = action === 'accept' ? 'accept_message_request' : 'decline_message_request';
    const { data, error } = await supabase.rpc(rpcName, { p_request_id: requestId });
    setRequestBusy(null);
    if (error) {
      setStatus(`Could not ${action} request: ${error.message}`);
      return;
    }
    if (action === 'accept') {
      const conversationId = typeof data === 'string' ? data : data?.id;
      const request = incomingRequests.find(r => r.id === requestId);
      if (conversationId) { const convo = { id: conversationId, title: request?.sender_nickname ? `@${request.sender_nickname}` : 'Private chat', kind: 'person' as const }; setSelectedConversation(convo); setConversationList(old => [convo, ...old.filter(c => c.id !== conversationId)]); }
      setTab('Messages');
      setStatus('Request accepted. The private conversation is ready, but message storage still needs to be connected.');
    } else {
      setStatus('Message request declined.');
    }
    await loadIncomingRequests();
    await refreshCommunity();
  }

  const loadProfile = useCallback(async (id: string) => {
    if (!supabase) return;
    const { data, error } = await supabase.from('profiles')
      .select('id,nickname,level,college,school,department,bio,avatar_url,premium_status,premium_title,total_online_seconds,disable_chat_animation')
      .eq('id', id).maybeSingle();
    if (error) {
      setStatus('Your account is signed in, but the profiles table or its access policies need to be configured.');
      setProfileExists(false);
      return;
    }
    if (data) {
      setProfileExists(true);
      setNickname(data.nickname ?? '');
      const { data: privateData } = await supabase.from('private_profiles').select('full_name,phone').eq('user_id', id).maybeSingle();
      setProfileForm({ nickname: data.nickname ?? '', level: data.level ?? '', college: data.college ?? '', school: data.school ?? '', department: data.department ?? '', bio: data.bio ?? '', avatar_url: data.avatar_url ?? '', full_name: privateData?.full_name ?? '', phone: privateData?.phone ?? '', premium_title: data.premium_title ?? '', disable_chat_animation: data.disable_chat_animation ?? false });
    } else {
      setProfileExists(false);
      setNickname('');
      setProfileForm({ nickname: '', level: '', college: '', school: '', department: '', bio: '', avatar_url: '', full_name: '', phone: '', premium_title: '', disable_chat_animation: false });
    }
    await refreshCommunity();
  }, [supabase, refreshCommunity]);

  useEffect(() => {
    if (!supabase) { setAuthReady(true); setStatus('Supabase is not configured. Add the required environment variables in Render.'); return; }
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      const id = data.session?.user.id ?? null;
      if (cacheOwnerUserIdRef.current && cacheOwnerUserIdRef.current !== id) clearDeviceCacheForUser(cacheOwnerUserIdRef.current);
      cacheOwnerUserIdRef.current = id;
      setIsAdmin(false);
      setUserId(id); setAuthReady(true);
      if (id) void loadProfile(id);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id ?? null;
      if (cacheOwnerUserIdRef.current && cacheOwnerUserIdRef.current !== id) clearDeviceCacheForUser(cacheOwnerUserIdRef.current);
      cacheOwnerUserIdRef.current = id;
      setIsAdmin(false);
      setUserId(id); setAuthReady(true);
      if (id) void loadProfile(id);
      else {
        setProfileExists(false); setNickname(''); setProfiles([]); setGroups([]); setRequests(0);
      }
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [supabase, loadProfile]);

  
  useEffect(() => {
    if (!supabase || !userId) {
      setOnlineCount(0);
      setOnlineUserIds([]);
      return;
    }

    let active = true;
    let pulseInProgress = false;

    const HEARTBEAT_INTERVAL_MS = 30_000;
    const ONLINE_WINDOW_MS = 90_000;

    const sendHeartbeat = async () => {
      const isVisible = document.visibilityState === 'visible';

      const { error } = await supabase.rpc('heartbeat_user_presence', {
        p_is_visible: isVisible,
      });

      if (error) {
        console.warn('Could not update online heartbeat:', error.message);
      }
    };

    const refreshOnlineCount = async () => {
      const cutoff = new Date(
        Date.now() - ONLINE_WINDOW_MS
      ).toISOString();

      const { data, error } = await supabase
        .from('user_presence')
        .select('user_id,last_seen_at,is_visible')
        .eq('is_visible', true)
        .gte('last_seen_at', cutoff);

      if (error) {
        console.warn('Could not refresh online count:', error.message);
        return;
      }

      if (!active) return;

      const uniqueUsers = new Set(
        (data ?? []).map(row => row.user_id).filter(Boolean)
      );

      setOnlineUserIds([...uniqueUsers]);
      setOnlineCount(uniqueUsers.size);
    };

    const pulse = async () => {
      if (!active || pulseInProgress) return;

      pulseInProgress = true;

      try {
        await sendHeartbeat();
        await refreshOnlineCount();
      } finally {
        pulseInProgress = false;
      }
    };

    // Immediately report whether this tab is visible.
    void pulse();

    const intervalId = window.setInterval(() => {
      void pulse();
    }, HEARTBEAT_INTERVAL_MS);

    const refreshOnVisibilityChange = () => {
      // Report both transitions: visible and hidden.
      void pulse();
    };

    const refreshOnFocus = () => {
      if (document.visibilityState === 'visible') {
        void pulse();
      }
    };

    document.addEventListener(
      'visibilitychange',
      refreshOnVisibilityChange
    );

    window.addEventListener('focus', refreshOnFocus);

    return () => {
      active = false;
      window.clearInterval(intervalId);

      document.removeEventListener(
        'visibilitychange',
        refreshOnVisibilityChange
      );

      window.removeEventListener('focus', refreshOnFocus);
    };
  }, [supabase, userId]);

  async function signIn(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setStatus(error.message);
      setStatusType('error');
      return;
    }
    setForceContestAuth(false);
    setShowContestAuth(false);
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('auth');
    window.history.replaceState(window.history.state, '', cleanUrl.toString());
    setStatus('Signed in successfully.');
  }
  async function openInviteCard() {
    if (!supabase || !userId) return;
    setInviteBusy(true);
    const { data, error } = await supabase.rpc('get_my_invite_token');
    setInviteBusy(false);
    if (error || !data) {
      setStatus(`Could not prepare your invite link: ${error?.message || 'No invite token was returned.'}. Run the invite SQL migration first.`);
      return;
    }
    setInviteToken(String(data));
    setInviteOpen(true);
  }

  const contestImageUrl = (path?: string | null) => path && supabase ? supabase.storage.from('contest-images').getPublicUrl(path).data.publicUrl : '';
  const shareContest = async (contest: CommunityContest) => {
    if (!supabase || !userId || contestShareBusyRef.current === contest.id) return;
    contestShareBusyRef.current = contest.id;
    try {
      const { data: tokenData, error: tokenError } = await supabase.rpc('get_my_invite_token');
      if (tokenError || !tokenData) throw tokenError || new Error('No invite token was returned.');
      const url = new URL('/', window.location.origin);
      url.searchParams.set('contest', contest.id);
      url.searchParams.set('invite', String(tokenData));
      const shareUrl = url.toString();
      const shareData = {
        title: 'MR RICH CONNECT Contest',
        text: `${contest.question}\nJoin MR RICH CONNECT to view and vote in this contest:`,
        url: shareUrl,
      };
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(shareUrl);
        setStatus('Contest link copied. Share it with your friends.');
      }
    } catch (error: any) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setStatus(`Could not create contest share link: ${error?.message || 'Please try again.'}`);
      setStatusType('error');
    } finally {
      contestShareBusyRef.current = null;
    }
  };
  const contestExpiryBounds = () => { const now = new Date(); const max = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); const local = (d:Date) => new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16); return { min: local(new Date(now.getTime()+5*60000)), max: local(max) }; };
  const loadContests = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('rc_contests').select('id,author_id,question,cover_image_path,created_at,expires_at').eq('is_published', true).gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(30);
    if (error) { setStatus(`Could not load contests: ${error.message}`); return; }
    const rows = [...(data || [])] as any[];
    // A shared contest may be older than the 30-item recent list. Fetch that
    // exact published contest as well so its unique link always opens it.
    const sharedId = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('contest') : null;
    if (sharedId && !rows.some((row:any) => row.id === sharedId)) {
      const { data: sharedRow, error: sharedError } = await supabase.from('rc_contests').select('id,author_id,question,cover_image_path,created_at,expires_at').eq('id', sharedId).eq('is_published', true).gt('expires_at', new Date().toISOString()).maybeSingle();
      if (sharedError) { setStatus(`Could not load the shared contest: ${sharedError.message}`); return; }
      if (sharedRow) rows.unshift(sharedRow);
    }
    const ids = rows.map((r:any) => r.id);
    const { data: optionRows, error: optionError } = ids.length ? await supabase.from('rc_contest_options').select('id,contest_id,caption,image_path,position').in('contest_id', ids).order('position') : { data: [], error: null } as any;
    if (optionError) { setStatus(`Could not load contest options: ${optionError.message}`); return; }
    const { data: authorRows } = await supabase.from('profiles').select('id,nickname').in('id', [...new Set(rows.map((r:any)=>r.author_id))]);
    const names = new Map((authorRows || []).map((p:any)=>[p.id,p.nickname]));
    setContests(rows.map((r:any)=>({...r,author_nickname:names.get(r.author_id)||'Member',options:(optionRows||[]).filter((o:any)=>o.contest_id===r.id)})));
  }, [supabase]);
  const publishContest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !userId) return;
    const validOptions = contestOptions.filter(o => o.caption.trim() || o.imageFile);
    if (!contestQuestion.trim() || validOptions.length < 2) { setStatus('Add a contest question and at least two answer options.'); return; }
    const expiry = new Date(contestExpiresAt);
    const now = new Date();
    if (!contestExpiresAt || Number.isNaN(expiry.getTime()) || expiry <= now || expiry.getTime() > now.getTime() + 7*24*60*60*1000) { setStatus('Choose an expiry date and time within the next 7 days.'); setStatusType('error'); return; }
    setContestBusy(true);
    let coverPath: string | null = null;
    let contestId: string | null = null;
    try {
      if (contestCover) {
        const path = `${userId}/${crypto.randomUUID()}-${contestCover.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
        const { error } = await supabase.storage.from('contest-images').upload(path, contestCover, { upsert:false, contentType:contestCover.type });
        if (error) throw error;
        coverPath = path;
      }
      const { data, error } = await supabase.from('rc_contests').insert({ author_id:userId, question:contestQuestion.trim(), cover_image_path:coverPath, expires_at:expiry.toISOString(), is_published:true }).select('id').single();
      if (error) throw error;
      contestId = data.id;
      const optionRows: any[] = [];
      for (let i=0;i<validOptions.length;i++) {
        const option=validOptions[i]; let imagePath: string | null=null;
        if (option.imageFile) {
          const path=`${userId}/${contestId}/${crypto.randomUUID()}-${option.imageFile.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
          const {error:uploadError}=await supabase.storage.from('contest-images').upload(path,option.imageFile,{upsert:false,contentType:option.imageFile.type});
          if(uploadError) throw uploadError; imagePath=path;
        }
        optionRows.push({contest_id:contestId,caption:option.caption.trim() || `Option ${i+1}`,image_path:imagePath,position:i});
      }
      const {error:optionsError}=await supabase.from('rc_contest_options').insert(optionRows);
      if(optionsError) throw optionsError;
      setContestQuestion('');setContestCover(null);setContestOptions([{caption:''},{caption:''}]);setContestExpiresAt('');setContestComposerOpen(false);
      await loadContests();setStatus('Contest published.');
    } catch(error:any) {
      if(contestId) await supabase.from('rc_contests').delete().eq('id',contestId);
      setStatus(`Could not publish contest: ${error?.message || 'Unknown error'}`);
    } finally { setContestBusy(false); }
  };
  const openContest = async (contest: CommunityContest) => {
    if (!supabase) return;
    const reopeningSameContest = activeContest?.id === contest.id;
    const selectedBeforeAuth = reopeningSameContest ? contestVotedOption : null;
    let savedOption: string | null = null;
    try { savedOption = sessionStorage.getItem(`rc_pending_contest_vote_${contest.id}`); } catch {}
    setActiveContest(contest);setContestResults(null);setContestStatsOpen(false);setContestStatsResults(null);
    if (!reopeningSameContest) setContestVotedOption(savedOption && contest.options.some(option => option.id === savedOption) ? savedOption : null);
    if (!userId) {
      // Public visitors can inspect the shared contest and choose an answer;
      // authentication is requested only when they attempt to submit the vote.
      return;
    }
    const {data:mine}=await supabase.from('rc_contest_votes').select('option_id').eq('contest_id',contest.id).eq('user_id',userId).maybeSingle();
    const restoredOption = savedOption && contest.options.some(option => option.id === savedOption) ? savedOption : null;
    setContestVotedOption(mine?.option_id || restoredOption || selectedBeforeAuth || null);
    if (mine?.option_id) {
      const {data: voteData}=await supabase.rpc('rc_get_contest_results',{p_contest_id:contest.id});
      if(Array.isArray(voteData)) setContestResults(voteData as ContestOption[]);
    }
  };
  const openContestStats = async () => {
    if (!activeContest || !supabase) return;
    setContestStatsOpen(true);
    setContestStatsBusy(true);
    try {
      const { data, error } = await supabase.rpc('rc_get_contest_results', { p_contest_id: activeContest.id });
      if (error) throw error;
      setContestStatsResults(Array.isArray(data) ? data as ContestOption[] : []);
    } catch (error: any) {
      setStatus(`Could not load contest statistics: ${error?.message || 'Unknown error'}`);
      setContestStatsResults([]);
    } finally {
      setContestStatsBusy(false);
    }
  };

  const voteContest = async () => {
    if (!activeContest || !contestVotedOption) return;
    if (!userId) {
      // Preserve the selected answer and use the normal invitation signup
      // screen. After authentication, the shared-contest loader restores it.
      try { sessionStorage.setItem(`rc_pending_contest_vote_${activeContest.id}`, contestVotedOption); } catch {}
      setPendingSharedContestId(activeContest.id);
      setAuthMode(inviteTokenFromUrl.current ? 'signup' : 'signin');
      setShowContestAuth(true);
      // Close the fixed contest overlay before showing the auth screen.
      // Otherwise its very high z-index keeps it visually above sign-up.
      setContestOpen(false);
      setStatus(inviteTokenFromUrl.current ? 'Create your account through this invitation to vote.' : 'Sign in to vote.');
      setStatusType('info');
      return;
    }
    if(!supabase) return;
    if (new Date(activeContest.expires_at).getTime() <= Date.now()) { setStatus('This contest has expired.'); setStatusType('error'); await loadContests(); setActiveContest(null); return; }
    setContestVoteBusy(true);
    const {data,error}=await supabase.rpc('rc_vote_contest',{p_contest_id:activeContest.id,p_option_id:contestVotedOption});
    if(error) setStatus(`Could not submit vote: ${error.message}`);
    else if(Array.isArray(data)) setContestResults(data as ContestOption[]);
    setContestVoteBusy(false);
  };

  useEffect(() => {
    if (!authReady || !pendingSharedContestId || !contests.length) return;
    const sharedContest = contests.find(contest => contest.id === pendingSharedContestId);
    if (sharedContest) {
      let savedOption: string | null = null;
      try {
        savedOption = sessionStorage.getItem(`rc_pending_contest_vote_${sharedContest.id}`);
      } catch {}
      if (savedOption && sharedContest.options.some(option => option.id === savedOption)) {
        setContestVotedOption(savedOption);
      }
      setContestOpen(true);
      if (userId) {
        // Only authenticated visitors enter the voting view. Signed-out
        // visitors stay on the normal invitation registration/sign-in screen.
        void openContest(sharedContest);
        try { sessionStorage.removeItem(`rc_pending_contest_vote_${sharedContest.id}`); } catch {}
        setPendingSharedContestId(null);
        // Do not change the auth gate here; signIn() is the only place that
        // releases an explicit vote-auth redirect.
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('contest');
        cleanUrl.searchParams.delete('invite');
        cleanUrl.searchParams.delete('auth');
        window.history.replaceState(window.history.state, '', cleanUrl.toString());
      } else {
        // Signed-out visitors must see the contest, not the auth form yet.
        // The Vote button is what opens the invite signup/sign-in screen.
        setActiveContest(sharedContest);
        setContestResults(null);
        setAuthMode(inviteTokenFromUrl.current ? 'signup' : 'signin');
        setShowContestAuth(false);
      }
    } else {
      setStatus('This contest may have expired or is no longer available.');
      setStatusType('error');
      setPendingSharedContestId(null);
    }
  }, [authReady, pendingSharedContestId, userId, contests]);


  const isCurrentUserPremium = profiles.some(p => p.id === userId && p.premium_status === 'active');

  // Keep the character assets available, but do not run an automatic entrance
  // animation whenever a conversation opens. This avoids extra image decoding,
  // compositing and animation work during chat navigation on mobile devices.
  useEffect(() => {
    if (chatEntranceTimer.current) window.clearTimeout(chatEntranceTimer.current);
    chatEntranceTimer.current = null;
    setChatEntranceCharacter(null);
    return () => {
      if (chatEntranceTimer.current) window.clearTimeout(chatEntranceTimer.current);
      chatEntranceTimer.current = null;
    };
  }, [selectedConversation?.id]);

  const currentRankTitle = getExperienceTitle(profiles.find(p => p.id === userId)?.total_online_seconds);
  const canPostStatus = Boolean(userId);
  const loadStatuses = useCallback(async () => {
    if (!supabase) return;
    // Keep this query independent of PostgREST relationship inference so a
    // profile foreign-key ambiguity cannot make a successful status invisible.
    const { data, error } = await supabase
      .from('user_statuses')
      .select('id,user_id,caption,link_url,image_path,video_path,thumbnail_path,music_id,media_type,created_at,expires_at')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });
    if (error) {
      setStatus(`Could not load statuses: ${error.message}`);
      setStatusType('error');
      return;
    }
    const rows = data || [];
    setStatusRows(rows);
    const ids = rows.map((row:any) => row.id).filter(Boolean);
    if (userId && ids.length) {
      const { data: views } = await supabase.from('status_views').select('status_id').eq('viewer_id', userId).in('status_id', ids);
      const seen = new Set((views || []).map((view:any) => String(view.status_id)));
      setViewedFeedIds(old => Array.from(new Set([...old, ...Array.from(seen)])));
      const byUser = new Map<string, any[]>();
      rows.forEach((row:any) => { const key=String(row.user_id); if(!byUser.has(key)) byUser.set(key,[]); byUser.get(key)!.push(row); });
      const fullyViewed = Array.from(byUser.entries()).filter(([id, userRows]) => id !== String(userId) && userRows.length > 0 && userRows.every((row:any) => seen.has(String(row.id)))).map(([id]) => id);
      setViewedFeedUserIds(fullyViewed);
    } else {
      setViewedFeedIds([]);
      setViewedFeedUserIds([]);
    }
    if (ids.length) {
      const [{data:likes},{data:comments}] = await Promise.all([
        supabase.from('feed_likes').select('status_id').in('status_id',ids),
        supabase.from('feed_comments').select('status_id').in('status_id',ids)
      ]);
      const likeMap:Record<string,number> = {}; const commentMap:Record<string,number> = {};
      (likes||[]).forEach((row:any)=>{likeMap[String(row.status_id)]=(likeMap[String(row.status_id)]||0)+1;});
      (comments||[]).forEach((row:any)=>{commentMap[String(row.status_id)]=(commentMap[String(row.status_id)]||0)+1;});
      setFeedLikeCounts(old=>({...old,...likeMap})); setFeedCommentCounts(old=>({...old,...commentMap}));
      const { data: counts, error: countError } = await supabase.rpc('rc_feed_public_counts', { status_ids: ids });
      if (!countError && counts) {
        const viewsMap:Record<string,number> = {}; const repostMap:Record<string,number> = {};
        (counts as any[]).forEach(row => { viewsMap[String(row.status_id)] = Number(row.view_count || 0); repostMap[String(row.status_id)] = Number(row.repost_count || 0); });
        setFeedViewCounts(old => ({...old,...viewsMap})); setFeedRepostCounts(old => ({...old,...repostMap}));
      }
    }
    }, [supabase, userId]);

  // Public feed links open the shared post first, followed by other active campus feeds.
  // Reading is public; engagement remains account-only.
  useEffect(() => {
    if (!supabase || sharedFeedHandledRef.current || typeof window === 'undefined') return;
    const sharedId = new URLSearchParams(window.location.search).get('feed');
    if (!sharedId) return;
    sharedFeedHandledRef.current = true;
    let cancelled = false;
    void (async () => {
      const now = new Date().toISOString();
      const [{ data: selected, error }, { data: others }] = await Promise.all([
        supabase.from('user_statuses').select('id,user_id,caption,link_url,image_path,video_path,thumbnail_path,music_id,media_type,created_at,expires_at').eq('id', sharedId).gt('expires_at', now).maybeSingle(),
        supabase.from('user_statuses').select('id,user_id,caption,link_url,image_path,video_path,thumbnail_path,music_id,media_type,created_at,expires_at').gt('expires_at', now).order('created_at', { ascending: false }).limit(100)
      ]);
      if (cancelled) return;
      if (error || !selected) {
        setStatus('This Campus Feed is no longer available. Feeds expire automatically.');
        setStatusType('info');
        return;
      }
      const rest = (others || []).filter((row:any) => row.id !== selected.id);
      const ordered = [selected, ...rest];
      setStatusViewerItems(ordered);
      setStatusViewerIndex(0);setFeedMusicMuted(false);setFeedMusicPlaying(false);
      setStatusViewerOpen(true);
      void Promise.all(ordered.map((row:any) => loadFeedEngagement(row.id)));
    })();
    return () => { cancelled = true; };
  }, [supabase]);

  useEffect(() => { if (tab === 'Feed') setMysteryBoxOpen(false); }, [tab]);

  useEffect(() => {
    if (userId && tab === 'Requests') void loadIncomingRequests();
    if (userId && tab === 'Feed') void loadStatuses();
  }, [userId, tab, loadIncomingRequests, loadStatuses]);

  useEffect(() => {
    if (!userId || tab !== 'Feed') return;
    const refresh = window.setInterval(() => { void loadStatuses(); }, 20000);
    const channel = supabase?.channel('campus-feed-live')
      .on('postgres_changes', {event:'*', schema:'public', table:'user_statuses'}, () => { void loadStatuses(); })
      .subscribe();
    return () => { window.clearInterval(refresh); if (channel) void supabase?.removeChannel(channel); };
  }, [userId, tab, loadStatuses]);

  async function trimCampusVideoTo30Seconds(file: File): Promise<File> {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'auto';
    video.playsInline = true;
    video.src = objectUrl;
    video.style.position = 'fixed';
    video.style.width = '1px';
    video.style.height = '1px';
    video.style.opacity = '0';
    video.style.pointerEvents = 'none';
    document.body.appendChild(video);
    const cleanup = () => { video.pause(); video.removeAttribute('src'); video.load(); video.remove(); URL.revokeObjectURL(objectUrl); };
    try {
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error('This video could not be opened. Please choose another video.'));
      });
      if (!Number.isFinite(video.duration) || video.duration <= 30) return file;
      const capture = (video as HTMLVideoElement & { captureStream?: () => MediaStream; mozCaptureStream?: () => MediaStream }).captureStream || (video as HTMLVideoElement & { mozCaptureStream?: () => MediaStream }).mozCaptureStream;
      if (!capture || typeof MediaRecorder === 'undefined') throw new Error('Your browser cannot trim this video automatically. Please choose a video that is already 30 seconds or shorter.');
      const stream = capture.call(video);
      const mimeType = ['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(type => MediaRecorder.isTypeSupported(type));
      if (!mimeType) { stream.getTracks().forEach(track => track.stop()); throw new Error('Your browser cannot export the trimmed video. Please choose a video that is already 30 seconds or shorter.'); }
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      const trimmedBlob = await new Promise<Blob>((resolve, reject) => {
        recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        recorder.onerror = () => reject(new Error('The video could not be trimmed. Please try another video.'));
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
        video.ontimeupdate = () => { if (video.currentTime >= 30 && recorder.state === 'recording') { video.pause(); recorder.stop(); } };
        video.onended = () => { if (recorder.state === 'recording') recorder.stop(); };
        recorder.start(250);
        void video.play().catch(() => { if (recorder.state === 'recording') recorder.stop(); reject(new Error('The video could not be played for trimming. Please choose another video.')); });
      });
      stream.getTracks().forEach(track => track.stop());
      if (!trimmedBlob.size) throw new Error('The trimmed video was empty. Please try another video.');
      const baseName = file.name.replace(/\.[^.]+$/, '') || 'campus-feed-video';
      return new File([trimmedBlob], `${baseName}-30s.webm`, { type: mimeType, lastModified: Date.now() });
    } finally { cleanup(); }
  }

  async function createCampusVideoThumbnail(file: File): Promise<Blob | null> {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;
    try {
      await new Promise<void>((resolve, reject) => {
        video.onloadeddata = () => resolve();
        video.onerror = () => reject(new Error('Could not create a video preview.'));
      });
      if (video.duration > 0.25) {
        try {
          await new Promise<void>((resolve) => {
            const done = () => resolve();
            video.addEventListener('seeked', done, { once: true });
            video.currentTime = Math.min(0.25, Math.max(0, video.duration / 20));
            window.setTimeout(done, 900);
          });
        } catch { /* use the first decoded frame */ }
      }
      const width = video.videoWidth || 640;
      const height = video.videoHeight || 360;
      const scale = Math.min(1, 960 / Math.max(width, height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext('2d');
      if (!context) return null;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      return await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.78));
    } catch { return null; }
    finally { video.pause(); video.removeAttribute('src'); video.load(); URL.revokeObjectURL(objectUrl); }
  }

  async function publishStatus() {
    if (!supabase || !userId) { setStatus('Please sign in before publishing a status.'); setStatusType('error'); return; }
    const caption = statusCaption.trim();
    if (!caption) { setStatus('Write something before publishing your feed.'); setStatusType('error'); return; }
    if (caption.length > 1000) { setStatus('Campus Feed text is limited to 1,000 characters.'); setStatusType('error'); return; }
    if (statusImage && (!statusImage.type.startsWith('image/') || statusImage.size > 10 * 1024 * 1024)) {
      setStatus('Choose a valid image no larger than 10 MB.'); setStatusType('error'); return;
    }
    if (statusVideo && (!['video/mp4','video/webm','video/quicktime'].includes(statusVideo.type) || statusVideo.size > 50 * 1024 * 1024)) { setStatus('Choose an MP4, WebM or MOV video no larger than 50 MB.'); setStatusType('error'); return; }
    if (statusImage && statusVideo) { setStatus('Choose either a photo or a video, not both.'); setStatusType('error'); return; }
    let uploadVideo: File | null = statusVideo;
    if (uploadVideo) {
      try { uploadVideo = await trimCampusVideoTo30Seconds(uploadVideo); }
      catch (error: any) { setStatus(error?.message || 'Could not trim this video to 30 seconds.'); setStatusType('error'); return; }
    }
    const videoThumbnailBlob = uploadVideo ? await createCampusVideoThumbnail(uploadVideo) : null;
    if (uploadVideo && !videoThumbnailBlob) { setStatus('Could not create a thumbnail for this video. Please choose a video your device can preview.'); setStatusType('error'); return; }
    setStatusBusy(true);
    const optimisticId = `pending-${Date.now()}`;
    const optimisticPreview = statusImage ? URL.createObjectURL(statusImage) : uploadVideo ? URL.createObjectURL(uploadVideo) : null;
    setStatusRows(old => [{id:optimisticId,user_id:userId,image_path:null,video_path:null,media_type:uploadVideo?'video':statusImage?'image':'text',image_preview:optimisticPreview,caption,link_url:statusLink.trim()||null,music_id:statusMusicId||null,created_at:new Date().toISOString(),expires_at:new Date(Date.now()+12*60*60*1000).toISOString(),pending:true},...old]);
    let uploadedPath = '';
    let uploadedVideoPath = '';
    let uploadedThumbnailPath = '';
    try {
      if (statusImage) {
        let uploadFile = await compressUploadImage(statusImage, 1600, 0.84);
        if (!['image/jpeg','image/png','image/webp','image/gif'].includes(uploadFile.type)) {
          if (typeof createImageBitmap === 'undefined') throw new Error('This picture format is not supported. Choose a JPG or PNG image.');
          let bitmap: ImageBitmap;
          try { bitmap = await createImageBitmap(statusImage); } catch { throw new Error('Your phone image could not be decoded. Choose a JPG or PNG image.'); }
          const canvas = document.createElement('canvas'); const scale = Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
          canvas.width=Math.max(1,Math.round(bitmap.width*scale)); canvas.height=Math.max(1,Math.round(bitmap.height*scale));
          const ctx=canvas.getContext('2d'); if(!ctx){bitmap.close();throw new Error('Could not prepare the picture for upload.');}
          ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
          const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',0.84));
          if(!blob)throw new Error('Could not convert the picture.');
          uploadFile=new File([blob],`status-${Date.now()}.jpg`,{type:'image/jpeg'});
        }
        const extension=uploadFile.type==='image/webp'?'webp':uploadFile.type==='image/png'?'png':uploadFile.type==='image/gif'?'gif':'jpg';
        const safeName=uploadFile.name.replace(/[^a-zA-Z0-9._-]/g,'_');
        const path=`${userId}/${Date.now()}-${safeName.replace(/\.[^.]+$/,'')}.${extension}`; uploadedPath=path;
        const {error:uploadError}=await supabase.storage.from('status-images').upload(path,uploadFile,{upsert:false,contentType:uploadFile.type,cacheControl:'3600'});
        if(uploadError)throw new Error(`Picture upload failed: ${uploadError.message}`);
      }
      if (uploadVideo) {
        const stamp = Date.now();
        const extension = uploadVideo.type.startsWith('video/webm') ? 'webm' : uploadVideo.type === 'video/quicktime' ? 'mov' : 'mp4';
        uploadedVideoPath = `${userId}/${stamp}-feed-video.${extension}`;
        const {error:videoUploadError}=await supabase.storage.from('status-images').upload(uploadedVideoPath,uploadVideo,{upsert:false,contentType:uploadVideo.type,cacheControl:'3600'});
        if(videoUploadError) throw new Error(`Video upload failed: ${videoUploadError.message}`);
        if (videoThumbnailBlob) {
          uploadedThumbnailPath = `${userId}/${stamp}-feed-thumbnail.jpg`;
          const {error:thumbnailError}=await supabase.storage.from('status-images').upload(uploadedThumbnailPath,videoThumbnailBlob,{upsert:false,contentType:'image/jpeg',cacheControl:'3600'});
          if (thumbnailError) throw new Error(`Video thumbnail upload failed: ${thumbnailError.message}`);
        }
      }
      const {error:insertError}=await supabase.from('user_statuses').insert({user_id:userId,image_path:uploadedPath||null,video_path:uploadedVideoPath||null,thumbnail_path:uploadedThumbnailPath||null,music_id:statusMusicId||null,media_type:uploadVideo?'video':statusImage?'image':'text',caption,link_url:statusLink.trim()||null});
      if(insertError)throw new Error(`Could not save your status: ${insertError.message}`);
      uploadedPath=''; uploadedVideoPath='';
      setStatusComposerOpen(false);setStatusOpen(false);setStatusComposerMode('choose');setStatusCaption('');setStatusLink('');setStatusImage(null);setStatusVideo(null);setStatusImagePreview('');setStatusVideoPreview('');setStatusMusicId('');setStatusLinkOpen(false);
      await loadStatuses();setStatusRows(old=>old.filter(row=>row.id!==optimisticId));
      if(optimisticPreview)URL.revokeObjectURL(optimisticPreview);
      setStatusType('success');setStatus(uploadVideo?'Video feed published successfully. It will remain visible for 12 hours.':statusImage?'Feed published successfully. It will remain visible for 12 hours.':'Text feed published successfully. It will remain visible for 12 hours.');
    } catch(error) {
      if(uploadedPath){try{await supabase.storage.from('status-images').remove([uploadedPath]);}catch{}} if(uploadedVideoPath){try{await supabase.storage.from('status-images').remove([uploadedVideoPath]);}catch{}} if(uploadedThumbnailPath){try{await supabase.storage.from('status-images').remove([uploadedThumbnailPath]);}catch{}}
      setStatusRows(old=>old.filter(row=>row.id!==optimisticId));if(optimisticPreview)URL.revokeObjectURL(optimisticPreview);
      setStatusType('error');setStatus(`Status was not published. ${error instanceof Error?error.message:'An unexpected error occurred.'}`);
    } finally {setStatusBusy(false);}
  }
  useEffect(() => {
    if (!statusViewerOpen) return;
    const item = statusViewerItems[statusViewerIndex];
    if (item?.id && userId && item.user_id !== userId && supabase) {
      if (!viewedFeedIds.includes(String(item.id))) {
        setViewedFeedIds(old => old.includes(String(item.id)) ? old : [...old, String(item.id)]);
        void supabase.rpc('rc_record_feed_view', { p_status_id: item.id }).then(({data,error}:any) => { if (!error && data !== null && data !== undefined) setFeedViewCounts(old => ({...old,[item.id]:Number(data)})); else void loadStatuses(); });
      }
    }
  }, [statusViewerOpen, statusViewerIndex, statusViewerItems, userId, supabase, viewedFeedIds]);

  useEffect(() => {
    const client = supabase;
    if (!statusViewerOpen || !statusViewerItems.length || !client) return;
    const refreshEngagement = () => { void Promise.all(statusViewerItems.map((row:any)=>loadFeedEngagement(row.id))); };
    const timer = window.setInterval(refreshEngagement, 12000);
    const channel = client.channel('campus-feed-engagement-live')
      .on('postgres_changes', {event:'*', schema:'public', table:'feed_likes'}, refreshEngagement)
      .on('postgres_changes', {event:'*', schema:'public', table:'feed_comments'}, refreshEngagement)
      .on('postgres_changes', {event:'*', schema:'public', table:'feed_reposts'}, refreshEngagement)
      .subscribe();
    return () => { window.clearInterval(timer); void client.removeChannel(channel); };
  }, [statusViewerOpen, statusViewerItems, supabase]);

  function beginFeedSwipeTransition(targetIndex:number, direction:-1|1, finalIndex=targetIndex, afterTransition?:()=>void) {
    if (targetIndex < 0 || targetIndex >= statusViewerItems.length) return;
    if (feedSwipeSettleTimer.current !== null) window.clearTimeout(feedSwipeSettleTimer.current);

    // Manual swipes already have both layers following the finger. Automatic
    // transitions mount the incoming layer on the opposite side of the viewer,
    // then move both layers together in the selected direction.
    const continuingGesture = feedSwipeTargetRef.current === targetIndex && Math.abs(feedSwipeOffset) > 0;
    const destination = direction < 0 ? -window.innerHeight : window.innerHeight;
    setFeedSwipeDirection(direction);
    feedSwipeTargetRef.current = targetIndex;
    setFeedSwipeTargetIndex(targetIndex);
    setFeedSwipeAnimating(true);
    setStatusPaused(true);

    if (continuingGesture) {
      setFeedSwipeOffset(destination);
    } else {
      setFeedSwipeOffset(0);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setFeedSwipeOffset(destination));
      });
    }

    feedSwipeSettleTimer.current = window.setTimeout(() => {
      afterTransition?.();
      setStatusViewerIndex(finalIndex);
      setFeedSwipeOffset(0);
      setFeedSwipeTargetIndex(null);
      setFeedSwipeAnimating(false);
      feedSwipeTargetRef.current = null;
      feedSwipeSettleTimer.current = null;
      setStatusPaused(false);
    }, 270);
  }


  function pauseStatusViewer() {
    if (!statusViewerOpen) return;
    const video = document.querySelector<HTMLVideoElement>('.rc-status-viewer .rc-feed-slide-layer:not(.rc-feed-swipe-preview) video');
    if (video && !video.paused) video.pause();
    setStatusPaused(true);
  }

  function resumeStatusViewer() {
    const video = document.querySelector<HTMLVideoElement>('.rc-status-viewer .rc-feed-slide-layer:not(.rc-feed-swipe-preview) video');
    if (video && video.paused) void video.play().catch(() => {});
    setStatusPaused(false);
  }


  async function openStatusViewer(statusIdToView: string) {
    if (!supabase || !userId) return;
    // The feed already contains the rows permitted by RLS. Re-querying here
    // can fail under a stricter per-row policy and leave the viewer unopened.
    const activeRows = statusRows.filter((row:any) => new Date(row.expires_at).getTime() > Date.now());
    // Match the campus list exactly: unviewed first, then viewed; within either
    // group rank by weighted engagement, then newest post first.
    const orderedRows = [...activeRows].sort((a:any,b:any) => {
      const av=viewedFeedIds.includes(String(a.id)); const bv=viewedFeedIds.includes(String(b.id));
      if(av!==bv)return av?1:-1;
      const ae=(feedViewCounts[a.id]||0)+(feedLikeCounts[a.id]||0)*2+(feedCommentCounts[a.id]||0)*3;
      const be=(feedViewCounts[b.id]||0)+(feedLikeCounts[b.id]||0)*2+(feedCommentCounts[b.id]||0)*3;
      return be-ae || (Date.parse(b.created_at||'')||0)-(Date.parse(a.created_at||'')||0);
    });
    const startIndex = orderedRows.findIndex((row:any)=>String(row.id)===String(statusIdToView));
    if (startIndex < 0) { setStatus('No active feed available.'); setStatusType('error'); return; }
    setStatusViewerItems(orderedRows);
    setStatusViewerIndex(startIndex);setFeedMusicMuted(false);setFeedMusicPlaying(false);setStatusViewerOpen(true);
    void Promise.all(orderedRows.map((row:any)=>loadFeedEngagement(row.id)));
    const selectedRow = orderedRows[startIndex];
    if (selectedRow && selectedRow.user_id !== userId) {
      if (!viewedFeedIds.includes(String(selectedRow.id))) {
        setViewedFeedIds(old => old.includes(String(selectedRow.id)) ? old : [...old, String(selectedRow.id)]);
        void supabase.rpc('rc_record_feed_view', { p_status_id: selectedRow.id }).then(({data,error}:any) => { if (!error && data !== null && data !== undefined) setFeedViewCounts(old => ({...old,[selectedRow.id]:Number(data)})); else void loadStatuses(); });
      }
    }
  }
  async function shareCampusFeed() {
    const item = statusViewerItems[statusViewerIndex];
    if (!item || typeof window === 'undefined') return;
    const url = `${window.location.origin}/?feed=${encodeURIComponent(item.id)}`;
    const title = 'Campus Feed | MR RICH CONNECT';
    const text = 'View this Campus Feed and explore other campus feeds on MR RICH CONNECT.';
    const isAndroid = /Android/i.test(navigator.userAgent || '');
    pauseStatusViewer();

    try {
      // Invoke Capacitor Share on Android even if its platform detector reports
      // "web" (some hosted-WebView launch configurations do this). When the
      // native plugin is registered, this opens Android's ACTION_SEND chooser.
      // Never silently copy the URL on Android: that hides a broken native bridge.
      if (isAndroid || Capacitor.isNativePlatform()) {
        await Share.share({ title, text: `${text} ${url}`, url, dialogTitle: 'Share Campus Feed' });
        return;
      }

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({ title, text, url });
        return;
      }

      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setStatus('Campus Feed link copied. Anyone can view it; sign-up is required to interact.');
        setStatusType('success');
        return;
      }
      window.prompt('Copy this Campus Feed link:', url);
    } catch (error) {
      // Cancelling the Android Sharesheet is expected, not a failure.
      if (error instanceof Error && (error.name === 'AbortError' || /cancel/i.test(error.message))) return;
      console.error('Campus Feed native sharing failed:', error);
      const detail = error instanceof Error ? error.message : String(error || 'Unknown native share error');
      setStatus(isAndroid
        ? `Android share panel could not open. Please install the latest APK built with the Capacitor Share plugin. (${detail})`
        : 'Sharing is unavailable on this device.');
      setStatusType('error');
    } finally {
      // The viewer stays paused while the system chooser is visible.
      setStatusPaused(false);
    }
  }

  function requireFeedSignup() {
    if (userId) return false;
    setAuthMode('signup');
    setStatus('Create an account or sign in to like, comment, repost, and interact with Campus Feeds.');
    setStatusType('info');
    setStatusViewerOpen(false);
    return true;
  }

  async function loadFeedEngagement(statusId:string) {
    if (!supabase || !statusId) return;
    const [{data:likes},{data:comments},{data:mine}] = await Promise.all([
      supabase.from('feed_likes').select('id').eq('status_id',statusId),
      supabase.from('feed_comments').select('id').eq('status_id',statusId),
      supabase.from('feed_likes').select('id').eq('status_id',statusId).eq('user_id',userId)
    ]);
    setFeedLikeCounts(old=>({...old,[statusId]:likes?.length||0}));
    setFeedCommentCounts(old=>({...old,[statusId]:comments?.length||0}));
    setFeedLikedIds(old=>mine?.length?[...new Set([...old,statusId])]:old.filter(id=>id!==statusId));
  }
  async function likeFeedStatus(statusId:string) {
    if (!supabase || !userId || !statusId || feedLikedIds.includes(statusId) || feedActionBusy) return;
    setFeedLikedIds(old => old.includes(statusId) ? old : [...old, statusId]);
    setFeedLikeCounts(old => ({...old, [statusId]: (old[statusId] || 0) + 1}));
    const { error } = await supabase.from('feed_likes').insert({status_id:statusId,user_id:userId});
    if (error) { setFeedLikedIds(old => old.filter(id => id !== statusId)); setStatus(`Could not update like: ${error.message}`); setStatusType('error'); void loadFeedEngagement(statusId); }
  }
  function showFeedHeart() {
    setFeedHeartBurst(true);
    if (feedHeartTimer.current !== null) window.clearTimeout(feedHeartTimer.current);
    feedHeartTimer.current = window.setTimeout(() => { setFeedHeartBurst(false); feedHeartTimer.current = null; }, 850);
  }
  async function toggleFeedLike() {
    const item=statusViewerItems[statusViewerIndex]; if(!supabase||!userId||!item||feedActionBusy)return;
    const liked=feedLikedIds.includes(item.id);
    setFeedLikedIds(old=>liked?old.filter(id=>id!==item.id):[...old,item.id]);
    setFeedLikeCounts(old=>({...old,[item.id]:Math.max(0,(old[item.id]||0)+(liked?-1:1))}));
    const result=liked
      ? await supabase.from('feed_likes').delete().eq('status_id',item.id).eq('user_id',userId)
      : await supabase.from('feed_likes').insert({status_id:item.id,user_id:userId});
    if(result.error){setStatus(`Could not update like: ${result.error.message}`);setStatusType('error');void loadFeedEngagement(item.id);}
  }
  async function openFeedComments() {
    const item=statusViewerItems[statusViewerIndex]; if(!supabase||!item)return;
    pauseStatusViewer();
    const {data,error}=await supabase.from('feed_comments').select('id,user_id,body,created_at').eq('status_id',item.id).order('created_at',{ascending:true});
    if(error){setStatus(`Could not load comments: ${error.message}`);setStatusType('error');resumeStatusViewer();return;}
    const ids=[...new Set((data||[]).map((c:any)=>c.user_id))];
    const {data:authors}=ids.length?await supabase.from('profiles').select('id,nickname,avatar_url').in('id',ids):{data:[] as any[]};
    const names=new Map((authors||[]).map((p:any)=>[p.id,p.nickname]));
    setFeedComments((data||[]).map((c:any)=>({...c,nickname:names.get(c.user_id)||'Member'})));
    setFeedCommentStatus(item);
    setFeedCommentOpen(true);
  }
  async function postFeedComment() {
    const item=feedCommentStatus || statusViewerItems[statusViewerIndex]; const body=feedCommentDraft.trim();
    if(!supabase||!userId||!item||!body||feedActionBusy)return;
    setFeedActionBusy(true);
    const {error}=await supabase.from('feed_comments').insert({status_id:item.id,user_id:userId,body:body.slice(0,200)});
    if(error){setStatus(`Could not post comment: ${error.message}`);setStatusType('error');}
    else{setFeedCommentDraft('');const {data}=await supabase.from('feed_comments').select('id,user_id,body,created_at').eq('status_id',item.id).order('created_at',{ascending:true});const ids=[...new Set((data||[]).map((c:any)=>c.user_id))];const {data:authors}=ids.length?await supabase.from('profiles').select('id,nickname,avatar_url').in('id',ids):{data:[] as any[]};const names=new Map((authors||[]).map((p:any)=>[p.id,p.nickname]));setFeedComments((data||[]).map((c:any)=>({...c,nickname:names.get(c.user_id)||'Member'})));setFeedCommentCounts(old=>({...old,[item.id]:(data||[]).length}));}
    setFeedActionBusy(false);
  }
  async function repostFeed() {
    const item=statusViewerItems[statusViewerIndex]; if(!supabase||!userId||!item||feedActionBusy)return;
    setFeedActionBusy(true);
    const optimisticId=`pending-repost-${Date.now()}`;
    setStatusRows(old=>[{...item,id:optimisticId,user_id:userId,created_at:new Date().toISOString(),expires_at:new Date(Date.now()+12*60*60*1000).toISOString(),pending:true},...old]);
    let destination='';
    try {
      let imagePath:string|null=null;
      if(item.image_path){
        destination=`${userId}/${Date.now()}-repost-${item.id}.jpg`;
        const {error:copyError}=await supabase.storage.from('status-images').copy(item.image_path,destination);
        if(copyError)throw new Error(copyError.message);
        imagePath=destination;
      }
      const {data:created,error}=await supabase.from('user_statuses').insert({user_id:userId,image_path:imagePath,caption:item.caption,link_url:item.link_url||null}).select('id').single();
      if(error)throw error;
      const {error:repostError}=await supabase.from('feed_reposts').insert({status_id:item.id,user_id:userId,reposted_status_id:created.id});
      if(repostError)throw repostError;
      setStatus('Feed reposted to your feed.');setStatusType('success');await loadStatuses();
    } catch(error:any) {
      if(destination)await supabase.storage.from('status-images').remove([destination]);
      setStatus(`Could not repost feed: ${error?.message||'Please try again.'}`);setStatusType('error');
    } finally {setStatusRows(old=>old.filter(row=>row.id!==optimisticId));setFeedActionBusy(false);}
  }
  const loadAnnouncements = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('community_announcements').select('id,author_id,caption,image_url,created_at').order('created_at', { ascending: false }).limit(50);
    if (error) { setStatus(`Could not load announcements: ${error.message}`); return; }
    const rows = (data || []) as CommunityAnnouncement[];
    const authorIds = [...new Set(rows.map(row => row.author_id))];
    const { data: authors } = authorIds.length ? await supabase.from('profiles').select('id,nickname').in('id', authorIds) : { data: [] as any[] };
    const names = new Map((authors || []).map((author: any) => [author.id, author.nickname]));
    setAnnouncements(rows.map(row => ({ ...row, author_nickname: names.get(row.author_id) || 'Community member' })));
  }, [supabase]);

  async function publishAnnouncement() {
    if (!supabase || !userId || !isCurrentUserPremium) return;
    if (!announcementImage || !announcementCaption.trim()) { setStatus('Add an image and caption before publishing.'); return; }
    setAnnouncementBusy(true);
    const optimizedFile = await compressUploadImage(announcementImage, 1600, 0.82);
    const extension = optimizedFile.type === 'image/webp' ? 'webp' : (optimizedFile.name.split('.').pop()?.toLowerCase() || 'jpg');
    const path = `${userId}/${Date.now()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from('announcements').upload(path, optimizedFile, { upsert: false, contentType: optimizedFile.type || announcementImage.type || 'image/jpeg' });
    if (uploadError) { setAnnouncementBusy(false); setStatus(`Image upload failed: ${uploadError.message}`); return; }
    const { data: publicUrl } = supabase.storage.from('announcements').getPublicUrl(path);
    const { error } = await supabase.from('community_announcements').insert({ author_id: userId, caption: announcementCaption.trim().slice(0, 500), image_url: publicUrl.publicUrl });
    setAnnouncementBusy(false);
    if (error) { setStatus(`Could not publish announcement: ${error.message}`); return; }
    setAnnouncementCaption(''); setAnnouncementImage(null); setAnnouncementComposerOpen(false); await loadAnnouncements(); setStatus('Announcement published.');
  }

  const inviteLink = inviteToken && typeof window !== 'undefined'
    ? `${window.location.origin}/invite/${encodeURIComponent(inviteToken)}`
    : '';

  async function copyInviteLink() {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setStatus('Invite link copied. Share it with someone outside MR RICH CONNECT.');
    } catch {
      setStatus('Could not copy automatically. Select and copy the invite link shown on the card.');
    }
  }

  async function shareInviteLink() {
    if (!inviteLink) return;
    const shareData = {
      title: `Connect with ${nickname || 'me'} on MR RICH CONNECT`,
      text: `Join me on MR RICH CONNECT. Create an account using my invite link and you can message me directly:`,
      url: inviteLink,
    };
    try {
      if (navigator.share) await navigator.share(shareData);
      else await copyInviteLink();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setStatus('Sharing was unavailable. You can copy the invite link instead.');
      }
    }
  }

  async function signUp(e?: FormEvent) {
    e?.preventDefault();
    if (!supabase) return;
    if (!registration.nickname.trim() || !registration.full_name.trim()) { setStatus('Enter your nickname and full name to register.'); return; }
    const requestedNickname = registration.nickname.trim().replace(/^@/, '');
    const { data: nicknameAvailable, error: nicknameCheckError } = await supabase.rpc('rc_nickname_available', { requested_nickname: requestedNickname });
    if (nicknameCheckError) { setStatus(`Could not verify nickname: ${nicknameCheckError.message}`); return; }
    if (nicknameAvailable === false) { setStatus('Nickname already taken. Choose another nickname.'); setStatusType('error'); return; }
    const { error } = await supabase.auth.signUp({ email, password, options: {
      // After email confirmation, return to this contest and show sign-in.
      emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/${pendingSharedContestId ? `?contest=${encodeURIComponent(pendingSharedContestId)}&` : '?'}${inviteTokenFromUrl.current ? `invite=${encodeURIComponent(inviteTokenFromUrl.current)}&` : ''}${pendingSharedContestId ? 'auth=signin' : ''}` : undefined,
      data: { nickname: requestedNickname, full_name: registration.full_name.trim(), phone: registration.phone.trim(), department: registration.department.trim(), level: registration.level.trim(), college: registration.college.trim(), school: registration.school.trim(), bio: registration.bio.trim(), rc_invite_token: inviteTokenFromUrl.current || null }
    }});
    if (error) {
      setStatus(`Account creation failed: ${error.message}`);
      setStatusType('error');
      return;
    }
    setStatus(inviteTokenFromUrl.current
      ? 'Account created. Confirm your email, then sign in. Your inviter connection will be completed automatically.'
      : 'Registration submitted. Confirm your email, then sign in.');
    setAuthMode('signin');
  }
  async function startPremiumPayment() {
    if (!supabase || !userId) { setStatus('Sign in before purchasing Premium.'); return; }
    setPremiumBusy(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error('Your sign-in session expired. Sign in again.');
      const response = await fetch('/api/premium/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({}),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.authorizationUrl) throw new Error(result.error || 'Could not start Premium payment.');
      window.location.assign(result.authorizationUrl);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not start Premium payment.');
      setPremiumBusy(false);
    }
  }

  useEffect(() => {
    if (!supabase || !userId || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('premium') !== 'payment') return;
    const reference = params.get('reference') || params.get('trxref');
    if (!reference) {
      setStatus('Payment return received, but no payment reference was provided.');
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        if (!token) throw new Error('Sign in again to verify your payment.');
        const response = await fetch('/api/premium/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ reference }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) throw new Error(result.error || 'Payment verification failed.');
        if (cancelled) return;
        setStatus('Payment verified! Your Premium membership is active.');
        await loadProfile(userId);
      } catch (error) {
        if (!cancelled) setStatus(error instanceof Error ? error.message : 'Payment verification failed. If you paid, contact support.');
      } finally {
        if (!cancelled) {
          const url = new URL(window.location.href);
          url.searchParams.delete('premium');
          url.searchParams.delete('reference');
          url.searchParams.delete('trxref');
          window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [supabase, userId, loadProfile]);

  async function signOut() {
    if (userId) clearDeviceCacheForUser(userId);
    chatMessageCache.current = {};
    if (supabase) await supabase.auth.signOut();
    setConversationList([]); setChatMessages([]);
    setStatus('Signed out.'); setTab('Messages'); setSelectedConversation(null);
  }
  async function saveProfile(e?: FormEvent) {
    e?.preventDefault();
    if (!supabase || !userId) { setStatus('Sign in before creating a profile.'); return; }
    const clean = profileForm.nickname.trim().replace(/^@/, '');
    if (!clean) { setStatus('Choose a nickname first.'); return; }
    const { data: nicknameAvailable, error: nicknameCheckError } = await supabase.rpc('rc_nickname_available', { requested_nickname: clean });
    if (nicknameCheckError) { setStatus(`Could not verify nickname: ${nicknameCheckError.message}`); return; }
    if (nicknameAvailable === false) { setStatus('Nickname already taken. Choose another nickname.'); setStatusType('error'); return; }
    const isPremium = profiles.find(p => p.id === userId)?.premium_status === 'active';
    const { error } = await supabase.from('profiles').upsert({ id: userId, nickname: clean, level: profileForm.level || null, college: profileForm.college || null, school: profileForm.school || null, department: profileForm.department || null, bio: profileForm.bio || null, avatar_url: profileForm.avatar_url || null, premium_title: isPremium ? (profileForm.premium_title.trim().slice(0, 40) || null) : null, disable_chat_animation: isPremium ? profileForm.disable_chat_animation : false });
    if (error) { setStatus(error.message); return; }
    const { error: privateError } = await supabase.from('private_profiles').upsert({ user_id: userId, full_name: profileForm.full_name || null, phone: profileForm.phone || null });
    if (privateError) { setStatus(`Public profile saved, but private details could not be saved: ${privateError.message}`); return; }
    setProfileExists(true); setNickname(clean); setShowProfile(false); setEditingProfile(false);
    setStatus('Profile saved.');
    await loadProfile(userId);
  }
  async function sendRequest(recipient: string) {
    if (!supabase || !userId || recipient === userId) return;
    const { error } = await supabase.from('message_requests').insert({ sender_id: userId, recipient_id: recipient });
    if (error) { setStatus(error.message); return; }
    setSentRequestRecipientIds(old => old.includes(recipient) ? old : [...old, recipient]);
    setStatus('Message request sent. You can chat after it is accepted.');
  }
  async function uploadGroupAvatar(file?: File) {
    if (!file || !supabase || !userId) return;
    if (!file.type.startsWith('image/')) { setStatus('Choose an image file for the group avatar.'); return; }
    if (file.size > 5 * 1024 * 1024) { setStatus('Group avatar images must be 5 MB or smaller.'); return; }
    setGroupAvatarUploading(true);
    const optimizedFile = await compressUploadImage(file, 1200, 0.82);
    const ext = optimizedFile.type === 'image/webp' ? 'webp' : (optimizedFile.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg');
    const path = `groups/${userId}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('avatars').upload(path, optimizedFile, { upsert: true, contentType: optimizedFile.type || file.type });
    if (error) { setGroupAvatarUploading(false); setStatus(`Group avatar upload failed: ${error.message}`); return; }
    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    setGroupAvatarUrl(data.publicUrl); setGroupAvatarUploading(false); setStatus('Group avatar uploaded. Create the group to save it.');
  }

  async function changeExistingGroupAvatar(group: CommunityGroup, file?: File) {
    if (!file || !supabase || !userId) return;
    if (group.created_by !== userId && !isAdmin) { setStatus('Only the group creator or an admin can change this image.'); return; }
    if (!file.type.startsWith('image/')) { setStatus('Choose an image file.'); return; }
    if (file.size > 5 * 1024 * 1024) { setStatus('Image must be 5 MB or smaller.'); return; }
    setStatus('Uploading group image...');
    const optimizedFile = await compressUploadImage(file, 1200, 0.82);
    const ext = optimizedFile.type === 'image/webp' ? 'webp' : (optimizedFile.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg');
    const path = `groups/${userId}/${group.id}-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('avatars').upload(path, optimizedFile, { upsert: true, contentType: optimizedFile.type || file.type });
    if (uploadError) { setStatus(`Upload failed: ${uploadError.message}`); return; }
    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    const { error } = await supabase.from('groups').update({ avatar_url: data.publicUrl }).eq('id', group.id);
    if (error) { setStatus(`Could not save image: ${error.message}`); return; }
    setGroups(old => old.map(g => g.id === group.id ? { ...g, avatar_url: data.publicUrl } : g));
    setStatus('Group image updated!');
  }


  function openGroupSettings(group: CommunityGroup) {
    setSettingsGroup(group);
    setGroupSchoolSearch('');
    setGroupSettingsForm({
      member_limit: group.member_limit ? String(group.member_limit) : 'unlimited',
      allowed_levels: group.allowed_levels ?? [],
      allowed_schools: group.allowed_schools ?? [],
      members_can_message: group.members_can_message !== false,
      description: group.description || '',
      join_closed: group.join_closed === true
    });
  }

  async function saveGroupSettings(e: FormEvent) {
    e.preventDefault();
    const group = settingsGroup;
    if (!group || !supabase || (group.created_by !== userId && !isAdmin)) return;
    const memberLimit = groupSettingsForm.member_limit === 'unlimited' ? null : Number(groupSettingsForm.member_limit);
    const settings = {
      member_limit: memberLimit,
      allowed_levels: groupSettingsForm.allowed_levels,
      allowed_schools: groupSettingsForm.allowed_schools,
      members_can_message: groupSettingsForm.members_can_message,
      description: groupSettingsForm.description.trim(),
      join_closed: groupSettingsForm.join_closed
    };
    const { error } = await supabase.from('groups').update(settings).eq('id', group.id);
    if (error) {
      setStatus(`Could not save group settings: ${error.message}. If these columns are missing, run the supplied SQL migration first.`);
      return;
    }
    setGroups(old => old.map(g => g.id === group.id ? { ...g, ...settings } : g));
    setSettingsGroup(null);
    setStatus('Group settings saved. New join restrictions are enforced by the database migration.');
  }

  async function openGroupInfo(group: CommunityGroup) {
    if (!supabase) return;
    setGroupInfoGroup(group);
    setGroupParticipantsLoading(true);
    const { data: memberRows, error: memberError } = await supabase
      .from('group_members')
      .select('user_id,role')
      .eq('group_id', group.id);
    if (memberError) {
      setGroupParticipants([]);
      setGroupParticipantsLoading(false);
      setStatus(`Could not load group participants: ${memberError.message}`);
      return;
    }
    const ids = (memberRows || []).map((row: any) => row.user_id).filter(Boolean);
    const { data: profileRows, error: profileError } = ids.length
      ? await supabase.from('profiles').select('id,nickname,avatar_url,premium_status').in('id', ids)
      : { data: [], error: null };
    if (profileError) setStatus(`Participant profiles could not be loaded: ${profileError.message}`);
    const byId = new Map((profileRows || []).map((profile: any) => [profile.id, profile]));
    setGroupParticipants((memberRows || []).map((row: any) => {
      const profile: any = byId.get(row.user_id) || {};
      return { user_id: row.user_id, role: row.role || 'member', nickname: profile.nickname || 'Member', avatar_url: profile.avatar_url || null, premium_status: profile.premium_status || 'inactive' };
    }).sort((a: any,b: any) => Number(b.role === 'admin') - Number(a.role === 'admin') || a.nickname.localeCompare(b.nickname)));
    setGroupParticipantsLoading(false);
  }

  async function manageGroupParticipant(group: CommunityGroup, participant: {user_id:string;nickname:string;role:string}, action: 'admin'|'remove') {
    if (!supabase || (group.created_by !== userId && !groupParticipants.some(p => p.user_id === userId && p.role === 'admin') && !isAdmin)) return;
    if (participant.user_id === group.created_by && action === 'remove') {
      setStatus('The group creator cannot be removed.');
      return;
    }
    const { error } = action === 'admin'
      ? await supabase.rpc('rc_group_set_admin', { p_group_id: group.id, p_user_id: participant.user_id, p_make_admin: participant.role !== 'admin' })
      : await supabase.rpc('rc_group_remove_member', { p_group_id: group.id, p_user_id: participant.user_id });
    if (error) {
      setStatus(`Could not ${action === 'admin' ? 'change group admin role' : 'remove participant'}: ${error.message}`);
      return;
    }
    setStatus(action === 'admin' ? `${participant.role === 'admin' ? 'Admin role removed from' : 'Promoted to admin:'} @${participant.nickname}` : `Removed @${participant.nickname} from the group.`);
    if (action === 'remove' && participant.user_id === userId) {
      setJoinedGroupIds(old => old.filter(id => id !== group.id));
      if (group.conversation_id) setConversationList(old => old.filter(c => c.id !== group.conversation_id));
      setGroupInfoGroup(null);
      return;
    }
    await openGroupInfo(group);
  }

  async function createGroup(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !userId || !groupName.trim()) return;
    const { data: groupId, error } = await supabase.rpc('create_group_with_conversation', { p_name: groupName.trim(), p_description: groupDescription.trim() || null });
    if (error) { setStatus(`Could not create group: ${error.message}. Run the feature bundle SQL migration first.`); return; }
    if (groupAvatarUrl) { const { error: avatarError } = await supabase.from('groups').update({ avatar_url: groupAvatarUrl }).eq('id', groupId); if (avatarError) { setStatus(`Group created, but avatar could not be saved: ${avatarError.message}`); } }
    const { data } = await supabase.from('groups').select('id,name,description,join_closed,conversation_id,avatar_url,created_by,member_limit,allowed_levels,allowed_schools,members_can_message').eq('id', groupId).single();
    if (data) setGroups(old => [data as CommunityGroup, ...old]);
    setGroupName(''); setGroupDescription(''); setGroupAvatarUrl(''); setShowGroup(false); if (!groupAvatarUrl) setStatus('Group and group chat created.');
    await loadConversations();
  }
  const loadUnreadCounts = useCallback(async () => {
    if (!supabase || !userId) { setUnreadCounts({}); return; }
    const { data, error } = await supabase.rpc('get_unread_message_counts');
    if (error) { console.error('Unread counts could not be loaded:', error.message); return; }
    const counts: Record<string, number> = {};
    for (const row of data ?? []) counts[row.conversation_id] = Number(row.unread_count) || 0;
    setUnreadCounts(counts);
  }, [supabase, userId]);

  const markConversationRead = useCallback(async (conversationId: string) => {
    if (!supabase || !userId) return;
    const { error } = await supabase.rpc('mark_conversation_read', { p_conversation_id: conversationId });
    if (error) { console.error('Could not mark conversation read:', error.message); return; }
    setUnreadCounts(old => ({ ...old, [conversationId]: 0 }));
  }, [supabase, userId]);

  
  const markMessagesDelivered = useCallback(async (conversationId: string) => {
    if (!supabase || !userId || document.visibilityState !== 'visible') return;

    const { data: incomingMessages, error: messagesError } = await supabase
      .from('messages')
      .select('id')
      .eq('conversation_id', conversationId)
      .neq('sender_id', userId)
      .is('deleted_at', null)
      .limit(200);

    if (messagesError) {
      console.error('Could not load incoming messages for delivery:', messagesError.message);
      return;
    }

    if (!incomingMessages?.length) return;

    const receipts = incomingMessages.map(message => ({
      message_id: message.id,
      user_id: userId
    }));

    const { error: deliveryError } = await supabase
      .from('message_deliveries')
      .upsert(receipts, { onConflict: 'message_id,user_id', ignoreDuplicates: true });

    if (deliveryError) {
      console.error('Could not mark messages delivered:', deliveryError.message);
    }
  }, [supabase, userId]);
  
  const loadConversations = useCallback(async () => {
    if (!supabase || !userId) { setConversationList([]); setIsAdmin(false); return; }
    const loadVersion = ++conversationLoadVersionRef.current;
    const cacheKey = `rc-device-cache-v2:${userId}:conversations`;
    const savedConversations = readDeviceCache<Conversation[]>(cacheKey);
    if (savedConversations) setConversationList(savedConversations);
    
    const [{ data: memberships, error: memberError }, { data: hiddenRows, error: hiddenError }] = await Promise.all([
      supabase.from('conversation_members').select('conversation_id').eq('user_id', userId),
      supabase.from('hidden_conversations').select('conversation_id').eq('user_id', userId)
    ]);
    if (memberError) {
      setStatus(savedConversations ? 'Showing saved conversations. Connect to the internet to refresh.' : `Could not load conversations: ${memberError.message}`);
      return;
    }
    if (hiddenError) {
      setStatus(savedConversations ? 'Showing saved conversations. Connect to the internet to refresh.' : `Could not load hidden conversations: ${hiddenError.message}`);
      return;
    }

    const hiddenIds = new Set(
      (hiddenRows ?? []).map((row: { conversation_id: string }) => row.conversation_id)
    );

        const ids = [...new Set((memberships ?? []).map((m: { conversation_id: string }) => m.conversation_id))]
      .filter(id => !hiddenIds.has(id));
    if (!ids.length) { setConversationList([]); writeDeviceCache(cacheKey, []); return; }
    // Fetch conversation metadata and participants together to avoid serial network waits.
    const [{ data: convs, error: convError }, { data: allMembers, error: membersError }] = await Promise.all([
      supabase.from('conversations').select('id,title,kind').in('id', ids),
      supabase.from('conversation_members').select('conversation_id,user_id').in('conversation_id', ids)
    ]);
    if (convError) { setStatus(savedConversations ? 'Showing saved conversations. Connect to the internet to refresh.' : `Could not load conversations: ${convError.message}`); return; }
    if (membersError) { setStatus(savedConversations ? 'Showing saved conversations. Connect to the internet to refresh.' : `Could not load conversation members: ${membersError.message}`); return; }
    const privateOtherIds = [...new Set((allMembers ?? [])
      .filter((m: { conversation_id: string; user_id: string }) => m.user_id !== userId)
      .map((m: { conversation_id: string; user_id: string }) => m.user_id))];
    let nicknameById = new Map<string, string>();
    let avatarById = new Map<string, string | null>();
    const [profileResult, messageResult] = await Promise.all([
      privateOtherIds.length
        ? supabase.from('profiles').select('id,nickname,avatar_url').in('id', privateOtherIds)
        : Promise.resolve({ data: [], error: null } as any),
      supabase.from('messages').select('id,conversation_id,created_at,body,sender_id').in('conversation_id', ids).is('deleted_at', null).order('created_at', { ascending: false }).limit(500)
    ]);
    if (profileResult.error) setStatus(`Chats loaded, but some participant names could not be read: ${profileResult.error.message}`);
    nicknameById = new Map((profileResult.data ?? []).map((p: { id: string; nickname: string }) => [p.id, p.nickname]));
    avatarById = new Map((profileResult.data ?? []).map((p: { id: string; avatar_url: string | null }) => [p.id, p.avatar_url]));
    const recentMessages = messageResult.data;
    const latestByConversation = new Map<string, { id: string; created_at: string; body: string; sender_id: string }>();
    for (const message of recentMessages ?? []) if (!latestByConversation.has(message.conversation_id)) latestByConversation.set(message.conversation_id, message);
    const latestMine = [...latestByConversation.values()].filter(m => m.sender_id === userId).map(m => m.id);
    let readIds = new Set<string>();
    let deliveredIds = new Set<string>();
    if (latestMine.length) {
      const [{ data: reads }, { data: deliveries }] = await Promise.all([
        supabase.from('message_reads').select('message_id,user_id').in('message_id', latestMine).neq('user_id', userId),
        supabase.from('message_deliveries').select('message_id,user_id').in('message_id', latestMine).neq('user_id', userId)
      ]);
      readIds = new Set((reads ?? []).map((r: {message_id:string}) => r.message_id));
      deliveredIds = new Set((deliveries ?? []).map((r: {message_id:string}) => r.message_id));
    }
    const mapped: Conversation[] = (convs ?? []).map((c: { id: string; title: string | null; kind: string }) => {
      const other = (allMembers ?? []).find((m: { conversation_id: string; user_id: string }) => m.conversation_id === c.id && m.user_id !== userId);
      const isGroup = c.kind === 'group';
      return {
        id: c.id,
        title: isGroup ? (c.title || 'Group chat') : (nicknameById.get(other?.user_id ?? '') ? `@${nicknameById.get(other?.user_id ?? '')}` : (c.title && !['Private chat', 'Private conversation'].includes(c.title) ? c.title : 'Private chat')),
        kind: isGroup ? ('group' as const) : ('person' as const),
        otherUserId: other?.user_id,
        avatarUrl: isGroup ? (groups.find(g => g.conversation_id === c.id)?.avatar_url ?? null) : avatarById.get(other?.user_id ?? '') ?? null,
        lastMessageAt: latestByConversation.get(c.id)?.created_at ?? null,
        lastMessagePreview: (latestByConversation.get(c.id)?.body || '').replace(/^\[\[RC_REPLY\]\][\s\S]*?\n/, '').replace(/\s+/g, ' ').trim().slice(0, 42),
        lastMessageSenderId: latestByConversation.get(c.id)?.sender_id ?? null,
        lastMessageRead: latestByConversation.get(c.id)?.sender_id === userId && readIds.has(latestByConversation.get(c.id)?.id || ''),
        lastMessageDelivered: latestByConversation.get(c.id)?.sender_id === userId && deliveredIds.has(latestByConversation.get(c.id)?.id || '')
      };
    }).sort((a, b) => (b.lastMessageAt ? Date.parse(b.lastMessageAt) : 0) - (a.lastMessageAt ? Date.parse(a.lastMessageAt) : 0));
    if (loadVersion !== conversationLoadVersionRef.current) return;
    setConversationList(mapped);
    writeDeviceCache(cacheKey, mapped);
    setSelectedConversation(current => current ? (mapped.find(c => c.id === current.id) ?? current) : null);
  }, [supabase, userId, groups]);

  const refreshMyReferralCount = useCallback(async () => {
    if (!supabase || !userId) { setMyReferralCount(0); return; }
    const { data, error } = await supabase.rpc('rc_my_invite_count');
    if (error) {
      console.warn('Referral count could not be loaded:', error.message);
      return;
    }
    setMyReferralCount(Number(data) || 0);
  }, [supabase, userId]);

  useEffect(() => {
    if (!supabase || !userId) { setMyReferralCount(0); return; }
    void refreshMyReferralCount();
  }, [supabase, userId, refreshMyReferralCount]);

  // Retry invite attribution/chat creation after an invitee confirms email and signs in.
  // This is a recovery path if the auth.users trigger could not create the chat
  // during signup; it does not interfere with ordinary accounts.
  useEffect(() => {
    if (!supabase || !userId) return;
    let cancelled = false;
    const completeInvite = async () => {
      const { data, error } = await supabase.rpc('rc_complete_my_invite_connection');
      if (cancelled) return;
      if (error) {
        console.warn('Invite connection recovery could not run:', error.message);
      } else if (data === true) {
        await loadConversations();
      }
      // Refresh attribution independently from conversation creation. A referral
      // remains counted even if a chat needs a later repair.
      await refreshMyReferralCount();
      if (!cancelled) await loadConversations();
    };
    void completeInvite();
    return () => { cancelled = true; };
  }, [supabase, userId, loadConversations, refreshMyReferralCount]);

  function decodeChatMessage(message: ChatMessage): ChatMessage {
    const prefix = '[[RC_REPLY]]';
    if (!message.body.startsWith(prefix)) return message;
    const newline = message.body.indexOf('\n');
    if (newline < 0) return message;
    try {
      const reply_to = JSON.parse(message.body.slice(prefix.length, newline));
      return { ...message, body: message.body.slice(newline + 1), reply_to };
    } catch { return message; }
  }

  
  const loadChatMessages = useCallback(async (conversationId: string, forceRefresh = false) => {
    if (!supabase || !userId) return;

    // Render cached messages immediately, then refresh them from Supabase in the background.
    const cacheKey = `rc-device-cache-v2:${userId}:messages:${conversationId}`;
    const requestSequence = (chatFetchSequenceRef.current[conversationId] || 0) + 1;
    chatFetchSequenceRef.current[conversationId] = requestSequence;
    const cachedMessages = chatMessageCache.current[conversationId] || readDeviceCache<ChatMessage[]>(cacheKey);
    let queuedForConversation: ChatMessage[] = [];
    try {
      const queued = JSON.parse(localStorage.getItem(`rc-offline-message-queue:${userId}`) || '[]') as QueuedTextMessage[];
      queuedForConversation = queued.filter(item => item.conversationId === conversationId).map(item => ({ id: item.localId, conversation_id: item.conversationId, sender_id: item.senderId, body: item.body, created_at: item.createdAt, sender_nickname: item.nickname, sender_avatar_url: item.avatarUrl, local_pending: true }));
    } catch { /* Ignore malformed local queue data. */ }
    const initialCached = [...(cachedMessages || []).filter(m => !queuedForConversation.some(q => q.id === m.id)), ...queuedForConversation].sort((a,b) => Date.parse(a.created_at) - Date.parse(b.created_at));
    chatMessagesCacheConversationIdRef.current = conversationId;
    chatMessageCache.current[conversationId] = initialCached;
    setChatMessages(initialCached);

    // Only a non-empty cached snapshot can short-circuit the initial fetch.
    // An empty array may have been written while switching conversations and
    // must never hide messages that still exist on the server.
    if (!forceRefresh && cachedMessages?.length && isDeviceCacheFresh(cacheKey)) return;

    const { data, error } = await supabase.from('messages')
      .select('id,conversation_id,sender_id,body,created_at,message_type,media_path')
      .eq('conversation_id', conversationId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      setStatus(cachedMessages ? 'Showing saved messages. Connect to the internet to refresh.' : `Could not load messages: ${error.message}`);
      return;
    }

    const rows = ((data ?? []) as ChatMessage[]).map(decodeChatMessage).reverse();

    const messageIds = rows.map(m => m.id);

    const senderIds = [...new Set(rows.map(m => m.sender_id))];
    const [readResult, deliveryResult, senderResult] = await Promise.all([
      messageIds.length
        ? supabase.from('message_reads').select('message_id,user_id').in('message_id', messageIds)
        : Promise.resolve({ data: [], error: null }),
      messageIds.length
        ? supabase.from('message_deliveries').select('message_id,user_id').in('message_id', messageIds)
        : Promise.resolve({ data: [], error: null }),
      senderIds.length
        ? supabase.from('profiles').select('id,nickname,avatar_url').in('id', senderIds)
        : Promise.resolve({ data: [], error: null })
    ]);
    const { data: readReceipts, error: readReceiptsError } = readResult;
    const { data: deliveryReceipts, error: deliveryReceiptsError } = deliveryResult;
    const { data: senders, error: senderError } = senderResult;
    if (readReceiptsError) console.error('Could not load read receipts:', readReceiptsError.message);
    if (deliveryReceiptsError) console.error('Could not load delivery receipts:', deliveryReceiptsError.message);
    if (senderError) console.error('Could not load sender profiles:', senderError.message);

    const readersByMessage: Record<string, string[]> = {};
    for (const receipt of readReceipts ?? []) {
      const existing = readersByMessage[receipt.message_id] ?? [];
      if (!existing.includes(receipt.user_id)) {
        readersByMessage[receipt.message_id] = [...existing, receipt.user_id];
      }
    }

    const deliveryByMessage: Record<string, string[]> = {};
    for (const receipt of deliveryReceipts ?? []) {
      const existing = deliveryByMessage[receipt.message_id] ?? [];
      if (!existing.includes(receipt.user_id)) {
        deliveryByMessage[receipt.message_id] = [...existing, receipt.user_id];
      }
    }


    const senderMap = new Map<string, { id: string; nickname: string | null; avatar_url: string | null }>(
      ((senders ?? []) as Array<{ id: string; nickname: string | null; avatar_url: string | null }>).map(p => [p.id, p] as [string, { id: string; nickname: string | null; avatar_url: string | null }])
    );

    const mappedMessages = rows.map(m => ({
      ...m,
      sender_nickname: senderMap.get(m.sender_id)?.nickname
        || (m.sender_id === userId ? 'You' : 'Member'),
      sender_avatar_url: senderMap.get(m.sender_id)?.avatar_url || null,
      read_by: readersByMessage[m.id] || [],
      delivered_by: deliveryByMessage[m.id] || []
    }));
    if (chatMessagesCacheConversationIdRef.current !== conversationId || chatFetchSequenceRef.current[conversationId] !== requestSequence) return;
    // Merge the server snapshot with the local snapshot instead of replacing it.
    // This protects messages received while the request was in flight and keeps
    // older cached history when the server query is limited to the newest 200.
    const cachedById = new Map<string, ChatMessage>();
    for (const message of (chatMessageCache.current[conversationId] || cachedMessages || [])) cachedById.set(message.id, message);
    for (const message of mappedMessages) cachedById.set(message.id, { ...cachedById.get(message.id), ...message });
    const mergedMessages = [...cachedById.values()].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
    chatMessageCache.current[conversationId] = mergedMessages;
    writeDeviceCache(cacheKey, mergedMessages);
    setChatMessages(current => {
      const currentById = new Map<string, ChatMessage>();
      for (const message of current) currentById.set(message.id, message);
      for (const message of mergedMessages) currentById.set(message.id, { ...currentById.get(message.id), ...message });
      const next = [...currentById.values()].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
      chatMessageCache.current[conversationId] = next;
      writeDeviceCache(cacheKey, next);
      return next;
    });
  }, [supabase, userId]);

  useEffect(() => {
    const conversationId = chatMessagesCacheConversationIdRef.current;
    if (!userId || !conversationId) return;
    chatMessageCache.current[conversationId] = chatMessages;
    writeDeviceCache(`rc-device-cache-v2:${userId}:messages:${conversationId}`, chatMessages);
  }, [chatMessages, userId]);

  // Refresh the expiry clock so already-open chats also hide media at the 24-hour mark.
  useEffect(() => {
    const updateClock = () => {
      setChatMediaNow(Date.now());
      void purgeExpiredChatMediaCache();
    };
    updateClock();
    const timer = window.setInterval(updateClock, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Private chat media is stored as a Storage path in message metadata. Reuse
  // a local IndexedDB Blob when available; otherwise fetch it once from Storage.
  // Both local and server copies expire at the original 24-hour message boundary.
  useEffect(() => {
    if (!supabase || !userId || !chatMessages.length) return;
    let cancelled = false;
    void purgeExpiredChatMediaCache();
    const pending = chatMessages.filter(message =>
      (message.message_type === 'image' || message.message_type === 'video') &&
      !!message.media_path &&
      Number.isFinite(Date.parse(message.created_at)) &&
      Date.now() < Date.parse(message.created_at) + 24 * 60 * 60 * 1000 &&
      !chatMediaUrls[message.id] &&
      !chatMediaErrors[message.id]
    );
    if (!pending.length) return () => { cancelled = true; };
    void Promise.all(pending.map(async message => {
      const expiresAt = Date.parse(message.created_at) + 24 * 60 * 60 * 1000;
      const cacheId = `${userId}:${message.media_path}`;
      try {
        const cachedBlob = await getCachedChatMedia(cacheId, expiresAt);
        if (cancelled) return { id: message.id, url: '', error: '' };
        if (cachedBlob) return { id: message.id, url: URL.createObjectURL(cachedBlob), error: '' };
        const { data, error } = await supabase.storage.from('rc-chat-media').createSignedUrl(message.media_path!, Math.max(60, Math.ceil((expiresAt - Date.now()) / 1000)));
        if (error || !data?.signedUrl) return { id: message.id, url: '', error: error?.message || 'Media is unavailable' };
        try {
          const response = await fetch(data.signedUrl);
          if (!response.ok) return { id: message.id, url: data.signedUrl, error: '' };
          const contentLength = Number(response.headers.get('content-length') || 0);
          if (contentLength > CHAT_MEDIA_CACHE_MAX_BYTES) return { id: message.id, url: data.signedUrl, error: '' };
          const blob = await response.blob();
          if (cancelled) return { id: message.id, url: '', error: '' };
          if (blob.size <= CHAT_MEDIA_CACHE_MAX_BYTES && expiresAt > Date.now()) await putCachedChatMedia(cacheId, blob, expiresAt);
          return { id: message.id, url: URL.createObjectURL(blob), error: '' };
        } catch {
          return { id: message.id, url: data.signedUrl, error: '' };
        }
      } catch (error) {
        return { id: message.id, url: '', error: error instanceof Error ? error.message : 'Media is unavailable' };
      }
    })).then(results => {
      if (cancelled) { results.forEach(result => { if (result.url.startsWith('blob:')) URL.revokeObjectURL(result.url); }); return; }
      setChatMediaUrls(old => {
        const next = { ...old };
        results.forEach(result => { if (result.url) next[result.id] = result.url; });
        return next;
      });
      setChatMediaErrors(old => {
        const next = { ...old };
        results.forEach(result => { if (result.error) next[result.id] = result.error; });
        return next;
      });
    });
    return () => { cancelled = true; };
  }, [chatMessages, chatMediaUrls, chatMediaErrors, supabase, userId]);

async function playVoiceNote(message: ChatMessage) {
  if (!supabase || !message.media_path) {
    setStatus('Voice note is unavailable.');
    return;
  }

  const existingUrl = voiceUrls[message.id];

  if (existingUrl) {
    setVoiceUrls(old => {
      const next = { ...old };
      delete next[message.id];
      return next;
    });
    return;
  }

  const { data, error } = await supabase.storage
    .from('rc-voice-notes')
    .createSignedUrl(message.media_path, 3600);

  if (error || !data?.signedUrl) {
    setStatus('Could not open voice note. Please try again.');
    return;
  }

  setVoiceUrls(old => ({
    ...old,
    [message.id]: data.signedUrl
  }));
}

  
  async function startVoiceRecording() {
    if (
      !supabase ||
      !userId ||
      !selectedConversation ||
      voiceBusy ||
      isRecordingVoice ||
      voicePreviewUrl
    ) return;

    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setStatus('Voice recording is not supported by this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceStreamRef.current = stream;
      voiceChunksRef.current = [];

      const mimeType = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus'
      ].find(type => MediaRecorder.isTypeSupported(type));

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      voiceRecorderRef.current = recorder;

      recorder.ondataavailable = event => {
        if (event.data.size > 0) {
          voiceChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(voiceChunksRef.current, {
          type: recorder.mimeType || 'audio/webm'
        });

        voiceStreamRef.current?.getTracks().forEach(track => track.stop());
        voiceStreamRef.current = null;
        setIsRecordingVoice(false);
        setVoiceBusy(false);

        if (audioBlob.size === 0) {
          setStatus('No voice audio was recorded. Please try again.');
          return;
        }

        if (audioBlob.size > 15 * 1024 * 1024) {
          setStatus('Voice note is too large. Please record a shorter note.');
          return;
        }

        const previewUrl = URL.createObjectURL(audioBlob);

        setVoicePreviewBlob(audioBlob);
        setVoicePreviewUrl(previewUrl);
        setVoicePreviewDuration(0);
        setStatus('Listen to your voice note before sending.');
      };

      recorder.start();
      setIsRecordingVoice(true);
      setStatus('Recording voice note… Tap Stop when finished.');
    } catch (error) {
      voiceStreamRef.current?.getTracks().forEach(track => track.stop());
      voiceStreamRef.current = null;
      setStatus(
        `Microphone unavailable: ${
          error instanceof Error ? error.message : 'Permission denied'
        }`
      );
    }
  }

  function stopVoiceRecording() {
    const recorder = voiceRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') return;

    setIsRecordingVoice(false);
    setVoiceBusy(true);
    recorder.stop();
  }

  
  function cancelVoicePreview() {
    if (voicePreviewUrl) {
      URL.revokeObjectURL(voicePreviewUrl);
    }

    setVoicePreviewUrl(null);
    setVoicePreviewBlob(null);
    setVoicePreviewDuration(0);
    setStatus('Voice note discarded.');
  }

  async function sendVoicePreview() {
    if (
      !supabase ||
      !userId ||
      !selectedConversation ||
      !voicePreviewBlob ||
      voiceBusy
    ) return;

    const conversationId = selectedConversation.id;
    const audioBlob = voicePreviewBlob;

    if (audioBlob.size === 0) {
      setStatus('No voice audio was recorded.');
      return;
    }

    setVoiceBusy(true);

    const fileExtension = audioBlob.type.includes('mp4')
      ? 'm4a'
      : audioBlob.type.includes('ogg')
        ? 'ogg'
        : 'webm';

    const filePath =
      `${conversationId}/${userId}/${crypto.randomUUID()}.${fileExtension}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('rc-voice-notes')
        .upload(filePath, audioBlob, {
          contentType: audioBlob.type,
          upsert: false
        });

      if (uploadError) {
        setStatus(`Voice upload failed: ${uploadError.message}`);
        return;
      }

      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: userId,
          body: '🎤 Voice note',
          message_type: 'voice',
          media_path: filePath
        })
        .select(
          'id,conversation_id,sender_id,body,created_at,message_type,media_path'
        )
        .single();

      if (error) {
        await supabase.storage
          .from('rc-voice-notes')
          .remove([filePath]);

        setStatus(`Voice message failed: ${error.message}`);
        return;
      }

      const { data: sender } = await supabase
        .from('profiles')
        .select('nickname,avatar_url')
        .eq('id', userId)
        .maybeSingle();

      setChatMessages(old => [
        ...old,
        {
          ...(data as ChatMessage),
          sender_nickname: sender?.nickname || 'You',
          sender_avatar_url: sender?.avatar_url || null,
          read_by: [],
          delivered_by: []
        }
      ]);

      setConversationList(old =>
        old.map(c =>
          c.id === conversationId
            ? {
                ...c,
                lastMessageAt: data.created_at,
                lastMessagePreview: '🎤 Voice note'
              }
            : c
        ).sort((a, b) =>
          (b.lastMessageAt ? Date.parse(b.lastMessageAt) : 0) -
          (a.lastMessageAt ? Date.parse(a.lastMessageAt) : 0)
        )
      );

      if (voicePreviewUrl) {
        URL.revokeObjectURL(voicePreviewUrl);
      }

      setVoicePreviewUrl(null);
      setVoicePreviewBlob(null);
      setVoicePreviewDuration(0);
      setStatus('Voice note sent.');
    } catch (error) {
      setStatus(
        `Voice note failed: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    } finally {
      setVoiceBusy(false);
    }
  }
  
  
  async function sendChatMedia(file: File) {
    if (!supabase || !userId || !selectedConversation || mediaUploadBusy) return;
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    if (!isImage && !isVideo) {
      setStatus('Choose an image or video file.');
      return;
    }
    const maxBytes = isImage ? 15 * 1024 * 1024 : 50 * 1024 * 1024;
    if (file.size > maxBytes) {
      setStatus(isImage ? 'Images must be 15 MB or smaller.' : 'Videos must be 50 MB or smaller.');
      return;
    }
    const conversation = selectedConversation;
    if (conversation.kind === 'person' && conversation.otherUserId) {
      const { data: blockRows, error: blockError } = await supabase
        .from('user_blocks').select('blocker_id,blocked_id')
        .or(`and(blocker_id.eq.${userId},blocked_id.eq.${conversation.otherUserId}),and(blocker_id.eq.${conversation.otherUserId},blocked_id.eq.${userId})`);
      if (blockError) { setStatus('Could not verify block status. Media not sent.'); return; }
      if (blockRows?.length) {
        const youBlocked = blockRows.some(row => row.blocker_id === userId && row.blocked_id === conversation.otherUserId);
        const theyBlocked = blockRows.some(row => row.blocker_id === conversation.otherUserId && row.blocked_id === userId);
        setConversationBlockStatus(youBlocked && theyBlocked ? 'both' : youBlocked ? 'you' : 'them');
        return;
      }
    }

    setMediaUploadBusy(true);
    const originalExtension = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase().replace(/[^a-z0-9]/g, '') : '';
    const fallbackExtension = isImage ? (file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg') : (file.type === 'video/webm' ? 'webm' : file.type === 'video/quicktime' ? 'mov' : 'mp4');
    const filePath = `${conversation.id}/${userId}/${crypto.randomUUID()}.${originalExtension || fallbackExtension}`;
    try {
      const { error: uploadError } = await supabase.storage.from('rc-chat-media').upload(filePath, file, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false
      });
      if (uploadError) {
        setStatus(`Media upload failed: ${uploadError.message}`);
        return;
      }
      const mediaType = isImage ? 'image' : 'video';
      const body = isImage ? '📷 Photo' : '🎥 Video';
      const { data, error } = await supabase.from('messages').insert({
        conversation_id: conversation.id,
        sender_id: userId,
        body,
        message_type: mediaType,
        media_path: filePath
      }).select('id,conversation_id,sender_id,body,created_at,message_type,media_path').single();
      if (error) {
        await supabase.storage.from('rc-chat-media').remove([filePath]);
        setStatus(`Media message failed: ${error.message}`);
        return;
      }
      const { data: sender } = await supabase.from('profiles').select('nickname,avatar_url').eq('id', userId).maybeSingle();
      const newMessage = {
        ...(data as ChatMessage),
        sender_nickname: sender?.nickname || 'You',
        sender_avatar_url: sender?.avatar_url || null,
        read_by: [],
        delivered_by: []
      };
      setChatMessages(old => [...old, newMessage]);
      setConversationList(old => old.map(c => c.id === conversation.id ? {
        ...c,
        lastMessageAt: newMessage.created_at,
        lastMessagePreview: body,
        lastMessageSenderId: userId
      } : c).sort((a,b) => (b.lastMessageAt ? Date.parse(b.lastMessageAt) : 0) - (a.lastMessageAt ? Date.parse(a.lastMessageAt) : 0)));
      setStatus(isImage ? 'Photo sent. It will be available for 24 hours.' : 'Video sent. It will be available for 24 hours.');
    } catch (error) {
      setStatus(`Media upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setMediaUploadBusy(false);
    }
  }

  async function sendDraft() {
    const body = draftMessage.trim();
    if (!supabase || !userId || !selectedConversation || (!body && !marketplacePendingListing) || sendingMessage || sendDraftLockRef.current) return;
    const listingTag = marketplacePendingListing;
    const chatPreview = listingTag ? `🛍️ Listing: ${listingTag.title || 'Marketplace item'}` : body;
    sendDraftLockRef.current = true;
    setSendingMessage(true);
    let keepSendLockUntilNextDraft = false;
    try {
    const conversation = selectedConversation;
    const messageBody = listingTag ? `[[RC_MARKET_LISTING]]${JSON.stringify(listingTag)}\n${body}` : body;
    const storedBody = replyTo ? `[[RC_REPLY]]${JSON.stringify({ sender_id: replyTo.sender_id, sender_nickname: replyTo.sender_nickname || (replyTo.sender_id === userId ? 'You' : 'Member'), body: replyTo.body.slice(0, 500) })}\n${messageBody}` : messageBody;
    const localId = `local-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
    const optimistic: ChatMessage = { id: localId, conversation_id: conversation.id, sender_id: userId, body: storedBody, created_at: new Date().toISOString(), sender_nickname: profileForm.nickname || nickname || 'You', sender_avatar_url: profileForm.avatar_url || profiles.find(p => p.id === userId)?.avatar_url || null, local_pending: true };

    if (!navigator.onLine) {
      setChatMessages(old => [...old, optimistic]);
      setOfflineMessageQueue(old => [...old, { localId, conversationId: conversation.id, senderId: userId, body: storedBody, createdAt: optimistic.created_at, nickname: optimistic.sender_nickname || 'You', avatarUrl: optimistic.sender_avatar_url || null }]);
      setConversationList(old => old.map(c => c.id === conversation.id ? { ...c, lastMessageAt: optimistic.created_at, lastMessagePreview: chatPreview } : c));
      setDraftMessage(''); setMarketplacePendingListing(null); setReplyTo(null); setShowEmojiPicker(false);
      keepSendLockUntilNextDraft = true;
      setSendingMessage(false);
      return;
    }

    if (conversation.kind === 'person' && conversation.otherUserId) {
      const { data: blockRows, error: blockError } = await supabase.from('user_blocks').select('blocker_id,blocked_id').or(`and(blocker_id.eq.${userId},blocked_id.eq.${conversation.otherUserId}),and(blocker_id.eq.${conversation.otherUserId},blocked_id.eq.${userId})`);
      if (blockError) { setStatus('Could not verify block status. Message not sent.'); return; }
      if (blockRows && blockRows.length > 0) {
        const youBlocked = blockRows.some(row => row.blocker_id === userId && row.blocked_id === conversation.otherUserId);
        const theyBlocked = blockRows.some(row => row.blocker_id === conversation.otherUserId && row.blocked_id === userId);
        setConversationBlockStatus(youBlocked && theyBlocked ? 'both' : youBlocked ? 'you' : 'them'); return;
      }
    }
    setChatMessages(old => [...old, optimistic]);
    const { data, error } = await supabase.from('messages').insert({ conversation_id: conversation.id, sender_id: userId, body: storedBody }).select('id,conversation_id,sender_id,body,created_at').single();
    if (error) {
      const networkFailure = !navigator.onLine || /failed to fetch|network|timeout|connection|load failed/i.test(error.message || '');
      if (networkFailure) {
        setOfflineMessageQueue(old => [...old, { localId, conversationId: conversation.id, senderId: userId, body: storedBody, createdAt: optimistic.created_at, nickname: optimistic.sender_nickname || 'You', avatarUrl: optimistic.sender_avatar_url || null }]);
        setChatMessages(old => old.map(m => m.id === localId ? optimistic : m));
        setDraftMessage(''); setMarketplacePendingListing(null); setReplyTo(null); setShowEmojiPicker(false);
      } else {
        setChatMessages(old => old.filter(m => m.id !== localId));
        setStatus(`Message not sent: ${error.message}`);
      }
      return;
    }
    const saved = { ...decodeChatMessage(data as ChatMessage), sender_nickname: optimistic.sender_nickname, sender_avatar_url: optimistic.sender_avatar_url };
    setChatMessages(old => old.map(m => m.id === localId ? saved : m));
    setConversationList(old => old.map(c => c.id === conversation.id ? { ...c, lastMessageAt: saved.created_at, lastMessagePreview: chatPreview } : c).sort((a,b) => (b.lastMessageAt ? Date.parse(b.lastMessageAt) : 0) - (a.lastMessageAt ? Date.parse(a.lastMessageAt) : 0)));
    setDraftMessage(''); setMarketplacePendingListing(null); setReplyTo(null); setShowEmojiPicker(false);
    } catch (error) {
      setStatus(`Message could not be sent: ${error instanceof Error ? error.message : 'Please try again.'}`);
    } finally {
      if (!keepSendLockUntilNextDraft) sendDraftLockRef.current = false;
      setSendingMessage(false);
    }
  }

  async function saveEditedMessage() {
    const body = editMessageText.trim();

    if (!supabase || !userId || !editingMessage || !body || savingEdit) return;
    if (editingMessage.sender_id !== userId) return;

    setSavingEdit(true);

    const { data, error } = await supabase
      .from('messages')
      .update({
        body,
        edited_at: new Date().toISOString()
      })
      .eq('id', editingMessage.id)
      .eq('sender_id', userId)
      .select('id,body,edited_at')
      .single();

    setSavingEdit(false);

    if (error) {
      setStatus(`Message edit failed: ${error.message}`);
      return;
    }

    setChatMessages(old =>
      old.map(message =>
        message.id === editingMessage.id
          ? { ...message, body: data.body }
          : message
      )
    );

    setEditingMessage(null);
    setEditMessageText('');
    setStatus('Message updated.');
  }

  
  async function deleteOwnMessage(message: ChatMessage) {
    if (!supabase || !userId || message.sender_id !== userId) return;

    const confirmed = window.confirm('Delete this message? This removes it for everyone in the conversation.');
    if (!confirmed) return;

    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', message.id)
      .eq('sender_id', userId);

    if (error) {
      setStatus(`Message deletion failed: ${error.message}`);
      return;
    }

    setChatMessages(old => old.filter(item => item.id !== message.id));

    if (editingMessage?.id === message.id) {
      setEditingMessage(null);
      setEditMessageText('');
    }

    setStatus('Message deleted.');
  }

  
  async function hideConversation(conversationId: string) {
    if (!supabase || !userId) return;

    const confirmed = window.confirm(
      'Hide this conversation from your Messages list?'
    );
    if (!confirmed) return;

    const { error } = await supabase
      .from('hidden_conversations')
      .upsert(
        {
          user_id: userId,
          conversation_id: conversationId
        },
        { onConflict: 'user_id,conversation_id' }
      );

    if (error) {
      setStatus(`Could not hide conversation: ${error.message}`);
      return;
    }

    setConversationList(current =>
      current.filter(convo => convo.id !== conversationId)
    );

    if (selectedConversation?.id === conversationId) {
      setSelectedConversation(null);
    }

    setStatus('Conversation hidden from your list.');
  }

  
  async function leaveGroup(groupId: string, groupName: string) {
    if (!supabase || !userId) return;

    const confirmed = window.confirm(
      `Leave "${groupName}"? You can rejoin later if the group allows it.`
    );
    if (!confirmed) return;

    const { error } = await supabase
      .from('group_members')
      .delete()
      .eq('group_id', groupId)
      .eq('user_id', userId);

    if (error) {
      setStatus(`Could not leave group: ${error.message}`);
      return;
    }

    const group = groups.find(item => item.id === groupId);
    setJoinedGroupIds(current => current.filter(id => id !== groupId));

    if (group?.conversation_id) {
      // Remove the user's conversation membership as well, so the group chat no longer
      // appears in their inbox or delivers new conversation messages to this account.
      const { error: conversationMemberError } = await supabase
        .from('conversation_members')
        .delete()
        .eq('conversation_id', group.conversation_id)
        .eq('user_id', userId);
      setConversationList(current => current.filter(item => item.id !== group.conversation_id));
      if (selectedConversation?.id === group.conversation_id) setSelectedConversation(null);
      if (conversationMemberError) {
        setStatus(`You left the group, but could not fully disconnect its chat: ${conversationMemberError.message}`);
        return;
      }
    }

    setStatus(`You left "${groupName}".`);
  }
  

  async function blockUser(otherUserId: string, nickname: string) {
    if (!supabase || !userId || !otherUserId || otherUserId === userId) return;

    const confirmed = window.confirm(
      `Block @${nickname}? They will not be able to message you.`
    );
    if (!confirmed) return;

    const { error } = await supabase
      .from('user_blocks')
      .upsert(
        {
          blocker_id: userId,
          blocked_id: otherUserId
        },
        { onConflict: 'blocker_id,blocked_id' }
      );

    if (error) {
      setStatus(`Could not block user: ${error.message}`);
      return;
    }

    setConversationBlockStatus('you');
    setShowEmojiPicker(false);
    setStatus(`@${nickname} blocked.`);
            }
  
  // Jump directly to the latest message without an animated scroll. This is used
  // when opening a conversation, when a new message arrives, and by the latest button.
  const scrollChatToLatest = useCallback(() => {
    const el = chatMessagesRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    setShowScrollToLatest(false);
  }, []);

  const lastAutoScrolledMessageId = useRef<string | null>(null);
  const lastAutoScrolledConversationId = useRef<string | null>(null);
  useEffect(() => {
    if (!selectedConversation || chatMessages.length === 0) {
      setShowScrollToLatest(false);
      lastAutoScrolledConversationId.current = selectedConversation?.id ?? null;
      lastAutoScrolledMessageId.current = null;
      return;
    }
    const latest = chatMessages[chatMessages.length - 1];
    const enteredConversation = lastAutoScrolledConversationId.current !== selectedConversation.id;
    const newMessageArrived = latest?.id !== lastAutoScrolledMessageId.current;
    lastAutoScrolledConversationId.current = selectedConversation.id;
    lastAutoScrolledMessageId.current = latest?.id ?? null;
    if (!enteredConversation && !newMessageArrived) return;
    // Position the chat at the bottom immediately on entry and whenever a new
    // message is added, without the previous animated scroll-down effect.
    const frame = window.requestAnimationFrame(() => scrollChatToLatest());
    return () => window.cancelAnimationFrame(frame);
  }, [chatMessages, selectedConversation?.id, scrollChatToLatest]);

  function handleChatScroll() {
    const el = chatMessagesRef.current;
    if (!el) return;
    setShowScrollToLatest(el.scrollHeight - el.scrollTop - el.clientHeight > 100);
  }

  useEffect(() => { if (userId) { void loadConversations(); void loadUnreadCounts(); } }, [userId, loadConversations, loadUnreadCounts]);
 
  useEffect(() => {
    if (!supabase) return;

    let cancelled = false;

    const pendingMessages = chatMessages.filter(
      message =>
        message.message_type === 'voice' &&
        !!message.media_path &&
        !voiceUrls[message.id]
    );

    if (pendingMessages.length === 0) return;

    async function loadVoiceNoteUrls() {
      const loaded: Record<string, string> = {};

      for (const message of pendingMessages) {
        if (!message.media_path) continue;

        const { data, error } = await supabase!.storage
          .from('rc-voice-notes')
          .createSignedUrl(message.media_path, 3600);

        if (!error && data?.signedUrl) {
          loaded[message.id] = data.signedUrl;
        }
      }

      if (cancelled || Object.keys(loaded).length === 0) return;

      setVoiceUrls(previous => ({
        ...loaded,
        ...previous
      }));
    }

    void loadVoiceNoteUrls();

    return () => {
      cancelled = true;
    };
  }, [chatMessages, supabase, voiceUrls]);
  
  useEffect(() => {
    if (!supabase || !userId) return;
    const channel = supabase.channel(`unread-refresh-${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
        const msg = payload.new as ChatMessage;
        if (msg.sender_id === userId) return;
        if (selectedConversation?.id === msg.conversation_id && document.visibilityState === 'visible') {
          void markConversationRead(msg.conversation_id);
        } else {
          void loadUnreadCounts();
        }
      }).subscribe();
    const onFocus = () => { void loadUnreadCounts(); };
    window.addEventListener('focus', onFocus);
    return () => { window.removeEventListener('focus', onFocus); void supabase.removeChannel(channel); };
  }, [supabase, userId, selectedConversation?.id, loadUnreadCounts, markConversationRead]);

  useEffect(() => {
    let active = true;
    const checkConversationBlock = async () => {
      setConversationBlockStatus(null);
      if (!supabase || !userId || selectedConversation?.kind !== 'person' || !selectedConversation.otherUserId) return;
      const otherUserId = selectedConversation.otherUserId;
      const { data, error } = await supabase
        .from('user_blocks')
        .select('blocker_id,blocked_id')
        .or(`and(blocker_id.eq.${userId},blocked_id.eq.${otherUserId}),and(blocker_id.eq.${otherUserId},blocked_id.eq.${userId})`);
      if (!active) return;
      if (error) {
        console.warn('Could not check conversation block status:', error.message);
        return;
      }
      const rows = data || [];
      const youBlocked = rows.some(row => row.blocker_id === userId && row.blocked_id === otherUserId);
      const theyBlocked = rows.some(row => row.blocker_id === otherUserId && row.blocked_id === userId);
      setConversationBlockStatus(youBlocked && theyBlocked ? 'both' : youBlocked ? 'you' : theyBlocked ? 'them' : null);
    };
    void checkConversationBlock();
    return () => { active = false; };
  }, [supabase, userId, selectedConversation?.id, selectedConversation?.kind, selectedConversation?.otherUserId]);

  useEffect(() => {
    let active = true;
    const readPermission = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          const permission = await LocalNotifications.checkPermissions();
          if (active) { setNotificationPermission(permission.display === 'granted' ? 'granted' : 'default'); setNotificationPermissionChecked(true); }
        } catch (error) {
          console.warn('Could not check Android notification permission:', error);
          if (active) setNotificationPermissionChecked(true);
        }
      } else if (typeof window !== 'undefined' && 'Notification' in window && active) {
        setNotificationPermission(Notification.permission);
        setNotificationPermissionChecked(true);
      } else if (active) {
        setNotificationPermissionChecked(true);
      }
    };
    void readPermission();
    const onResume = () => { void readPermission(); };
    document.addEventListener('visibilitychange', onResume);
    return () => { active = false; document.removeEventListener('visibilitychange', onResume); };
  }, []);

  const scheduleNativeNotification = useCallback(async (title: string, body: string, tag: string) => {
    if (!Capacitor.isNativePlatform()) return;
    try {
      const permission = await LocalNotifications.checkPermissions();
      if (permission.display !== 'granted') return;
      const id = Math.floor(Date.now() % 2147483000);
      await LocalNotifications.schedule({ notifications: [{
        id,
        title,
        body,
        schedule: { at: new Date(Date.now() + 350) },
        extra: { tag },
      }] });
    } catch (error) {
      console.warn('Could not schedule local notification:', error);
    }
  }, []);

  // Register this Android installation with Firebase Cloud Messaging. The FCM
  // token is saved against the signed-in account through the authenticated API.
  useEffect(() => {
    if (!Capacitor.isNativePlatform() || !supabase || !userId) return;
    let cancelled = false;
    const listeners: Array<{ remove: () => Promise<void> }> = [];
    void (async () => {
      try {
        listeners.push(await PushNotifications.addListener('registration', async tokenResult => {
          if (cancelled) return;
          try {
            const { data: sessionData } = await supabase.auth.getSession();
            const accessToken = sessionData.session?.access_token;
            if (!accessToken) throw new Error('Sign-in session expired.');
            const response = await fetch('/api/push/register-fcm', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
              body: JSON.stringify({ token: tokenResult.value }),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(result.error || 'Could not save the Android device token.');
            if (!cancelled) setPushSubscriptionReady(true);
          } catch (error) {
            console.error('Could not save FCM device token:', error);
            if (!cancelled) setStatus(`Android push token could not be saved: ${error instanceof Error ? error.message : 'Unknown error'}`);
          }
        }));
        listeners.push(await PushNotifications.addListener('registrationError', error => {
          console.error('FCM registration error:', error);
          if (!cancelled) setStatus('Firebase could not register this Android device. Check the Firebase Android configuration and try again.');
        }));
        listeners.push(await PushNotifications.addListener('pushNotificationReceived', notification => {
          // Android displays notification payloads automatically while backgrounded.
          // When foregrounded, surface them locally so the user still gets an alert.
          const title = notification.title || 'MR RICH CONNECT';
          const body = notification.body || 'You have a new update.';
          const conversationId = String(notification.data?.conversation_id || '');
          if (conversationId && selectedConversationIdRef.current === conversationId) return;
          void scheduleNativeNotification(title, body, String(notification.data?.tag || `fcm-${Date.now()}`));
        }));
        listeners.push(await PushNotifications.addListener('pushNotificationActionPerformed', action => {
          const requestedTab = String(action.notification.data?.tab || 'Messages');
          const allowedTabs = ['Messages', 'Requests', 'Feed'];
          const targetTab = allowedTabs.includes(requestedTab) ? requestedTab : 'Messages';
          window.location.assign(`${window.location.origin}/?tab=${encodeURIComponent(targetTab)}`);
        }));

        await PushNotifications.createChannel({
          id: 'mr-rich-connect',
          name: 'MR RICH CONNECT',
          description: 'Messages, message requests and campus feed updates',
          importance: 5,
          visibility: 1,
          sound: 'default',
          vibration: true,
        });
        const permission = await PushNotifications.checkPermissions();
        if (!cancelled && permission.receive === 'granted') {
          setNotificationPermission('granted');
          await PushNotifications.register();
        }
      } catch (error) {
        console.warn('Could not initialize native FCM listeners:', error);
      }
    })();
    return () => {
      cancelled = true;
      listeners.forEach(listener => { void listener.remove(); });
    };
  }, [supabase, userId, scheduleNativeNotification]);

  async function enableMessageNotifications() {
    if (Capacitor.isNativePlatform()) {
      try {
        const permission = await PushNotifications.requestPermissions();
        if (permission.receive !== 'granted') {
          setNotificationPermission('default');
          setStatus('Notification permission was not granted. You can enable notifications in Android Settings.');
          return;
        }
        setNotificationPermission('granted');
        setNotificationPromptDismissed(false);
        await PushNotifications.register();
        setStatus('Android push registration started. Your device will be linked to your account when Firebase returns its registration token.');
        return;
      } catch (error) {
        setStatus(`Could not enable Android push notifications: ${error instanceof Error ? error.message : 'Unknown error'}`);
        return;
      }
    }
    if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      setStatus('This browser does not support web push notifications. Try installing/opening the site in a supported browser.'); return;
    }
    if (!supabase || !userId) { setStatus('Sign in before enabling message notifications.'); return; }
    const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidPublicKey) { setStatus('Push notifications need NEXT_PUBLIC_VAPID_PUBLIC_KEY configured in Render first.'); return; }
    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission !== 'granted') { setStatus('Notifications are blocked. Allow notifications in your browser or phone settings.'); return; }
      const registration = await navigator.serviceWorker.register('/sw.js');
      const ready = await navigator.serviceWorker.ready;
      const toUint8 = (value: string) => {
        const padding = '='.repeat((4 - value.length % 4) % 4);
        const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/');
        const raw = window.atob(base64);
        return Uint8Array.from(raw, c => c.charCodeAt(0));
      };
      let subscription = await ready.pushManager.getSubscription();
      if (!subscription) subscription = await ready.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toUint8(vapidPublicKey) });
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) { setStatus('Your sign-in session expired. Sign in again and retry.'); return; }
      const response = await fetch('/api/push/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ subscription: subscription.toJSON() })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not save this device subscription.');
      setPushSubscriptionReady(true);
      setStatus('Push notifications enabled on this device. New messages and campus feed posts can now arrive in the background once the Supabase push webhooks are configured.');
    } catch (error) {
      setStatus(`Could not enable push notifications: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Re-attach an existing browser subscription to the signed-in account. This
  // also repairs subscriptions created before the server-side push webhook was added.
  useEffect(() => {
    if (!supabase || !userId || Capacitor.isNativePlatform() || typeof window === 'undefined' ||
        !('Notification' in window) || Notification.permission !== 'granted' ||
        !('serviceWorker' in navigator) || !('PushManager' in window)) return;
    let cancelled = false;
    void (async () => {
      try {
        const ready = await navigator.serviceWorker.ready;
        const subscription = await ready.pushManager.getSubscription();
        if (!subscription || cancelled) return;
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        if (!token || cancelled) return;
        const response = await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ subscription: subscription.toJSON() })
        });
        if (response.ok && !cancelled) setPushSubscriptionReady(true);
      } catch (error) {
        console.warn('Could not refresh the existing push subscription:', error);
      }
    })();
    return () => { cancelled = true; };
  }, [supabase, userId]);

  // Subscribe across conversations so the list updates even when a different chat is open.
  useEffect(() => {
    if (!supabase || !userId) return;
    const channel = supabase.channel(`all-user-messages-${userId}`).on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, payload => {
      if (payload.eventType === 'DELETE') return;
      const incoming = payload.new as ChatMessage;
      conversationLoadVersionRef.current += 1;
      const previewText = (incoming.body || '').replace(/^\[\[RC_REPLY\]\][\s\S]*?\n/, '').replace(/\s+/g, ' ').trim().slice(0, 42);
      setConversationList(current => {
        const updated = current.map(c => c.id === incoming.conversation_id
          ? { ...c, lastMessageAt: incoming.created_at, lastMessagePreview: previewText, lastMessageSenderId: incoming.sender_id, lastMessageRead: false, lastMessageDelivered: false }
          : c).sort((a,b) => (b.lastMessageAt ? Date.parse(b.lastMessageAt) : 0) - (a.lastMessageAt ? Date.parse(a.lastMessageAt) : 0));
        writeDeviceCache(`rc-device-cache-v2:${userId}:conversations`, updated);
        return updated;
      });
      if (incoming.sender_id === userId) return;
      const active = selectedConversation?.id === incoming.conversation_id;
      // Re-read the database-backed count instead of incrementing locally. This avoids
      // duplicate counts when more than one realtime listener receives the same message.
      if (!active) void loadUnreadCounts();
      // The selected-conversation channel handles active message insertion; avoid a second full history fetch.

    }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [supabase, userId, selectedConversation?.id, loadChatMessages, loadUnreadCounts]);

  // Notify the recipient when a new message request arrives while the app is backgrounded.
  useEffect(() => {
    if (!supabase || !userId) return;
    const channel = supabase.channel(`rc-message-requests-notifications-${userId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'message_requests', filter: `recipient_id=eq.${userId}`
      }, payload => {
        const request = payload.new as { id?: string; sender_id?: string; recipient_id?: string };
        if (!request?.sender_id || request.recipient_id !== userId) return;
        void loadIncomingRequests();
      }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [supabase, userId, loadIncomingRequests]);

  useEffect(() => {
    if (!supabase || !userId || !selectedConversation) {
      // Invalidate the active cache target before clearing UI state. Otherwise
      // the persistence effect can save this empty UI state over the last chat.
      chatMessagesCacheConversationIdRef.current = null;
      setChatMessages([]);
      return;
    }

    const cachedMessages = chatMessageCache.current[selectedConversation.id];
    if (cachedMessages) setChatMessages(cachedMessages);
    else setChatMessages([]);
    void loadChatMessages(selectedConversation.id);
    if (document.visibilityState === 'visible') {
      void markMessagesDelivered(selectedConversation.id);
      void markConversationRead(selectedConversation.id);
    }

    const refreshVisibleReceipts = async () => {
      const current = chatMessageCache.current[selectedConversation.id] || [];
      const ids = current.map(message => message.id);
      if (!ids.length) return;
      const [{ data: reads }, { data: deliveries }] = await Promise.all([
        supabase.from('message_reads').select('message_id,user_id').in('message_id', ids),
        supabase.from('message_deliveries').select('message_id,user_id').in('message_id', ids)
      ]);
      const readMap: Record<string, string[]> = {};
      const deliveryMap: Record<string, string[]> = {};
      for (const row of reads ?? []) (readMap[row.message_id] ||= []).push(row.user_id);
      for (const row of deliveries ?? []) (deliveryMap[row.message_id] ||= []).push(row.user_id);
      setChatMessages(previous => previous.map(message => ({
        ...message,
        read_by: readMap[message.id] || [],
        delivered_by: deliveryMap[message.id] || []
      })));
    };
    const scheduleReceiptRefresh = () => {
      if (chatReceiptRefreshTimerRef.current) window.clearTimeout(chatReceiptRefreshTimerRef.current);
      chatReceiptRefreshTimerRef.current = window.setTimeout(() => {
        chatReceiptRefreshTimerRef.current = null;
        void refreshVisibleReceipts();
      }, 250);
    };

    const channel = supabase.channel(`messages-${selectedConversation.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `conversation_id=eq.${selectedConversation.id}` }, payload => {
        const activeConversationId = selectedConversation.id;
        const activeCacheKey = `rc-device-cache-v2:${userId}:messages:${activeConversationId}`;
        if (payload.eventType === 'DELETE') {
          const removedId = (payload.old as { id?: string }).id;
          if (removedId) setChatMessages(old => {
            const next = old.filter(message => message.id !== removedId);
            chatMessageCache.current[activeConversationId] = next;
            writeDeviceCache(activeCacheKey, next);
            return next;
          });
          return;
        }
        const incoming = payload.new as ChatMessage & { deleted_at?: string | null };
        if (payload.eventType === 'UPDATE') {
          setChatMessages(old => {
            const next = incoming.deleted_at
              ? old.filter(message => message.id !== incoming.id)
              : old.map(message => message.id === incoming.id ? { ...message, ...decodeChatMessage(incoming) } : message);
            chatMessageCache.current[activeConversationId] = next;
            writeDeviceCache(activeCacheKey, next);
            return next;
          });
          return;
        }
        // Insert immediately; do not wait for a profile lookup before displaying it.
        const baseMessage = { ...decodeChatMessage(incoming), sender_nickname: incoming.sender_id === userId ? 'You' : 'Member', sender_avatar_url: null } as ChatMessage;
        setChatMessages(old => {
          const next = old.some(message => message.id === baseMessage.id)
            ? old.map(message => message.id === baseMessage.id ? { ...message, ...baseMessage } : message)
            : [...old, baseMessage];
          next.sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
          chatMessageCache.current[activeConversationId] = next;
          writeDeviceCache(activeCacheKey, next);
          return next;
        });
        void supabase.from('profiles').select('nickname,avatar_url').eq('id', incoming.sender_id).maybeSingle().then(({ data: sender }) => {
          setChatMessages(old => {
            const next = old.map(message => message.id === incoming.id
              ? { ...message, sender_nickname: sender?.nickname || (incoming.sender_id === userId ? 'You' : 'Member'), sender_avatar_url: sender?.avatar_url || null }
              : message);
            chatMessageCache.current[activeConversationId] = next;
            writeDeviceCache(activeCacheKey, next);
            return next;
          });
        });
        if (incoming.sender_id !== userId && document.visibilityState === 'visible') {
          void markMessagesDelivered(activeConversationId);
          void markConversationRead(activeConversationId);
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_reads' }, scheduleReceiptRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_deliveries' }, scheduleReceiptRefresh)
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          // Catch messages created between the initial history query and channel readiness.
          void loadChatMessages(selectedConversation.id, true);
        }
      });

    // Recover from missed Realtime events when the browser throttles or suspends a tab.
    const refreshActiveChat = () => {
      if (document.visibilityState !== 'visible') return;
      void loadChatMessages(selectedConversation.id, true);
      void markMessagesDelivered(selectedConversation.id);
      void markConversationRead(selectedConversation.id);
      void loadUnreadCounts();
    };
    const refreshVisibleChat = () => {
      if (document.visibilityState !== 'visible') return;
      void loadChatMessages(selectedConversation.id, true);
      void markMessagesDelivered(selectedConversation.id);
      void markConversationRead(selectedConversation.id);
      void loadUnreadCounts();
    };
    window.addEventListener('focus', refreshActiveChat);
    document.addEventListener('visibilitychange', refreshActiveChat);
    const refreshInterval = window.setInterval(refreshVisibleChat, 30000);

    return () => {
      window.removeEventListener('focus', refreshActiveChat);
      document.removeEventListener('visibilitychange', refreshActiveChat);
      window.clearInterval(refreshInterval);
      if (chatReceiptRefreshTimerRef.current) {
        window.clearTimeout(chatReceiptRefreshTimerRef.current);
        chatReceiptRefreshTimerRef.current = null;
      }
      void supabase.removeChannel(channel);
    };
  
  }, [supabase, userId, selectedConversation?.id, loadChatMessages, markConversationRead, markMessagesDelivered, loadUnreadCounts]);

  function closeConversationWithMotion() {
    if (!selectedConversation || chatExiting) return;
    setChatExiting(true);
    window.setTimeout(() => {
      setSelectedConversation(null);
      setChatExiting(false);
      setReplyTo(null);
      setChatSearchOpen(false);
      setChatSearchQuery('');
    }, 125);
  }

  function handlePageTouchStart(e: TouchEvent<HTMLElement>) {
    const target = e.target as HTMLElement;
    const inConversationList = Boolean(target.closest('.rc-inbox-scroll, .rc-inbox-space'));
    // Allow swipes to begin anywhere over the conversation list, including on a row;
    // normal taps still open that conversation because navigation only happens after a clear horizontal drag.
    if (target.closest('input, textarea, select, [contenteditable="true"], .rc-message-row, .rc-bottom-nav, .rc-modal, .rc-modal-backdrop') ||
        (target.closest('button') && !inConversationList && !target.closest('.rc-group-row') && !target.closest('.rc-group-row-wrap') && !(tab === 'Feed' && target.closest('.rc-campus-feed-row')))) {
      pageSwipeStart.current = null;
      return;
    }
    const touch = e.changedTouches[0];
    if (!touch) return;
    const inChat = Boolean(selectedConversation && target.closest('.rc-chat-panel'));
    pageSwipeStart.current = { x: touch.clientX, y: touch.clientY, kind: inChat ? 'chat' : 'page' };
    if (!inChat && pageSwipeStageRef.current) {
      pageSwipeStageRef.current.style.transition = 'none';
    }
    setPageSwipeAnimating(false);
  }

  
  function handlePageTouchMove(e: TouchEvent<HTMLElement>) {
    const start = pageSwipeStart.current;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.15) return;

    // Prevent movement beyond the first and last navigation pages.
    if (start.kind === 'page') {
      const currentIndex = NAV_ITEMS.findIndex(item => item.name === tab);
      const swipePageCount = 5;
      if (currentIndex < 0 || currentIndex >= swipePageCount) return;
      const atFirstPage = currentIndex <= 0;
      const atLastPage = currentIndex >= swipePageCount - 1;

      if ((atFirstPage && dx > 0) || (atLastPage && dx < 0)) {
        setPageSwipeOffset(0);
        return;
      }
    }

    const limit = Math.max(180, window.innerWidth * 0.82);
    const offset = Math.max(-limit, Math.min(limit, dx));
    // Move the compositor layer directly. Avoid React state updates on every
    // touchmove, which otherwise re-render the entire large page component.
    const currentIndex = NAV_ITEMS.findIndex(item => item.name === tab);
    if (start.kind === 'page' && currentIndex >= 0 && currentIndex < 5 && pageSwipeStageRef.current) {
      const base = -(Math.max(0, currentIndex) * (100 / NAV_ITEMS.length));
      pageSwipeStageRef.current.style.transform = `translate3d(calc(${base}% + ${offset}px),0,0)`;
    } else {
      setPageSwipeOffset(offset);
    }
  }

  function handlePageTouchEnd(e: TouchEvent<HTMLElement>) {
    const start = pageSwipeStart.current;
    pageSwipeStart.current = null;
    const touch = e.changedTouches[0];

    if (!start || !touch) {
      setPageSwipeOffset(0);
      return;
    }

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const horizontal =
      Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.12;

    if (!horizontal) {
      setPageSwipeOffset(0);
      return;
    }

    // Preserve the existing chat swipe-back behavior.
    if (start.kind === 'chat' && dx > 0) {
      setPageSwipeAnimating(true);
      setPageSwipeOffset(Math.max(window.innerWidth, dx + 60));

      window.setTimeout(() => {
        closeConversationWithMotion();
        setPageSwipeOffset(0);
        setPageSwipeAnimating(false);
      }, 75);

      return;
    }

    const currentIndex = NAV_ITEMS.findIndex(item => item.name === tab);
    if (currentIndex < 0 || currentIndex >= 5) { setPageSwipeOffset(0); setPageSwipeAnimating(false); return; }
    const nextIndex = dx < 0 ? currentIndex + 1 : currentIndex - 1;

    // Requests and Premium are opened only by their dedicated buttons.
    if (nextIndex < 0 || nextIndex >= 5) {
      setPageSwipeOffset(0);
      setPageSwipeAnimating(false);
      return;
    }

    // Commit the destination immediately. The compositor animates only the
    // swipe track from its current drag position to the destination; no timeout
    // delays the tab state update and no second transform reset can cause flicker.
    const stage = pageSwipeStageRef.current;
    if (stage) {
      stage.style.transition = '';
      stage.style.transform = '';
    }
    setPageSwipeOffset(0);
    setPageSwipeAnimating(true);
    setTab(NAV_ITEMS[nextIndex].name);
    setShowProfile(false);
    setShowGroup(false);
    setShowEmojiPicker(false);
  }


  function openProfileEditor() {
    if (!userId) { setStatus('Sign in to create your profile.'); return; }
    setEditingProfile(profileExists);
    setShowProfile(true);
  }

  const currentNav = NAV_ITEMS.find(n => n.name === tab);
  const configured = !!supabase;
  const discoverProfiles = profiles.filter(p => {
    if (p.id === userId) return false;
    const query = discoverQuery.trim().toLocaleLowerCase();
    if (sentRequestRecipientIds.includes(p.id)) return false;
    // Keep existing connections visible in Discover, including in the Online filter.
    const searchableText = [p.nickname, p.school, p.college, p.department, p.level, p.bio]
      .filter(Boolean).join(' ').toLocaleLowerCase();
    if (query && !searchableText.includes(query)) return false;
    if (discoverFilter === 'online' && !onlineUserIds.includes(p.id)) return false;
    if (discoverFilter === 'school') {
      const mySchool = profileForm.school.trim().toLocaleLowerCase();
      if (!mySchool || (p.school || '').trim().toLocaleLowerCase() !== mySchool) return false;
    }
    return true;
  }).sort((a, b) => Number(b.premium_status === 'active') - Number(a.premium_status === 'active'));
  const marketplaceDiscoverResults = discoverQuery.trim() ? marketplaceListings.filter((item: any) => [item.title, item.description, item.category, item.listing_type, item.location, item.seller?.nickname].filter(Boolean).join(' ').toLocaleLowerCase().includes(discoverQuery.trim().toLocaleLowerCase())) : [];

    const rankingSeconds = (p: Profile) =>
  Math.max(0, Number(p.total_online_seconds || 0)) *
  (p.premium_status === 'active' ? 3 : 1);

  const matchTraitOptions = ['Introvert','Extrovert','Quiet','Outspoken','Gentle','Active','Calm','Energetic','Funny','Serious','Creative','Analytical','Adventurous','Homebody','Friendly','Independent','Ambitious','Easy-going','Thoughtful','Confident','Empathetic','Talkative','Good listener','Sporty','Bookish'];
  const generatedMatches = profiles.filter((person) => {
    if (person.id === userId) return false;
    if (matchFilters.level && person.level !== matchFilters.level) return false;
    if (matchFilters.department && (person.department || '').toLocaleLowerCase() !== matchFilters.department.toLocaleLowerCase()) return false;
    if (matchFilters.college && (person.college || '').toLocaleLowerCase() !== matchFilters.college.toLocaleLowerCase()) return false;
    if (matchFilters.school && (person.school || '').toLocaleLowerCase() !== matchFilters.school.toLocaleLowerCase()) return false;
    return true;
  }).map(person => {
    const about = `${person.bio || ''} ${person.department || ''}`.toLocaleLowerCase();
    const traitScore = matchTraits.reduce((score, trait) => score + (about.includes(trait.toLocaleLowerCase()) ? 1 : 0), 0);
    return { person, traitScore };
  }).sort((a,b) => b.traitScore - a.traitScore || Number(b.person.premium_status === 'active') - Number(a.person.premium_status === 'active'));

  return (
    <main
      className={`rc-shell ${tab === 'Feed' ? 'rc-feed-fullscreen' : ''} ${selectedConversation ? 'rc-chat-open' : ''}`}
      onTouchStart={handlePageTouchStart}
      onTouchMove={handlePageTouchMove}
      onTouchEnd={handlePageTouchEnd}
    >
    {userId && tab !== 'Feed' && !statusViewerOpen && !selectedConversation && !marketplaceOpen && <button type="button" className={`rc-mystery-fab${mysteryBoxCollection.length < 6 ? ' is-ready' : ' is-complete'}`} aria-label="Open MR RICH Mystery Box" onClick={() => { setMysteryBoxReveal(null); setMysteryBoxOpen(true); void loadMysteryCollection(); }}><span className="rc-mystery-fab-icon">✦</span><span>MYSTERY BOX</span></button>}
    {userId && mysteryBoxOpen && <div className="rc-mystery-backdrop" onClick={() => setMysteryBoxOpen(false)}><section className="rc-mystery-panel" role="dialog" aria-modal="true" aria-label="MR RICH Mystery Box" onClick={e => e.stopPropagation()}><button type="button" className="rc-mystery-close" aria-label="Close mystery box" onClick={() => setMysteryBoxOpen(false)}><X size={19}/></button><div className="rc-mystery-kicker">MR RICH CONNECT PRESENTS</div><h2>GET ALL LETTERS AND WIN THE PRIZE</h2><p className="rc-mystery-instruction">Open your daily box for a chance to collect a missing letter.</p><div className="rc-mystery-letters">{mysterySlotLabels.map((letter,index)=><div className={mysteryBoxCollection.includes(index+1)?'collected':''} key={`${letter}-${index}`}><span>{mysteryBoxCollection.includes(index+1)?letter:'?'}</span></div>)}</div><button type="button" className={`rc-mystery-box${mysteryBoxOpening?' is-opening':''}`} disabled={mysteryBoxBusy || mysteryBoxCollection.length>=6} onClick={() => void openMysteryBox()}><span className="rc-mystery-box-glow"/><span className="rc-mystery-box-lid"/><span className="rc-mystery-box-body">🎁</span><small>{mysteryBoxCollection.length>=6?'COLLECTION COMPLETE':mysteryBoxOpening?'OPENING…':'TAP TO OPEN'}</small></button>{mysteryBoxReveal && <div className="rc-mystery-reveal" aria-live="polite">{mysteryBoxReveal}</div>}<p className="rc-mystery-footnote">One daily collection opportunity. Your progress is saved to your account.</p></section></div>}
    {userId && questionDateKey && !selectedConversation && !marketplaceOpen && questionPopupOpen && <button type="button" className="rc-question-of-day is-notice" aria-label="Open question of the day" onClick={openDailyQuestion}><span className="rc-question-icon">?</span><span className="rc-question-copy"><strong>QUESTION OF THE DAY</strong><span>{dailyQuestion}</span></span><X size={16} onClick={e => { e.stopPropagation(); setQuestionPopupOpen(false); }}/></button>}
    {userId && questionDateKey && !marketplaceOpen && questionExpanded && <div className="rc-question-backdrop" onClick={() => setQuestionExpanded(false)}><section className="rc-question-of-day is-expanded" role="dialog" aria-modal="true" aria-label="Question of the day" onClick={e => e.stopPropagation()}><header className="rc-question-expanded-head"><span className="rc-question-icon">?</span><div className="rc-question-copy"><strong>QUESTION OF THE DAY</strong><p>{dailyQuestion}</p></div><button type="button" aria-label="Close question" onClick={() => setQuestionExpanded(false)}><X size={18}/></button></header><form className="rc-question-answer-form" onSubmit={submitDailyQuestionAnswer}><textarea value={questionAnswerDraft} onChange={e => setQuestionAnswerDraft(e.target.value)} maxLength={1200} rows={3} placeholder="Share your answer with the community…"/><button type="submit" className="rc-primary" disabled={!questionAnswerDraft.trim() || questionAnswerBusy}>{questionAnswerBusy ? 'Publishing…' : questionAnswers.some(row => row.user_id === userId) ? 'Update answer' : 'Publish answer'}</button></form><div className="rc-question-answers"><div className="rc-question-answers-title"><strong>Community answers</strong><span>{questionAnswers.length}</span></div>{questionAnswers.length ? questionAnswers.map(answer => <article className="rc-question-answer-card" key={answer.id}><div className="rc-question-answer-author">{answer.avatar_url ? <img src={answer.avatar_url} alt=""/> : <span>{(answer.nickname || 'M')[0].toUpperCase()}</span>}<strong>@{answer.nickname || 'Member'}</strong><time>{new Date(answer.created_at).toLocaleDateString()}</time></div><p>{answer.answer}</p>{questionComments.filter(comment => comment.answer_id === answer.id).map(comment => <div className="rc-question-comment" key={comment.id}><strong>@{comment.nickname || 'Member'}</strong><span>{comment.comment}</span></div>)}<div className="rc-question-comment-compose"><input value={questionCommentDrafts[answer.id] || ''} maxLength={500} onChange={e => setQuestionCommentDrafts(old => ({...old,[answer.id]:e.target.value}))} placeholder="Write a comment…"/><button type="button" aria-label="Post comment" disabled={!(questionCommentDrafts[answer.id] || '').trim() || questionCommentBusy === answer.id} onClick={() => void submitDailyQuestionComment(answer.id)}><Send size={16}/></button></div></article>) : <p className="rc-muted">Be the first to share an answer today.</p>}</div></section></div>}
    {chatMediaViewer && <div className="rc-chat-media-viewer" role="dialog" aria-modal="true" aria-label="Full-screen shared media" onClick={() => setChatMediaViewer(null)}>
      <button type="button" className="rc-chat-media-viewer-close" aria-label="Close media viewer" onClick={() => setChatMediaViewer(null)}><X size={24}/></button>
      {chatMediaViewer.type === 'image' ? <img src={chatMediaViewer.url} alt="Shared image full screen" onClick={e => e.stopPropagation()}/> : <video src={chatMediaViewer.url} controls autoPlay playsInline onClick={e => e.stopPropagation()}/>}
    </div>}
    {introAd && typeof document !== 'undefined' && createPortal(
      <div className="rc-intro-ad-overlay" role="dialog" aria-modal="true" aria-label="Sponsored campus advert">
        <div className="rc-intro-ad-progress-track" aria-hidden="true"><i key={introAd.id} className={introAdReady ? 'is-running' : ''}/></div>
        <div className="rc-intro-ad-fullscreen-media">
          {introAd.media_type === 'video'
            ? <><video src={introAd.media_path} autoPlay muted playsInline loop onLoadedData={markIntroAdReady} onError={markIntroAdReady}/>{introAd.target_url && <a className="rc-intro-ad-video-link" href={introAd.target_url} target="_blank" rel="noopener noreferrer" aria-label={`Open advert: ${introAd.title}`}/>}</>
            : introAd.target_url
              ? <a className="rc-intro-ad-fullscreen-link" href={introAd.target_url} target="_blank" rel="noopener noreferrer" aria-label={`Open advert: ${introAd.title}`}><img src={introAd.media_path} alt={introAd.title} onLoad={markIntroAdReady} onError={markIntroAdReady}/></a>
              : <img src={introAd.media_path} alt={introAd.title} onLoad={markIntroAdReady} onError={markIntroAdReady}/>}
        </div>
        <div className="rc-intro-ad-fullscreen-shade" aria-hidden="true"/>
        <div className="rc-intro-ad-fullscreen-copy">
          <div className="rc-intro-ad-label">CAMPUS SPOTLIGHT · SPONSORED</div>
          <h2>{introAd.title}</h2>
          <div className="rc-intro-ad-countdown">This advert closes automatically.</div>
        </div>
      </div>, document.body
    )}
    {status && typeof document !== 'undefined' && createPortal(
      <div className={`rc-toast rc-toast-${statusType}`} role={statusType === 'error' ? 'alert' : 'status'}>
        {status}
        <button aria-label="Dismiss notice" onClick={() => setStatus('')}><X size={14}/></button>
      </div>,
      document.body
    )}
    {isMobileWeb && !appIsInstalled && !installNudgeDismissed && !showInstallHelp && <div className="rc-install-nudge" role="region" aria-label="Install MR RICH CONNECT"><span className="rc-install-app-icon"><MessageCircle size={22}/></span><div className="rc-install-nudge-copy"><strong>Get the MR RICH CONNECT app</strong><small>Install for a faster, app-like experience.</small></div><button type="button" className="rc-install-nudge-action" onClick={() => void installApp()}>Install</button><button type="button" className="rc-install-nudge-close" aria-label="Dismiss install prompt" onClick={() => setInstallNudgeDismissed(true)}><X size={16}/></button></div>}
    {userId && notificationPermissionChecked && (notificationPermission !== 'granted' || (!Capacitor.isNativePlatform() && !pushSubscriptionReady)) && !notificationPromptDismissed && <aside className="rc-native-notification-prompt" role="region" aria-label="Enable app notifications"><span className="rc-native-notification-icon"><Bell size={20}/></span><div className="rc-native-notification-copy"><strong>Stay updated</strong><small>Get alerts for new messages and campus feed posts.</small></div><button type="button" className="rc-native-notification-enable" onClick={() => void enableMessageNotifications()}>Enable</button><button type="button" className="rc-native-notification-dismiss" aria-label="Dismiss notification prompt" onClick={() => setNotificationPromptDismissed(true)}><X size={16}/></button></aside>}
    {showInstallHelp && <div className="rc-install-backdrop" role="presentation" onClick={() => setShowInstallHelp(false)}>
      <section className="rc-install-dialog" role="dialog" aria-modal="true" aria-labelledby="rc-install-title" onClick={e => e.stopPropagation()}>
        <button type="button" className="rc-install-dialog-close" aria-label="Close" onClick={() => setShowInstallHelp(false)}><X size={18}/></button>
        <span className="rc-install-app-icon rc-install-app-icon-large"><MessageCircle size={28}/></span>
        <h2 id="rc-install-title">Install MR RICH CONNECT</h2>
        {/Android/i.test(typeof navigator !== 'undefined' ? navigator.userAgent : '') ? <><p>Your MR RICH CONNECT Android app is downloading. When the download finishes:</p><ol><li>Tap <strong>Open</strong> in Chrome's download notification, or open your Downloads folder.</li><li>Tap <strong>MR-RICH-CONNECT.apk</strong>.</li><li>Review the Android installer and tap <strong>Install</strong> to confirm.</li></ol><p className="rc-install-note">Android may ask you to allow Chrome to install apps. Only continue if you trust this APK.</p><button type="button" className="rc-install-primary" onClick={() => setShowInstallHelp(false)}>Got it</button></> : installPromptEvent ? <><p>The Android APK is for Android phones and tablets. On this device, you can install the web app instead.</p><button type="button" className="rc-install-primary" onClick={() => void installApp()}><Download size={17}/> Install web app</button></> : <><p>The downloadable APK is for Android phones and tablets. Open MR RICH CONNECT on an Android device and tap <strong>Download Android App</strong> to download it.</p><button type="button" className="rc-install-primary" onClick={() => setShowInstallHelp(false)}>Got it</button></>}
      </section>
    </div>}
    {(!userId || forceContestAuth) ? (pendingSharedContestId && activeContest && !showContestAuth && !forceContestAuth ? <>
      <header className="rc-mobile-header">
        <div className="rc-brand-type rc-brand-full"><strong>MR RICH CONNECT</strong></div>
        <>{isMobileWeb && !appIsInstalled && <button type="button" className="rc-download-app" onClick={() => void installApp()}><Download size={16}/> Download Android App</button>}<button className="rc-small-login" onClick={() => { setShowContestAuth(true); setAuthMode('signin'); }}>Sign in</button></>
      </header>
      <section className="rc-contest-screen rc-shared-public-contest">
        <div className="rc-contest-content">
          <section className="rc-contest-vote-card">
            <span className="rc-eyebrow">SHARED CONTEST</span>
            {activeContest.cover_image_path && <img className="rc-contest-view-cover" src={contestImageUrl(activeContest.cover_image_path)} alt="Contest cover"/>}
            <h2>{activeContest.question}</h2>
            <p className="rc-contest-author">Posted by @{activeContest.author_nickname}</p>
            <div className="rc-contest-vote-options">{activeContest.options.map((option,index)=><button type="button" key={option.id||index} className={`rc-contest-vote-option ${contestVotedOption===option.id?'selected':''}`} onClick={()=>setContestVotedOption(option.id||null)}>{option.image_path&&<img src={contestImageUrl(option.image_path)} alt=""/>}<span className="rc-contest-vote-option-text">{option.caption}</span></button>)}</div>
            <button type="button" className="rc-primary rc-full" disabled={!contestVotedOption || contestVoteBusy} onClick={()=>void voteContest()}>Sign in / Sign up to vote</button>
            <p className="rc-muted">Choose an answer, then sign in or create an account to submit your vote. You'll return to this contest afterwards.</p>
          </section>
          <button type="button" className="rc-contest-stats-fab" onClick={()=>void openContestStats()} aria-label="View contest statistics"><BarChart3 size={18}/> Stats</button>
          {contestStatsOpen && <div className="rc-contest-stats-backdrop" onClick={()=>setContestStatsOpen(false)}><section className="rc-contest-stats-panel" onClick={e=>e.stopPropagation()}><header><strong>Contest statistics</strong><button type="button" onClick={()=>setContestStatsOpen(false)} aria-label="Close statistics"><X size={18}/></button></header><p>{activeContest.question}</p>{contestStatsBusy ? <div className="rc-contest-stats-empty">Loading results…</div> : contestStatsResults?.length ? <div className="rc-contest-stats-bars">{activeContest.options.map((option,index)=>{const result=contestStatsResults.find(item=>item.id===option.id);const pct=Math.max(0,Math.min(100,Number(result?.percentage)||0));return <div className="rc-contest-stats-row" key={option.id||index}><div><strong>{option.caption}</strong><small>{pct.toFixed(1)}% · {result?.votes||0} votes</small></div><span><i style={{width:`${pct}%`}}/></span></div>})}</div> : <div className="rc-contest-stats-empty">No votes have been recorded yet.</div>}</section></div>}
        </div>
      </section>
    </> : <>
    <header className={`rc-mobile-header ${!userId ? 'rc-auth-header' : ''}`}>
      <div className="rc-brand-type rc-brand-full"><strong>MR RICH CONNECT</strong></div>
      <div className="rc-header-actions">
        {!userId && isMobileWeb && !appIsInstalled && <button type="button" className="rc-download-app" onClick={() => void installApp()}><Download size={16}/> Download Android App</button>}
        {userId && <span className="rc-online-pill"><i/> {onlineCount} online</span>}
        {userId ? <button className="rc-icon-btn" aria-label="Sign out" onClick={signOut}><LogOut size={19}/></button> : <button className="rc-small-login" onClick={() => document.getElementById('rc-email')?.focus()}>Login</button>}
      </div>
    </header>
    <section className="rc-auth-layout">
      <div className="rc-auth-intro"><h1>Unlimited Campus Connection</h1><p>Connect with people from your school</p><div className="rc-auth-symbol"><MessageCircle size={58}/><Wifi size={25}/></div></div>
      {inviteTokenFromUrl.current && <section className="rc-incoming-invite-card" aria-label="Invitation preview">
        <span className="rc-eyebrow">PERSONAL INVITATION</span>
        <div className="rc-incoming-invite-person">
          <span className="rc-incoming-invite-avatar">{inviterPreview?.avatar_url ? <img src={inviterPreview.avatar_url} alt="Inviter profile"/> : <UserRound size={34}/>}</span>
          <div><strong>{inviterPreviewLoading ? 'Loading invitation…' : inviterPreview?.nickname ? `@${inviterPreview.nickname.replace(/^@/, '')}` : 'MR RICH CONNECT MEMBER'}</strong><small>Connect with me on MR RICH CONNECT</small></div>
        </div>
      </section>}
      <form className="rc-auth-card" onSubmit={authMode === 'signin' ? signIn : signUp}>
        <span className="rc-eyebrow">WELCOME TO THE NETWORK</span><h2>{authMode === 'signin' ? 'Sign in' : 'Create your account'}</h2>
        <p className="rc-muted">{authMode === 'signin' ? 'Use your email and password to continue.' : 'Public profile details and private information are collected separately.'}</p>
        {authMode === 'signup' && <>
          <h3>Public profile</h3>
          <label>Nickname<input required maxLength={24} value={registration.nickname} onChange={e=>setRegistration({...registration,nickname:e.target.value})} placeholder="@yournickname"/></label>
          <label>School / institution<input value={registration.school} onChange={e=>setRegistration({...registration,school:e.target.value})} placeholder="Type to search Nigerian institutions…" autoComplete="off"/><div className="rc-school-options rc-school-search-results">{NIGERIAN_SCHOOLS.filter(s=>registration.school.trim().length>0 && s.toLocaleLowerCase().includes(registration.school.toLocaleLowerCase())).slice(0,8).map(s=><button type="button" key={s} className="rc-secondary" onClick={()=>setRegistration({...registration,school:s})}>{s}</button>)}</div></label>
          <label>College / faculty<input value={registration.college} onChange={e=>setRegistration({...registration,college:e.target.value})} placeholder="Your college or faculty"/></label>
          <label>Department<input value={registration.department} onChange={e=>setRegistration({...registration,department:e.target.value})} placeholder="Your department"/></label>
          <label>Level<select value={registration.level} onChange={e=>setRegistration({...registration,level:e.target.value})}><option value="">Select level</option>{PROFILE_LEVELS.map(level=><option key={level} value={level}>{level}</option>)}</select></label>
          <label>About me (optional)<textarea value={registration.bio} onChange={e=>setRegistration({...registration,bio:e.target.value})} placeholder="A short public introduction"/></label>
          <h3>Private information</h3>
          <label>Full name<input required value={registration.full_name} onChange={e=>setRegistration({...registration,full_name:e.target.value})} placeholder="Your real name" autoComplete="name"/></label>
          <label>Phone number (optional)<input type="tel" value={registration.phone} onChange={e=>setRegistration({...registration,phone:e.target.value})} placeholder="Private phone number" autoComplete="tel"/></label>
        </>}
        <label>Email address<input id="rc-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email"/></label>
        <label>Password<input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}/></label>
        <button className="rc-primary rc-full" type="submit">{authMode === 'signin' ? <><LogIn size={17}/> Sign in</> : 'Create account'}</button>
        <button className="rc-secondary rc-full" type="button" onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}>{authMode === 'signin' ? 'Create an account' : 'Already have an account? Sign in'}</button>
        <small className="rc-privacy"><ShieldCheck size={14}/> Full name and phone are private. Email stays in your authentication account.</small>
      </form>
    </section>
    </>) : <>
    {!selectedConversation && !statusViewerOpen && <header className="rc-mobile-header rc-global-app-header">
      <div className="rc-brand-type rc-brand-full"><strong key={brandFlashNonce} className="rc-brand-year-flash"><span className="rc-brand-original">MR RICH CONNECT</span><span className="rc-brand-new-year">2027🥳</span></strong></div>
      <div className="rc-header-actions"><span className="rc-online-pill"><i/> {onlineCount} online</span><button className="rc-icon-btn" aria-label="Sign out" onClick={signOut}><LogOut size={19}/></button></div>
    </header>}
    <div className="rc-swipe-viewport"><div ref={pageSwipeStageRef} onTransitionEnd={e => { if (e.target === e.currentTarget && e.propertyName === 'transform') setPageSwipeAnimating(false); }} className={`rc-swipe-stage ${pageSwipeAnimating ? 'is-swiping' : ''}`} style={{ transform: `translate3d(calc(-${(NAV_ITEMS.findIndex(item => item.name === tab) < 0 ? 0 : NAV_ITEMS.findIndex(item => item.name === tab)) * (100 / NAV_ITEMS.length)}% + ${pageSwipeOffset}px),0,0)` }}>
      {NAV_ITEMS.map((page, pageIndex) => {
        const activeIndex = NAV_ITEMS.findIndex(item => item.name === tab);
        const isActive = page.name === tab;
        const isSwipeNeighbor = Math.abs(pageIndex - activeIndex) === 1;
        return <section className={`rc-tab-panel ${isActive || isSwipeNeighbor ? 'rc-panel-visible' : 'rc-panel-hidden'}`} key={page.name} aria-hidden={!isActive}>

      <div className={`rc-page-heading ${['Messages', 'Requests', 'Discover', 'Groups', 'My Profile', 'Feed'].includes(page.name) ? 'rc-simple-page-heading' : ''}`}><div>{page.name === 'Requests' && <button type="button" className="rc-icon-btn rc-requests-back-button" aria-label="Back to Messages" onClick={() => setTab('Messages')}><ArrowLeft size={18}/></button>}{page.name === 'Premium' && <span className="rc-eyebrow">MEMBERSHIP</span>}{page.name === 'Messages' && !selectedConversation ? <label className="rc-conversation-search"><Search size={18}/><input value={conversationSearch} onChange={e => setConversationSearch(e.target.value)} placeholder="Search conversations" aria-label="Search conversations"/><button type="button" onClick={() => setConversationSearch('')} aria-label="Clear search" style={{display:conversationSearch ? 'inline-flex' : 'none'}}><X size={15}/></button></label> : <h1>{page.name === 'Messages' ? '' : page.name === 'Discover' ? 'Find People Online' : page.name === 'Groups' ? 'Groups' : page.name === 'Feed' ? 'Campus Feeds' : page.name === 'Requests' ? 'Message Request' : page.name === 'Premium' ? 'Premium Membership' : 'Your Profile'}</h1>}{page.name === 'Requests' && <p className="rc-page-subtitle">Accept a request to open a private conversation.</p>}{page.name === 'Groups' && <p className="rc-page-subtitle">Spaces for courses, clubs and shared interests.</p>}</div>
        {page.name === 'Messages' && <button type="button" className="rc-icon-btn rc-message-requests-button" aria-label={`Message requests${requests ? `, ${requests} pending` : ''}`} onClick={() => { setTab('Requests'); void loadIncomingRequests(); }}><Bell size={19}/>{requests > 0 && <i className="rc-nav-badge">{requests > 99 ? '99+' : requests}</i>}</button>}
        {page.name === 'Messages' && userId && isAdmin && <a href="/admin" className="rc-icon-btn" title="Admin dashboard" aria-label="Admin dashboard"><ShieldCheck size={18}/></a>}
        {page.name === 'Requests' && <button className="rc-icon-btn" aria-label="Refresh message requests" onClick={() => void loadIncomingRequests()}><RefreshCw size={18}/></button>}
        {page.name === 'Groups' && <button className="rc-primary" onClick={() => setShowGroup(true)}><Plus size={17}/> Create group</button>}
        {page.name === 'Discover' && <button className="rc-icon-btn" aria-label="Refresh people" onClick={() => void refreshCommunity()}><RefreshCw size={18}/></button>}
      </div>

      {!configured && <div className="rc-notice"><ShieldCheck size={18}/><span>Supabase is not configured. Add your project URL and public key to your Render environment variables.</span></div>}


      {page.name === 'Messages' && <section className={`rc-messages-layout ${selectedConversation ? 'has-chat' : ''} ${chatExiting ? 'chat-exiting' : ''}`}>
        <aside className="rc-inbox-space" aria-label="Conversations">
          <div className="rc-inbox-scroll">
            {conversationList.length > 0 && conversationSearch.trim() && !conversationList.some(c => `${c.title} ${c.lastMessagePreview || ''}`.toLowerCase().includes(conversationSearch.trim().toLowerCase())) && <div className="rc-inbox-empty-search">No matching conversations.</div>}
            {conversationList.filter(convo => !conversationSearch.trim() || `${convo.title} ${convo.lastMessagePreview || ''}`.toLowerCase().includes(conversationSearch.trim().toLowerCase())).map(convo => (
              <div className="rc-inbox-entry" key={convo.id}>
                <button
                  type="button"
                  className={`rc-inbox-item ${selectedConversation?.id === convo.id ? 'is-selected' : ''}`}
                  onPointerDown={() => {
                    suppressConversationClick.current = false;
                    if (conversationHoldTimer.current !== null) window.clearTimeout(conversationHoldTimer.current);
                    conversationHoldTimer.current = window.setTimeout(() => {
                      setHideActionsConversationId(current => current === convo.id ? null : convo.id);
                      suppressConversationClick.current = true;
                    }, 550);
                  }}
                  onPointerUp={() => {
                    if (conversationHoldTimer.current !== null) window.clearTimeout(conversationHoldTimer.current);
                    conversationHoldTimer.current = null;
                  }}
                  onPointerLeave={() => {
                    if (conversationHoldTimer.current !== null) window.clearTimeout(conversationHoldTimer.current);
                    conversationHoldTimer.current = null;
                  }}
                  onPointerCancel={() => {
                    if (conversationHoldTimer.current !== null) window.clearTimeout(conversationHoldTimer.current);
                    conversationHoldTimer.current = null;
                  }}
                  onClick={() => {
                    if (suppressConversationClick.current) {
                      suppressConversationClick.current = false;
                      return;
                    }
                    setHideActionsConversationId(null);
                    setSelectedConversation(convo);
                    void markConversationRead(convo.id);
                    setReplyTo(null);
                  }}
                >
                  <span
                    className="rc-inbox-avatar rc-inbox-avatar-trigger"
                    role="button"
                    tabIndex={0}
                    aria-label={convo.kind === 'group' ? `Open ${convo.title} group details` : `View ${convo.title}'s profile`}
                    onClick={e => {
                      e.stopPropagation();
                      if (convo.kind === 'person' && convo.otherUserId) {
                        const member = profiles.find(p => p.id === convo.otherUserId);
                        setPublicProfile(member || { id: convo.otherUserId, nickname: convo.title, level: null, college: null, school: null, department: null, avatar_url: convo.avatarUrl || null, premium_status: 'inactive', premium_title: null, total_online_seconds: 0 });
                      } else {
                        const group = groups.find(g => g.conversation_id === convo.id);
                        if (group) void openGroupInfo(group);
                      }
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault(); e.stopPropagation();
                        if (convo.kind === 'person' && convo.otherUserId) {
                          const member = profiles.find(p => p.id === convo.otherUserId);
                          setPublicProfile(member || { id: convo.otherUserId, nickname: convo.title, level: null, college: null, school: null, department: null, avatar_url: convo.avatarUrl || null, premium_status: 'inactive', premium_title: null, total_online_seconds: 0 });
                        } else {
                          const group = groups.find(g => g.conversation_id === convo.id);
                          if (group) void openGroupInfo(group);
                        }
                      }
                    }}
                  >
                    {convo.avatarUrl ? <img src={convo.avatarUrl} alt="" /> : convo.kind === 'group' ? <Users size={21}/> : <MessageCircle size={21}/>}
                  </span>
                  <span className="rc-inbox-copy">
                    <strong className="rc-inbox-name">
                      {convo.title}
                      {convo.kind === 'person' && profiles.find(p => p.id === convo.otherUserId)?.premium_status === 'active' && <BadgeCheck className="rc-premium-tick" size={15} aria-label="Premium member" />}
                    </strong>
                    <span className="rc-inbox-kind">{convo.kind === 'group' ? 'Group conversation' : 'Private conversation'}</span>
                    <span className="rc-inbox-preview">
                      {convo.lastMessagePreview
                        ? (convo.lastMessagePreview.length >= 42 ? `${convo.lastMessagePreview.slice(0, 39)}...` : convo.lastMessagePreview)
                        : 'No messages yet'}
                      {convo.lastMessageSenderId === userId && convo.lastMessagePreview && (
                        <span className={`rc-inbox-ticks ${convo.lastMessageRead ? 'is-read' : ''}`} aria-label={convo.lastMessageRead ? 'Read' : convo.lastMessageDelivered ? 'Delivered' : 'Sent'}>
                          {convo.lastMessageRead || convo.lastMessageDelivered ? '✓✓' : '✓'}
                        </span>
                      )}
                    </span>
                  </span>
                  <span className="rc-inbox-meta">
                    {(unreadCounts[convo.id] || 0) > 0 && <span className="rc-inbox-unread">{unreadCounts[convo.id] > 99 ? '99+' : unreadCounts[convo.id]}</span>}
                    {convo.lastMessageAt && <time className="rc-inbox-time">{formatConversationTimestamp(convo.lastMessageAt)}</time>}
                  </span>
                </button>
                {hideActionsConversationId === convo.id && (
                  <button type="button" className="rc-inbox-hide" aria-label={`Hide conversation with ${convo.title}`} title="Hide conversation" onClick={() => { setHideActionsConversationId(null); void hideConversation(convo.id); }}>
                    <X size={17}/>
                  </button>
                )}
              </div>
            ))}
            {conversationList.length === 0 && (
              <div className="rc-inbox-empty">
                <span className="rc-inbox-empty-icon"><MessageCircle size={27}/></span>
                <strong>Your Conversations Will Appear Here.</strong>
                <p>Accept a message request to start a private conversation.</p>
                <button type="button" onClick={() => { setTab('Requests'); void loadIncomingRequests(); }}>View requests <Bell size={14}/></button>
              </div>
            )}
          </div>
        </aside>
        <section className="rc-chat-panel">
          {selectedConversation ? <>{chatEntranceCharacter && <div className={`rc-chat-entrance-character rc-chat-entrance-${chatEntranceCharacter}`} aria-hidden="true"><ChatEntranceArt character={chatEntranceCharacter}/></div>}<header className="rc-chat-header"><button className="rc-icon-btn rc-back-chat" onClick={closeConversationWithMotion} aria-label="Back to conversations"><ArrowLeft size={19}/></button><div className="rc-conversation-avatar rc-chat-header-avatar" onClick={() => { if (selectedConversation.kind === 'person') setPublicProfile(profiles.find(p => p.id === selectedConversation.otherUserId) || null); }} style={{cursor:selectedConversation.kind === 'person' ? 'pointer' : 'default'}}>{selectedConversation.avatarUrl ? <img src={selectedConversation.avatarUrl} alt=""/> : selectedConversation.kind === 'group' ? <Users size={20}/> : <MessageCircle size={20}/>}</div><button type="button" className="rc-chat-header-copy rc-chat-profile-trigger" onClick={() => { if (selectedConversation.kind === 'person') setPublicProfile(profiles.find(p => p.id === selectedConversation.otherUserId) || null); else { const group = groups.find(g => g.conversation_id === selectedConversation.id); if (group) void openGroupInfo(group); } }}><strong>{selectedConversation.title}{selectedConversation.kind === 'person' && profiles.find(p => p.id === selectedConversation.otherUserId)?.premium_status === 'active' && <BadgeCheck className="rc-premium-tick" size={16} />}</strong><small>{selectedConversation.kind === 'group' ? 'View group description & participants' : 'View public profile'}</small></button><button type="button" className="rc-icon-btn rc-chat-search-toggle" aria-label="Search conversation messages" title="Search messages" onClick={() => { setChatSearchOpen(v => !v); setChatSearchQuery(''); }}><Search size={19}/></button>
{selectedConversation.kind === 'person' && selectedConversation.otherUserId && (
  <button
    type="button"
    onClick={() =>
      void blockUser(
        selectedConversation.otherUserId!,
        selectedConversation.title.replace(/^@/, '')
      )
    }
    style={{
      marginLeft: 'auto',
      padding: '7px 10px',
      border: '1px solid #7f1d1d',
      borderRadius: 8,
      background: 'transparent',
      color: '#fca5a5',
      cursor: 'pointer',
      fontSize: 12
    }}
  >
    Block
  </button>
)}
{selectedConversation.kind === 'group' && (() => {
  const activeGroup = groups.find(group => group.conversation_id === selectedConversation.id);
  return activeGroup && joinedGroupIds.includes(activeGroup.id) ? (
    <button type="button" className="rc-leave-chat-button" onClick={() => void leaveGroup(activeGroup.id, activeGroup.name)} title="Leave this group">Leave</button>
  ) : null;
})()}
</header>{chatSearchOpen && <div className="rc-chat-search-bar"><Search size={17}/><input autoFocus value={chatSearchQuery} onChange={e => setChatSearchQuery(e.target.value)} placeholder="Search messages in this chat…" aria-label="Search messages in this conversation"/><button type="button" onClick={() => { setChatSearchQuery(''); setChatSearchOpen(false); }} aria-label="Close message search"><X size={17}/></button></div>}<div ref={chatMessagesRef}
           onCopy={e => { if (!(e.target as HTMLElement).closest('input,textarea,[contenteditable="true"]')) e.preventDefault(); }}
           onCut={e => { if (!(e.target as HTMLElement).closest('input,textarea,[contenteditable="true"]')) e.preventDefault(); }}
           onScroll={handleChatScroll} className={`rc-chat-empty ${chatMessages.length === 0 ? 'is-empty' : ''}`} style={{display:'flex', flexDirection:'column', alignItems: chatMessages.length ? 'stretch' : 'center', gap:'12px', overflowY:'auto', justifyContent: chatMessages.length ? 'flex-start' : 'center'}}>{chatMessages.length === 0 ? <><MessageCircle size={28}/><strong>Your chat starts here</strong><p>Send the first message to begin.</p></> : chatMessages.filter(message => !chatSearchQuery.trim() || `${message.body || ''} ${message.sender_nickname || ''}`.toLocaleLowerCase().includes(chatSearchQuery.trim().toLocaleLowerCase())).length === 0 ? <p className="rc-chat-search-empty">No messages match your search.</p> : chatMessages.filter(message => !chatSearchQuery.trim() || `${message.body || ''} ${message.sender_nickname || ''}`.toLocaleLowerCase().includes(chatSearchQuery.trim().toLocaleLowerCase())).map(message => {
          const mine = message.sender_id === userId;
          const groupChat = selectedConversation.kind === 'group';
          const senderName = mine ? 'You' : `@${message.sender_nickname || 'Member'}`;
          return <div key={message.id} onPointerDown={e => {
  if ((e.target as HTMLElement).closest('a,button,input,textarea,[contenteditable=\"true\"]')) return;
  if (messageHoldTimer.current !== null) window.clearTimeout(messageHoldTimer.current);
  messageHoldTimer.current = window.setTimeout(() => setMessageActionsMessageId(current => current === message.id ? null : message.id), 550);
}} onPointerUp={() => {
  if (messageHoldTimer.current !== null) window.clearTimeout(messageHoldTimer.current);
  messageHoldTimer.current = null;
}} onPointerLeave={() => {
  if (messageHoldTimer.current !== null) window.clearTimeout(messageHoldTimer.current);
  messageHoldTimer.current = null;
}} onPointerCancel={() => {
  if (messageHoldTimer.current !== null) window.clearTimeout(messageHoldTimer.current);
  messageHoldTimer.current = null;
}} onTouchStart={e => { touchStartX.current[message.id] = e.changedTouches[0]?.clientX ?? 0; setDraggingMessageId(message.id); }} onTouchMove={e => { const start = touchStartX.current[message.id]; const current = e.changedTouches[0]?.clientX ?? start; if (start !== undefined) setDragOffsets(old => ({...old, [message.id]: Math.max(0, Math.min(72, current - start))})); }} onTouchEnd={e => { const start = touchStartX.current[message.id]; const end = e.changedTouches[0]?.clientX ?? start; if (start !== undefined && end - start > 55) setReplyTo(message); delete touchStartX.current[message.id]; setDraggingMessageId(null); setDragOffsets(old => ({...old, [message.id]: 0})); }} onContextMenu={e => { e.preventDefault(); }} onDoubleClick={() => setReplyTo(message)} title={mine ? "Swipe right to reply; press and hold for message options" : "Swipe right to reply"} className={`rc-message-row ${mine ? 'rc-message-mine' : 'rc-message-other'} ${groupChat ? 'rc-message-group' : 'rc-message-private'}`} style={{marginLeft: mine ? '12%' : (groupChat ? 0 : '3%'), marginRight: mine ? 0 : '6%'}}>
            {!mine && groupChat && <button type="button" className="rc-message-avatar rc-message-avatar-button" aria-label={`View @${message.sender_nickname || 'member'} profile`} onClick={e=>{e.stopPropagation();const person=profiles.find(p=>p.id===message.sender_id);if(person)setPublicProfile(person);}}>{message.sender_avatar_url ? <img src={message.sender_avatar_url} alt=""/> : (message.sender_nickname?.[0] || 'M').toUpperCase()}</button>}
            <div className={`rc-message-bubble ${mine ? 'mine' : 'other'} ${(message.message_type === 'image' || message.message_type === 'video') ? 'rc-message-bubble-media' : ''} ${draggingMessageId === message.id ? 'rc-message-dragging' : ''}`} style={{transform: `translateX(${dragOffsets[message.id] || 0}px)`, transition: draggingMessageId === message.id ? 'none' : 'transform 180ms ease-out'}}>
              {groupChat && (mine ? <strong className="rc-message-sender" style={{color:'#ffffff'}}>{senderName}</strong> : <button type="button" className="rc-message-sender rc-message-sender-button" style={{'--rc-nickname-color':nicknameColor(message.sender_id),background:'transparent',backgroundColor:'transparent',border:0,boxShadow:'none',padding:0,appearance:'none'} as any} onClick={e=>{e.stopPropagation();const person=profiles.find(p=>p.id===message.sender_id);if(person)setPublicProfile(person);}}>{senderName}</button>)}
              {message.reply_to && <div className="rc-replied-message"><strong style={{color: nicknameColor(message.reply_to.sender_id)}}>{message.reply_to.sender_id === userId ? 'You' : '@' + message.reply_to.sender_nickname}</strong><span>{message.reply_to.body.slice(0, 220)}{message.reply_to.body.length > 220 ? '…' : ''}</span></div>}
              
{editingMessage?.id === message.id ? (
  <div style={{display:'flex',flexDirection:'column',gap:8,minWidth:0}}>
    <textarea
      value={editMessageText}
      onChange={e => setEditMessageText(e.target.value)}
      aria-label="Edit message"
      rows={3}
      maxLength={5000}
      style={{
        width:'100%',
        boxSizing:'border-box',
        padding:10,
        borderRadius:10,
        background:'#0b1220',
        color:'#fff',
        border:'1px solid #0F52BA',
        resize:'vertical'
      }}
    />
    <div style={{display:'flex',gap:8,justifyContent:'flex-end'}}>
      <button
        type="button"
        onClick={() => {
          setEditingMessage(null);
          setEditMessageText('');
        }}
        disabled={savingEdit}
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={() => void saveEditedMessage()}
        disabled={!editMessageText.trim() || savingEdit}
      >
        {savingEdit ? 'Saving…' : 'Save edit'}
      </button>
    </div>
  </div>
) : (
  <>
    
{message.body.startsWith('[[RC_MARKET_LISTING]]') ? (() => { let listing:any=null; let note=message.body; try { const rest=message.body.slice('[[RC_MARKET_LISTING]]'.length); const split=rest.indexOf('}\n'); if(split>=0){listing=JSON.parse(rest.slice(0,split+1));note=rest.slice(split+2);} } catch {} return <div className="rc-chat-market-listing-tag">{listing?.image_url&&<img src={listing.image_url} alt=""/>}<div><small>MR RICH MARKET LISTING</small><strong>{listing?.title||'Marketplace listing'}</strong>{listing?.price!==undefined&&<b>₦{Number(listing.price||0).toLocaleString('en-NG')}</b>}<p>{note||"I'm interested in this listing."}</p></div></div>; })() : message.message_type === 'voice' ? (
  <div style={{ minWidth: 220, maxWidth: '100%' }}>
    {voiceUrls[message.id] ? (
      <VoiceNotePlayer src={voiceUrls[message.id]} />
    ) : (
      <div style={{ color: '#93c5fd', fontSize: 12, padding: '10px 12px' }}>
        Loading voice note…
      </div>
    )}
  </div>
) : message.message_type === 'image' || message.message_type === 'video' ? (
  <div className="rc-chat-media-message" style={{ width: '100%', minWidth: 0, maxWidth: 'min(72vw, 340px)' }}>
    {(chatMediaNow > 0 && chatMediaNow - Date.parse(message.created_at) >= 24 * 60 * 60 * 1000) || chatMediaErrors[message.id] ? (
      <div className="rc-chat-media-expired"><ImagePlus size={20}/><span>Media expired or unavailable</span><small>Shared media is kept for 24 hours.</small></div>
    ) : chatMediaUrls[message.id] ? (
      message.message_type === 'image' ? (
        <button type="button" className="rc-chat-media-open" onClick={() => setChatMediaViewer({ type: 'image', url: chatMediaUrls[message.id] })} aria-label="View shared image full screen"><img src={chatMediaUrls[message.id]} alt="Shared image" loading="lazy" onError={() => setChatMediaErrors(old => ({...old, [message.id]: 'Media unavailable'}))}/></button>
      ) : (
        <button type="button" className="rc-chat-media-open rc-chat-video-preview" onClick={() => setChatMediaViewer({ type: 'video', url: chatMediaUrls[message.id] })} aria-label="Play shared video full screen"><video src={chatMediaUrls[message.id]} playsInline muted preload="metadata" tabIndex={-1} onError={() => setChatMediaErrors(old => ({...old, [message.id]: 'Media unavailable'}))}/><span>▶</span></button>
      )
    ) : (
      <div className="rc-chat-media-loading">Loading {message.message_type}…</div>
    )}
  </div>
) : (
  <div className="rc-message-body">{(() => {
  const parts = message.body.split(/(https?:\/\/[^\s]+|www\.[^\s]+|\+?\d[\d ().-]{5,}\d)/gi);
  return parts.map((part, index) => {
    if (/^(https?:\/\/|www\.)/i.test(part)) {
      const href = /^https?:\/\//i.test(part) ? part : `https://${part}`;
      return <a key={index} className="rc-chat-yellow-link" href={href} target="_blank" rel="noopener noreferrer" onPointerDown={e => { const el=e.currentTarget; el.dataset.holdTimer=String(window.setTimeout(() => { void navigator.clipboard?.writeText(part); }, 550)); }} onPointerUp={e => { if(e.currentTarget.dataset.holdTimer) window.clearTimeout(Number(e.currentTarget.dataset.holdTimer)); }} onPointerLeave={e => { if(e.currentTarget.dataset.holdTimer) window.clearTimeout(Number(e.currentTarget.dataset.holdTimer)); }} onContextMenu={e => { e.preventDefault(); void navigator.clipboard?.writeText(part); }} title="Open link · long press to copy">{part}</a>;
    }
    if (/^\+?\d[\d ().-]{5,}\d$/.test(part)) {
      const dialNumber = part.replace(/(?!^\+)\D/g, '');
      return <a key={index} className="rc-chat-yellow-number" href={`tel:${dialNumber}`} onClick={e => { e.stopPropagation(); }} onPointerDown={e => { const el=e.currentTarget; el.dataset.holdTimer=String(window.setTimeout(() => { void navigator.clipboard?.writeText(part); }, 550)); }} onPointerUp={e => { if(e.currentTarget.dataset.holdTimer) window.clearTimeout(Number(e.currentTarget.dataset.holdTimer)); }} onPointerLeave={e => { if(e.currentTarget.dataset.holdTimer) window.clearTimeout(Number(e.currentTarget.dataset.holdTimer)); }} onContextMenu={e => { e.preventDefault(); void navigator.clipboard?.writeText(part); }} title="Open phone dialer · long press to copy">{part}</a>;
    }
    return <span key={index}>{part}</span>;
  });
})()}</div>
)}

        {messageActionsMessageId === message.id && (
      <div className="rc-message-action-icons" role="group" aria-label="Message actions">
        <button type="button" onClick={() => { void navigator.clipboard?.writeText(message.body); setMessageActionsMessageId(null); }} aria-label="Copy message" title="Copy"><Copy size={16}/></button>
        {mine && <><button type="button" onClick={() => { setMessageActionsMessageId(null); setEditingMessage(message); setEditMessageText(message.body); }} aria-label="Edit message" title="Edit"><Pencil size={16}/></button>
        <button type="button" onClick={() => { setMessageActionsMessageId(null); void deleteOwnMessage(message); }} aria-label="Delete message" title="Delete"><Trash2 size={16}/></button></>}
      </div>
    )}
  </>
)}
              
              
              {message.local_pending && <small className="rc-message-pending">Sending...</small>}
              <small className="rc-message-time">
                {new Date(message.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
                {mine && !groupChat && (
                  <span
                    title={
  (message.read_by || []).some(id => id !== userId)
    ? 'Read'
    : (message.delivered_by || []).some(id => id !== userId)
      ? 'Delivered'
      : 'Sent'
                    }
                    aria-label={
  (message.read_by || []).some(id => id !== userId)
    ? 'Read'
    : (message.delivered_by || []).some(id => id !== userId)
      ? 'Delivered'
      : 'Sent'
                    }
                    style={{
                      marginLeft: '5px',
                      fontWeight: 700,
                      color: (message.read_by || []).some(id => id !== userId)
                        ? '#facc15'
                        : '#9ca3af'
                    }}
                  >
                    {(message.read_by || []).some(id => id !== userId)
  ? '✓✓'
  : (message.delivered_by || []).some(id => id !== userId)
    ? '✓✓'
    : '✓'}
                  </span>
                )}
              </small>

            </div>

          </div>;
        })}{showScrollToLatest && <button type="button" className="rc-scroll-latest" onClick={() => scrollChatToLatest()} aria-label="Scroll to latest message" title="Latest message"><ArrowDown size={20}/></button>}</div>{(() => { const activeGroup = selectedConversation.kind === 'group' ? groups.find(g => g.conversation_id === selectedConversation.id) : null; const isGroupAdmin = !!activeGroup && (activeGroup.created_by === userId || isAdmin); const adminOnly = !!activeGroup && activeGroup.members_can_message === false && !isGroupAdmin; return conversationBlockStatus ? <div className="rc-blocked-chat-notice">{conversationBlockStatus === 'you' ? 'You have blocked this user. Messaging is unavailable.' : conversationBlockStatus === 'them' ? 'This user has blocked you. You cannot send messages in this conversation.' : 'You and this user have blocked each other. Messages are unavailable.'}</div> : adminOnly ? <div className="rc-admin-only-notice">Only Admin can Send Messages</div> : <div className="rc-composer-wrap">{marketplacePendingListing && <div className="rc-market-composer-tag"><div className="rc-market-composer-tag-image">{marketplacePendingListing.image_url ? <img src={marketplacePendingListing.image_url} alt=""/> : <Store size={22}/>}</div><div className="rc-market-composer-tag-copy"><small>MR RICH MARKET LISTING</small><strong>{marketplacePendingListing.title}</strong><span>₦{Number(marketplacePendingListing.price||0).toLocaleString('en-NG')}</span></div><button type="button" onClick={()=>setMarketplacePendingListing(null)} aria-label="Remove listing from message"><X size={16}/></button></div>}{replyTo && <div className="rc-reply-preview"><div><strong>Replying to {replyTo.sender_id === userId ? 'yourself' : '@' + (replyTo.sender_nickname || 'Member')}</strong><small>{replyTo.body.slice(0, 110)}{replyTo.body.length > 110 ? '…' : ''}</small></div><button type="button" onClick={() => setReplyTo(null)} aria-label="Cancel reply"><X size={16}/></button></div>}
{voicePreviewUrl && (
  <div
    style={{
      marginBottom: 12,
      padding: 14,
      borderRadius: 16,
      border: '1px solid rgba(15,82,186,.4)',
      background: 'linear-gradient(135deg, #101b35, #0b1220)',
      boxShadow: '0 8px 24px rgba(0,0,0,.18)'
    }}
  >
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginBottom: 12
    }}>
      <span style={{
        width: 42,
        height: 42,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 13,
        background: 'rgba(15,82,186,.2)',
        color: '#93c5fd'
      }}>
        <AudioLines size={23} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <strong style={{ color: '#f8fafc' }}>Voice note preview</strong>
        <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 3 }}>
          Listen before sending
        </div>
      </div>
      <button
        type="button"
        onClick={cancelVoicePreview}
        disabled={voiceBusy}
        aria-label="Discard voice note"
        title="Discard voice note"
        style={{
          background: 'transparent',
          border: '1px solid #334155',
          color: '#fca5a5',
          borderRadius: 9,
          padding: 8
        }}
      >
        <Trash2 size={18} />
      </button>
    </div>

    <audio
      controls
      src={voicePreviewUrl}
      onLoadedMetadata={e =>
        setVoicePreviewDuration(e.currentTarget.duration || 0)
      }
      style={{ width: '100%', display: 'block', marginBottom: 12 }}
    />

    <div style={{ display: 'flex', gap: 10 }}>
      <button
        type="button"
        onClick={cancelVoicePreview}
        disabled={voiceBusy}
        style={{
          flex: 1,
          padding: '11px 14px',
          borderRadius: 11,
          border: '1px solid #334155',
          background: '#111827',
          color: '#e2e8f0',
          fontWeight: 600
        }}
      >
        <X size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
        Cancel
      </button>

      <button
        type="button"
        onClick={() => void sendVoicePreview()}
        disabled={voiceBusy || !voicePreviewBlob}
        style={{
          flex: 1,
          padding: '11px 14px',
          borderRadius: 11,
          border: '1px solid #0F52BA',
          background: '#0F52BA',
          color: '#fff',
          fontWeight: 700,
          opacity: voiceBusy ? 0.65 : 1
        }}
      >
        {voiceBusy ? 'Sending…' : <><Send size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} /> Send voice note</>}
      </button>
    </div>
  </div>
  )}
          <div className="rc-composer">
<input ref={chatMediaInputRef} type="file" accept="image/*,video/*" style={{display:'none'}} onChange={e => { const file=e.currentTarget.files?.[0] || null; e.currentTarget.value=''; if(file) void sendChatMedia(file); }}/>
<button type="button" className="rc-emoji-toggle" onClick={() => setShowEmojiPicker(v=>!v)} aria-label="Open emoji picker"><Smile size={22}/></button>
<button type="button" className="rc-chat-attach-media" onClick={() => chatMediaInputRef.current?.click()} disabled={mediaUploadBusy || voiceBusy || sendingMessage} aria-label="Attach photo or video" title="Attach photo or video"><ImagePlus size={20}/></button>

<textarea ref={chatComposerTextareaRef} name="chat-message" rows={1} autoComplete="off" autoCorrect="on" autoCapitalize="sentences" spellCheck={true} enterKeyHint="enter" data-form-type="other" data-lpignore="true" value={draftMessage} onChange={e=>{setDraftMessage(e.target.value); e.currentTarget.style.height='auto'; e.currentTarget.style.height=`${Math.min(e.currentTarget.scrollHeight, 120)}px`;}} onFocus={e=>{ window.setTimeout(() => e.currentTarget.scrollIntoView({block:'nearest',behavior:'smooth'}), 180); }} placeholder="Write a message…" aria-label="Message"/>{(draftMessage.trim() || marketplacePendingListing) ? <button type="button" className="rc-composer-action rc-send-btn" onClick={() => void sendDraft()} disabled={sendingMessage || mediaUploadBusy || voiceBusy} aria-label="Send message" title="Send message"><Send size={19}/></button> : <button type="button" className={`rc-composer-action rc-voice-btn ${isRecordingVoice?'is-recording':''}`} onClick={() => isRecordingVoice ? stopVoiceRecording() : void startVoiceRecording()} disabled={voiceBusy || mediaUploadBusy || sendingMessage || !!voicePreviewUrl} aria-label={isRecordingVoice ? 'Stop recording' : 'Record voice note'} title={isRecordingVoice ? 'Stop recording' : 'Record voice note'}>{voiceBusy ? <span>…</span> : isRecordingVoice ? <><span className="rc-recording-clock">{Math.floor(voiceRecordingSeconds / 60)}:{String(voiceRecordingSeconds % 60).padStart(2,'0')}</span><Square size={19} fill="currentColor"/></> : <Mic size={21}/>}</button>}</div>{showEmojiPicker && typeof document !== 'undefined' && createPortal(<div className="rc-emoji-picker-v2" role="dialog" aria-label="MR RICH CONNECT emoji picker"><div className="rc-emoji-picker-v2-head"><div><strong>Emojis</strong><small>Choose an emoji to add to your message</small></div><button type="button" onClick={() => setShowEmojiPicker(false)} aria-label="Close emoji picker"><X size={18}/></button></div><div className="rc-emoji-grid-v2">{['😀','😃','😄','😁','😆','😅','😂','🤣','🥲','🥹','☺️','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚','😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🥸','🤩','🥳','🙂‍↕️','😏','😒','🙂‍↔️','😞','😔','😟','😕','🙁','☹️','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤯','😳','🥵','🥶','😱','😨','😰','😥','😓','🫣','🤗','🫡','🤔','🫢','🤭','🤫','🤥','😶','😶‍🌫️','😐','😑','😬','🫨','🫠','🙄','😯','😦','😧','😮','😲','🥱','😴','🤤','😪','😮‍💨','😵','😵‍💫','🤐','🥴','🤢','🤮','🤧','😷','🤒','🤕','🤑','🤠','😈','👿','👹','👺','🤡','💩','👻','💀','☠️','👽','👾','🤖','🎃','😺','😸','😹','😻','😼','😽','🙀','😿','😾','👋','🤚','🖐️','✋','🖖','🫱','🫲','🫳','🫴','👌','🤌','🤏','✌️','🤞','🫰','🤟','🤘','🤙','👈','👉','👆','👇','☝️','🫵','👍','👎','✊','👊','🤛','🤜','👏','🙌','🫶','🤲','🙏','✍️','💅','🤳','💪','🦾','🦿','🦵','🦶','👂','🦻','👃','🧠','🫀','🫁','🦷','🦴','👀','👁️','👅','👄','💋','🩸','❤️','🧡','💛','💚','💙','🩵','💜','🖤','🩶','🤍','🤎','💔','❤️‍🔥','❤️‍🩹','💕','💞','💓','💗','💖','💘','💝','💟','❣️','💯','💢','💥','💫','💦','💨','🕳️','💬','👁️‍🗨️','🗨️','🗯️','💭','💤','🔥','✨','⭐','🌟','💫','⚡','☄️','💥','🎉','🎊','🎈','🎁','🎀','🏆','🥇','🥈','🥉','🏅','🎖️','⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱','🪀','🏓','🏸','🏒','🏑','🥍','🏏','🪃','🥅','⛳','🪁','🏹','🎣','🤿','🥊','🥋','🎽','🛹','🛼','🛷','⛸️','🥌','🎿','⛷️','🏂','🪂','🏋️','🤼','🤸','⛹️','🤺','🤾','🏌️','🏇','🧘','🏄','🏊','🤽','🚣','🧗','🚴','🚵','🎮','🕹️','🎲','♟️','🎯','🎳','🎮','🎼','🎵','🎶','🎤','🎧','🎹','🥁','🎷','🎺','🎸','🪕','🎻','🪈','📱','💻','⌨️','🖥️','🖨️','🖱️','🖲️','💽','💾','💿','📀','📷','📸','📹','🎥','📽️','🎞️','📞','☎️','📺','📻','🎙️','⏰','⌚','⏳','⌛','📡','🔋','🪫','💡','🔦','🕯️','🧯','🛒','💎','👑','🚀','🛸','🌍','🌎','🌏','🌙','☀️','🌤️','⛅','🌈','❄️','☃️','🌊','🌸','🌹','🌺','🌻','🌼','🌷','🪻','🪷','🍀','🌱','🌴','🌵','🌳','🍁','🍂','🍃','🦋','🐝','🐞','🐢','🐬','🐳','🦈','🦁','🐯','🐱','🐶','🐼','🐻','🐨','🐸','🐵','🦊','🐰','🦄','🐧','🐦','🦉','🦅','🦜','🦚','🦩','🐣','🐥','🐤','🦆','🦢','🦋','🐌','🐙','🦀','🦞','🦐','🦑','🐠','🐟','🐡','🦭','🦦','🦥','🦔','🐿️','🦝','🦓','🦒','🐘','🦏','🦛','🐪','🐫','🦘','🦬','🐄','🐎','🐖','🐑','🐐','🦌','🐕','🐩','🦮','🐈','🐓','🦃','🦤','🦜','🪿','🦢','🐇','🐁','🐀','🐿️','🦫','🦨','🦡','🦇','🐉','🐲','🌮','🍕','🍔','🍟','🌭','🥪','🌯','🥙','🧆','🥗','🍿','🧈','🥞','🧇','🍳','🥚','🧀','🍗','🍖','🌽','🥕','🥑','🥦','🥬','🥒','🍅','🫒','🧄','🧅','🥔','🍠','🍆','🫑','🌶️','🍄','🥜','🌰','🍞','🥐','🥖','🥨','🥯','🧇','🥓','🍤','🍣','🍱','🍜','🍝','🍛','🍲','🍥','🥮','🍡','🍧','🍨','🍦','🥧','🧁','🍰','🎂','🍮','🍭','🍬','🍫','🍩','🍪','🍯','🍼','🥛','☕','🫖','🍵','🧃','🥤','🧋','🍶','🍺','🍻','🥂','🍷','🥃','🍸','🍹','🧉','🧊','🏠','🏡','🏢','🏰','🏯','🏟️','🗽','🗼','⛪','🕌','🛕','⛩️','🕋','⛲','🌇','🌆','🏙️','🌃','🌉','🌁','🛣️','🛤️','🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚐','🛻','🚚','🚛','🚜','🛵','🏍️','🚲','🛴','🛹','🚂','🚆','🚇','🚊','🚉','✈️','🛫','🛬','🛩️','🚁','⛵','🚤','🛥️','🛳️','🚢','⚓','⛽','🚦','🚥','🗺️','🧭','🏖️','🏝️','🏜️','⛰️','🏔️','🗻','🌋','🏕️','⛺','🛖','🧳','🎒','💼','👜','👛','👝','🛍️','👓','🕶️','🥽','🧢','👒','🎩','⛑️','🪖','👑','💍','💄','💍','🔑','🗝️','🔒','🔓','🔐','🔏','🔨','🪓','⛏️','⚒️','🛠️','🗡️','⚔️','🔧','🪛','🔩','⚙️','🗜️','⚖️','🦯','🔗','⛓️','🧰','🧲','🪜','🧪','🧫','🧬','🔬','🔭','📚','📖','📝','✏️','🖊️','🖋️','✒️','📌','📍','📎','🖇️','📏','📐','✂️','🗃️','📦','📫','📮','✉️','📩','📨','📧','💌','📥','📤','📁','📂','🗂️','🗒️','📋','📅','📆','🗓️','📇','📈','📉','📊','📃','📄','📰','🗞️','🔖','🏷️','💰','💴','💵','💶','💷','💸','💳','🧾','💹','📦','🎁','🔔','🔕','📣','📢','💬','🗣️','👥','🫂','🤝','🫱‍🫲','🧑‍🤝‍🧑','👫','👬','👭','🧍','🧎','🚶','🏃','🧑‍💻','🧑‍🎓','🧑‍🏫','🧑‍🚀','🧑‍🍳','🧑‍🎨','🧑‍🔬','🧑‍⚕️','🧑‍⚖️','🧑‍🌾','🧑‍🔧','🧑‍🚒','🧑‍✈️','🧑‍🚀','🧑‍🎤','🧑‍🎮','🧑‍🦽','🧑‍🦯','🧑‍🍼','🧑‍🦼','🧑‍🧑‍🧒','🧑‍🧑‍🧒‍🧒','🇳🇬','🇬🇭','🇿🇦','🇺🇸','🇬🇧','🇨🇦','🇦🇺','🇫🇷','🇩🇪','🇯🇵','🇰🇷','🇨🇳','🇧🇷','🇮🇳','🇸🇦','🇦🇪','🇪🇸','🇮🇹','🇲🇽','🇹🇷','🇺🇦','🇺🇳','🏳️','🏴','🏁','🚩','🏳️‍🌈','🏳️‍⚧️','✅','❌','❎','➕','➖','➗','✖️','♾️','‼️','⁉️','❓','❔','❕','❗','〰️','➰','➿','🔃','🔄','🔙','🔚','🔛','🔜','🔝','⬆️','⬇️','⬅️','➡️','↗️','↘️','↙️','↖️','↔️','↕️','🔀','🔁','🔂','▶️','⏩','⏭️','⏯️','◀️','⏪','⏮️','🔼','🔽','⏫','⏬','⏸️','⏹️','⏺️','🔴','🟠','🟡','🟢','🔵','🟣','⚫','⚪','🟤','🔶','🔷','🔸','🔹','🔺','🔻','💠','🔘','🔳','🔲','⭐','🌟','✨','💫','🎇','🎆','🧨','🎐','🎏','🎎','🎍','🎋','🎑','🧧','🎀','🎗️','🎟️','🎫','🎪','🤹','🎭','🩰','🎨','🧵','🪡','🧶','🪢','🪄','🪅','🪩','🪆','🪇','🪈','🪉','🪏','🪬','🪷','🪸','🪹','🪺','🪽','🫧','🫗','🫙','🫚','🫛','🫜','🫠','🫥','🫤','🫨','🫶','🫰','🫱‍🫲','🫵','🫳','🫴','🫷','🫸','🫎','🫏','🫐','🫑','🫓','🫔','🫕','🫖','🫗','🫘','🫙','🫚','🫛','🫜','🪿','🪼','🪻','🪷','🪸','🪹','🪺','🪽','🪾','🪿','🫎','🫏','🫚','🫛','🫜','🪇','🪈','🪉','🪏','🪬','🪭','🪮','🪯','🪰','🪱','🪲','🪳','🪴','🪵','🪶','🪷','🪸','🪹','🪺','🪻','🪼','🪽','🪾','🪿','🫎','🫏','🫐','🫑','🫓','🫔','🫕','🫖','🫗','🫘','🫙','🫚','🫛','🫜','🫠','🫥','🫤','🫨','🫶','🫰','🫱‍🫲','🫵','🫳','🫴','🫷','🫸'].map((emoji,i)=><button type="button" key={`${i}-${emoji}`} onClick={()=>{setDraftMessage(v=>v+emoji);setShowEmojiPicker(false);window.setTimeout(()=>document.querySelector<HTMLTextAreaElement>('textarea[name="chat-message"]')?.focus(),80);}} aria-label={`Add ${emoji}`} title={`Add ${emoji}`}><span>{emoji}</span></button>)}</div></div>, document.body)}</div>; })()}</> : <div className="rc-chat-no-selection"><div className="rc-chat-big-icon"><MessageCircle size={35}/><Wifi size={16}/></div><h2>Select a conversation</h2><p>Choose a person or group to open your chat.</p></div>}
        </section>
      </section>}

      {page.name === 'Discover' && <section className="rc-content-section">
        <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr)',gap:12,marginBottom:20}}>
          <label style={{display:'flex',alignItems:'center',gap:10,background:'#12141c',border:'1px solid #292d3a',borderRadius:14,padding:'0 14px',minHeight:48}}>
            <Search size={18} color="#9ca4b8"/>
            <input aria-label="Search members" type="search" enterKeyHint="search" autoComplete="off" value={discoverQuery} onChange={e => setDiscoverQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }} placeholder="Search nickname, school, college, department or bio…" style={{width:'100%',minWidth:0,background:'transparent',border:0,outline:'none',color:'#f7f8fc',padding:'14px 0'}}/>
            {discoverQuery && <button type="button" className="rc-icon-btn" aria-label="Clear search" onClick={() => setDiscoverQuery('')}><X size={15}/></button>}
          </label>
          <div role="group" aria-label="Filter members" style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            <button type="button" className={discoverFilter === 'all' ? 'rc-primary' : 'rc-secondary'} aria-pressed={discoverFilter === 'all'} onClick={() => setDiscoverFilter('all')}>All members</button>
            <button type="button" className={discoverFilter === 'online' ? 'rc-primary' : 'rc-secondary'} aria-pressed={discoverFilter === 'online'} onClick={() => setDiscoverFilter('online')}><span style={{width:7,height:7,borderRadius:'50%',background:'#32d296',display:'inline-block'}}/> Online</button>
            <button type="button" className={discoverFilter === 'school' ? 'rc-primary' : 'rc-secondary'} aria-pressed={discoverFilter === 'school'} onClick={() => setDiscoverFilter('school')}>My school</button>
          </div>
          {discoverFilter === 'school' && !profileForm.school.trim() && <p className="rc-muted" style={{margin:0,fontSize:13}}>Add your school in My Profile to use this filter.</p>}
          <p className="rc-muted" style={{margin:0,fontSize:12}}>{discoverProfiles.length} member{discoverProfiles.length === 1 ? '' : 's'} found</p>
        </div>
        {activeAds.length > 0 && <section className="rc-ad-feed" aria-label="Sponsored community announcements"><div className="rc-section-title"><div><h2>Community spotlight</h2><p>Promotions and announcements</p></div></div><div className="rc-people-grid">{activeAds.map(ad => <article className="rc-person-card rc-ad-card" key={ad.id}><span className="rc-eyebrow">SPONSORED</span><h3>{ad.title}</h3>{ad.media_type === 'image' ? <img src={ad.media_path} alt={ad.title} style={{width:'100%',maxHeight:220,objectFit:'cover',borderRadius:12}}/> : <video src={ad.media_path} controls playsInline style={{width:'100%',maxHeight:220,borderRadius:12}}/>}{ad.target_url && <a href={ad.target_url} target="_blank" rel="noreferrer" className="rc-primary">Learn more</a>}<small>Expires {new Date(ad.expires_at).toLocaleDateString()}</small></article>)}</div></section>}
        <div className="rc-people-grid">{discoverProfiles.map(p => <article className="rc-person-card rc-discover-person" key={p.id} onClick={() => setPublicProfile(p)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setPublicProfile(p); }}><div className="rc-discover-main"><div className="rc-person-top"><div className="rc-avatar rc-avatar-large">{p.avatar_url ? <img src={p.avatar_url} alt=""/> : p.nickname?.[0]?.toUpperCase() || 'M'}</div></div><div className="rc-discover-details"><h3>@{p.nickname} {p.premium_status === 'active' && <><BadgeCheck className="rc-premium-tick" size={16}/>{p.premium_title && <small className="rc-premium-title"> · {p.premium_title}</small>}</>} {onlineUserIds.includes(p.id) && <span title="Online now" aria-label="Online now" style={{display:'inline-block',width:8,height:8,borderRadius:'50%',background:'#32d296',verticalAlign:'middle',marginLeft:5}}/>}</h3><p className="rc-discover-level-college">{[p.level, p.college].filter(Boolean).join(' · ') || 'Community member'}</p><small>{p.school || 'School not listed'}</small><span className={`rc-premium-badge rc-rank-${getExperienceTitle(p.total_online_seconds).toLowerCase().replace(' ', '-')}`} style={{marginTop:6,display:'inline-flex'}}>{getExperienceTitle(p.total_online_seconds)}</span></div></div><div className="rc-person-footer"><span><Zap size={13}/> {Math.floor(rankingSeconds(p) / 3600)} ranking h</span>{conversationList.some(c => c.kind === 'person' && c.otherUserId === p.id) ? <button className="rc-primary rc-connect" onClick={e => { e.stopPropagation(); const convo = conversationList.find(c => c.kind === 'person' && c.otherUserId === p.id); if (convo) { setSelectedConversation(convo); setTab('Messages'); setReplyTo(null); void markConversationRead(convo.id); } }}>Message <MessageCircle size={15}/></button> : <button className="rc-primary rc-connect" onClick={e => { e.stopPropagation(); void sendRequest(p.id); }}>Connect <Plus size={15}/></button>}</div></article>)}</div>
        {discoverQuery.trim() && <section className="rc-discover-market-results" aria-label="Marketplace search results"><div className="rc-discover-market-heading"><div><span>MR RICH MARKET</span><h2>Marketplace results</h2></div><small>{marketplaceLoading ? 'Searching…' : `${marketplaceDiscoverResults.length} result${marketplaceDiscoverResults.length === 1 ? '' : 's'}`}</small></div>{marketplaceDiscoverResults.map((item:any)=><article className="rc-discover-market-result" key={item.id} onClick={()=>{setMarketplaceSearch(discoverQuery);setMarketplaceCategory('All');setMarketplaceIntro(true);setMarketplaceSelectedListing(item);setMarketplaceImageIndex(0);}}><div className="rc-discover-market-thumb">{(item.image_urls?.[0] || item.image_url) ? <img src={item.image_urls?.[0] || item.image_url} alt=""/> : <Store size={22}/>}</div><div className="rc-discover-market-copy"><span>{item.listing_type === 'service' ? 'SERVICE' : 'PRODUCT'} · {item.category}</span><h3>{item.title}</h3><strong>₦{Number(item.price || 0).toLocaleString('en-NG')}</strong><p>{(item.description || 'Community marketplace listing').slice(0,150)}{(item.description || '').length > 150 ? '…' : ''}</p><small>{item.seller?.nickname ? '@'+item.seller.nickname.replace(/^@/,'') : 'Community seller'}{item.location ? ' · '+item.location : ''}</small></div><span className="rc-discover-market-arrow">↗</span></article>)}{!marketplaceLoading && marketplaceDiscoverResults.length===0 && <p className="rc-discover-market-none">No marketplace listings match “{discoverQuery}”.</p>}</section>}
        {discoverProfiles.length === 0 && marketplaceDiscoverResults.length === 0 && !marketplaceLoading && <div className="rc-empty-state"><div className="rc-empty-icon"><Users size={27}/></div><h2>{discoverQuery || discoverFilter !== 'all' ? 'No matching members' : 'No people to show yet'}</h2><p>{discoverQuery || discoverFilter !== 'all' ? 'Try a different search or filter. Search currently checks the members loaded by Discover.' : 'New members will appear here when they create a profile.'}</p>{!profileExists && <button className="rc-primary" onClick={openProfileEditor}>Create profile <Plus size={16}/></button>}{(discoverQuery || discoverFilter !== 'all') && <button className="rc-secondary" onClick={() => { setDiscoverQuery(''); setDiscoverFilter('all'); }}>Clear search and filters</button>}</div>}
      </section>}

      {page.name === 'Groups' && <section className="rc-content-section"><div className="rc-group-list rc-groups-grid">{groups.map(g => <div className="rc-group-row-wrap" key={g.id}><button className="rc-group-row" onClick={() => { void (async () => { if (!supabase) return; if (!g.conversation_id) { setStatus('This group does not have a chat yet. Ask its owner to recreate it after the SQL migration.'); return; } const { data: conversationId, error } = await supabase.rpc('join_group_with_conversation', { p_group_id: g.id }); if (error) { setStatus(`Could not join group: ${error.message}`); return; } setJoinedGroupIds(current => current.includes(g.id) ? current : [...current, g.id]); const joinedConversationId = conversationId || g.conversation_id!; await supabase.from('hidden_conversations').delete().eq('user_id', userId).eq('conversation_id', joinedConversationId); setSelectedConversation({id: joinedConversationId, title:g.name,kind:'group',avatarUrl:g.avatar_url}); setTab('Messages'); await loadConversations(); })(); }}><span className="rc-group-icon">{g.avatar_url ? <img src={g.avatar_url} alt=""/> : <Users size={22}/>}</span><span className="rc-group-info"><strong>{g.name}</strong><small>MR RICH CONNECT community</small></span><span className="rc-arrow">→</span></button><div className="rc-group-row-actions">{joinedGroupIds.includes(g.id) && <button type="button" className="rc-group-leave-action" onClick={() => void leaveGroup(g.id, g.name)} aria-label={`Leave ${g.name}`} title="Leave group">Leave</button>}{(g.created_by === userId || isAdmin) && <button type="button" className="rc-group-settings-action" aria-label={`Settings for ${g.name}`} title="Group settings" onClick={() => openGroupSettings(g)}><Settings size={17}/></button>}</div>
</div>)}</div>{groups.length === 0 &&
<div className="rc-empty-state"><div className="rc-empty-icon"><Users size={27}/></div><h2>No groups yet</h2><p>Create the first group for your community.</p><button className="rc-primary" onClick={() => setShowGroup(true)}><Plus size={16}/> Create group</button></div>}</section>}

      {page.name === 'Feed' && <section className="rc-content-section rc-campus-feed-list">
        {(() => {
          const active = statusRows.filter((row:any)=>!row.pending && new Date(row.expires_at).getTime()>Date.now());
          const sorted = [...active].sort((a:any,b:any)=>{
            const av=viewedFeedIds.includes(String(a.id)); const bv=viewedFeedIds.includes(String(b.id));
            if(av!==bv)return av?1:-1;
            const ae=(feedViewCounts[a.id]||0)+(feedLikeCounts[a.id]||0)*2+(feedCommentCounts[a.id]||0)*3;
            const be=(feedViewCounts[b.id]||0)+(feedLikeCounts[b.id]||0)*2+(feedCommentCounts[b.id]||0)*3;
            return be-ae || (Date.parse(b.created_at||'')||0)-(Date.parse(a.created_at||'')||0);
          });
          const ownPending=statusRows.filter((row:any)=>row.pending);
          const rows=[...ownPending,...sorted];
          if(userId&&!rows.some((row:any)=>row.user_id===userId)) rows.unshift({id:null,user_id:userId,caption:'Create your first Campus Feed',created_at:new Date().toISOString()});
          return rows.length ? rows.map((row:any)=>{
            const member=profiles.find(p=>p.id===row.user_id); const isViewed=viewedFeedIds.includes(String(row.id));
            const photo=(row.media_type==='video'?null:row.image_preview)||(row.image_path?supabase?.storage.from('status-images').getPublicUrl(row.image_path).data.publicUrl:null); const videoPreview=row.video_path?supabase?.storage.from('status-images').getPublicUrl(row.video_path).data.publicUrl:(row.pending&&row.media_type==='video'?row.image_preview:null);
            const premium=member?.premium_status==='active';
            return <button type="button" className={`rc-campus-feed-row ${isViewed?'is-viewed':'is-unviewed'} ${row.pending?'is-pending':''}`} key={row.id||`own-${row.user_id}`} onClick={()=>row.pending?undefined:row.id?void openStatusViewer(row.id):(setStatusOpen(true),setStatusComposerOpen(true))}>
              <span className="rc-campus-feed-preview-circle">{row.video_path&&row.thumbnail_path?<img src={supabase?.storage.from('status-images').getPublicUrl(row.thumbnail_path).data.publicUrl} alt="Video thumbnail"/>:row.video_path&&feedPreviewThumbnailMap[String(row.id)]?<img src={feedPreviewThumbnailMap[String(row.id)]} alt="Video thumbnail"/>:videoPreview?<video src={videoPreview} crossOrigin="anonymous" muted playsInline preload="auto" onLoadedData={e=>{const video=e.currentTarget;const id=String(row.id||'');if(!id||feedPreviewThumbnailCache.current[id])return;try{const canvas=document.createElement('canvas');const scale=Math.min(1,480/Math.max(video.videoWidth||480,video.videoHeight||480));canvas.width=Math.max(1,Math.round((video.videoWidth||480)*scale));canvas.height=Math.max(1,Math.round((video.videoHeight||480)*scale));const context=canvas.getContext('2d');if(!context)return;context.drawImage(video,0,0,canvas.width,canvas.height);const thumbnail=canvas.toDataURL('image/jpeg',0.72);feedPreviewThumbnailCache.current[id]=thumbnail;setFeedPreviewThumbnailMap(old=>({...old,[id]:thumbnail}));}catch{}}}/>:photo?<img src={photo} alt="Feed preview"/>:<span className="rc-campus-text-preview" style={{background:campusTextBackground(String(row.id||row.user_id))}}>{row.caption?.slice(0,70)||<Newspaper size={24}/>}</span>}</span>
              <span className="rc-campus-feed-identity"><strong>@{member?.nickname||'Your Feed'} {premium&&<BadgeCheck className="rc-campus-feed-tick" size={15}/>}</strong><small>{member?.level||'Campus member'}</small>{row.pending&&<small className="rc-campus-feed-pending">Sending…</small>}</span>
              {row.id&&<span className="rc-campus-feed-stats"><span><Eye size={13}/>{feedViewCounts[row.id]||0}</span><span><Heart size={13}/>{feedLikeCounts[row.id]||0}</span><span><MessageSquare size={13}/>{feedCommentCounts[row.id]||0}</span><span><Repeat size={13}/>{feedRepostCounts[row.id]||0}</span></span>}
            </button>;
          }) : <div className="rc-empty-state"><div className="rc-empty-icon"><Newspaper size={26}/></div><h2>Your campus feed is quiet</h2><p>Share a moment or check back when your community posts.</p><button type="button" onClick={()=>{setStatusOpen(true);setStatusComposerOpen(true);}}>Create a feed <Plus size={15}/></button></div>;
        })()}
        {tab === 'Feed' && typeof document !== 'undefined' && createPortal(<button type="button" aria-label="Add Feed" title="Add Feed" className="rc-feature-fab rc-feed-add-fab rc-feed-add-fab-static" onClick={()=>{setStatusOpen(true);setStatusComposerOpen(true);setStatusComposerMode('choose');setStatusCaption('');setStatusLink('');setStatusImage(null);setStatusVideo(null);setStatusMusicId('');void loadStatuses();}}><Plus size={20}/></button>,document.body)}
      </section>}

      {page.name === 'Requests' && <section className="rc-content-section">
        {incomingRequests.length > 0 ? <div className="rc-group-list">{incomingRequests.map(request => <article className="rc-person-card rc-request-slim" key={request.id}><div className="rc-request-top"><button type="button" className="rc-avatar rc-avatar-large rc-request-profile-trigger" onClick={() => setPublicProfile(profiles.find(p => p.id === request.sender_id) || { id: request.sender_id, nickname: request.sender_nickname, level: null, college: null, school: null, avatar_url: request.sender_avatar_url || null, premium_status: request.sender_premium_status || 'inactive', premium_title: request.sender_premium_title || null })}>{request.sender_avatar_url ? <img src={request.sender_avatar_url} alt=""/> : request.sender_nickname[0]?.toUpperCase() || 'M'}</button><div className="rc-request-details"><h3>@{request.sender_nickname}{request.sender_premium_status === 'active' && <BadgeCheck className="rc-premium-tick" size={15}/>} {request.sender_premium_status === 'active' && request.sender_premium_title && <small className="rc-premium-title">{request.sender_premium_title}</small>}</h3><p>Wants to start a private conversation.</p><small>{new Date(request.created_at).toLocaleDateString()}</small></div></div><div className="rc-request-actions"><button className="rc-secondary" disabled={requestBusy === request.id} onClick={() => void respondToRequest(request.id, 'decline')}>Decline</button><button className="rc-primary" disabled={requestBusy === request.id} onClick={() => void respondToRequest(request.id, 'accept')}>{requestBusy === request.id ? 'Please wait…' : 'Accept'}</button></div></article>)}</div> : <div className="rc-empty-state"><div className="rc-empty-icon"><Bell size={27}/></div><h2>{requests ? `${requests} pending request${requests === 1 ? '' : 's'}` : 'No new requests'}</h2><p>{requests ? 'A request exists, but the request details could not be loaded. Check the status message above and your Supabase policies.' : 'When someone sends you a message request, it will appear here.'}</p></div>}</section>}

      {page.name === 'My Profile' && <section className="rc-profile-page">{profileExists ? <><div className="rc-profile-card rc-profile-card-holo"><ProfileAvatarScene profile={{ id: userId || 'self', nickname: nickname || profileForm.nickname, level: profileForm.level || null, college: profileForm.college || null, school: profileForm.school || null, department: profileForm.department || null, avatar_url: profileForm.avatar_url || null, premium_status: profiles.find(p => p.id === userId)?.premium_status || 'inactive', premium_title: profileForm.premium_title, total_online_seconds: profiles.find(p => p.id === userId)?.total_online_seconds || 0 }} /><div className="rc-profile-avatar-actions"><label className="rc-avatar-upload-action"><Pencil size={15}/> {avatarUploading ? 'Uploading…' : 'Update Avatar Image'}<input className="rc-hidden-file" type="file" accept="image/*" onChange={e => void uploadAvatar(e.target.files?.[0])} disabled={avatarUploading}/></label></div><h2>@{nickname}{profiles.find(p => p.id === userId)?.premium_status === 'active' && <BadgeCheck className="rc-premium-tick" size={19}/>}</h2>{profiles.find(p => p.id === userId)?.premium_status === 'active' && profileForm.premium_title && <p className="rc-premium-title">{profileForm.premium_title}</p>}<div className="rc-lifetime-summary"><strong className={`rc-experience-title rc-rank-${getExperienceTitle(profiles.find(p => p.id === userId)?.total_online_seconds).toLowerCase().replace(' ', '-')}`}>{getExperienceTitle(profiles.find(p => p.id === userId)?.total_online_seconds)}</strong><strong className="rc-lifetime-hours">{Math.floor((profiles.find(p => p.id === userId)?.total_online_seconds || 0) / 3600)} <span>lifetime hours</span></strong></div><div className="rc-referral-summary"><span>People invited</span><strong>{myReferralCount}</strong></div><div className="rc-profile-actions"><button className="rc-primary" onClick={() => { setEditingProfile(true); setShowProfile(true); }}><Pencil size={16}/> Edit profile</button><button type="button" className="rc-profile-premium-button" onClick={() => setTab('Premium')}><Crown size={16}/> Premium</button></div></div><div className="rc-privacy-card"><ShieldCheck size={20}/><div><strong>Your information stays private</strong><p>Your name, phone number, department and email aren't shown on your public profile.</p></div></div></> : <div className="rc-empty-state"><div className="rc-empty-icon"><UserRound size={27}/></div><h2>Create your profile</h2><p>Choose a nickname and add your school details to join the community.</p><button className="rc-primary" onClick={openProfileEditor}>Create profile <Plus size={16}/></button></div>}{<section className="rc-content-section rc-online-rankings"><div className="rc-section-title"><div><h2>Community rankings</h2><p>Members ranked by recorded online hours.</p></div></div><div className="rc-group-list">{(() => { const ranked = [...profiles].sort((a,b)=>rankingSeconds(b)-rankingSeconds(a)); const top = ranked.slice(0,10); const meIndex = ranked.findIndex(p => p.id === userId); if (meIndex >= 10 && meIndex >= 0) top.push(ranked[meIndex]); return top.map(p => { const rank = ranked.findIndex(r => r.id === p.id) + 1; return <div className={`rc-group-row ${p.id === userId ? 'rc-current-rank' : ''}`} key={p.id}><span className="rc-group-icon">#{rank > 999 ? '999+' : rank}</span><span className="rc-group-info"><strong>@{p.nickname}{p.premium_status === 'active' ? ' ★' : ''}</strong><small className={`rc-rank-${getExperienceTitle(p.total_online_seconds).toLowerCase().replace(' ', '-')}`}>{getExperienceTitle(p.total_online_seconds)}{p.premium_status === 'active' && p.premium_title ? ` · ${p.premium_title}` : ''}</small></span><span className="rc-arrow">{Math.floor(rankingSeconds(p)/3600)}<span className="rc-hour-unit">h</span></span></div>; }); })()}</div></section>}</section>}

      {page.name === 'Premium' && <section className="rc-content-section rc-premium-page">
        <button className="rc-secondary rc-premium-back" onClick={() => setTab('My Profile')}><ArrowLeft size={16}/> Back to profile</button>
        <div className="rc-profile-card" style={{ maxWidth: 620, margin: '0 auto', padding: 28 }}>
          <div className="rc-empty-icon" style={{ margin: '0 auto 16px' }}><Crown size={30}/></div>
          <span className="rc-eyebrow">MR RICH CONNECT MEMBERSHIP</span>
          <h2 style={{ fontSize: 30, margin: '12px 0' }}>Go Premium</h2>
          <p>Pay ₦1,500 for one month (30 days) of MR RICH CONNECT Premium.</p>
          <div style={{ margin: '24px 0', padding: 20, border: '1px solid rgba(15,82,186,.35)', borderRadius: 16 }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: '#0F52BA' }}>₦1,500 <span style={{ fontSize: 15, fontWeight: 500 }}> / month</span></div>
            <p style={{ marginBottom: 0 }}>Your payment covers 30 days of Premium membership from successful payment confirmation. It is not a lifetime subscription.</p>
          </div>
          <ul style={{ textAlign: 'left', lineHeight: 2, paddingLeft: 22 }}>
            <li>Premium Member title on your profile</li>
            <li>Distinct Premium status in the community</li>
            <li>Secure payment through Paystack</li>
          </ul>
          {profileForm && profileExists && profileForm.nickname && <p className="rc-muted">Signed in as @{nickname}</p>}
          {profiles.find(p => p.id === userId)?.premium_status === 'active'
            ? <div className="rc-notice"><Crown size={18}/><span>Your Premium membership is active{profiles.find(p => p.id === userId)?.premium_title ? ` — ${profiles.find(p => p.id === userId)?.premium_title}` : ''}.</span></div>
            : <button className="rc-primary rc-full" disabled={premiumBusy} onClick={() => void startPremiumPayment()}><Crown size={17}/>{premiumBusy ? 'Connecting to Paystack…' : 'Upgrade to Premium — ₦1,500'}</button>}
          <p className="rc-muted" style={{ fontSize: 12, marginTop: 14 }}>Your membership activates only after Paystack confirms successful payment.</p>
        </div>
      </section>}
      </section>;
      })}
    </div></div>
    </>}



    {userId && !lastManStandingOpen && !selectedConversation && !marketplaceOpen && typeof document !== 'undefined' && createPortal(<nav className="rc-bottom-nav" aria-label="Main navigation">{NAV_ITEMS.filter(item => item.name !== 'Premium' && item.name !== 'Requests').map(item => <button key={item.name} className={`rc-bottom-item ${tab === item.name ? 'active' : ''}`} onClick={() => { if (tab === item.name) return; if (pageSwipeStageRef.current) { pageSwipeStageRef.current.style.transition = 'none'; pageSwipeStageRef.current.style.transform = ''; } setPageSwipeAnimating(false); setPageSwipeOffset(0); setTab(item.name); setShowProfile(false); setShowGroup(false); setShowEmojiPicker(false); }}><span className="rc-bottom-icon"><item.icon size={24} strokeWidth={tab === item.name ? 2.5 : 2}/>{item.name === 'Requests' && requests > 0 && <i className="rc-nav-badge">{requests > 99 ? '99+' : requests}</i>}{item.name === 'Messages' && Object.values(unreadCounts).reduce((sum, n) => sum + (n || 0), 0) > 0 && <i className="rc-nav-badge">{Object.values(unreadCounts).reduce((sum, n) => sum + (n || 0), 0) > 99 ? '99+' : Object.values(unreadCounts).reduce((sum, n) => sum + (n || 0), 0)}</i>}</span><span className="rc-bottom-label">{item.name === 'My Profile' ? 'Profile' : item.name}</span></button>)}</nav>,document.body)}

    {userId && !lastManStandingOpen && !lastManStandingIntro && !selectedConversation && !showProfile && !showGroup && !showEmojiPicker && !marketplaceOpen && tab !== 'Feed' && !inviteOpen && <div className="rc-features-wrap" style={invitePosition ? { left: invitePosition.x, top: invitePosition.y, right: 'auto', bottom: 'auto' } : undefined}>
      <button type="button" className="rc-features-button" onPointerDown={e => { inviteWasDragged.current=false; const r=e.currentTarget.getBoundingClientRect(); inviteDrag.current={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,originX:invitePosition?.x??r.left,originY:invitePosition?.y??r.top}; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e=>{const d=inviteDrag.current;if(!d||d.pointerId!==e.pointerId)return;if(Math.abs(e.clientX-d.startX)>5||Math.abs(e.clientY-d.startY)>5)inviteWasDragged.current=true;const r=e.currentTarget.getBoundingClientRect();const minY=Math.min(220,Math.max(8,window.innerHeight-r.height-8));setInvitePosition({x:Math.max(8,Math.min(window.innerWidth-r.width-8,d.originX+e.clientX-d.startX)),y:Math.max(minY,Math.min(window.innerHeight-r.height-8,d.originY+e.clientY-d.startY))});}} onPointerUp={e=>{if(inviteDrag.current?.pointerId===e.pointerId)inviteDrag.current=null;}} onPointerCancel={()=>{inviteDrag.current=null;}} onClick={()=>{if(inviteWasDragged.current){inviteWasDragged.current=false;return;}setFeaturesMenuOpen(v=>!v);}} aria-label="Open Features menu" aria-expanded={featuresMenuOpen}><Sparkles size={22}/>{unreadAnnouncementCount>0&&<i className="rc-features-badge">{unreadAnnouncementCount>99?'99+':unreadAnnouncementCount}</i>}</button>
      {featuresMenuOpen&&<div className="rc-features-menu"><button onClick={()=>{setFeaturesMenuOpen(false);openDailyQuestion();}}> <CircleHelp size={17}/> QUESTION OF THE DAY{questionHasUnreadAnswers?' · NEW':''}</button><button onClick={()=>{setFeaturesMenuOpen(false);setLastManStandingIntro(true);}}> <Trophy size={17}/> LAST MAN STANDING</button><button onClick={()=>{setFeaturesMenuOpen(false);setMatchMakerOpen(true);setMatchGenerated(false);}}> <Users size={17}/> Match Maker</button><button onClick={()=>{setFeaturesMenuOpen(false);setContestOpen(true);setActiveContest(null);setContestResults(null);void loadContests();}}> <Trophy size={17}/> Contest</button><button onClick={()=>{setFeaturesMenuOpen(false);setMarketplaceIntro(true);}}><Store size={17}/> Marketplace</button><button onClick={()=>{setFeaturesMenuOpen(false);void openInviteCard();}}><UserPlus size={17}/> Invite</button><button onClick={()=>{setFeaturesMenuOpen(false);void loadAnnouncements();setAnnouncementOpen(true);setUnreadAnnouncementCount(0);}}><Megaphone size={17}/> Announcements{unreadAnnouncementCount>0&&<i className="rc-features-badge">{unreadAnnouncementCount}</i>}</button></div>}
    </div>}


    {userId && lastManStandingIntro && typeof document !== 'undefined' && createPortal(<div className="lms-entry-intro" role="status" aria-label="Entering Last Man Standing"><div className="lms-entry-emblem"><Trophy size={42} strokeWidth={1.7}/></div><div className="lms-entry-kicker">THE REPUBLIC PRESENTS</div><div className="lms-entry-title">LAST MAN<br/>STANDING</div><div className="lms-entry-rule"><i/></div><div className="lms-entry-subtitle">ONE CROWN. ONE SURVIVOR.</div></div>,document.body)}

    {userId && marketplaceIntro && typeof document !== 'undefined' && createPortal(<div className="market-entry-intro" role="status" aria-label="Entering MR RICH MARKET"><div className="market-entry-orbit market-entry-orbit-one"/><div className="market-entry-orbit market-entry-orbit-two"/><div className="market-entry-emblem"><Store size={43} strokeWidth={1.65}/><span><Sparkles size={15}/></span></div><div className="market-entry-kicker">DISCOVER · BUY · SELL</div><div className="market-entry-title">MR RICH <em>MARKET</em></div><div className="market-entry-rule"><i/></div><div className="market-entry-subtitle">YOUR CAMPUS. YOUR MARKETPLACE.</div></div>,document.body)}

    {userId && lastManStandingOpen && <LastManStanding supabase={supabase} userId={userId} onClose={()=>setLastManStandingOpen(false)}/> }

    {userId && matchMakerOpen && <div className="rc-match-backdrop" onClick={()=>setMatchMakerOpen(false)}><section className="rc-match-panel" onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Match Maker"><header><div><span className="rc-match-kicker">MR RICH CONNECT</span><h2>Match Maker</h2><p>Discover people with a similar campus profile and personality.</p></div><button type="button" className="rc-match-close" onClick={()=>setMatchMakerOpen(false)} aria-label="Close"><X size={19}/></button></header><div className="rc-match-fields"><label>Level<select value={matchFilters.level} onChange={e=>setMatchFilters(v=>({...v,level:e.target.value}))}><option value="">Any level</option>{PROFILE_LEVELS.map(v=><option key={v} value={v}>{v}</option>)}</select></label><label>Department<select value={matchFilters.department} onChange={e=>setMatchFilters(v=>({...v,department:e.target.value}))}><option value="">Any department</option>{Array.from(new Set(profiles.map(p=>p.department).filter(Boolean) as string[])).sort().map(v=><option key={v} value={v}>{v}</option>)}</select></label><label>College / Faculty<select value={matchFilters.college} onChange={e=>setMatchFilters(v=>({...v,college:e.target.value}))}><option value="">Any college or faculty</option>{Array.from(new Set(profiles.map(p=>p.college).filter(Boolean) as string[])).sort().map(v=><option key={v} value={v}>{v}</option>)}</select></label><label>School<select value={matchFilters.school} onChange={e=>setMatchFilters(v=>({...v,school:e.target.value}))}><option value="">Any school</option>{Array.from(new Set(profiles.map(p=>p.school).filter(Boolean) as string[])).sort().map(v=><option key={v} value={v}>{v}</option>)}</select></label></div><div className="rc-match-traits"><strong>Personality preferences</strong><p>Select traits you would enjoy in a match. Matching checks profile bios for these self-described keywords.</p><div>{matchTraitOptions.map(trait=><label key={trait} className={matchTraits.includes(trait)?'selected':''}><input type="checkbox" checked={matchTraits.includes(trait)} onChange={e=>setMatchTraits(old=>e.target.checked?[...old,trait]:old.filter(t=>t!==trait))}/>{trait}</label>)}</div></div><button type="button" className="rc-match-generate" onClick={()=>setMatchGenerated(true)}><Sparkles size={17}/> Generate matches</button>{matchGenerated && <div className="rc-match-results"><strong>{generatedMatches.length} potential {generatedMatches.length===1?'match':'matches'} found</strong>{generatedMatches.length?generatedMatches.slice(0,30).map(({person,traitScore})=><div className="rc-match-person" key={person.id}>{person.avatar_url?<img src={person.avatar_url} alt=""/>:<span className="rc-match-avatar">{person.nickname.slice(0,1).toUpperCase()}</span>}<div><b>@{person.nickname}</b><small>{[person.level&&`${person.level} level`,person.department,person.college,person.school].filter(Boolean).join(' · ')}</small>{matchTraits.length>0&&<small>{traitScore?`${traitScore} personality keyword${traitScore===1?'':'s'} found in bio`:'No selected personality keywords found in bio'}</small>}</div><button type="button" onClick={()=>{setMatchMakerOpen(false);setTab('Discover');setDiscoverQuery(person.nickname);}}>View</button></div>):<p className="rc-match-empty">No profiles match those campus filters yet. Try widening your options.</p>}</div>}<p className="rc-match-note">Personality results are indicative only and depend on what members have written in their bios. They are not psychological assessments.</p></section></div>}

    {userId && contestOpen && <div className="rc-contest-screen">
      <header className="rc-contest-header"><button type="button" className="rc-icon-btn" onClick={()=>{if(contestComposerOpen){setContestComposerOpen(false);}else{setContestOpen(false);setActiveContest(null);}}} aria-label="Back"><ArrowLeft size={20}/></button><div><h1>Contests</h1><p>Share your choice. See the community result.</p></div></header>
      <div className="rc-contest-content">
        {!activeContest && <>
          {contestComposerOpen && <div className="rc-feature-compose-page"><div className="rc-feature-compose-top"><button type="button" className="rc-icon-btn" onClick={()=>setContestComposerOpen(false)} aria-label="Back to contests"><ArrowLeft size={20}/></button><strong>New contest</strong></div><form className="rc-contest-composer" onSubmit={publishContest}>
            <div className="rc-contest-composer-title"><Trophy size={20}/><h2>Add contest</h2></div>
            <label className="rc-contest-label">Contest question<textarea value={contestQuestion} onChange={e=>setContestQuestion(e.target.value)} maxLength={500} placeholder="What would you like the community to choose?" required/></label>
            <label className="rc-contest-label">Contest expiry date &amp; time<input type="datetime-local" value={contestExpiresAt} min={contestExpiryBounds().min} max={contestExpiryBounds().max} onChange={e=>setContestExpiresAt(e.target.value)} required/><small>Choose when voting should close. The expiry must be within 7 days of publishing.</small></label>
            <input ref={contestCoverInputRef} type="file" accept="image/*" hidden onChange={e=>setContestCover(e.target.files?.[0]||null)}/>
            <button type="button" className="rc-contest-image-button" onClick={()=>contestCoverInputRef.current?.click()}><ImagePlus size={18}/>{contestCover ? contestCover.name : 'Add optional cover image (16:5)'}</button>
            {contestCover && <img className="rc-contest-cover-preview" src={URL.createObjectURL(contestCover)} alt="Contest cover preview"/>}
            <div className="rc-contest-options-heading"><strong>Answer options</strong><small>Add a caption and optional image for each answer.</small></div>
            {contestOptions.map((option,index)=><div className="rc-contest-option-editor" key={index}><label className="rc-contest-label">Option {index+1}<input value={option.caption} onChange={e=>setContestOptions(old=>{const next=old.map((o,i)=>i===index?{...o,caption:e.target.value}:o);if(index===old.length-1&&e.target.value.trim())next.push({caption:''});return next;})} placeholder="Type an answer…"/></label><label className="rc-contest-image-button"><ImagePlus size={16}/>{option.imageFile ? option.imageFile.name : 'Add option image'}<input type="file" accept="image/*" onChange={e=>setContestOptions(old=>old.map((o,i)=>i===index?{...o,imageFile:e.target.files?.[0]||null}:o))}/></label>{option.imageFile && <img className="rc-contest-option-preview" src={URL.createObjectURL(option.imageFile)} alt="Option preview"/>}</div>)}
            <button type="submit" className="rc-primary rc-full" disabled={contestBusy || !contestExpiresAt}>{contestBusy?'Publishing…':'Publish contest'}</button>
          </form></div>}
          {!contestComposerOpen && <><section className="rc-contest-recent"><h2>Recent contests</h2><div className="rc-contest-strip">{contests.length?contests.map(contest=><div className="rc-contest-share-row" key={contest.id}><button type="button" className="rc-contest-bubble" onClick={()=>void openContest(contest)}>{contest.cover_image_path?<img src={contestImageUrl(contest.cover_image_path)} alt=""/>:<span className="rc-contest-no-cover"><Trophy size={22}/></span>}<strong>{contest.question}</strong><small>@{contest.author_nickname}</small></button><button type="button" className="rc-contest-share-button" onClick={()=>void shareContest(contest)} aria-label="Share this contest"><Share2 size={17}/><span>Share</span></button></div>):<p className="rc-contest-empty">No contests have been published yet.</p>}</div></section><button type="button" className="rc-feature-fab" onClick={()=>setContestComposerOpen(true)}><Plus size={19}/> Add Contest</button></>}
        </>}
        {activeContest && <section className="rc-contest-vote-card"><button type="button" className="rc-secondary" onClick={()=>{setActiveContest(null);setContestResults(null);}}> <ArrowLeft size={16}/> All contests</button>{activeContest.cover_image_path&&<img className="rc-contest-view-cover" src={contestImageUrl(activeContest.cover_image_path)} alt="Contest cover"/>}<h2>{activeContest.question}</h2><p className="rc-contest-author">Posted by @{activeContest.author_nickname}</p><button type="button" className="rc-contest-share-button rc-contest-detail-share" onClick={()=>void shareContest(activeContest)}><Share2 size={17}/> Share this contest</button><div className="rc-contest-vote-options">{activeContest.options.map((option,index)=>{const result=contestResults?.find(r=>r.id===option.id);const pct=Number(result?.percentage)||0;const voted=!!contestResults;return <button type="button" key={option.id||index} className={`rc-contest-vote-option ${contestVotedOption===option.id?'selected':''} ${voted?'has-results':''}`} disabled={voted||!!contestVotedOption&&!!contestResults} onClick={()=>setContestVotedOption(option.id||null)}>{option.image_path&&<img src={contestImageUrl(option.image_path)} alt=""/>}<span className="rc-contest-vote-option-text">{option.caption}</span>{voted&&<><span className="rc-contest-result-track"><i style={{width:`${pct}%`}}/></span><small>{pct.toFixed(1)}% · {result?.votes||0} votes</small></>}</button>})}</div>{!contestResults&&<button type="button" className="rc-primary rc-full" disabled={!contestVotedOption||contestVoteBusy} onClick={()=>void voteContest()}>{contestVoteBusy?'Submitting vote…':'Vote'}</button>}{contestResults&&<p className="rc-contest-result-note">Current results · updated after your vote</p>}</section>}
        {activeContest && <><button type="button" className="rc-contest-stats-fab" onClick={()=>void openContestStats()} aria-label="View contest statistics"><BarChart3 size={18}/> Stats</button>{contestStatsOpen && <div className="rc-contest-stats-backdrop" onClick={()=>setContestStatsOpen(false)}><section className="rc-contest-stats-panel" onClick={e=>e.stopPropagation()}><header><strong>Contest statistics</strong><button type="button" onClick={()=>setContestStatsOpen(false)} aria-label="Close statistics"><X size={18}/></button></header><p>{activeContest.question}</p>{contestStatsBusy ? <div className="rc-contest-stats-empty">Loading results…</div> : contestStatsResults?.length ? <div className="rc-contest-stats-bars">{activeContest.options.map((option,index)=>{const result=contestStatsResults.find(item=>item.id===option.id);const pct=Math.max(0,Math.min(100,Number(result?.percentage)||0));return <div className="rc-contest-stats-row" key={option.id||index}><div><strong>{option.caption}</strong><small>{pct.toFixed(1)}% · {result?.votes||0} votes</small></div><span><i style={{width:`${pct}%`}}/></span></div>})}</div> : <div className="rc-contest-stats-empty">No votes have been recorded yet.</div>}</section></div>}</>}
      </div>
    </div>}

    {statusViewerOpen && typeof document !== 'undefined' && createPortal(
      <div className="rc-status-screen" onClick={() => setStatusViewerOpen(false)}>
        <section
          className={`rc-status-viewer ${statusPaused ? 'is-paused' : ''}`}
          onClick={e => e.stopPropagation()}
          onDoubleClick={e => { if ((e.target as HTMLElement).closest('.rc-feed-actions,.rc-status-close,.rc-status-visit-link,button,a')) return; const item=statusViewerItems[statusViewerIndex]; if(item){ showFeedHeart(); if(!feedLikedIds.includes(item.id)) void likeFeedStatus(item.id); } }}
          onPointerDown={e => { if (e.pointerType !== 'touch') pauseStatusViewer(); }}
          onPointerUp={e => { if (e.pointerType !== 'touch') resumeStatusViewer(); }}
          onPointerCancel={e => { if (e.pointerType !== 'touch') resumeStatusViewer(); }}
          onContextMenu={e => e.preventDefault()}
          onTouchStart={e=>{const t=e.touches[0];const target=e.target as HTMLElement;if(target.closest('.rc-feed-actions,.rc-status-close,.rc-status-visit-link,button,a')){feedTouchStart.current=null;return;}feedTouchStart.current={x:t.clientX,y:t.clientY};feedSwipeTargetRef.current=null;setFeedSwipeOffset(0);setFeedSwipeTargetIndex(null);}}
          onTouchMove={e=>{const start=feedTouchStart.current;if(!start||!statusViewerItems[statusViewerIndex])return;const t=e.touches[0];const dx=t.clientX-start.x;const dy=t.clientY-start.y;if(Math.abs(dy)<Math.abs(dx)*1.15)return;e.preventDefault();const direction: -1|1=dy<0?-1:1;setFeedSwipeDirection(direction);const target=Math.max(0,Math.min(statusViewerItems.length-1,statusViewerIndex+(dy<0?1:-1)));if(target===statusViewerIndex){feedSwipeTargetRef.current=null;setFeedSwipeTargetIndex(null);setFeedSwipeOffset(0);return;}feedSwipeTargetRef.current=target;setFeedSwipeTargetIndex(target);setFeedSwipeOffset(Math.max(-window.innerHeight,Math.min(window.innerHeight,dy)));}}
          onTouchEnd={e=>{const start=feedTouchStart.current;feedTouchStart.current=null;if(!start)return;const t=e.changedTouches[0];const dx=t.clientX-start.x;const dy=t.clientY-start.y;const target=feedSwipeTargetRef.current;if(Math.abs(dy)>=65&&Math.abs(dy)>Math.abs(dx)*1.15&&target!==null&&target!==undefined){if(feedTapTimerRef.current!==null){window.clearTimeout(feedTapTimerRef.current);feedTapTimerRef.current=null;}feedTapRef.current=null;beginFeedSwipeTransition(target,dy<0?-1:1);return;}feedSwipeTargetRef.current=null;setFeedSwipeOffset(0);setFeedSwipeTargetIndex(null);if(Math.abs(dx)>12||Math.abs(dy)>12)return;const now=Date.now();const previous=feedTapRef.current;const item=statusViewerItems[statusViewerIndex];if(previous&&now-previous.at<320&&Math.hypot(t.clientX-previous.x,t.clientY-previous.y)<52){if(feedTapTimerRef.current!==null)window.clearTimeout(feedTapTimerRef.current);feedTapTimerRef.current=null;feedTapRef.current=null;if(item){showFeedHeart();if(!feedLikedIds.includes(item.id))void likeFeedStatus(item.id);}return;}feedTapRef.current={at:now,index:statusViewerIndex,x:t.clientX,y:t.clientY};if(feedTapTimerRef.current!==null)window.clearTimeout(feedTapTimerRef.current);feedTapTimerRef.current=window.setTimeout(()=>{feedTapTimerRef.current=null;feedTapRef.current=null;const video=document.querySelector<HTMLVideoElement>('.rc-status-viewer .rc-feed-slide-layer:not(.rc-feed-swipe-preview) video');if(video){if(video.paused){void video.play().catch(()=>{});setStatusPaused(false);}else{video.pause();setStatusPaused(true);}}},320);}}
          onTouchCancel={()=>{feedTouchStart.current=null;feedSwipeTargetRef.current=null;setFeedSwipeOffset(0);setFeedSwipeTargetIndex(null);}}
          aria-label="Status viewer"
        >
          {statusViewerItems[statusViewerIndex] && <>
          <div key={statusViewerItems[statusViewerIndex].id} className={`rc-feed-slide-layer ${feedSwipeTargetIndex!==null?'feed-is-dragging':''}`} style={{transform:`translate3d(0, ${feedSwipeOffset}px, 0)`,transition:feedSwipeAnimating?'transform 240ms cubic-bezier(.22,.72,.2,1)':'none'}}>
            {(() => { const feed = statusViewerItems[statusViewerIndex]; const music = CAMPUS_FEED_MUSIC.find(track => track.id === feed.music_id); return <>{feed.video_path ? <video className="rc-status-image rc-status-video" src={supabase?.storage.from('status-images').getPublicUrl(feed.video_path).data.publicUrl} autoPlay loop playsInline muted={Boolean(music)}/> : feed.image_path ? <img className="rc-status-image" src={supabase?.storage.from('status-images').getPublicUrl(feed.image_path).data.publicUrl} alt="Status"/> : <div className="rc-status-text-only-content" style={{background:campusTextBackground(String(feed.id))}}>{feed.caption}</div>}{music && <><audio key={`${feed.id}-${music.id}`} className="rc-feed-music-audio" src={`/music/${music.file}`} autoPlay loop preload="auto" muted={feedMusicMuted} onPlay={()=>setFeedMusicPlaying(true)} onPause={()=>setFeedMusicPlaying(false)}/><div className="rc-feed-music-label"><AudioLines size={14}/><span>{music.title}</span><button type="button" onClick={e=>{e.stopPropagation();const audio=document.querySelector<HTMLAudioElement>('.rc-feed-music-audio');if(!audio)return;if(audio.paused){audio.muted=false;setFeedMusicMuted(false);void audio.play().catch(()=>{});}else{audio.pause();}}}>{feedMusicPlaying?'Pause':'Play'}</button><button type="button" onClick={e=>{e.stopPropagation();const next=!feedMusicMuted;const audio=document.querySelector<HTMLAudioElement>('.rc-feed-music-audio');if(audio)audio.muted=next;setFeedMusicMuted(next);}}>{feedMusicMuted?'Unmute':'Mute'}</button></div></>}</>; })()}
            {(() => { const poster = profiles.find(p => p.id === statusViewerItems[statusViewerIndex].user_id); return <div className="rc-feed-poster"><strong>@{poster?.nickname || 'Member'}</strong><span>{poster?.level || 'Campus member'} · {poster?.department || poster?.college || ''}</span></div>; })()}
            <button type="button" className="rc-status-close" onClick={() => setStatusViewerOpen(false)} aria-label="Close status"><X size={22}/></button>


            {feedHeartBurst && <div className="rc-feed-heart-burst" aria-hidden="true"><Heart size={92} fill="#0F52BA" color="#0F52BA" strokeWidth={1.5}/></div>}
            {(statusViewerItems[statusViewerIndex].image_path || statusViewerItems[statusViewerIndex].video_path) && <div className="rc-status-caption rc-feed-caption"><p>{statusViewerItems[statusViewerIndex].caption}</p></div>}
            <div className="rc-feed-actions" onPointerDown={e=>e.stopPropagation()}>
              <button type="button" aria-label="Like feed" onClick={e=>{e.stopPropagation();if(!requireFeedSignup())void toggleFeedLike();}}><Heart size={25} color="#0F52BA" fill={feedLikedIds.includes(statusViewerItems[statusViewerIndex].id)?'#0F52BA':'none'}/><small>{feedLikeCounts[statusViewerItems[statusViewerIndex].id]||0}</small></button>
              <button type="button" aria-label="Comment on feed" onClick={e=>{e.stopPropagation();if(!requireFeedSignup())void openFeedComments();}}><MessageSquare size={24}/><small>{feedCommentCounts[statusViewerItems[statusViewerIndex].id]||0}</small></button>
              <button type="button" aria-label="Repost feed" onClick={e=>{e.stopPropagation();if(!requireFeedSignup())void repostFeed();}}><Repeat size={24}/><small>Repost</small></button>
              <button type="button" aria-label="Share feed" onClick={e=>{e.stopPropagation();void shareCampusFeed();}}><Share2 size={24}/><small>Share</small></button>
              {(() => { const poster=profiles.find(p=>p.id===statusViewerItems[statusViewerIndex].user_id); return <span className="rc-feed-poster-avatar">{poster?.avatar_url?<img src={poster.avatar_url} alt=""/>:<UserRound size={21}/>}</span>; })()}
              {statusViewerItems[statusViewerIndex].user_id === userId && <button type="button" className="rc-feed-delete-own" aria-label="Delete my feed" title="Delete my feed" disabled={feedActionBusy} onClick={e=>{e.stopPropagation();void deleteOwnCampusFeed(statusViewerItems[statusViewerIndex]);}}><Trash2 size={19}/><small>Delete</small></button>}
            </div>
            {statusViewerItems[statusViewerIndex].link_url && <a className="rc-status-visit-link" href={statusViewerItems[statusViewerIndex].link_url} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()}>Visit Link</a>}
          </div>
          {feedSwipeTargetIndex!==null && statusViewerItems[feedSwipeTargetIndex] && <div className="rc-feed-slide-layer rc-feed-swipe-preview feed-is-dragging" style={{transition:feedSwipeAnimating?'transform 240ms cubic-bezier(.22,.72,.2,1)':'none',transform:`translate3d(0, ${feedSwipeOffset+(feedSwipeDirection<0?window.innerHeight:-window.innerHeight)}px, 0)`}} aria-hidden="true">{statusViewerItems[feedSwipeTargetIndex].video_path?<video className="rc-status-image rc-status-video" src={supabase?.storage.from('status-images').getPublicUrl(statusViewerItems[feedSwipeTargetIndex].video_path).data.publicUrl} muted playsInline loop/>:statusViewerItems[feedSwipeTargetIndex].image_path?<img className="rc-status-image" src={supabase?.storage.from('status-images').getPublicUrl(statusViewerItems[feedSwipeTargetIndex].image_path).data.publicUrl} alt=""/>:<div className="rc-status-text-only-content" style={{background:campusTextBackground(String(statusViewerItems[feedSwipeTargetIndex].id))}}>{statusViewerItems[feedSwipeTargetIndex].caption}</div>}</div>}
          </>}
        </section>
      </div>,
      document.body
    )}
    {statusOpen && <div className="rc-status-page">
      <header className="rc-status-page-header">
        <button type="button" className="rc-icon-btn" onClick={()=>{setStatusComposerOpen(false);setStatusOpen(false);}} aria-label="Back"><ArrowLeft size={20}/></button>
        <div><h1>Create Feed</h1><p>Share a moment with your community</p></div>
      </header>
      <div className="rc-status-page-content">
        {statusComposerOpen && <div className="rc-feature-compose-page"><div className="rc-feature-compose-top"><button type="button" className="rc-icon-btn" onClick={()=>{setStatusComposerOpen(false);setStatusOpen(false);}} aria-label="Close feed composer"><ArrowLeft size={20}/></button><strong>New feed</strong></div>
          {statusComposerMode === 'choose' ? <div className="rc-feed-type-picker"><h2>What would you like to share?</h2><button type="button" onClick={()=>setStatusComposerMode('media')}><span><ImagePlus size={27}/><Video size={24}/></span><strong>Media feed</strong><small>Share an image or video</small></button><button type="button" onClick={()=>setStatusComposerMode('text')}><span><FileText size={27}/></span><strong>Text feed</strong><small>Share a thought or update</small></button></div> : <form className="rc-status-compose-page" onSubmit={e=>{e.preventDefault();void publishStatus();}}>
          <div className="rc-feed-compose-mode-head"><button type="button" className="rc-status-link-toggle" onClick={()=>{setStatusComposerMode('choose');setStatusImage(null);setStatusVideo(null);setStatusImagePreview('');setStatusVideoPreview('');}}> <ArrowLeft size={16}/> Change feed type</button><span>{statusComposerMode === 'media' ? 'MEDIA FEED' : 'TEXT FEED'}</span></div>
          {canPostStatus ? <>
            <input ref={statusFileInputRef} className="rc-status-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/*" onChange={e=>{const file=e.target.files?.[0]||null;setStatusImagePreview(file?URL.createObjectURL(file):'');setStatusVideoPreview('');setStatusImage(file);setStatusVideo(null);setStatusComposerMode('media');}} />
            <input ref={statusVideoInputRef} className="rc-status-file-input" type="file" accept="video/mp4,video/webm,video/quicktime" onChange={e=>{const file=e.target.files?.[0]||null;setStatusVideoPreview(file?URL.createObjectURL(file):'');setStatusImagePreview('');setStatusVideo(file);setStatusImage(null);setStatusComposerMode('media');}} />
            {statusComposerMode === 'media' && <>
              <div className="rc-status-media-pickers"><button type="button" className={`rc-status-photo-button ${statusImage ? 'has-image' : ''}`} onClick={()=>statusFileInputRef.current?.click()}><ImagePlus size={22}/><span>{statusImage ? 'Change image' : 'Add image'}</span></button><button type="button" className={`rc-status-photo-button ${statusVideo ? 'has-image' : ''}`} onClick={()=>statusVideoInputRef.current?.click()}><Video size={22}/><span>{statusVideo ? 'Change video' : 'Add video'}</span></button></div>
              {(statusImagePreview||statusVideoPreview) ? <div className="rc-feed-live-preview">{statusImagePreview ? <img src={statusImagePreview} alt="Feed preview"/> : <video src={statusVideoPreview} controls playsInline/>}<span>FEED PREVIEW</span></div> : <div className="rc-feed-preview-empty"><ImagePlus size={27}/><span>Your selected image or video will preview here.</span></div>}
              {(statusImage||statusVideo)&&<button type="button" className="rc-status-link-toggle" onClick={()=>{setStatusImage(null);setStatusVideo(null);setStatusImagePreview('');setStatusVideoPreview('');}}>Remove media</button>}
            </>}
            {statusComposerMode === 'text' && <div className="rc-feed-text-live-preview" style={{background:campusTextBackground('draft')}}><span>LIVE PREVIEW</span><p>{statusCaption || 'Your text feed will appear here as you type…'}</p></div>}
            <label className="rc-status-caption-field">{statusComposerMode === 'media' ? 'Caption' : 'Your text feed'}<textarea value={statusCaption} onChange={e=>setStatusCaption(e.target.value.slice(0,1000))} maxLength={1000} placeholder={statusComposerMode === 'media'?'Write a caption…':'Write your Campus Feed (up to 1,000 characters)…'} required/><small>{statusCaption.length}/1,000 characters</small></label>
            <div className="rc-feed-compose-extras"><button type="button" className={`rc-status-link-toggle ${statusLinkOpen || statusLink ? 'active' : ''}`} onClick={()=>setStatusLinkOpen(v=>!v)}><Link2 size={18}/>{statusLink ? 'Edit link' : 'Add link'}</button>{statusLinkOpen && <label className="rc-status-link-field">Link<input type="url" value={statusLink} onChange={e=>setStatusLink(e.target.value)} placeholder="https://example.com"/></label>}
            <div className="rc-feed-music-picker"><label htmlFor="rc-feed-music-select"><AudioLines size={17}/> Add background music</label><select id="rc-feed-music-select" value={statusMusicId} onChange={e=>setStatusMusicId(e.target.value)}><option value="">No music</option>{CAMPUS_FEED_MUSIC.map(track=><option key={track.id} value={track.id}>{track.title} · {track.genre}</option>)}</select>{statusMusicId && (()=>{const track=CAMPUS_FEED_MUSIC.find(item=>item.id===statusMusicId);return track?<div className="rc-feed-music-preview"><span><strong>{track.title}</strong><small>{track.genre} · 30 seconds · loops in feed</small></span><audio controls preload="none" src={`/music/${track.file}`}/></div>:null;})()}</div></div>
            <button className="rc-primary rc-status-publish-button" type="submit" disabled={statusBusy || !statusCaption.trim() || (statusComposerMode==='media' && !statusImage && !statusVideo)}>{statusBusy ? 'Publishing…' : 'Publish feed'}</button>
          </> : <p className="rc-status-eligibility-note">Please sign in to publish a status.</p>}
        </form>}</div>}

      </div>
    </div>}

    {feedCommentOpen && feedCommentStatus && typeof document !== 'undefined' && createPortal(<div className="rc-feed-comments-page"><header><button type="button" className="rc-icon-btn" onClick={()=>{setFeedCommentOpen(false);resumeStatusViewer();}} aria-label="Back to feed"><ArrowLeft size={20}/></button><div><h1>Comments</h1><p>Join the conversation</p></div></header><article className="rc-comment-feed-preview"><div className="rc-comment-feed-preview-image">{feedCommentStatus.image_path ? <img src={supabase?.storage.from('status-images').getPublicUrl(feedCommentStatus.image_path).data.publicUrl} alt="Feed preview"/> : <p>{feedCommentStatus.caption}</p>}</div><div className="rc-comment-feed-preview-copy"><strong>@{profiles.find(p=>p.id===feedCommentStatus.user_id)?.nickname || 'Member'}</strong><p>{feedCommentStatus.caption || 'Shared a feed'}</p></div></article><div className="rc-feed-comments-list rc-feed-comments-page-list">{feedComments.length?feedComments.map((comment:any)=><p key={comment.id}><b>@{comment.nickname}</b>{comment.body}<small>{new Date(comment.created_at).toLocaleString()}</small></p>):<p className="rc-comments-empty">No comments yet. Be the first to comment.</p>}</div><form onSubmit={e=>{e.preventDefault();void postFeedComment();}}><input value={feedCommentDraft} onChange={e=>setFeedCommentDraft(e.target.value)} placeholder="Write a comment…" maxLength={200}/><button type="submit" disabled={feedActionBusy||!feedCommentDraft.trim()}><Send size={18}/></button></form></div>, document.body)}

    {announcementOpen && <div className="rc-announcement-screen"><header className="rc-announcement-header"><button className="rc-icon-btn" onClick={() => { setAnnouncementOpen(false); setAnnouncementComposerOpen(false); }} aria-label="Back"><ArrowLeft size={19}/></button><div><h1>Announcements</h1><p>Offers, updates and news from the community</p></div></header><div className="rc-announcement-content">{announcementComposerOpen ? <section className="rc-announcement-compose-page"><div className="rc-announcement-compose-top"><button type="button" className="rc-icon-btn" onClick={() => setAnnouncementComposerOpen(false)} aria-label="Back to announcements"><ArrowLeft size={19}/></button><strong>New announcement</strong></div>{isCurrentUserPremium ? <form className="rc-announcement-compose" onSubmit={e => { e.preventDefault(); void publishAnnouncement(); }}><span className="rc-eyebrow">PREMIUM PUBLISHER</span><h2>Share an announcement</h2><label>Image<input type="file" accept="image/*" onChange={e => setAnnouncementImage(e.target.files?.[0] || null)} required/></label>{announcementImage && <small className="rc-muted">Selected image: {announcementImage.name}</small>}<label>Caption<textarea value={announcementCaption} onChange={e => setAnnouncementCaption(e.target.value)} maxLength={500} placeholder="Write your offer, update or announcement…" required/></label><button className="rc-primary rc-full" type="submit" disabled={announcementBusy}>{announcementBusy ? 'Publishing…' : 'Publish announcement'}</button></form> : <p className="rc-announcement-view-note">Announcement publishing is available to Premium members.</p>}</section> : <>{announcements.length ? announcements.map(item => <article className="rc-announcement-card" key={item.id}><img src={item.image_url} alt="Community announcement"/><div><strong>@{item.author_nickname}</strong><p>{item.caption}</p><small>{new Date(item.created_at).toLocaleString()}</small></div></article>) : <div className="rc-empty-state"><Megaphone size={30}/><h2>No announcements yet</h2><p>New offers and updates will appear here.</p></div>}<button type="button" className="rc-announcement-fab" onClick={() => { setAnnouncementComposerOpen(true); setAnnouncementImage(null); setAnnouncementCaption(''); }}> <Plus size={19}/> Add Announcement</button></>}</div></div>}
    {publicProfile && <div className="rc-public-profile-backdrop" onClick={() => setPublicProfile(null)}><section className="rc-public-profile-card rc-public-profile-card-holo" onClick={e => e.stopPropagation()}><button type="button" className="rc-modal-close" onClick={e => { e.stopPropagation(); setPublicProfile(null); }} aria-label="Close profile"><X size={20}/></button><ProfileAvatarScene profile={publicProfile} compact/><h2>@{publicProfile.nickname}{publicProfile.premium_status === 'active' && <BadgeCheck className="rc-premium-tick" size={19}/>}</h2>{publicProfile.premium_status === 'active' && publicProfile.premium_title && <strong className="rc-public-premium-title">{publicProfile.premium_title}</strong>}{publicProfile.bio && <div className="rc-public-profile-bio">{publicProfile.bio}</div>}<div className="rc-public-profile-hours"><strong>{getExperienceTitle(publicProfile.total_online_seconds)}</strong><span>{Math.floor((publicProfile.total_online_seconds || 0)/3600)} lifetime hours</span></div>{publicProfile.id !== userId && <button className="rc-primary rc-full" onClick={() => { const convo = conversationList.find(c => c.kind === 'person' && c.otherUserId === publicProfile.id); if (convo) { setSelectedConversation(convo); setTab('Messages'); void markConversationRead(convo.id); } else { void sendRequest(publicProfile.id); } setPublicProfile(null); }}>{conversationList.some(c => c.kind === 'person' && c.otherUserId === publicProfile.id) ? 'Message' : 'Connect'}</button>}</section></div>}
    {inviteOpen && <div className="rc-invite-backdrop" onClick={() => setInviteOpen(false)}>
      <section className="rc-invite-card" onClick={e => e.stopPropagation()} aria-label="Your MR RICH CONNECT invite card">
        <button type="button" className="rc-modal-close" onClick={() => setInviteOpen(false)} aria-label="Close invite card"><X size={20}/></button>
        <span className="rc-invite-eyebrow">YOU'RE INVITED TO CONNECT</span>
        <div className="rc-invite-profile">
          <div className="rc-invite-avatar">
            {(profileForm.avatar_url || profiles.find(p => p.id === userId)?.avatar_url)
              ? <img src={profileForm.avatar_url || profiles.find(p => p.id === userId)?.avatar_url || ''} alt={`${nickname || 'Your'} profile`} />
              : <UserRound size={48}/>}
          </div>
          <strong>{nickname ? `@${nickname.replace(/^@/, '')}` : 'MR RICH CONNECT MEMBER'}</strong>
        </div>
        <p className="rc-invite-copy">Join me on MR RICH CONNECT. Sign up through my personal link and we can message each other directly.</p>
        {inviteLink && <div className="rc-invite-qr-wrap">
          <img className="rc-invite-qr" src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(inviteLink)}`} alt="QR code for your personal MR RICH CONNECT invite link"/>
          <span>Scan to open my invite link</span>
        </div>}
        <div className="rc-invite-link">{inviteLink}</div>
        <div className="rc-invite-actions">
          <button type="button" className="rc-primary" onClick={() => void shareInviteLink()}><Share2 size={17}/> Share invite</button>
          <button type="button" className="rc-secondary" onClick={() => void copyInviteLink()}><Copy size={16}/> Copy link</button>
        </div>
        <small className="rc-invite-footnote"><QrCode size={14}/> This QR code opens the same personal invite link.</small>
      </section>
    </div>}

    {marketplaceOpen && <div className="rc-marketplace-screen">
      <header className="rc-market-header">
        <button type="button" className="rc-icon-btn" onClick={() => setMarketplaceOpen(false)} aria-label="Back to MR RICH CONNECT"><ArrowLeft size={19}/></button>
        <div><strong>MR RICH <span>MARKET</span></strong><small>BUY · SELL · DISCOVER · CONNECT</small></div>
        <button type="button" className="rc-market-shop-button" onClick={() => { if(userId) void openMarketplaceSeller(userId); }}><UserRound size={15}/> My shop</button><button type="button" className="rc-icon-btn" onClick={() => void loadMarketplaceListings()} aria-label="Refresh listings"><RefreshCw size={18}/></button>
      </header>
      <div className="rc-market-content">
        <label className="rc-market-search"><Search size={19}/><input value={marketplaceSearch} onChange={e=>setMarketplaceSearch(e.target.value)} placeholder="Search products, services, shops..." aria-label="Search marketplace"/>{marketplaceSearch && <button type="button" onClick={()=>setMarketplaceSearch('')} aria-label="Clear search"><X size={16}/></button>}</label>
        <div className="rc-market-section-head"><div><span className="rc-market-eyebrow">EXPLORE</span><h2>Discover</h2></div><span className="rc-market-count">{marketplaceListings.length} listings</span></div>
        <div className="rc-market-category-grid">{[{name:'Electronics',icon:Smartphone},{name:'Fashion',icon:Shirt},{name:'Books',icon:BookOpen},{name:'Food',icon:Utensils},{name:'Accommodation',icon:HomeIcon},{name:'Services',icon:BriefcaseBusiness},{name:'Other',icon:Grid3X3},{name:'All',icon:Store}].map(category=><button type="button" key={category.name} className={marketplaceCategory===category.name?'active':''} onClick={()=>setMarketplaceCategory(category.name)}><span><category.icon size={20}/></span><small>{category.name}</small></button>)}</div>
        <section className="rc-featured-market">
          <div className="rc-market-section-head"><div><span className="rc-market-eyebrow">HANDPICKED FOR YOU</span><h2>Featured products & services</h2></div><Sparkles size={19}/></div>
          {featuredMarketplaceListings.length ? (() => { const item = featuredMarketplaceListings[marketplaceSlide % featuredMarketplaceListings.length]; return <article className="rc-featured-card" key={item.id} onClick={()=>{setMarketplaceSelectedListing(item);setMarketplaceImageIndex(0);}}>
            <div className="rc-featured-photo">{(item.image_urls?.[0] || item.image_url) ? <img src={item.image_urls?.[0] || item.image_url} alt={item.title}/> : <div className="rc-market-image-placeholder"><Store size={42}/><span>{item.category}</span></div>}<span className="rc-featured-tag">FEATURED</span></div>
            <div className="rc-featured-info"><div><span className="rc-market-type">{item.listing_type==='service'?'SERVICE':'PRODUCT'} · {item.category}</span><h3>{item.title}</h3><p>{item.seller?.nickname ? '@'+item.seller.nickname.replace(/^@/,'') : 'MR RICH MARKET seller'}{item.location ? ' · '+item.location : ''}</p></div><strong>₦{Number(item.price||0).toLocaleString('en-NG')}</strong></div>
            <div className="rc-featured-controls" onClick={e=>e.stopPropagation()}><div>{featuredMarketplaceListings.map((_:any,index:number)=><button key={index} type="button" className={index===marketplaceSlide%featuredMarketplaceListings.length?'active':''} onClick={()=>setMarketplaceSlide(index)} aria-label={'Show featured item '+(index+1)}/>)}</div><button type="button" onClick={()=>{setMarketplaceSelectedListing(item);setMarketplaceImageIndex(0);}}>View listing <ArrowLeft size={15}/></button></div>
          </article>; })() : <div className="rc-market-empty-feature"><Sparkles size={24}/><strong>Featured listings are coming from our community</strong><span>Products and services selected for the spotlight will appear here.</span></div>}
        </section>
        <div className="rc-market-section-head rc-market-trending-head"><div><span className="rc-market-eyebrow">FRESH FROM THE COMMUNITY</span><h2>{marketplaceCategory==='All'?'Trending around you':marketplaceCategory}</h2></div><span className="rc-market-count">{marketplaceListings.filter((item:any)=>(marketplaceCategory==='All'||item.category===marketplaceCategory)&&((item.title+' '+(item.description||'')).toLowerCase().includes(marketplaceSearch.toLowerCase()))).length} results</span></div>
        {marketplaceLoading ? <div className="rc-market-loading"><RefreshCw size={20}/> Loading listings…</div> : <div className="rc-market-grid">{marketplaceListings.filter((item:any)=>(marketplaceCategory==='All'||item.category===marketplaceCategory)&&((item.title+' '+(item.description||'')+' '+(item.seller?.nickname||'')).toLowerCase().includes(marketplaceSearch.toLowerCase()))).map((item:any)=><article className="rc-market-product" key={item.id} role="button" tabIndex={0} onClick={()=>{setMarketplaceSelectedListing(item);setMarketplaceImageIndex(0);}} onKeyDown={e=>{if(e.key==='Enter'){setMarketplaceSelectedListing(item);setMarketplaceImageIndex(0);}}}>
          <div className="rc-market-product-photo">{(item.image_urls?.[0] || item.image_url) ? <img src={item.image_urls?.[0] || item.image_url} alt={item.title}/> : <div className="rc-market-image-placeholder"><Store size={30}/><span>{item.category}</span></div>}<span className="rc-market-product-kind">{item.listing_type==='service'?'SERVICE':'PRODUCT'}</span></div>
          <div className="rc-market-product-info"><span className="rc-market-type">{item.category}{item.condition?' · '+item.condition:''}</span><h3>{item.title}</h3><strong>₦{Number(item.price||0).toLocaleString('en-NG')}</strong><p>{item.seller?.nickname?'@'+item.seller.nickname.replace(/^@/,''):'Community seller'}{item.location?' · '+item.location:''}</p><button type="button" onClick={e=>{e.stopPropagation();setMarketplaceSelectedListing(item);setMarketplaceImageIndex(0);}}>View details <ArrowLeft size={14}/></button></div>
        </article>)}</div>}
        {!marketplaceLoading && marketplaceListings.length===0 && <div className="rc-market-empty"><Store size={30}/><strong>Be the first to list something</strong><span>Your campus marketplace starts with the community. List a product or service to get started.</span><button type="button" onClick={()=>{setMarketplaceEditingId(null);setMarketplaceCreateOpen(true);}}>Create the first listing</button></div>}
      </div>
      <button type="button" className="rc-market-sell-fab" onClick={()=>{setMarketplaceEditingId(null);setMarketplaceCreateOpen(true);}}><Plus size={20}/> Sell something</button>
      {marketplaceCreateOpen && <div className="rc-market-modal-backdrop" onClick={()=>{setMarketplaceCreateOpen(false);setMarketplaceEditingId(null);}}><form className="rc-market-create-modal" onSubmit={createMarketplaceListing} onClick={e=>e.stopPropagation()}><button type="button" className="rc-modal-close" onClick={()=>{setMarketplaceCreateOpen(false);setMarketplaceEditingId(null);}} aria-label="Close"><X size={19}/></button><span className="rc-market-eyebrow">REACH YOUR COMMUNITY</span><h2>{marketplaceEditingId ? 'Edit listing' : 'Create a listing'}</h2><label>What are you listing?<input required maxLength={90} value={marketplaceDraft.title} onChange={e=>setMarketplaceDraft({...marketplaceDraft,title:e.target.value})} placeholder="e.g. HP laptop, Graphic design service"/></label><label>Description<textarea maxLength={1200} value={marketplaceDraft.description} onChange={e=>setMarketplaceDraft({...marketplaceDraft,description:e.target.value})} placeholder="Tell buyers what they should know"/></label><div className="rc-market-form-row"><label>Price (₦)<input required inputMode="decimal" value={marketplaceDraft.price} onChange={e=>setMarketplaceDraft({...marketplaceDraft,price:e.target.value})} placeholder="15000"/></label><label>Type<select value={marketplaceDraft.listing_type} onChange={e=>setMarketplaceDraft({...marketplaceDraft,listing_type:e.target.value})}><option value="product">Product</option><option value="service">Service</option></select></label></div><div className="rc-market-form-row"><label>Category<select value={marketplaceDraft.category} onChange={e=>setMarketplaceDraft({...marketplaceDraft,category:e.target.value})}>{MARKET_CATEGORIES.filter(c=>c!=='All').map(c=><option key={c}>{c}</option>)}</select></label>{marketplaceDraft.listing_type==='product'&&<label>Condition<select value={marketplaceDraft.condition} onChange={e=>setMarketplaceDraft({...marketplaceDraft,condition:e.target.value})}><option>New</option><option>Used</option></select></label>}</div><label>Public seller phone number (optional)<input type="tel" value={marketplaceDraft.seller_phone} onChange={e=>setMarketplaceDraft({...marketplaceDraft,seller_phone:e.target.value})} placeholder="e.g. +2348012345678"/></label><label>Location (optional)<input value={marketplaceDraft.location} onChange={e=>setMarketplaceDraft({...marketplaceDraft,location:e.target.value})} placeholder="e.g. Campus / City"/></label><label>Product photos (up to 5 · 5 MB each)<input type="file" accept="image/*" multiple onChange={e=>setMarketplaceImages(Array.from(e.target.files||[]).slice(0,5))}/>{marketplaceImages.length>0&&<small className="rc-market-files-selected">{marketplaceImages.length} photo{marketplaceImages.length===1?'':'s'} selected: {marketplaceImages.map(file=>file.name).join(', ')}</small>}</label><label>Or use an image URL (optional)<input type="url" value={marketplaceDraft.image_url} onChange={e=>setMarketplaceDraft({...marketplaceDraft,image_url:e.target.value})} placeholder="https://..."/></label><label className="rc-market-check"><input type="checkbox" checked={marketplaceDraft.negotiable} onChange={e=>setMarketplaceDraft({...marketplaceDraft,negotiable:e.target.checked})}/> Price is negotiable</label><button className="rc-primary rc-full" type="submit" disabled={marketplaceSaving}>{marketplaceSaving?(marketplaceEditingId?'Saving…':'Publishing…'):(marketplaceEditingId?'Save changes':'Publish listing')}</button></form></div>}
      {marketplaceSelectedListing && <div className="rc-market-modal-backdrop" onClick={()=>setMarketplaceSelectedListing(null)}><section className="rc-market-detail-modal" role="dialog" aria-modal="true" aria-label="Listing details" onClick={e=>e.stopPropagation()}><button type="button" className="rc-modal-close" onClick={()=>setMarketplaceSelectedListing(null)} aria-label="Close"><X size={19}/></button><div className="rc-market-detail-gallery">{(() => { const photos = marketplaceSelectedListing.image_urls?.length ? marketplaceSelectedListing.image_urls : marketplaceSelectedListing.image_url ? [marketplaceSelectedListing.image_url] : []; return photos.length ? <><img src={photos[Math.min(marketplaceImageIndex,photos.length-1)]} alt={marketplaceSelectedListing.title}/>{photos.length>1&&<div className="rc-market-gallery-controls"><button type="button" onClick={()=>setMarketplaceImageIndex(i=>(i+photos.length-1)%photos.length)} aria-label="Previous image"><ChevronLeft size={20}/></button><span>{marketplaceImageIndex+1} / {photos.length}</span><button type="button" onClick={()=>setMarketplaceImageIndex(i=>(i+1)%photos.length)} aria-label="Next image"><ChevronRight size={20}/></button></div>}</> : <div className="rc-market-image-placeholder"><Store size={42}/><span>{marketplaceSelectedListing.category}</span></div>; })()}</div><div className="rc-market-detail-copy"><span className="rc-market-type">{marketplaceSelectedListing.listing_type==='service'?'SERVICE':'PRODUCT'} · {marketplaceSelectedListing.category}</span><h2>{marketplaceSelectedListing.title}</h2><strong className="rc-market-detail-price">₦{Number(marketplaceSelectedListing.price||0).toLocaleString('en-NG')}</strong><p>{marketplaceSelectedListing.description || 'No additional description provided.'}</p><div className="rc-market-detail-meta">{marketplaceSelectedListing.condition&&<span>Condition: {marketplaceSelectedListing.condition}</span>}{marketplaceSelectedListing.location&&<span>Location: {marketplaceSelectedListing.location}</span>}<span>{marketplaceSelectedListing.negotiable?'Price negotiable':'Fixed price'}</span></div><button type="button" className="rc-market-seller-profile-button" onClick={()=>openMarketplaceSeller(marketplaceSelectedListing.user_id)}><UserRound size={17}/> View seller profile and all listings</button>{marketplaceSelectedListing.seller_phone&&<a className="rc-market-call-button" href={`tel:${String(marketplaceSelectedListing.seller_phone).replace(/[^+0-9]/g,'')}`}><Phone size={17}/> Call seller · {marketplaceSelectedListing.seller_phone}</a>}<button type="button" className="rc-market-contact-button" onClick={()=>messageMarketplaceSeller(marketplaceSelectedListing)}><MessageCircle size={17}/> Message seller</button>{marketplaceSelectedListing.user_id===userId&&<div className="rc-market-owner-actions"><button type="button" onClick={()=>openMarketplaceEditor(marketplaceSelectedListing)}><Pencil size={15}/> Edit listing</button><button type="button" onClick={()=>void deleteMarketplaceListing(marketplaceSelectedListing)}><Trash2 size={15}/> Delete listing</button></div>}</div></section></div>}
      {marketplaceSellerId && <div className="rc-market-modal-backdrop" onClick={()=>setMarketplaceSellerId(null)}><section className="rc-market-seller-modal" role="dialog" aria-modal="true" aria-label="Seller profile" onClick={e=>e.stopPropagation()}><button type="button" className="rc-modal-close" onClick={()=>setMarketplaceSellerId(null)} aria-label="Close"><X size={19}/></button>{(() => {const seller=marketplaceSellerProfile;const rows=marketplaceSellerListings;return <><div className="rc-market-seller-heading">{seller?.avatar_url?<img src={seller.avatar_url} alt=""/>:<span><UserRound size={25}/></span>}<div><small>SELLER PROFILE</small><h2>@{seller?.nickname||'Marketplace seller'}</h2><p>{rows.length} active listing{rows.length===1?'':'s'}</p></div></div>{marketplaceSellerId===userId&&<button type="button" className="rc-market-add-listing" onClick={()=>{setMarketplaceSellerId(null);setMarketplaceEditingId(null);setMarketplaceCreateOpen(true);}}><Plus size={16}/> Add another listing</button>}<div className="rc-market-seller-list">{marketplaceSellerLoading?<p>Loading seller listings…</p>:rows.length?rows.map((row:any)=><button type="button" key={row.id} onClick={()=>{setMarketplaceSellerId(null);setMarketplaceSelectedListing(row);setMarketplaceImageIndex(0);}}><span>{(row.image_urls?.[0]||row.image_url)?<img src={row.image_urls?.[0]||row.image_url} alt=""/>:<Store size={20}/>}</span><span><strong>{row.title}</strong><small>₦{Number(row.price||0).toLocaleString('en-NG')}</small></span><ChevronRight size={17}/></button>):<p>No active listings from this seller yet.</p>}</div></>;})()}</section></div>}
    </div>}

    {showProfile && <div className="rc-modal-backdrop" onClick={() => { setShowProfile(false); setEditingProfile(false); }}><form className="rc-modal" onSubmit={saveProfile} onClick={e => e.stopPropagation()}><button type="button" className="rc-modal-close" onClick={() => { setShowProfile(false); setEditingProfile(false); }} aria-label="Close"><X size={20}/></button><span className="rc-eyebrow">YOUR PUBLIC IDENTITY</span><h2>{editingProfile ? 'Edit profile' : 'Create your profile'}</h2><p className="rc-muted">Public details are visible to members. Private details are only readable by your own account.</p><label>Nickname<input required maxLength={24} value={profileForm.nickname} onChange={e => setProfileForm({...profileForm, nickname:e.target.value})} placeholder="@yournickname"/></label><label>Level<select value={profileForm.level} onChange={e => setProfileForm({...profileForm,level:e.target.value})}><option value="">Select level</option>{PROFILE_LEVELS.map(level=><option key={level} value={level}>{level}</option>)}</select></label><label>College<input value={profileForm.college} onChange={e => setProfileForm({...profileForm, college:e.target.value})} placeholder="Your college"/></label><label>School / institution<input value={profileForm.school} onChange={e => setProfileForm({...profileForm,school:e.target.value})} placeholder="Type to search Nigerian institutions…" autoComplete="off"/><div className="rc-school-options rc-school-search-results">{NIGERIAN_SCHOOLS.filter(s=>profileForm.school.trim().length>0 && s.toLocaleLowerCase().includes(profileForm.school.toLocaleLowerCase())).slice(0,8).map(s=><button type="button" key={s} className="rc-secondary" onClick={()=>setProfileForm({...profileForm,school:s})}>{s}</button>)}</div></label>
<label>Department<input value={profileForm.department} onChange={e => setProfileForm({...profileForm, department:e.target.value})} placeholder="Your department"/></label>
<label>Profile avatar (optional)<input type="file" accept="image/*" onChange={e => void uploadAvatar(e.target.files?.[0])} disabled={avatarUploading}/></label>{avatarUploading && <p className="rc-muted">Uploading avatar…</p>}{profileForm.avatar_url && <div className="rc-avatar-preview"><img src={profileForm.avatar_url} alt="Avatar preview"/><button type="button" className="rc-secondary" onClick={() => setProfileForm({...profileForm,avatar_url:''})}>Remove photo</button></div>}<label>Or paste a profile photo URL<input type="url" value={profileForm.avatar_url} onChange={e => setProfileForm({...profileForm,avatar_url:e.target.value})} placeholder="https://..."/></label>
{profiles.find(p => p.id === userId)?.premium_status === 'active' && <label className="rc-setting-check"><span>Disable chat entrance animation</span><input type="checkbox" checked={profileForm.disable_chat_animation} onChange={e=>setProfileForm({...profileForm,disable_chat_animation:e.target.checked})}/></label>}
{profiles.find(p => p.id === userId)?.premium_status === 'active' && <label>Premium title (shown beside your name)<input maxLength={40} value={profileForm.premium_title} onChange={e=>setProfileForm({...profileForm,premium_title:e.target.value})} placeholder="e.g. Forex Trader"/><small className="rc-muted">Up to 40 characters. Available while your Premium membership is active.</small></label>}<label>About me (public)<textarea value={profileForm.bio} onChange={e => setProfileForm({...profileForm, bio:e.target.value})} placeholder="Short introduction"/></label>
<h3>Private information — only you can read this</h3>
<label>Full name<input value={profileForm.full_name} onChange={e => setProfileForm({...profileForm, full_name:e.target.value})} placeholder="Your real name"/></label>
<label>Phone number<input type="tel" value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone:e.target.value})} placeholder="Private phone number"/></label>
<div className="rc-privacy"><ShieldCheck size={15}/> Email is kept in your authentication account and isn't shown publicly. Full name and phone are stored separately.</div><button className="rc-primary rc-full" type="submit">Save profile</button></form></div>}
    {groupInfoGroup && <div className="rc-modal-backdrop" onClick={() => setGroupInfoGroup(null)}><section className="rc-modal rc-group-info-modal" onClick={e => e.stopPropagation()}><button type="button" className="rc-modal-close" onClick={() => { setGroupInfoGroup(null); setGroupParticipantActionId(null); }} aria-label="Close"><X size={20}/></button><span className="rc-eyebrow">GROUP DETAILS</span><h2>{groupInfoGroup.name}</h2><p className="rc-group-description">{groupInfoGroup.description?.trim() || 'No group description has been added yet.'}</p><div className="rc-group-participants-heading"><strong>Participants</strong><span>{groupParticipants.length}</span></div>{groupParticipantsLoading ? <p className="rc-muted">Loading participants…</p> : <div className="rc-group-participants-list">{groupParticipants.map(participant => { const canManage = groupInfoGroup.created_by === userId || groupParticipants.some(p => p.user_id === userId && p.role === 'admin') || isAdmin; const eligible = canManage && participant.user_id !== userId && participant.user_id !== groupInfoGroup.created_by; const actionsVisible = eligible && groupParticipantActionId === participant.user_id; return <div className="rc-group-participant-wrap" key={participant.user_id}><div className="rc-group-participant" onPointerDown={() => { if (!eligible) return; if (groupParticipantHoldTimer.current !== null) window.clearTimeout(groupParticipantHoldTimer.current); groupParticipantHoldTimer.current = window.setTimeout(() => setGroupParticipantActionId(participant.user_id), 550); }} onPointerUp={() => { if (groupParticipantHoldTimer.current !== null) window.clearTimeout(groupParticipantHoldTimer.current); groupParticipantHoldTimer.current = null; }} onPointerLeave={() => { if (groupParticipantHoldTimer.current !== null) window.clearTimeout(groupParticipantHoldTimer.current); groupParticipantHoldTimer.current = null; }} onContextMenu={e => { e.preventDefault(); if (eligible) setGroupParticipantActionId(participant.user_id); }}><button type="button" className="rc-group-participant-avatar rc-group-participant-profile" aria-label={`View @${participant.nickname} profile`} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();const person=profiles.find(p=>p.id===participant.user_id);if(person)setPublicProfile(person);}}>{participant.avatar_url ? <img src={participant.avatar_url} alt=""/> : (participant.nickname[0] || 'M').toUpperCase()}</button><span className="rc-group-participant-name"><strong>@{participant.nickname}</strong><small>{participant.role === 'admin' || participant.user_id === groupInfoGroup.created_by ? 'Group admin' : 'Participant'}{participant.premium_status === 'active' ? ' · Premium' : ''}</small></span>{eligible && <span className="rc-muted rc-hold-hint">{actionsVisible ? 'Choose an action' : 'Hold to manage'}</span>}</div>{actionsVisible && <div className="rc-group-participant-actions"><button type="button" className="rc-secondary" onClick={() => { setGroupParticipantActionId(null); void manageGroupParticipant(groupInfoGroup, participant, 'admin'); }}>{participant.role === 'admin' ? 'Remove admin' : 'Make admin'}</button><button type="button" className="rc-danger" onClick={() => { setGroupParticipantActionId(null); void manageGroupParticipant(groupInfoGroup, participant, 'remove'); }}>Remove member</button><button type="button" className="rc-icon-btn" aria-label="Close participant actions" onClick={() => setGroupParticipantActionId(null)}><X size={15}/></button></div>}</div>})}</div>}</section></div>}
    {settingsGroup && <div className="rc-modal-backdrop" onClick={() => setSettingsGroup(null)}><form className="rc-modal" onSubmit={saveGroupSettings} onClick={e => e.stopPropagation()}><button type="button" className="rc-modal-close" onClick={() => setSettingsGroup(null)} aria-label="Close"><X size={20}/></button><span className="rc-eyebrow">GROUP ADMINISTRATION</span><h2>{settingsGroup.name} settings</h2><label>Change group image<input type="file" accept="image/*" onChange={e => { const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''; void changeExistingGroupAvatar(settingsGroup, file); }}/></label><label>Group description<textarea value={groupSettingsForm.description} maxLength={500} rows={3} placeholder="Tell members what this group is about…" onChange={e => setGroupSettingsForm({...groupSettingsForm, description:e.target.value})}/></label><label>Member limit<select value={groupSettingsForm.member_limit} onChange={e => setGroupSettingsForm({...groupSettingsForm, member_limit:e.target.value})}>{[100,200,300,400,500,600,700,800,900,1000].map(n => <option key={n} value={String(n)}>{n} members</option>)}<option value="unlimited">Unlimited</option></select></label><fieldset><legend>Allowed user levels</legend><p className="rc-muted">Leave all unchecked to allow every level.</p>{['100','200','300','400','500','Graduate'].map(level => <label className="rc-setting-check" key={level}><span>{level}</span><input type="checkbox" checked={groupSettingsForm.allowed_levels.includes(level)} onChange={e => setGroupSettingsForm({...groupSettingsForm, allowed_levels:e.target.checked ? [...groupSettingsForm.allowed_levels, level] : groupSettingsForm.allowed_levels.filter(v => v !== level)})}/></label>)}</fieldset><fieldset><legend>Allowed schools</legend><p className="rc-muted">Leave all unchecked to allow every school.</p><input type="search" value={groupSchoolSearch} onChange={e=>setGroupSchoolSearch(e.target.value)} placeholder="Search universities, polytechnics, colleges…" aria-label="Search Nigerian schools"/><div className="rc-school-options">{NIGERIAN_SCHOOLS.filter(school=>school.toLocaleLowerCase().includes(groupSchoolSearch.toLocaleLowerCase())).map(school => <label className="rc-setting-check" key={school}><span>{school}</span><input type="checkbox" checked={groupSettingsForm.allowed_schools.includes(school)} onChange={e => setGroupSettingsForm({...groupSettingsForm, allowed_schools:e.target.checked ? [...groupSettingsForm.allowed_schools, school] : groupSettingsForm.allowed_schools.filter(v => v !== school)})}/></label>)}</div>{groupSettingsForm.allowed_schools.length>0 && <small>{groupSettingsForm.allowed_schools.length} school(s) selected</small>}</fieldset><label className="rc-setting-check"><span>Allow members to send messages (otherwise admin only)</span><input type="checkbox" checked={groupSettingsForm.members_can_message} onChange={e => setGroupSettingsForm({...groupSettingsForm, members_can_message:e.target.checked})}/></label><label className="rc-setting-check"><span>Stop new members from joining (Premium users can still join)</span><input type="checkbox" checked={groupSettingsForm.join_closed} onChange={e => setGroupSettingsForm({...groupSettingsForm, join_closed:e.target.checked})}/></label><button className="rc-primary rc-full" type="submit">Save group settings</button></form></div>}
    {showGroup && <div className="rc-modal-backdrop" onClick={() => setShowGroup(false)}><form className="rc-modal" onSubmit={createGroup} onClick={e => e.stopPropagation()}><button type="button" className="rc-modal-close" onClick={() => setShowGroup(false)} aria-label="Close"><X size={20}/></button><span className="rc-eyebrow">BRING PEOPLE TOGETHER</span><h2>Create a group</h2><p className="rc-muted">Start a space around a course, club or interest.</p><label>Group name<input required maxLength={60} value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="e.g. Campus Creators"/></label><label>Group description<textarea value={groupDescription} onChange={e => setGroupDescription(e.target.value)} maxLength={500} rows={3} placeholder="What is this group for?"/></label><label>Group image (optional)<input type="file" accept="image/*" onChange={e => void uploadGroupAvatar(e.target.files?.[0])} disabled={groupAvatarUploading}/></label>{groupAvatarUploading && <p className="rc-muted">Uploading group image…</p>}{groupAvatarUrl && <div className="rc-avatar-preview"><img src={groupAvatarUrl} alt="Group avatar preview"/><button type="button" className="rc-secondary" onClick={() => setGroupAvatarUrl('')}>Remove image</button></div>}<button className="rc-primary rc-full" type="submit" disabled={groupAvatarUploading}>{groupAvatarUploading ? 'Uploading…' : 'Create group'}</button></form></div>}
    {!authReady && <div className="rc-boot-overlay" role="status" aria-label="MR RICH CONNECT is loading"><div className="rc-boot-content"><img src="/icon-192.png" alt="MR RICH CONNECT"/><span>MR RICH CONNECT</span><i/></div></div>}
    <style jsx global>{`
      .rc-profile-page{max-width:900px!important;padding-left:20px!important;padding-right:20px!important}
      .rc-profile-card-holo{position:relative!important;isolation:isolate;padding:14px!important;background:#03050d!important;border:1px solid rgba(15,82,186,.24)!important;border-radius:20px!important;box-shadow:0 14px 42px rgba(0,0,0,.32),inset 0 0 30px rgba(15,82,186,.07)!important;overflow:hidden}
      .rc-profile-card-holo:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(1px 1px at 8% 16%,rgba(210,231,255,.9) 98%,transparent),radial-gradient(1px 1px at 23% 71%,rgba(126,183,255,.85) 98%,transparent),radial-gradient(1.5px 1.5px at 44% 24%,rgba(224,239,255,.9) 98%,transparent),radial-gradient(1px 1px at 63% 83%,rgba(132,183,255,.8) 98%,transparent),radial-gradient(1px 1px at 82% 32%,rgba(220,235,255,.85) 98%,transparent),radial-gradient(1px 1px at 94% 66%,rgba(125,178,255,.8) 98%,transparent);background-size:230px 190px;opacity:.28;animation:none}
      .rc-holo-profile-scene{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);align-items:center;gap:12px;width:100%;min-height:292px;padding:12px;box-sizing:border-box;border:1px solid rgba(68,145,255,.24);border-radius:16px;background:radial-gradient(ellipse at 26% 65%,rgba(20,79,173,.13),transparent 45%),linear-gradient(145deg,rgba(4,10,25,.84),rgba(2,4,12,.96));overflow:hidden}
      .rc-holo-profile-scene:before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background-image:radial-gradient(1px 1px at 12% 20%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 28% 76%,#93c5fd 98%,transparent),radial-gradient(1.5px 1.5px at 53% 14%,#eff6ff 98%,transparent),radial-gradient(1px 1px at 74% 59%,#bfdbfe 98%,transparent),radial-gradient(1px 1px at 91% 27%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 86% 88%,#0F52BA 98%,transparent);background-size:190px 160px;opacity:.34;animation:none}
      .rc-holo-profile-scene:after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(115deg,transparent 25%,rgba(88,160,255,.035) 48%,transparent 68%);background-size:100% 100%;animation:none}
      .rc-holo-scene-glow{position:absolute;left:12%;bottom:7%;width:42%;height:24%;border-radius:50%;background:#075eff;filter:blur(28px);opacity:.11;pointer-events:none;z-index:0}
      .rc-holo-avatar-column{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:0;min-height:260px}
      .rc-holo-person{position:relative;z-index:2;display:flex;align-items:flex-end;justify-content:center;width:100%;height:235px}
      .rc-holo-mannequin,.rc-holo-custom-avatar{display:block;width:100%;height:100%;max-width:178px;object-fit:contain;filter:drop-shadow(0 8px 14px rgba(0,0,0,.48))}
      .rc-holo-platform{position:absolute;bottom:23px;left:7%;right:7%;height:25px;border:1px solid rgba(15,82,186,.88);border-radius:50%;background:radial-gradient(ellipse,rgba(15,82,186,.22),rgba(4,13,43,.82));box-shadow:0 0 8px rgba(15,82,186,.55),inset 0 0 9px rgba(15,82,186,.6);transform:perspective(150px) rotateX(55deg)}
      .rc-holo-platform span{position:absolute;inset:5px 13%;border:1px solid rgba(125,211,252,.7);border-radius:50%;box-shadow:0 0 7px rgba(56,189,248,.6)}
      .rc-holo-avatar-name{position:relative;z-index:3;margin-top:0;color:#eaf6ff;font-size:12px;font-weight:750;letter-spacing:.1px;text-shadow:0 0 9px rgba(22,139,255,.5)}
      .rc-holo-tags{position:relative;z-index:2;display:flex;flex-direction:column;gap:7px;min-width:0}
      .rc-holo-tag{position:relative;display:flex;align-items:center;gap:9px;min-height:53px;padding:8px 10px;box-sizing:border-box;border:1px solid rgba(57,157,255,.58);border-radius:10px;background:linear-gradient(110deg,rgba(5,28,75,.76),rgba(5,12,31,.88));box-shadow:0 0 8px rgba(15,82,186,.2),inset 0 0 12px rgba(15,82,186,.09);text-align:left;backdrop-filter:blur(3px)}
      .rc-holo-tag:after{content:"";position:absolute;inset:3px;border:1px solid rgba(15,82,186,.12);border-radius:7px;pointer-events:none}
      .rc-holo-tag-icon{flex:0 0 29px;display:grid;place-items:center;width:29px;height:29px;border-radius:8px;color:#0F52BA;font-size:19px;text-shadow:0 0 9px rgba(15,82,186,.7);background:rgba(15,82,186,.1)}
      .rc-holo-tag-copy{display:flex;flex-direction:column;gap:2px;min-width:0}
      .rc-holo-tag-copy small{color:#a9dfff;font-size:8px;font-weight:800;letter-spacing:.9px}
      .rc-holo-tag-copy strong{color:#e7f4ff;font-size:clamp(11px,1.6vw,14px);font-weight:750;line-height:1.2;overflow-wrap:anywhere;text-shadow:0 0 8px rgba(15,82,186,.2)}
      .rc-profile-avatar-actions{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;margin:8px auto 4px;text-align:center}
      .rc-avatar-upload-action{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:7px;margin:0 auto 5px;padding:8px 12px;border:1px solid rgba(58,157,255,.35);border-radius:999px;background:rgba(14,38,78,.38);color:#cbeaff;font-size:11px;font-weight:700;cursor:pointer}
      .rc-avatar-upload-action input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
      .rc-profile-avatar-actions .rc-eyebrow{display:block;margin:0 auto;text-align:center;font-size:9px;letter-spacing:1.8px;color:#8dbdf4}
      .rc-profile-card-holo h2{margin:9px 0 5px;font-size:21px!important}
      .rc-profile-card-holo .rc-lifetime-summary{margin-top:10px!important}
      .rc-public-profile-card-holo{width:min(100%,590px)!important;padding:14px!important;background:rgba(0,0,0,.30)!important;background-color:rgba(0,0,0,.30)!important;border:1px solid rgba(255,255,255,.16)!important;-webkit-backdrop-filter:blur(18px)!important;backdrop-filter:blur(18px)!important;box-shadow:0 12px 36px rgba(0,0,0,.20)!important}
      .rc-public-profile-card-holo .rc-holo-profile-scene{min-height:275px}
      .rc-public-profile-card-holo .rc-holo-avatar-column{min-height:245px}
      .rc-public-profile-card-holo .rc-holo-person{height:220px}
      .rc-public-profile-card-holo .rc-holo-mannequin,.rc-public-profile-card-holo .rc-holo-custom-avatar{max-width:165px}
      .rc-public-profile-card-holo h2{margin:9px 0 5px;font-size:21px}
      @keyframes rc-profile-stars{0%{opacity:.2;transform:translate3d(0,0,0)}50%{opacity:.48}100%{opacity:.28;transform:translate3d(-7px,4px,0)}}
      @keyframes rc-profile-sheen{0%{background-position:160% 0}100%{background-position:-60% 0}}
      @media(prefers-reduced-motion:reduce){.rc-profile-card-holo:before,.rc-holo-profile-scene:before,.rc-holo-profile-scene:after{animation:none!important}}
      @media(max-width:560px){.rc-profile-page{padding-left:12px!important;padding-right:12px!important}.rc-profile-card-holo{padding:10px!important;border-radius:16px!important}.rc-holo-profile-scene{grid-template-columns:minmax(0,.86fr) minmax(0,1.14fr);gap:7px;min-height:255px;padding:8px;border-radius:12px}.rc-holo-avatar-column{min-height:225px}.rc-holo-person{height:202px}.rc-holo-mannequin,.rc-holo-custom-avatar{max-width:148px}.rc-holo-platform{bottom:20px;height:21px}.rc-holo-tag{gap:6px;min-height:46px;padding:6px 7px;border-radius:8px}.rc-holo-tag-icon{flex-basis:24px;width:24px;height:24px;font-size:16px}.rc-holo-tag-copy small{font-size:7px;letter-spacing:.55px}.rc-holo-tag-copy strong{font-size:11px}.rc-holo-avatar-name{font-size:10px}.rc-public-profile-backdrop{padding:8px!important}.rc-public-profile-card-holo{max-height:calc(100dvh - 16px)!important;padding:10px!important}.rc-public-profile-card-holo .rc-holo-profile-scene{min-height:250px;padding:7px}.rc-public-profile-card-holo .rc-holo-avatar-column{min-height:220px}.rc-public-profile-card-holo .rc-holo-person{height:195px}}
      @media(max-width:360px){.rc-holo-profile-scene{grid-template-columns:minmax(0,.78fr) minmax(0,1.22fr);gap:5px;padding:6px}.rc-holo-tag{gap:4px;padding:5px}.rc-holo-tag-icon{flex-basis:21px;width:21px;height:21px;font-size:14px}.rc-holo-tag-copy small{font-size:6.5px}.rc-holo-tag-copy strong{font-size:10px}}
      /* Unified profile details capsule; remove the old neon frame around the avatar/details scene. */
      .rc-holo-profile-scene{grid-template-columns:minmax(0,1.02fr) minmax(0,.98fr)!important;gap:9px!important;min-height:260px!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;overflow:visible!important}
      .rc-holo-avatar-column{min-height:260px!important}
      .rc-holo-person{height:252px!important}
      .rc-holo-mannequin,.rc-holo-custom-avatar{max-width:218px!important}
      .rc-holo-tags{align-self:end!important;margin-bottom:20px!important;gap:0!important;padding:7px 10px!important;border:1px solid rgba(15,82,186,.42)!important;border-radius:13px!important;background:linear-gradient(115deg,rgba(7,28,67,.72),rgba(3,9,23,.9))!important;box-shadow:0 0 12px rgba(15,82,186,.12)!important}
      .rc-holo-tag{min-height:0!important;padding:6px 2px!important;gap:7px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;backdrop-filter:none!important}
      .rc-holo-tag:after{display:none!important}
      .rc-holo-tag-icon{flex-basis:19px!important;width:19px!important;height:19px!important;font-size:13px!important;background:transparent!important}
      .rc-holo-tag-copy small{font-size:7px!important;letter-spacing:.55px!important}
      .rc-holo-tag-copy strong{font-size:11px!important;line-height:1.15!important}
      .rc-profile-avatar-actions .rc-eyebrow{display:none!important}
      .rc-profile-avatar-actions{margin:4px auto 0!important}
      .rc-profile-card-holo .rc-lifetime-summary,.rc-public-profile-hours{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:18px!important;margin:7px auto 0!important}
      .rc-profile-card-holo h2,.rc-public-profile-card-holo h2{margin:5px 0 2px!important}
      .rc-public-profile-card-holo .rc-holo-profile-scene{min-height:255px!important}
      .rc-public-profile-card-holo .rc-holo-avatar-column{min-height:255px!important}
      .rc-public-profile-card-holo .rc-holo-person{height:245px!important}
      .rc-public-profile-card-holo .rc-holo-mannequin,.rc-public-profile-card-holo .rc-holo-custom-avatar{max-width:205px!important}
      @media(max-width:560px){.rc-holo-profile-scene{grid-template-columns:minmax(0,1.04fr) minmax(0,.96fr)!important;gap:6px!important;min-height:232px!important}.rc-holo-avatar-column{min-height:232px!important}.rc-holo-person{height:224px!important}.rc-holo-mannequin,.rc-holo-custom-avatar{max-width:190px!important}.rc-holo-tags{padding:6px 7px!important;border-radius:11px!important}.rc-holo-tag{gap:4px!important;padding:5px 1px!important}.rc-holo-tag-icon{flex-basis:16px!important;width:16px!important;height:16px!important;font-size:11px!important}.rc-holo-tag-copy small{font-size:6px!important}.rc-holo-tag-copy strong{font-size:10px!important}.rc-public-profile-card-holo .rc-holo-profile-scene{min-height:225px!important}.rc-public-profile-card-holo .rc-holo-avatar-column{min-height:225px!important}.rc-public-profile-card-holo .rc-holo-person{height:218px!important}.rc-profile-card-holo .rc-lifetime-summary,.rc-public-profile-hours{gap:12px!important}}
      @media(max-width:360px){.rc-holo-profile-scene{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:4px!important}.rc-holo-mannequin,.rc-holo-custom-avatar{max-width:170px!important}.rc-holo-tag-copy strong{font-size:9px!important}}
      /* Chat interaction and typography. */
      .rc-message-body{font-size:15.5px!important;line-height:1.5!important;-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
      .rc-message-bubble.mine{border:0!important;outline:0!important;box-shadow:none!important}
      .rc-message-action-icons{display:flex;justify-content:flex-end;gap:8px;margin-top:7px}
      .rc-message-action-icons button{display:grid;place-items:center;width:30px;height:30px;padding:0!important;border:0!important;border-radius:8px!important;background:rgba(255,255,255,.09)!important;color:#eaf2ff!important;cursor:pointer}
      .rc-chat-yellow-link,.rc-chat-yellow-number{color:#ffdf55!important;text-decoration:none!important;font:inherit!important;overflow-wrap:anywhere}
      .rc-chat-yellow-number{display:inline!important;padding:0!important;border:0!important;background:transparent!important;cursor:pointer!important}
      .rc-message-group .rc-message-sender-button{background:transparent!important;background-color:transparent!important;box-shadow:none!important;border:0!important}
      .rc-message-sender{background:transparent!important;box-shadow:none!important}
      @media(max-width:560px){.rc-message-body{font-size:15px!important}}



      @keyframes rc-character-enter-exit { 0%{transform:translate3d(115%,0,0);opacity:0} 10%{transform:translate3d(0,0,0);opacity:1} 16%{transform:translate3d(-7px,0,0);opacity:1} 22%,78%{transform:translate3d(0,0,0);opacity:1} 100%{transform:translate3d(-125%,0,0);opacity:0} }
      @keyframes rc-character-walk { 0%,100%{translate:0 0;rotate:0deg} 12%,36%,60%{translate:0 -7px;rotate:-.8deg} 24%,48%,72%{translate:0 2px;rotate:.8deg} }
      @keyframes rc-character-wave { 0%,18%,100%{transform:rotate(0deg)} 25%,37%,49%,61%,73%{transform:rotate(-38deg)} 31%,43%,55%,67%,79%{transform:rotate(18deg)} }
      @keyframes rc-character-hand-wave { 0%,100%{transform:rotate(0deg)} 20%,60%{transform:rotate(-24deg)} 40%,80%{transform:rotate(22deg)} }
      .rc-chat-panel{position:relative!important;isolation:isolate!important}
      /* This overlay occupies the message grid row: it sits above the panel's CSS background,
         behind message bubbles, and naturally stays above the keyboard/composer when it opens. */
      .rc-chat-entrance-character{grid-row:2!important;grid-column:1!important;align-self:stretch!important;justify-self:stretch!important;position:relative!important;z-index:2!important;pointer-events:none!important;overflow:visible!important;min-height:0!important;margin:0!important;display:flex!important;align-items:flex-end!important;justify-content:flex-end!important;padding:0 12px 0 0!important;animation:none!important}
      .rc-character-art{width:auto!important;height:min(70%,560px)!important;max-height:70%!important;max-width:min(78vw,420px)!important;aspect-ratio:180/230!important;overflow:visible!important;filter:drop-shadow(0 12px 18px rgba(0,0,0,.48));animation:none!important;transform-origin:50% 100%!important}
      .rc-character-wave-arm{transform-box:fill-box;transform-origin:20% 85%;animation:none}
      .rc-messages-layout.has-chat .rc-chat-empty{position:relative!important;z-index:3!important;background:transparent!important;background-color:transparent!important}
      .rc-messages-layout.has-chat .rc-message-row{position:relative!important;z-index:3!important}
      .rc-messages-layout.has-chat .rc-composer-wrap{position:relative!important;z-index:101!important}
      @media(prefers-reduced-motion:reduce){.rc-chat-entrance-character,.rc-character-art,.rc-character-wave-arm{animation:none!important;display:none!important}}
      /* Final status layout: reserve a dedicated strip for Visit Link so the caption never overlaps it. */
      .rc-status-viewer{padding:0!important;overflow:hidden!important;}
      .rc-status-viewer .rc-status-image{width:100%!important;height:100%!important;max-height:100%!important;object-fit:contain!important;border-radius:0!important;}
      .rc-status-viewer .rc-status-caption{left:0!important;right:0!important;bottom:calc(58px + env(safe-area-inset-bottom))!important;max-height:30%!important;padding:12px 16px!important;box-sizing:border-box!important;overflow-y:auto!important;}
      .rc-status-viewer .rc-status-visit-link{bottom:calc(10px + env(safe-area-inset-bottom))!important;}
      .rc-status-tap-zone{ -webkit-tap-highlight-color:transparent!important;outline:none!important; }
      .rc-status-tap-zone:focus,.rc-status-tap-zone:focus-visible,.rc-status-tap-zone:active{outline:none!important;box-shadow:none!important;background:transparent!important;}
      @keyframes rc-page-swipe-in { from { opacity: .55; transform: translateX(18px); } to { opacity: 1; transform: translateX(0); } }
      @keyframes rc-chat-swipe-in { from { opacity: .55; transform: translateX(32px); } to { opacity: 1; transform: translateX(0); } }
      @keyframes rc-chat-swipe-out { from { opacity: 1; transform: translateX(0); } to { opacity: .5; transform: translateX(42px); } }
      .rc-content-section, .rc-profile-page, .rc-messages-layout { animation: none !important; }
      .rc-messages-layout.has-chat .rc-chat-panel { animation: none !important; }
      .rc-messages-layout.chat-exiting .rc-chat-panel { animation: none !important; pointer-events: none; }
      .rc-shell { touch-action: pan-y; overflow-x: clip; padding-bottom: 0 !important; min-height: 100dvh; }
      .rc-referral-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0;padding:12px 14px;border:1px solid rgba(15,82,186,.24);border-radius:13px;background:rgba(15,82,186,.09);color:#dbeafe}.rc-referral-summary span{font-size:13px;font-weight:700}.rc-referral-summary strong{font-size:22px;color:#0F52BA;font-variant-numeric:tabular-nums}
      /* Keep chat identity header pinned inside the visible keyboard-adjusted viewport. */
      .rc-messages-layout.has-chat .rc-chat-panel{display:flex!important;flex-direction:column!important;min-height:0!important;overflow:hidden!important}
      .rc-messages-layout.has-chat .rc-chat-header{position:relative!important;top:auto!important;z-index:30!important;flex:0 0 auto!important;min-height:62px!important;max-height:92px!important;transform:none!important;will-change:auto!important}
      .rc-messages-layout.has-chat .rc-chat-empty:not(.is-empty){flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain!important}
      .rc-emoji-picker{pointer-events:auto!important;display:block!important;max-height:min(58dvh,460px)!important;bottom:calc(84px + env(safe-area-inset-bottom))!important}

      

.rc-swipe-viewport {
  width: 100%;
  overflow: hidden;
  position: relative;
}
.rc-swipe-stage {
  display: flex;
  align-items: flex-start;
  width: 700%;
  position: relative;
  min-height: 0;
  will-change: transform;
  backface-visibility: hidden;
}
.rc-tab-panel {
  flex: 0 0 16.666667%;
  width: 16.666667%;
  min-width: 0;
  box-sizing: border-box;
  overflow-wrap: anywhere;
  backface-visibility: hidden;
}
.rc-tab-panel.rc-panel-hidden { height: 0 !important; overflow: hidden !important; }
.rc-tab-panel.rc-panel-visible { height: auto; min-height: 0; }
@media (max-width: 800px) {
  .rc-swipe-viewport:has(.rc-messages-layout.has-chat) { min-height: 100dvh; }
}
.rc-swipe-stage.is-swiping { transition: transform 100ms cubic-bezier(.16,1,.3,1); }
.rc-shell { position: relative; }
      /* The mobile chat overlay lives inside a transformed swipe track. Keep it
         sized and positioned against its own page panel, not the 500%-wide track. */
      @media (max-width: 800px) {
        .rc-tab-panel { position: relative; }
        .rc-messages-layout.has-chat {
          position: fixed !important;
          inset: var(--rc-visual-offset, 0px) 0 auto 0 !important;
          z-index: 80 !important;
          width: 100vw !important;
          max-width: 100vw !important;
          height: var(--rc-visual-height, 100dvh) !important;
          max-height: var(--rc-visual-height, 100dvh) !important;
          min-width: 0 !important;
          overflow: hidden !important;
          margin: 0 !important;
          border-radius: 0 !important;
        }
        html.rc-keyboard-open .rc-messages-layout.has-chat {
          inset: var(--rc-visual-offset, 0px) 0 auto 0 !important;
          height: var(--rc-visual-height, 100dvh) !important;
          max-height: var(--rc-visual-height, 100dvh) !important;
        }
        .rc-messages-layout.has-chat .rc-chat-panel { height: 100% !important; min-height: 0 !important; }
        .rc-messages-layout.has-chat .rc-chat-panel,
        .rc-messages-layout.has-chat .rc-composer-wrap,
        .rc-messages-layout.has-chat .rc-composer {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          box-sizing: border-box !important;
        }
        .rc-messages-layout.has-chat .rc-composer-wrap { overflow: visible; }
        .rc-messages-layout.has-chat .rc-composer { overflow: hidden; }
      }
      .rc-bottom-nav { position: fixed !important; bottom: 0; z-index: 60; padding-bottom: max(8px, env(safe-area-inset-bottom)); transform: translate3d(0,0,0); }
      @media (prefers-reduced-motion: reduce) { .rc-swipe-stage { transition: none !important; } }
      @media (prefers-reduced-motion: reduce) { .rc-content-section, .rc-profile-page, .rc-messages-layout, .rc-messages-layout.has-chat .rc-chat-panel, .rc-messages-layout.chat-exiting .rc-chat-panel { animation: none !important; transition: none !important; } }

      .rc-simple-page-heading { align-items: center; }
      .rc-simple-page-heading > div { min-width: 0; }
      .rc-page-subtitle { margin: 6px 0 0; color: var(--rc-muted, #9caecb); font-size: 13px; }
      .rc-heading-notification { flex: 0 0 auto; margin-left: auto; }
      .rc-lifetime-summary { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px; margin:14px 0; text-align:center; }
      .rc-experience-title, .rc-discover-details .rc-premium-badge { color:#32d296; font-weight:800; line-height:1.25; }
      .rc-rank-newcomer{color:#22c55e!important;background:rgba(34,197,94,.12)!important;border-color:rgba(34,197,94,.35)!important}.rc-rank-sharp,.rc-rank-sharp-guy{color:#38bdf8!important;background:rgba(56,189,248,.12)!important;border-color:rgba(56,189,248,.35)!important}.rc-rank-regular{color:#a78bfa!important;background:rgba(167,139,250,.12)!important;border-color:rgba(167,139,250,.35)!important}.rc-rank-oga{color:#f59e0b!important;background:rgba(245,158,11,.12)!important;border-color:rgba(245,158,11,.35)!important}.rc-rank-chairman{color:#f472b6!important;background:rgba(244,114,182,.12)!important;border-color:rgba(244,114,182,.35)!important}.rc-rank-odogwu{color:#f97316!important;background:rgba(249,115,22,.12)!important;border-color:rgba(249,115,22,.35)!important}
      .rc-toast{left:50%!important;right:auto!important;transform:translateX(-50%)!important;width:min( calc(100vw - 32px), 480px)!important;}
      .rc-lifetime-hours { color:#32d296; font-weight:800; line-height:1.3; }
      .rc-lifetime-hours span { color:#fff; font-weight:500; }
      .rc-premium-back { margin-bottom:14px; }
      .rc-unread-badge, .rc-nav-badge { background:#facc15 !important; color:#172033 !important; font-weight:800; }
      .rc-current-rank { border:1px solid rgba(15,82,186,.5); border-radius:12px; }
      .rc-admin-only-notice { width:100%; box-sizing:border-box; text-align:center; padding:18px 12px calc(18px + env(safe-area-inset-bottom)); color:#facc15; font-weight:800; background:rgba(16,43,88,.55); border-top:1px solid rgba(15,82,186,.25); } .rc-hour-unit { display:inline-block; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:.82em; font-weight:900; letter-spacing:-.04em; margin-left:2px; }

      .rc-group-row-wrap { display:flex; align-items:stretch; gap:0; border:1px solid rgba(15,82,186,.25); border-radius:14px; overflow:hidden; background:rgba(16,43,88,.42); } .rc-group-row-wrap .rc-group-row { flex:1; min-width:0; border:0; border-radius:0; background:transparent; } .rc-edit-group-avatar { flex:0 0 48px; display:inline-flex; align-items:center; justify-content:center; margin:0; padding:8px; border:0; border-left:1px solid rgba(15,82,186,.25); border-radius:0; background:#102b58; color:#fff; cursor:pointer; } .rc-school-options { max-height:220px; overflow:auto; margin-top:8px; } .rc-modal fieldset input[type="search"] { width:100%; padding:10px; border-radius:10px; background:#0b1730; color:#fff; border:1px solid rgba(148,163,184,.3); }
      .rc-modal fieldset { border:1px solid rgba(148,163,184,.25); border-radius:12px; padding:12px; margin:8px 0 14px; } .rc-modal legend { padding:0 6px; font-weight:700; } .rc-setting-check { display:flex !important; flex-direction:column !important; align-items:flex-start !important; gap:7px !important; margin:12px 0 !important; } .rc-setting-check input { width:auto !important; margin:0 0 0 2px; } .rc-modal select { width:100%; padding:12px; border-radius:10px; background:#0b1730; color:#fff; border:1px solid rgba(148,163,184,.3); }
      .rc-current-rank { border:1px solid rgba(15,82,186,.5); border-radius:12px; }
      .rc-admin-only-notice { width:100%; box-sizing:border-box; text-align:center; padding:18px 12px calc(18px + env(safe-area-inset-bottom)); color:#facc15; font-weight:800; background:rgba(16,43,88,.55); border-top:1px solid rgba(15,82,186,.25); } .rc-hour-unit { display:inline-block; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:.82em; font-weight:900; letter-spacing:-.04em; margin-left:2px; }
      .rc-floating-premium, .rc-floating-invite { position:fixed; z-index:55; display:inline-flex; align-items:center; justify-content:center; gap:7px; border:1px solid rgba(15,82,186,.55); border-radius:999px; background:#102b58; color:#fff; padding:11px 15px; font-weight:700; box-shadow:0 8px 28px rgba(0,0,0,.3); touch-action:none; }
      .rc-floating-invite { right:16px; bottom:calc(194px + env(safe-area-inset-bottom)); width:48px; height:48px; padding:0; border-radius:16px; cursor:grab; background:#0F52BA; color:#fff; border-color:#0F52BA; }
      .rc-floating-invite:active { cursor:grabbing; }
      .rc-floating-premium { right:16px; bottom:calc(86px + env(safe-area-inset-bottom)); }
      .rc-invite-backdrop { position:fixed; inset:0; z-index:120; display:flex; align-items:center; justify-content:center; padding:18px; overflow-y:auto; background:rgba(2,8,23,.78); backdrop-filter:blur(9px); -webkit-backdrop-filter:blur(9px); }
      .rc-invite-card { position:relative; width:min(100%,390px); max-height:calc(100dvh - 36px); overflow-y:auto; box-sizing:border-box; display:flex; flex-direction:column; align-items:center; gap:13px; padding:28px 22px 22px; border:1px solid rgba(15,82,186,.42); border-radius:24px; background:linear-gradient(155deg,#10264b 0%,#081326 58%,#0b1c38 100%); color:#f8fafc; box-shadow:0 24px 80px rgba(0,0,0,.5); text-align:center; }
      .rc-invite-card .rc-modal-close { top:12px; right:12px; }
      .rc-invite-eyebrow { color:#93c5fd; font-size:10px; font-weight:900; letter-spacing:.16em; }
      .rc-invite-profile { display:flex; flex-direction:column; align-items:center; gap:9px; margin-top:5px; }
      .rc-invite-avatar { width:112px; height:112px; display:grid; place-items:center; overflow:hidden; border:3px solid #0F52BA; border-radius:50%; background:linear-gradient(145deg,#0F52BA,#0f172a); color:#bfdbfe; box-shadow:0 0 0 7px rgba(15,82,186,.12); }
      .rc-invite-avatar img { width:100%; height:100%; object-fit:cover; }
      .rc-invite-profile strong { color:#fff; font-size:18px; font-weight:850; }
      .rc-invite-copy { max-width:290px; margin:0; color:#cbd5e1; font-size:13px; line-height:1.55; }
      .rc-invite-qr-wrap { display:flex; flex-direction:column; align-items:center; gap:7px; padding:10px; border-radius:16px; background:#fff; color:#334155; }
      .rc-invite-qr { display:block; width:174px; height:174px; object-fit:contain; }
      .rc-invite-qr-wrap span { font-size:10px; font-weight:700; }
      .rc-invite-link { width:100%; box-sizing:border-box; padding:9px 10px; border:1px solid rgba(15,82,186,.25); border-radius:10px; background:rgba(2,8,23,.45); color:#bfdbfe; font-size:11px; line-height:1.45; overflow-wrap:anywhere; user-select:text; }
      .rc-invite-actions { width:100%; display:flex; gap:9px; }
      .rc-invite-actions button { flex:1; display:inline-flex; align-items:center; justify-content:center; gap:7px; min-width:0; padding:11px 9px; font-size:12px; }
      .rc-invite-footnote { display:flex; align-items:center; gap:5px; color:#94a3b8; font-size:10px; }
      .rc-school-search-results { display:flex; flex-direction:column; gap:5px; max-height:180px; overflow:auto; margin-top:6px; } .rc-school-search-results button { text-align:left; justify-content:flex-start; width:100%; white-space:normal; } .rc-premium-title { color:#93c5fd; font-size:.88em; font-weight:700; }
      .rc-marketplace-screen { position:fixed; inset:0; z-index:100; background:#071326; color:#fff; display:flex; align-items:center; justify-content:center; padding:24px; }
      .rc-marketplace-back { position:absolute; top:calc(18px + env(safe-area-inset-top)); left:18px; }
      .rc-marketplace-message { width:min(100%,480px); text-align:center; display:flex; flex-direction:column; align-items:center; gap:12px; }
      .rc-marketplace-message h1 { margin:0; font-size:clamp(26px,5vw,38px); }
      .rc-marketplace-message p { color:#aab9d0; margin:0 0 10px; line-height:1.6; }
      @media (max-width:800px) { .rc-floating-premium { bottom:calc(82px + env(safe-area-inset-bottom)); } .rc-floating-invite { bottom:calc(192px + env(safe-area-inset-bottom)); } }
      @media (max-height:620px) { .rc-invite-card { max-height:calc(100dvh - 20px); padding:22px 16px 16px; gap:9px; } .rc-invite-avatar { width:82px; height:82px; } .rc-invite-qr { width:138px; height:138px; } }

      /* Slim glass panels for each conversation in the Messages list. */

      /* Compact, left-aligned quoted/replied-to message previews. */
      .rc-replied-message {
        display: flex !important;
        flex-direction: column !important;
        align-items: flex-start !important;
        justify-content: flex-start !important;
        gap: 1px !important;
        width: fit-content;
        max-width: 100%;
        box-sizing: border-box;
        margin: 0 0 5px !important;
        padding: 3px 7px !important;
        text-align: left !important;
        line-height: 1.25 !important;
        border-left: 2px solid #0F52BA;
        border-radius: 4px 7px 7px 4px;
        background: rgba(2,6,23,.24);
      }
      .rc-replied-message strong,
      .rc-replied-message span {
        display: block !important;
        align-self: stretch;
        margin: 0 !important;
        padding: 0 !important;
        text-align: left !important;
        font-size: 10.5px !important;
        line-height: 1.25 !important;
        overflow-wrap: anywhere;
      }
      .rc-reply-preview {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        padding: 4px 8px !important;
        margin: 0 0 5px !important;
        border-radius: 8px !important;
        background: rgba(15,82,186,.09) !important;
        border-left: 2px solid #0F52BA !important;
      }
      .rc-reply-preview > div {
        display: flex !important;
        flex: 1;
        flex-direction: column !important;
        align-items: flex-start !important;
        gap: 1px !important;
        min-width: 0;
        text-align: left !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .rc-reply-preview strong, .rc-reply-preview small {
        display: block !important;
        text-align: left !important;
        margin: 0 !important;
        padding: 0 !important;
        line-height: 1.25 !important;
      }
      .rc-reply-preview strong { font-size: 11px !important; }
      .rc-reply-preview small { font-size: 10.5px !important; }

      /* Smaller text in both private and group message bubbles. */
      .rc-message-body {
        font-size: 14px !important;
        line-height: 1.48 !important;
        overflow-wrap: anywhere;
      }
      .rc-message-sender { font-size: 11px !important; line-height: 1.25 !important; }
      .rc-message-time { font-size: 9.5px !important; }
      .rc-message-row { -webkit-user-select: none; user-select: none; }
      .rc-message-row button, .rc-message-row audio, .rc-message-row input {
        -webkit-user-select: auto;
        user-select: auto;
      }

      /* Multiline composer: Enter inserts a newline, the Send button sends. */
      .rc-composer textarea[name="chat-message"] {
        flex: 1 1 auto;
        width: 100%;
        min-width: 0;
        min-height: 42px;
        max-height: 120px;
        resize: none;
        overflow-y: auto;
        box-sizing: border-box;
        padding: 10px 9px;
        border: 0;
        outline: none;
        background: transparent;
        color: inherit;
        font: inherit;
        line-height: 1.35;
        white-space: pre-wrap;
      }
      /* Reflective glass conversation cards, with no shared enclosing panel. */
      .rc-messages-layout:not(.has-chat) { padding-bottom: calc(104px + env(safe-area-inset-bottom)) !important; background: transparent !important; border: 0 !important; box-shadow: none !important; }
      .rc-page-heading.rc-simple-page-heading { margin-top: 0 !important; padding-top: 2px !important; }
      .rc-page-heading.rc-simple-page-heading h1 { margin-top: 0 !important; }
      .rc-toast { z-index: 200;
        position: fixed !important;
        top: max(12px, calc(env(safe-area-inset-top) + 8px)) !important;
        bottom: auto !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        width: min( calc(100vw - 24px), 520px) !important;
        max-width: calc(100vw - 24px) !important;
        max-height: min(34dvh, 220px) !important;
        overflow-y: auto !important;
        overflow-wrap: anywhere !important;
        z-index: 9999 !important;
        box-sizing: border-box !important;
      }
      .rc-swipe-viewport { padding-bottom: calc(86px + env(safe-area-inset-bottom)); box-sizing: border-box; }
      .rc-tab-panel.rc-panel-visible { padding-bottom: calc(16px + env(safe-area-inset-bottom)); }
      /* Keep the inbox independently scrollable while leaving room for the fixed bottom navigation. */
      .rc-messages-layout:not(.has-chat) { display: block !important; min-height: 0 !important; overflow: visible !important; }
      .rc-leave-chat-button { flex:0 0 auto; margin-left:auto; padding:7px 10px; border:1px solid rgba(248,113,113,.42); border-radius:9px; background:rgba(127,29,29,.13); color:#fca5a5; font-size:12px; font-weight:700; cursor:pointer; }
      /* iOS-style liquid glass: soft frosted translucency, glossy edge and a light sweep. */
      @media (max-width:800px) { .rc-leave-chat-button { padding:6px 8px; } }

      /* Final mobile layout fixes: full-screen chat overlay, no dark list mask. */
      .rc-messages-layout:not(.has-chat)::before, .rc-messages-layout:not(.has-chat)::after { content: none !important; display: none !important; }
      @media (max-width:800px) {
        .rc-messages-layout.has-chat { transform: none !important; }
        .rc-messages-layout.has-chat .rc-chat-panel { display:flex !important; flex-direction:column !important; overflow:hidden !important; }
      }


      /* Final inbox/chat polish: stable scrolling, centered empty state and campus texture. */
      @media (max-width: 800px) {
        .rc-messages-layout:not(.has-chat) {
          height: auto !important;
          min-height: 0 !important;
          overflow: visible !important;
          background: transparent !important;
        }
      }
      /* Keep the private-conversation label on its own line even for long nicknames. */
      .rc-chat-panel {
        position: relative !important;
        isolation: isolate !important;
        background-color: #08111f !important;
        background-image: linear-gradient(180deg, rgba(8,17,31,.97), rgba(11,20,34,.98)) !important;
      }
      .rc-chat-panel::before {
        content: "" !important;
        position: absolute !important;
        inset: 0 !important;
        z-index: 0 !important;
        pointer-events: none !important;
        opacity: .24 !important;
        background-image:
          radial-gradient(ellipse at 18% 20%, rgba(190,198,211,.16) 0 1px, transparent 1.8px),
          radial-gradient(ellipse at 78% 62%, rgba(190,198,211,.12) 0 1px, transparent 2px),
          repeating-linear-gradient(135deg, transparent 0 35px, rgba(186,196,211,.045) 36px 37px, transparent 38px 74px),
          repeating-linear-gradient(45deg, transparent 0 58px, rgba(186,196,211,.035) 59px 60px, transparent 61px 116px),
          linear-gradient(90deg, transparent 0 18%, rgba(148,163,184,.04) 18.2% 18.5%, transparent 18.7% 100%);
        background-size: 118px 118px, 164px 164px, auto, auto, auto;
      }
      .rc-chat-panel > * { position: relative; z-index: 1; }
      .rc-chat-header, .rc-composer-wrap { background-color: rgba(7,16,30,.94) !important; }
      .rc-chat-empty.is-empty {
        align-items: center !important;
        justify-content: center !important;
        text-align: center !important;
        padding: 20px 18px !important;
      }
      .rc-chat-empty.is-empty > svg,
      .rc-chat-empty.is-empty > .rc-empty-icon {
        display: block !important;
        margin-left: auto !important;
        margin-right: auto !important;
        align-self: center !important;
      }
      .rc-chat-empty.is-empty > strong,
      .rc-chat-empty.is-empty > p { width: 100%; text-align: center !important; }
      .rc-chat-empty.is-empty > p { margin-top: 0; }

      /* Final correction: extend the inbox viewport downwards to shrink the dark gap. */
      @media (max-width: 800px) {
      }

      /* Match private and group conversation title stacks; reserve room for Block/Leave. */
      .rc-chat-header { display:flex !important; align-items:center !important; gap:10px !important; }
      .rc-chat-header-copy {
        display:flex !important; flex:1 1 auto !important; flex-direction:column !important;
        align-items:flex-start !important; justify-content:center !important;
        min-width:0 !important; max-width:100% !important; overflow:hidden !important;
        gap:2px !important; line-height:1.2 !important;
      }
      .rc-chat-header-copy > strong {
        display:block !important; width:100% !important; min-width:0 !important;
        overflow:hidden !important; text-overflow:ellipsis !important; white-space:nowrap !important;
      }
      .rc-chat-header-copy > small { display:block !important; width:100% !important; white-space:normal !important; line-height:1.2 !important; }
      .rc-chat-header-copy + button { flex:0 0 auto !important; }

      /* Visible dark-ash campus geometry, using CSS only (no image assets). */
      .rc-chat-panel {
        background-color:#292d33 !important;
        background-image:linear-gradient(180deg, #292d33 0%, #22272e 52%, #292d33 100%) !important;
      }
      .rc-chat-panel::before {
        opacity:.72 !important;
        background-image:
          repeating-linear-gradient(135deg, transparent 0 27px, rgba(205,211,220,.16) 28px 29px, transparent 30px 58px),
          repeating-linear-gradient(45deg, transparent 0 43px, rgba(205,211,220,.11) 44px 45px, transparent 46px 88px),
          linear-gradient(90deg, transparent 0 13%, rgba(205,211,220,.12) 13.2% 13.6%, transparent 13.8% 31%, rgba(205,211,220,.08) 31.2% 31.5%, transparent 31.7% 100%),
          radial-gradient(circle at 18% 22%, rgba(210,216,224,.19) 0 1.2px, transparent 2px),
          radial-gradient(circle at 78% 68%, rgba(210,216,224,.15) 0 1.2px, transparent 2px) !important;
        background-size: auto, auto, auto, 76px 76px, 102px 102px !important;
      }
      .rc-chat-empty { background:transparent !important; background-color:transparent !important; }
      .rc-chat-header, .rc-composer-wrap { background-color:rgba(26,30,36,.88) !important; }

      /* Keep the jump-to-latest button fixed at the right edge of the chat. */
      .rc-scroll-latest {
        position:fixed !important; right:16px !important; left:auto !important;
        bottom:calc(104px + env(safe-area-inset-bottom)) !important;
        margin:0 !important; transform:none !important; z-index:90 !important;
      }


      /* Independent page scrolling: keep the horizontal swipe track, but give
         every tab its own vertical scroll container so one tab cannot move another. */
      .rc-swipe-viewport {
        height: 100dvh !important;
        min-height: 0 !important;
        padding-bottom: calc(86px + env(safe-area-inset-bottom)) !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
        overscroll-behavior: none !important;
      }
      .rc-swipe-stage {
        height: 100% !important;
        min-height: 0 !important;
        align-items: stretch !important;
      }
      .rc-tab-panel {
        height: 100% !important;
        min-height: 0 !important;
        max-height: 100% !important;
        overflow-x: hidden !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important;
        overscroll-behavior-y: contain !important;
        touch-action: pan-y !important;
        padding-bottom: calc(100px + env(safe-area-inset-bottom)) !important;
        box-sizing: border-box !important;
      }
      .rc-tab-panel.rc-panel-hidden {
        height: 100% !important;
        max-height: 100% !important;
        overflow: hidden !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
      .rc-tab-panel.rc-panel-visible {
        height: 100% !important;
        max-height: 100% !important;
        visibility: visible !important;
        pointer-events: auto !important;
      }
      /* Brand header remains at the top while the active page scrolls. */
      .rc-tab-panel > .rc-mobile-header {
        position: sticky !important;
        top: 0 !important;
        z-index: 75 !important;
        flex: 0 0 auto !important;
        background: rgba(5, 11, 24, .97) !important;
        isolation: isolate !important;
      }
      /* Only the Messages page title row is additionally pinned below the brand. */
      .rc-tab-panel:has(.rc-messages-layout) > .rc-page-heading {
        position: sticky !important;
        top: var(--rc-brand-header-height, 68px) !important;
        z-index: 70 !important;
        background: rgba(5, 11, 24, .97) !important;
        padding-top: 8px !important;
        padding-bottom: 8px !important;
        margin-bottom: 8px !important;
        isolation: isolate !important;
      }
      @media (max-width: 800px) {
        .rc-tab-panel > .rc-mobile-header { min-height: 64px !important; }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-page-heading {
          top: 64px !important;
        }
      }
      /* Final Messages inbox fit: extend the list down to the bottom navigation. */
      .rc-tab-panel:has(.rc-messages-layout) {
        padding-bottom: 0 !important;
      }
      .rc-tab-panel:has(.rc-messages-layout) > .rc-page-heading {
        margin-bottom: 0 !important;
      }
      .rc-messages-layout:not(.has-chat) {
        margin-top: 0 !important;
        margin-bottom: 0 !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
      }
      @media (max-width: 800px) {
        .rc-tab-panel:has(.rc-messages-layout) > .rc-page-heading {
          margin-bottom: 0 !important;
        }
        /* Fill the entire usable space between the pinned Messages heading and bottom nav.
           This removes the leftover black strip instead of merely increasing list height. */
      }
      /* Final layout correction: the Messages page uses a vertical flex layout.
         The inbox itself takes every pixel between the fixed headings and nav;
         avoid fixed positioning because the horizontal swipe stage is transformed. */
      @media (max-width: 800px) {
        .rc-tab-panel:has(.rc-messages-layout) {
          display: flex !important;
          flex-direction: column !important;
          height: calc(100dvh - 76px - env(safe-area-inset-bottom)) !important;
          max-height: calc(100dvh - 76px - env(safe-area-inset-bottom)) !important;
          min-height: 0 !important;
          overflow: hidden !important;
          padding: 0 !important;
          box-sizing: border-box !important;
        }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-mobile-header {
          position: relative !important;
          top: auto !important;
          flex: 0 0 64px !important;
          height: 64px !important;
          min-height: 64px !important;
        }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-page-heading {
          position: relative !important;
          top: auto !important;
          flex: 0 0 auto !important;
          margin: 0 !important;
          padding: 8px 14px !important;
        }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-messages-layout:not(.has-chat) {
          display: flex !important;
          flex: 1 1 0 !important;
          flex-direction: column !important;
          width: 100% !important;
          height: auto !important;
          max-height: none !important;
          min-height: 0 !important;
          overflow: hidden !important;
          margin: 0 !important;
          padding: 0 !important;
          box-sizing: border-box !important;
        }
      }


      /* Final viewport fit: remove artificial bottom padding on every tab.
         The fixed navigation overlays the bottom edge instead of leaving a black strip. */
      html, body, #__next {
        max-width: 100% !important;
        overflow-x: hidden !important;
      }
      .rc-shell, .rc-swipe-viewport, .rc-swipe-stage, .rc-tab-panel,
      .rc-content-section, .rc-profile-page, .rc-messages-layout,
      .rc-chat-panel, .rc-chat-header, .rc-chat-empty, .rc-composer-wrap,
      .rc-composer {
        box-sizing: border-box !important;
        min-width: 0 !important;
        max-width: 100% !important;
      }
      .rc-swipe-viewport {
        height: 100dvh !important;
        padding-bottom: 0 !important;
        overflow: hidden !important;
      }
      .rc-swipe-stage {
        height: 100% !important;
        min-height: 0 !important;
      }
      .rc-tab-panel,
      .rc-tab-panel.rc-panel-visible {
        height: 100dvh !important;
        max-height: 100dvh !important;
        padding-bottom: 0 !important;
        margin-bottom: 0 !important;
        overflow-x: hidden !important;
        overflow-y: auto !important;
        overscroll-behavior-x: none !important;
      }
      .rc-tab-panel.rc-panel-hidden { overflow: hidden !important; }
      .rc-content-section, .rc-profile-page, .rc-messages-layout {
        padding-bottom: 0 !important;
        margin-bottom: 0 !important;
      }
      .rc-bottom-nav {
        left: 0 !important;
        right: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
      }
      /* Correct swipe-track sizing: the track is intentionally six viewports wide.
         Do not cap its width to the screen or each page will occupy only a fraction. */
      .rc-swipe-viewport {
        width: 100% !important;
        max-width: 100% !important;
        overflow: hidden !important;
      }
      .rc-swipe-stage {
        width: 700% !important;
        max-width: none !important;
        flex: 0 0 700% !important;
      }
      .rc-tab-panel {
        flex: 0 0 14.2857143% !important;
        width: 14.2857143% !important;
        min-width: 0 !important;
        max-width: none !important;
      }
      /* Let each page reach behind the fixed bottom navigation; the nav itself
         stays above the content and provides the visible lower boundary. */
      .rc-tab-panel,
      .rc-tab-panel.rc-panel-visible {
        padding-bottom: 0 !important;
        margin-bottom: 0 !important;
      }
      .rc-bottom-nav {
        position: fixed !important;
        z-index: 120 !important;
      }
      /* Inbox fills the full width and the vertical space below the Messages
         heading. The bottom nav overlays the list instead of leaving a black gap. */
      @media (max-width: 800px) {
        .rc-tab-panel:has(.rc-messages-layout) {
          display: flex !important;
          flex-direction: column !important;
          width: 14.2857143% !important;
          height: 100dvh !important;
          max-height: 100dvh !important;
          overflow: hidden !important;
          padding: 0 !important;
        }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-mobile-header {
          flex: 0 0 64px !important;
          height: 64px !important;
          min-height: 64px !important;
        }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-page-heading {
          flex: 0 0 auto !important;
          margin: 0 !important;
          padding: 8px 14px !important;
        }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-messages-layout:not(.has-chat) {
          display: flex !important;
          flex: 1 1 0 !important;
          min-height: 0 !important;
          height: auto !important;
          max-height: none !important;
          width: 100% !important;
          max-width: 100% !important;
          overflow: hidden !important;
          margin: 0 !important;
          padding: 0 !important;
        }
      }
      /* Group and private chat content must never exceed the visible viewport width. */
      .rc-messages-layout.has-chat {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
      }
      .rc-messages-layout.has-chat .rc-chat-panel {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        overflow-x: hidden !important;
        box-sizing: border-box !important;
      }
      .rc-chat-header, .rc-chat-empty, .rc-composer-wrap, .rc-composer,
      .rc-reply-preview, .rc-message-row, .rc-message-bubble {
        min-width: 0 !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
      }
      .rc-chat-empty {
        width: 100% !important;
        overflow-x: hidden !important;
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
      }
      .rc-message-row {
        width: auto !important;
        flex-shrink: 1 !important;
        overflow-wrap: anywhere !important;
      }
      .rc-message-bubble {
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
      }
      .rc-composer-wrap, .rc-composer { width: 100% !important; overflow-x: hidden !important; }
      @media (max-width: 800px) {
        /* Final correction: every panel remains exactly one viewport wide. The
           inbox uses flex space below the headings, with the bottom nav overlaying it. */
        .rc-tab-panel:has(.rc-messages-layout) {
          position: relative !important;
          display: flex !important;
          flex-direction: column !important;
          width: 14.2857143% !important;
          height: 100dvh !important;
          max-height: 100dvh !important;
          min-height: 0 !important;
          overflow: hidden !important;
          padding: 0 !important;
          margin: 0 !important;
          box-sizing: border-box !important;
        }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-mobile-header {
          flex: 0 0 64px !important;
          height: 64px !important;
          min-height: 64px !important;
        }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-page-heading {
          flex: 0 0 auto !important;
          margin: 0 !important;
          padding: 8px 14px !important;
        }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-messages-layout:not(.has-chat) {
          position: relative !important;
          display: flex !important;
          flex: 1 1 0 !important;
          flex-direction: column !important;
          width: 100% !important;
          max-width: 100% !important;
          height: auto !important;
          max-height: none !important;
          min-height: 0 !important;
          overflow: hidden !important;
          margin: 0 !important;
          padding: 0 !important;
          box-sizing: border-box !important;
        }
        /* The chat overlays only the current viewport-sized page panel, never
           the 700%-wide swipe stage. */
        .rc-tab-panel:has(.rc-messages-layout.has-chat) { position: relative !important; }
        .rc-tab-panel:has(.rc-messages-layout) .rc-messages-layout.has-chat {
          position: absolute !important;
          inset: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
          height: 100% !important;
          max-height: 100% !important;
          min-width: 0 !important;
          margin: 0 !important;
          box-sizing: border-box !important;
          overflow: hidden !important;
          z-index: 90 !important;
        }
        .rc-tab-panel:has(.rc-messages-layout.has-chat) .rc-chat-panel {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          height: 100% !important;
          box-sizing: border-box !important;
          overflow-x: hidden !important;
        }
        .rc-bottom-nav { z-index: 120 !important; }
      }
      /* Keep the swipe stage wide for gestures while each panel stays exactly
         one viewport wide. Prevent chat content from creating horizontal scroll. */
      .rc-swipe-viewport { width: 100% !important; max-width: 100% !important; overflow: hidden !important; }
      .rc-swipe-stage { width: 700% !important; max-width: none !important; flex: 0 0 700% !important; }
      .rc-tab-panel { flex: 0 0 14.2857143% !important; width: 14.2857143% !important; min-width: 0 !important; box-sizing: border-box !important; }
      .rc-messages-layout.has-chat, .rc-messages-layout.has-chat * { min-width: 0; }
      .rc-messages-layout.has-chat .rc-chat-panel,
      .rc-messages-layout.has-chat .rc-chat-header,
      .rc-messages-layout.has-chat .rc-chat-empty,
      .rc-messages-layout.has-chat .rc-composer-wrap,
      .rc-messages-layout.has-chat .rc-composer,
      .rc-messages-layout.has-chat .rc-message-row,
      .rc-messages-layout.has-chat .rc-message-bubble {
        max-width: 100% !important;
        box-sizing: border-box !important;
      }

      /* Give the Messages conversation list enough transparent scroll space
         to move its final conversation fully above the fixed bottom navigation. */
      @media (max-width: 800px) {
      }

      /* Final mobile scroll-end correction for the non-Messages tabs.
         Transparent scroll padding lets the last item clear the fixed nav
         without adding a black footer, overlay, or extra background panel. */
      @media (max-width: 800px) {
        .rc-tab-panel.rc-panel-visible:not(:has(.rc-messages-layout)) {
          overflow-x: hidden !important;
          overflow-y: auto !important;
          -webkit-overflow-scrolling: touch !important;
          overscroll-behavior-y: contain !important;
          padding-bottom: calc(104px + env(safe-area-inset-bottom)) !important;
          scroll-padding-bottom: calc(104px + env(safe-area-inset-bottom)) !important;
          background: transparent !important;
        }
      }


      /* Messages scroll refinement: use the same page-level vertical scroller
         as Discover, Groups and Requests. Keep the chat overlay independent. */
      @media (max-width: 800px) {
        .rc-tab-panel:has(.rc-messages-layout):not(:has(.rc-messages-layout.has-chat)) {
          display: block !important;
          height: 100dvh !important;
          max-height: 100dvh !important;
          overflow-x: hidden !important;
          overflow-y: auto !important;
          -webkit-overflow-scrolling: touch !important;
          overscroll-behavior-y: contain !important;
          touch-action: pan-y !important;
          padding-bottom: calc(104px + env(safe-area-inset-bottom)) !important;
          scroll-padding-bottom: calc(104px + env(safe-area-inset-bottom)) !important;
        }
        .rc-tab-panel:has(.rc-messages-layout):not(:has(.rc-messages-layout.has-chat)) > .rc-mobile-header {
          position: sticky !important;
          top: 0 !important;
          z-index: 75 !important;
        }
        .rc-tab-panel:has(.rc-messages-layout):not(:has(.rc-messages-layout.has-chat)) > .rc-page-heading {
          position: sticky !important;
          top: 64px !important;
          z-index: 70 !important;
        }
        .rc-tab-panel:has(.rc-messages-layout) > .rc-messages-layout:not(.has-chat) {
          display: block !important;
          flex: none !important;
          height: auto !important;
          max-height: none !important;
          min-height: 0 !important;
          overflow: visible !important;
        }
        /* Selecting a conversation retains the existing full-screen chat rules. */
        .rc-tab-panel:has(.rc-messages-layout.has-chat) {
          overflow: hidden !important;
          padding-bottom: 0 !important;
        }
      }

      .rc-premium-tick { display:inline-block; vertical-align:-3px; color:#facc15; fill:rgba(250,204,21,.14); margin-left:4px; flex:none; }
      .rc-premium-title, .rc-public-premium-title { color:#facc15 !important; background:rgba(250,204,21,.13); border:1px solid rgba(250,204,21,.35); border-radius:7px; padding:3px 7px; font-weight:850; }
      .rc-premium-brand .rc-brand-mark { border-color:#facc15 !important; color:#fff !important; } .rc-premium-brand .rc-brand-mark svg { color:#fff !important; } .rc-premium-brand .rc-brand-type strong, .rc-premium-brand .rc-brand-type span { color:#facc15 !important; }
      .rc-chat-profile-trigger { appearance:none; border:0; padding:0; background:transparent; color:inherit; text-align:left; cursor:pointer; min-width:0; flex:1; }
      .rc-chat-profile-trigger:disabled { cursor:default; }
      .rc-discover-person { cursor:pointer; }
      .rc-request-profile-trigger { border:0; cursor:pointer; overflow:hidden; }
      .rc-request-profile-trigger img { width:100%; height:100%; object-fit:cover; }
      .rc-emoji-toggle { display:inline-flex !important; flex:0 0 40px !important; width:40px !important; height:40px !important; align-items:center !important; justify-content:center !important; visibility:visible !important; opacity:1 !important; color:#bfdbfe !important; background:rgba(15,82,186,.12) !important; border:1px solid rgba(15,82,186,.28) !important; border-radius:12px !important; }
      /* Emoji picker is portaled to document.body, outside chat/background stacking contexts. */
      .rc-emoji-picker {
        position:fixed !important; z-index:2147483647 !important; isolation:isolate !important;
        left:10px !important; right:10px !important;
        bottom:calc(78px + env(safe-area-inset-bottom)) !important;
        width:auto !important; max-height:min(58dvh,460px) !important;
        overflow-y:auto !important; overscroll-behavior:contain !important;
        padding:12px !important; box-sizing:border-box !important;
        border:1px solid rgba(15,82,186,.42) !important; border-radius:18px !important;
        background:linear-gradient(145deg,#101f38 0%,#0b1425 58%,#111c30 100%) !important;
        box-shadow:0 18px 55px rgba(0,0,0,.62),0 0 0 1px rgba(15,82,186,.08) !important;
        color:#f8fafc !important; opacity:1 !important; visibility:visible !important;
      }
      .rc-emoji-picker-header { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:2px 2px 11px; margin-bottom:9px; border-bottom:1px solid rgba(15,82,186,.18); }
      .rc-emoji-picker-header > div { display:flex; flex-direction:column; gap:3px; }
      .rc-emoji-picker-header strong { color:#eff6ff; font-size:14px; }
      .rc-emoji-picker-header small { color:#94a3b8; font-size:10px; }
      .rc-emoji-picker-header > button { width:32px; height:32px; display:grid; place-items:center; border:1px solid rgba(15,82,186,.22); border-radius:10px; background:rgba(15,82,186,.12); color:#dbeafe; }
      .rc-blocked-chat-notice { width:100%; box-sizing:border-box; display:flex; align-items:center; justify-content:center; text-align:center; min-height:64px; padding:14px 16px calc(14px + env(safe-area-inset-bottom)); color:#fca5a5; background:rgba(55,18,25,.96); border-top:1px solid rgba(248,113,113,.35); font-size:13px; font-weight:700; line-height:1.45; }
      /* Darker blue for messages sent by the current user, improving text contrast. */
      .rc-message-bubble.mine { background:#12366b !important; background-color:#12366b !important; color:#f8fbff !important; border:1px solid rgba(15,82,186,.28) !important; }
      .rc-message-bubble.mine * { color:inherit; }
      .rc-emoji-grid { display:grid !important; grid-template-columns:repeat(8,minmax(0,1fr)); gap:6px; visibility:visible !important; opacity:1 !important; color:#fff !important; font-size:29px !important; }
      .rc-emoji-grid button { min-width:0 !important; min-height:46px !important; display:grid !important; place-items:center !important; border:1px solid rgba(15,82,186,.16) !important; border-radius:11px !important; background:linear-gradient(145deg,rgba(15,82,186,.16),rgba(30,41,59,.72)) !important; padding:5px 2px !important; color:#ffffff !important; font-size:25px !important; line-height:1.2 !important; opacity:1 !important; visibility:visible !important; text-indent:0 !important; cursor:pointer; -webkit-tap-highlight-color:transparent; }
      .rc-emoji-grid .rc-emoji-glyph { display:inline-block !important; position:relative !important; visibility:visible !important; opacity:1 !important; color:inherit !important; -webkit-text-fill-color:initial !important; font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",system-ui,sans-serif !important; font-size:29px !important; font-style:normal !important; font-weight:400 !important; font-variant-emoji:emoji !important; line-height:1.25 !important; text-indent:0 !important; white-space:nowrap !important; color:inherit !important; -webkit-text-fill-color:initial !important; }
      .rc-emoji-grid button:active { background:rgba(15,82,186,.42); transform:scale(.94); }
      .rc-floating-announcements { position:fixed; z-index:56; right:16px; bottom:calc(88px + env(safe-area-inset-bottom)); width:48px; height:48px; display:grid; place-items:center; border:1px solid rgba(250,204,21,.85); border-radius:16px; background:#facc15; color:#172033; box-shadow:0 8px 28px rgba(0,0,0,.38); touch-action:none; cursor:grab; } .rc-floating-announcements:active { cursor:grabbing; transform:scale(.97); }
      .rc-announcement-screen { position:fixed; inset:0; z-index:110; display:flex; flex-direction:column; background:#071326; color:#fff; overflow:auto; padding-bottom:env(safe-area-inset-bottom); }
      .rc-announcement-header { position:sticky; top:0; z-index:2; display:flex; align-items:center; gap:12px; padding:calc(14px + env(safe-area-inset-top)) 16px 14px; background:rgba(7,19,38,.96); border-bottom:1px solid rgba(15,82,186,.2); }
      .rc-announcement-header h1 { margin:0; font-size:22px; }.rc-announcement-header p { margin:3px 0 0; color:#9fb0c9; font-size:12px; }
      .rc-announcement-content { width:min(100%,720px); margin:0 auto; padding:16px; box-sizing:border-box; }
      .rc-announcement-compose { display:flex; flex-direction:column; gap:10px; padding:16px; margin-bottom:18px; border:1px solid rgba(250,204,21,.32); border-radius:16px; background:rgba(250,204,21,.055); }
      .rc-announcement-compose h2 { margin:0; font-size:18px; }.rc-announcement-compose label { display:flex; flex-direction:column; gap:7px; color:#dbeafe; font-size:13px; }
      .rc-announcement-compose input,.rc-announcement-compose textarea { width:100%; box-sizing:border-box; padding:11px; border:1px solid rgba(148,163,184,.28); border-radius:10px; background:#0b1730; color:#fff; }
      .rc-announcement-compose textarea { min-height:90px; resize:vertical; }.rc-announcement-preview { max-width:100%; max-height:220px; object-fit:contain; border-radius:10px; }
      .rc-announcement-card { overflow:hidden; margin:0 0 14px; border:1px solid rgba(15,82,186,.22); border-radius:16px; background:rgba(148,163,184,.06); }
      .rc-announcement-card img { display:block; width:100%; max-height:420px; object-fit:cover; background:#0b1730; }.rc-announcement-card div { padding:13px; }.rc-announcement-card p { margin:7px 0; white-space:pre-wrap; line-height:1.5; }.rc-announcement-card small { color:#94a3b8; font-size:11px; }
      .rc-announcement-view-note { padding:12px; border-radius:10px; background:rgba(15,82,186,.08); color:#bfdbfe; font-size:13px; }
      .rc-public-profile-backdrop { position:fixed; inset:0; z-index:130; display:flex; align-items:center; justify-content:center; padding:18px; background:rgba(2,8,23,.78); backdrop-filter:blur(8px); }
      .rc-public-profile-card { position:relative; width:min(100%,390px); max-height:calc(100dvh - 36px); overflow:auto; box-sizing:border-box; display:flex; flex-direction:column; align-items:center; gap:9px; padding:28px 22px 22px; border:1px solid rgba(255,255,255,.16); border-radius:22px; background:rgba(0,0,0,.30); -webkit-backdrop-filter:blur(18px); backdrop-filter:blur(18px); box-shadow:0 12px 36px rgba(0,0,0,.20); text-align:center; }
      .rc-public-profile-avatar { width:104px; height:104px; display:grid; place-items:center; overflow:hidden; border:2px solid #0F52BA; border-radius:50%; background:#102b58; font-size:34px; }.rc-public-profile-avatar img { width:100%; height:100%; object-fit:cover; }
      .rc-public-profile-card h2 { display:flex; align-items:center; margin:4px 0; font-size:22px; }.rc-public-profile-card p { margin:0; color:#cbd5e1; font-size:13px; }.rc-public-profile-bio { width:100%; margin:7px 0; padding:12px; box-sizing:border-box; border-radius:12px; background:rgba(148,163,184,.08); color:#e2e8f0; white-space:pre-wrap; line-height:1.5; }.rc-public-profile-hours { display:flex; flex-direction:column; gap:3px; margin:6px 0 10px; }.rc-public-profile-hours strong { color:#93c5fd; }.rc-public-profile-hours span { color:#94a3b8; font-size:12px; }
      @media (max-width:800px) { .rc-floating-announcements { bottom:calc(88px + env(safe-area-inset-bottom)); } }

      body:has(.rc-status-screen) .rc-bottom-nav,body:has(.rc-status-screen) .rc-feed-add-fab{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}
      .rc-feed-poster-avatar{width:46px!important;height:46px!important;min-width:46px!important;flex:0 0 46px!important;display:grid!important;place-items:center!important;overflow:hidden!important;border-radius:50%!important;clip-path:circle(50%)!important}
      .rc-feed-poster-avatar img{display:block!important;width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important}
      .rc-feed-add-fab-static{position:fixed!important;left:16px!important;right:auto!important;bottom:calc(88px + env(safe-area-inset-bottom) + 10px)!important;top:auto!important;z-index:2147483000!important;width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important;display:grid!important;place-items:center!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;touch-action:manipulation!important;transform:none!important;animation:none!important;}
      .rc-floating-premium-icon{position:fixed!important;right:21px!important;bottom:calc(88px + env(safe-area-inset-bottom) + 64px)!important;z-index:71!important;width:42px!important;height:42px!important;min-width:42px!important;padding:0!important;display:grid!important;place-items:center!important;border-radius:14px!important;}
      .rc-floating-premium-icon svg{margin:0!important;}
      .rc-features-wrap{position:fixed;z-index:70;right:16px;bottom:calc(88px + env(safe-area-inset-bottom));width:52px;height:52px;touch-action:none}.rc-features-button{position:relative;display:flex;align-items:center;justify-content:center;width:52px;height:52px;padding:0;background:#facc15;color:#172033;border:1px solid #fde68a;border-radius:17px;font-weight:900;box-shadow:0 8px 28px #0007;cursor:grab}.rc-features-button:active{cursor:grabbing}.rc-features-badge{position:absolute;top:-7px;right:-7px;font-style:normal;background:#0F52BA;color:white;border:2px solid #101b2d;border-radius:99px;min-width:19px;height:19px;display:grid;place-items:center;padding:0 4px;font-size:10px}.rc-features-menu{position:absolute;right:0;bottom:calc(100% + 12px);display:flex;flex-direction:column;width:min(210px,calc(100vw - 24px));max-height:min(220px,calc(100dvh - 250px));overflow-y:auto;padding:7px;border:1px solid #334155;border-radius:15px;background:#101b2d;box-shadow:0 12px 32px #0009;gap:3px}.rc-features-menu button{display:flex;align-items:center;gap:10px;border:0;background:transparent;color:white;padding:11px;border-radius:9px;text-align:left;white-space:nowrap}.rc-status-screen,.rc-status-compose-wrap{position:fixed;inset:0;z-index:2147483600;background:#050914ed;display:grid;place-items:center;padding:16px}.rc-status-viewer,.rc-status-compose{position:relative;width:min(100%,440px);max-height:88dvh;overflow:auto;background:#111c2e;border:1px solid #334155;border-radius:20px;padding:18px;color:white}.rc-status-viewer>img{width:100%;max-height:65dvh;object-fit:contain;border-radius:12px}.rc-status-caption{padding:10px}.rc-status-controls{display:flex;justify-content:space-between}.rc-status-compose label{display:grid;gap:7px;margin:12px 0}.rc-status-compose input,.rc-status-compose textarea{width:100%;background:#0b1424;color:white;border:1px solid #334155;border-radius:10px;padding:10px}.rc-status-list{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
      /* Final overrides: preserve native full-colour emoji rendering and keep
         the conversation identity row fixed above the keyboard-adjusted scroller. */
      .rc-emoji-picker{display:block!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;z-index:2147483647!important;max-height:min(58dvh,460px)!important;overflow-y:auto!important;bottom:calc(84px + env(safe-area-inset-bottom))!important}
      .rc-emoji-grid .rc-emoji-glyph{font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif!important;font-size:29px!important;line-height:1.3!important;color:inherit!important;-webkit-text-fill-color:initial!important;font-variant-emoji:emoji!important}
      .rc-messages-layout.has-chat .rc-chat-panel{display:flex!important;flex-direction:column!important;overflow:hidden!important;min-height:0!important}
      .rc-messages-layout.has-chat .rc-chat-header{position:relative!important;flex:0 0 auto!important;top:auto!important;z-index:40!important;transform:none!important;min-height:62px!important;max-height:92px!important}
      .rc-messages-layout.has-chat .rc-chat-empty{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain!important}
       /* Conversation entries stay transparent; the list itself provides the glass casing. */

       /* Keep only the message history scrollable; identity and composer remain pinned. */
       .rc-messages-layout.has-chat .rc-chat-panel {
         display:flex!important;flex-direction:column!important;min-height:0!important;
         height:100%!important;max-height:100%!important;overflow:hidden!important;
       }
       .rc-messages-layout.has-chat .rc-chat-header {
         position:relative!important;top:auto!important;z-index:40!important;
         flex:0 0 auto!important;transform:none!important;
       }
       .rc-messages-layout.has-chat .rc-chat-empty {
         flex:1 1 0%!important;min-height:0!important;height:auto!important;
         overflow-y:auto!important;overflow-x:hidden!important;
         -webkit-overflow-scrolling:touch!important;overscroll-behavior:contain!important;
       }
       .rc-messages-layout.has-chat .rc-composer-wrap {
         position:relative!important;z-index:45!important;flex:0 0 auto!important;
         margin-top:auto!important;overflow:visible!important;
       }
       .rc-messages-layout.has-chat .rc-composer { flex:0 0 auto!important; }

       /* Native colour emoji glyphs and an explicit emoji presentation preference. */
       .rc-emoji-grid .rc-emoji-glyph {
         font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif!important;
         font-variant-emoji:emoji!important;
         font-size:29px!important;line-height:1.3!important;
         color:initial!important;-webkit-text-fill-color:initial!important;
       }

       /* Toasts are portaled to body and centred within the visual viewport. */
       .rc-toast {
         position:fixed!important;left:50%!important;right:auto!important;
         top:calc(var(--rc-visual-offset,0px) + var(--rc-visual-height,100dvh)/2)!important;
         bottom:auto!important;transform:translate(-50%,-50%)!important;
         width:min(calc(100vw - 28px),480px)!important;max-width:calc(100vw - 28px)!important;
         max-height:min(42dvh,260px)!important;z-index:2147483000!important;
         box-sizing:border-box!important;
       }

       /* Full-screen status viewer sits above the still-mounted status composer. */
       .rc-status-screen {
         position:fixed!important;inset:0!important;z-index:2147482000!important;
         display:block!important;padding:0!important;margin:0!important;
         width:100vw!important;height:100dvh!important;overflow:hidden!important;
         background:#030712!important;
       }
       .rc-status-viewer {
         position:absolute!important;inset:0!important;width:100vw!important;height:100dvh!important;
         max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;
         overflow:hidden!important;border:0!important;border-radius:0!important;
         background:#030712!important;color:#fff!important;
       }
       .rc-status-image {
         position:absolute!important;inset:0!important;display:block!important;
         width:100%!important;height:100%!important;max-height:none!important;
         object-fit:cover!important;object-position:center!important;border:0!important;border-radius:0!important;
       }
       .rc-status-progress-track {
         position:absolute!important;top:max(7px,env(safe-area-inset-top))!important;
         left:12px!important;right:12px!important;height:2px!important;
         overflow:hidden!important;border-radius:99px!important;background:rgba(191,219,254,.28)!important;
         z-index:8!important;
       }
       .rc-status-progress-bar {
         display:block!important;width:100%!important;height:100%!important;
         transform-origin:left center!important;background:#0F52BA!important;
         box-shadow:0 0 7px rgba(15,82,186,.9)!important;
         animation-name:rc-status-progress!important;animation-timing-function:linear!important;
         animation-fill-mode:forwards!important;
       }
       @keyframes rc-status-progress { from { transform:scaleX(1); } to { transform:scaleX(0); } }
       .rc-status-close {
         position:absolute!important;top:calc(env(safe-area-inset-top) + 17px)!important;right:14px!important;
         z-index:12!important;width:38px!important;height:38px!important;display:grid!important;place-items:center!important;
         border:1px solid rgba(255,255,255,.25)!important;border-radius:50%!important;
         background:rgba(2,6,23,.45)!important;color:#fff!important;
       }
       .rc-status-caption {
         position:absolute!important;left:0!important;right:0!important;bottom:calc(68px + env(safe-area-inset-bottom))!important;
         z-index:7!important;padding:16px 18px!important;box-sizing:border-box!important;
         background:rgba(2,6,23,.32)!important;backdrop-filter:blur(9px)!important;
         -webkit-backdrop-filter:blur(9px)!important;color:#fff!important;
       }
       .rc-status-caption p { margin:0!important;color:#fff!important;font-size:15px!important;line-height:1.5!important;white-space:pre-wrap!important; }
       .rc-status-visit-link {
         position:absolute!important;left:50%!important;bottom:calc(12px + env(safe-area-inset-bottom))!important;
         z-index:12!important;transform:translateX(-50%)!important;
         min-width:132px!important;padding:11px 24px!important;box-sizing:border-box!important;
         display:flex!important;align-items:center!important;justify-content:center!important;
         border:1px solid rgba(191,219,254,.55)!important;border-radius:999px!important;
         background:#0F52BA!important;color:#fff!important;text-decoration:none!important;
         font-size:13px!important;font-weight:800!important;box-shadow:0 6px 22px rgba(0,0,0,.32)!important;
       }
       .rc-status-visit-link.is-disabled { opacity:.55!important; }
       .rc-status-tap-zone {
         -webkit-tap-highlight-color:transparent!important;touch-action:manipulation!important;user-select:none!important;
         position:absolute!important;top:48px!important;bottom:0!important;width:34%!important;
         z-index:5!important;border:0!important;border-radius:0!important;background:transparent!important;
         padding:0!important;outline:none!important;
       }
       .rc-status-tap-zone.previous { left:0!important; }
       .rc-status-tap-zone:focus,.rc-status-tap-zone:focus-visible,.rc-status-tap-zone:active{outline:none!important;background:transparent!important;box-shadow:none!important}
       .rc-status-tap-zone.next { right:0!important; }
       .rc-status-viewer.is-paused .rc-status-progress-bar { animation-play-state:paused!important; }

       /* Final cross-browser fixes: viewport-locked status, visible emoji grid, pinned chat header, quiet conversation cards. */
       .rc-status-screen { position:fixed!important;left:0!important;top:var(--rc-visual-offset,0px)!important;right:auto!important;bottom:auto!important;width:100dvw!important;height:var(--rc-visual-height,100dvh)!important;min-width:100dvw!important;max-width:100dvw!important;transform:none!important;margin:0!important;padding:0!important;overflow:hidden!important;z-index:2147483647!important;contain:layout paint!important; }
       .rc-status-viewer { position:absolute!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:100%!important;height:100%!important;min-width:100%!important;max-width:none!important;transform:none!important; }
       .rc-status-image { position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-width:100%!important;max-width:none!important;object-fit:cover!important; }
       .rc-emoji-picker { position:fixed!important;display:block!important;visibility:visible!important;opacity:1!important;left:8px!important;right:8px!important;bottom:calc(68px + env(safe-area-inset-bottom))!important;width:auto!important;max-width:none!important;max-height:55dvh!important;overflow-y:auto!important;background:#101b2d!important;border:1px solid rgba(148,163,184,.38)!important;border-radius:16px!important;padding:12px!important;z-index:2147483647!important; }
       .rc-emoji-grid { display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr))!important;gap:7px!important;min-height:80px!important; }
       .rc-emoji-grid button { display:flex!important;align-items:center!important;justify-content:center!important;min-height:44px!important;visibility:visible!important;opacity:1!important; }
       .rc-emoji-grid .rc-emoji-glyph { font-family:"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif!important;font-size:27px!important;line-height:1.35!important;color:initial!important;-webkit-text-fill-color:initial!important; }
       .rc-messages-layout.has-chat .rc-chat-panel { display:flex!important;flex-direction:column!important;position:relative!important;min-height:0!important;height:100%!important;overflow:hidden!important;transform:none!important; }
       .rc-messages-layout.has-chat .rc-chat-header { position:sticky!important;top:0!important;left:0!important;right:0!important;z-index:2147483000!important;flex:0 0 auto!important;display:flex!important;min-height:64px!important;transform:translateZ(0)!important;align-self:stretch!important;background:#101b2d!important;border-bottom:1px solid rgba(148,163,184,.22)!important; }
       .rc-messages-layout.has-chat .rc-chat-empty { flex:1 1 0!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain!important; }
       .rc-messages-layout.has-chat .rc-composer-wrap { flex:0 0 auto!important;position:relative!important;z-index:20!important; }
       .rc-incoming-invite-card { width:min(calc(100% - 32px),520px);margin:0 auto 16px;padding:16px;border:1px solid rgba(148,163,184,.28);border-radius:16px;background:linear-gradient(120deg,rgba(45,48,55,.96),rgba(15,18,24,.96));color:#f8fafc; }
       .rc-incoming-invite-person { display:flex;align-items:center;gap:12px;margin-top:10px; }
       .rc-incoming-invite-avatar { width:56px;height:56px;flex:0 0 56px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#263244;color:#cbd5e1;border:1px solid rgba(203,213,225,.4); }
       .rc-incoming-invite-avatar img { width:100%;height:100%;object-fit:cover; }
       .rc-incoming-invite-person>div { display:flex;flex-direction:column;gap:5px;min-width:0; }
       .rc-incoming-invite-person strong { font-size:16px;color:#fff; }
       .rc-incoming-invite-person small { font-size:12px;color:#cbd5e1; }
      /* FINAL STRUCTURAL FIXES (Chrome/Android): visual viewport, chat grid and emoji rendering. */
      @media (max-width: 800px) {
        .rc-status-screen {
          position:fixed!important; left:var(--rc-visual-left,0px)!important;
          top:var(--rc-visual-offset,0px)!important; right:auto!important; bottom:auto!important;
          width:var(--rc-visual-width,100vw)!important; min-width:var(--rc-visual-width,100vw)!important;
          max-width:var(--rc-visual-width,100vw)!important; height:var(--rc-visual-height,100dvh)!important;
          min-height:var(--rc-visual-height,100dvh)!important; max-height:var(--rc-visual-height,100dvh)!important;
          padding:0!important; margin:0!important; transform:none!important; overflow:hidden!important;
          contain:none!important; z-index:2147483647!important; box-sizing:border-box!important;
        }
        .rc-status-viewer {
          position:absolute!important; inset:0!important; width:100%!important; height:100%!important;
          min-width:0!important; max-width:none!important; min-height:0!important; max-height:none!important;
          padding:0!important; margin:0!important; border:0!important; border-radius:0!important;
          overflow:hidden!important; box-sizing:border-box!important;
        }
        .rc-status-image {
          position:absolute!important; left:0!important; top:0!important; right:0!important; bottom:0!important;
          display:block!important; width:100%!important; height:100%!important; max-width:none!important;
          max-height:none!important; object-fit:cover!important; object-position:center center!important;
          border:0!important; border-radius:0!important;
        }
        /* Grid rows, not sticky positioning: the message scroller cannot move the header in Chrome. */
        .rc-messages-layout.has-chat { height:var(--rc-visual-height,100dvh)!important; min-height:0!important; overflow:hidden!important; }
        .rc-messages-layout.has-chat .rc-chat-panel {
          display:grid!important; grid-template-rows:minmax(64px,auto) minmax(0,1fr) auto!important;
          grid-template-columns:minmax(0,1fr)!important; align-content:stretch!important;
          position:relative!important; height:100%!important; min-height:0!important; max-height:100%!important;
          overflow:hidden!important; transform:none!important; contain:layout paint!important;
        }
        .rc-messages-layout.has-chat .rc-chat-header {
          grid-row:1!important; grid-column:1!important; position:relative!important; inset:auto!important;
          display:flex!important; width:100%!important; min-height:64px!important; max-height:92px!important;
          flex:none!important; align-self:stretch!important; z-index:5!important; transform:none!important;
          overflow:hidden!important; background:#101820!important;
        }
        .rc-messages-layout.has-chat .rc-chat-empty {
          grid-row:2!important; grid-column:1!important; width:100%!important; height:auto!important;
          min-height:0!important; max-height:none!important; overflow-y:auto!important; overflow-x:hidden!important;
          align-self:stretch!important; -webkit-overflow-scrolling:touch!important; overscroll-behavior:contain!important;
        }
        .rc-messages-layout.has-chat .rc-composer-wrap {
          grid-row:3!important; grid-column:1!important; position:relative!important; inset:auto!important;
          width:100%!important; min-height:0!important; flex:none!important; align-self:stretch!important;
          z-index:6!important; margin:0!important; overflow:visible!important; background:#101820!important;
        }
        .rc-messages-layout.has-chat .rc-composer { width:100%!important; flex:none!important; }
      }
      /* Emoji content is a plain text glyph grid; avoid inherited icon/text clipping styles. */
      .rc-emoji-picker {
        position:fixed!important; display:block!important; visibility:visible!important; opacity:1!important;
        pointer-events:auto!important; left:8px!important; right:8px!important; bottom:calc(68px + env(safe-area-inset-bottom))!important;
        width:auto!important; height:auto!important; min-height:150px!important; max-height:55dvh!important;
        overflow-y:auto!important; z-index:2147483647!important; background:#101b2d!important;
        color:#fff!important; padding:12px!important; box-sizing:border-box!important;
      }
      .rc-emoji-grid {
        display:grid!important; visibility:visible!important; opacity:1!important;
        grid-template-columns:repeat(7,minmax(0,1fr))!important; gap:7px!important;
        min-height:100px!important; color:#fff!important;
      }
      .rc-emoji-grid button {
        display:grid!important; place-items:center!important; min-width:0!important; min-height:46px!important;
        padding:0!important; visibility:visible!important; opacity:1!important; overflow:visible!important;
        color:#fff!important; font-size:27px!important; line-height:1.3!important; text-indent:0!important;
        -webkit-text-fill-color:initial!important;
      }
      .rc-emoji-grid .rc-emoji-glyph {
        display:block!important; visibility:visible!important; opacity:1!important; position:static!important;
        font-family:system-ui,"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif!important;
        font-size:28px!important; line-height:1.3!important; font-style:normal!important; font-weight:400!important;
        color:initial!important; -webkit-text-fill-color:initial!important; text-indent:0!important;
      }
      /* Requested typography and conversation styling. Android Chrome ships Roboto. */
      .rc-chat-panel, .rc-chat-header, .rc-chat-empty, .rc-composer,
      .rc-composer textarea, .rc-message-row, .rc-message-bubble,
      .rc-message-bubble * { font-family:Roboto,"Arial",sans-serif!important; }
      .rc-message-bubble.mine { background:#082b60!important;background-color:#082b60!important;border-color:rgba(15,82,186,.22)!important;color:#f8fbff!important; }

      /* Status viewer is constrained to the visual viewport and preserves the full photo. */
      .rc-status-screen { position:fixed!important; inset:auto!important; overflow:hidden!important; background:#000!important; padding:0!important; margin:0!important; }
      .rc-status-viewer { position:absolute!important; inset:0!important; width:100%!important;height:100%!important;min-width:0!important;max-width:none!important;min-height:0!important;max-height:none!important; padding:0!important;margin:0!important;border:0!important;border-radius:0!important;overflow:hidden!important;background:#000!important;box-sizing:border-box!important; }
      .rc-status-image { position:absolute!important;inset:0!important;display:block!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important;object-position:center!important;background:#000!important;border:0!important;border-radius:0!important; }
      .rc-status-caption { position:absolute!important;left:0!important;right:0!important;bottom:0!important;z-index:8!important;max-height:30%!important;height:auto!important;overflow-y:auto!important;right:0!important;box-sizing:border-box!important;padding:12px 16px calc(18px + env(safe-area-inset-bottom))!important;background:linear-gradient(180deg,transparent 0%,rgba(0,0,0,.72) 24%,rgba(0,0,0,.94) 100%)!important; }
      .rc-status-caption p { max-height:calc(var(--rc-visual-height,100dvh)*.24)!important;overflow-y:auto!important; }

      /* Dedicated Status page with accessible photo, caption and optional-link controls. */
      .rc-status-page { position:fixed!important;inset:0!important;z-index:2147482000!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;background:#071326!important;color:#f8fafc!important;padding-bottom:env(safe-area-inset-bottom)!important; }
      .rc-status-page-header { flex:0 0 auto!important;display:flex!important;align-items:center!important;gap:12px!important;padding:calc(14px + env(safe-area-inset-top)) 16px 14px!important;background:#091a31!important;border-bottom:1px solid rgba(148,163,184,.2)!important; }
      .rc-status-page-header h1 { margin:0!important;font-size:21px!important; }.rc-status-page-header p { margin:3px 0 0!important;color:#9fb0c9!important;font-size:12px!important; }
      .rc-status-page-content { width:min(100%,680px)!important;flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain!important;margin:0 auto!important;padding:16px!important;box-sizing:border-box!important; }
      .rc-status-compose-page { display:flex!important;flex-direction:column!important;gap:12px!important;padding:16px!important;margin:0 0 22px!important;border:1px solid rgba(148,163,184,.22)!important;border-radius:17px!important;background:linear-gradient(145deg,#12243c,#0b1729)!important; }
      .rc-status-compose-page h2,.rc-status-members-section h2 { margin:0!important;font-size:17px!important; }
      .rc-status-file-input { position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important; }
      .rc-status-photo-button,.rc-status-link-toggle { min-height:46px!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:9px!important;padding:10px 14px!important;border:1px solid rgba(15,82,186,.34)!important;border-radius:12px!important;background:rgba(15,82,186,.14)!important;color:#dbeafe!important;font-weight:700!important; }
      .rc-status-photo-button.has-image { border-color:rgba(34,197,94,.4)!important;color:#bbf7d0!important; }
      .rc-status-caption-field,.rc-status-link-field { display:flex!important;flex-direction:column!important;gap:7px!important;color:#dbeafe!important;font-size:13px!important; }
      .rc-status-caption-field textarea,.rc-status-link-field input { width:100%!important;min-height:90px!important;box-sizing:border-box!important;padding:12px!important;border:1px solid rgba(148,163,184,.28)!important;border-radius:11px!important;background:#071426!important;color:#fff!important;font:inherit!important;resize:vertical!important; }
      .rc-status-link-field input { min-height:44px!important; }
      .rc-status-link-toggle { align-self:flex-start!important;min-height:40px!important; }
      .rc-status-link-toggle.active { background:rgba(15,82,186,.28)!important; }
      .rc-status-publish-button { min-height:46px!important; }
      .rc-status-eligibility-note,.rc-status-empty-note { margin:0!important;color:#aab8cc!important;font-size:13px!important;line-height:1.5!important; }
      .rc-status-members-section { display:flex!important;flex-direction:column!important;gap:10px!important; }
      .rc-status-member-row { width:100%!important;display:flex!important;align-items:center!important;gap:11px!important;padding:9px 10px!important;border:1px solid rgba(148,163,184,.16)!important;border-radius:13px!important;background:rgba(15,31,52,.72)!important;color:#f8fafc!important;text-align:left!important; }
      .rc-status-member-thumb { width:44px!important;height:44px!important;flex:0 0 44px!important;display:grid!important;place-items:center!important;overflow:hidden!important;border-radius:50%!important;border:2px solid #0F52BA!important;background:#13243c!important; }
      .rc-status-member-thumb img { width:100%!important;height:100%!important;object-fit:cover!important; }
      .rc-status-member-name { flex:1 1 auto!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;font-size:13px!important;font-weight:700!important; }
      .rc-status-member-premium { display:inline-flex!important;align-items:center!important;gap:4px!important;color:#facc15!important;font-size:10px!important;font-weight:800!important;white-space:nowrap!important; }
      .rc-status-member-time { color:#91a1b8!important;font-size:10px!important;white-space:nowrap!important; }
      /* Contest UI and persistent vote results. */

      .rc-contest-stats-fab{position:fixed;right:18px;bottom:calc(82px + env(safe-area-inset-bottom));z-index:2147482600;display:flex;align-items:center;gap:8px;padding:12px 16px;border:1px solid rgba(250,204,21,.65);border-radius:999px;background:#facc15;color:#111827;font-size:13px;font-weight:900;box-shadow:0 8px 24px rgba(0,0,0,.38);cursor:pointer}
      .rc-contest-stats-backdrop{position:fixed;inset:0;z-index:2147482700;display:flex;align-items:flex-end;justify-content:center;padding:16px;background:rgba(0,0,0,.68);box-sizing:border-box}
      .rc-contest-stats-panel{width:min(100%,560px);max-height:min(72vh,620px);overflow:auto;padding:17px;border:1px solid rgba(250,204,21,.38);border-radius:18px;background:#091426;color:#f8fafc;box-shadow:0 20px 60px rgba(0,0,0,.5)}
      .rc-contest-stats-panel>header{display:flex;align-items:center;justify-content:space-between;gap:12px}.rc-contest-stats-panel>header strong{font-size:16px}.rc-contest-stats-panel>header button{display:grid;place-items:center;width:34px;height:34px;border:1px solid rgba(148,163,184,.25);border-radius:50%;background:#13243b;color:white}.rc-contest-stats-panel>p{margin:9px 0 16px;color:#aab8ca;font-size:12px;line-height:1.45}
      .rc-contest-stats-bars{display:flex;flex-direction:column;gap:16px}.rc-contest-stats-row{display:flex;flex-direction:column;gap:7px}.rc-contest-stats-row>div{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.rc-contest-stats-row strong{font-size:12px;overflow-wrap:anywhere}.rc-contest-stats-row small{flex:0 0 auto;color:#facc15;font-size:11px}.rc-contest-stats-row>span{display:block;width:100%;height:11px;overflow:hidden;border-radius:99px;background:#263449}.rc-contest-stats-row>span>i{display:block;height:100%;border-radius:99px;background:#facc15;transition:width .35s ease}.rc-contest-stats-empty{padding:22px 8px;text-align:center;color:#aab8ca;font-size:13px}
      .rc-contest-screen{position:fixed;inset:0;z-index:2147482500;display:flex;flex-direction:column;overflow:hidden;background:#071326;color:#f8fafc;padding-bottom:env(safe-area-inset-bottom)}
      .rc-contest-header{flex:0 0 auto;display:flex;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 16px 14px;background:#091a31;border-bottom:1px solid rgba(148,163,184,.2)}
      .rc-contest-header h1{margin:0;font-size:21px}.rc-contest-header p{margin:3px 0 0;color:#9fb0c9;font-size:12px}
      .rc-contest-content{width:min(100%,720px);margin:0 auto;flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px;box-sizing:border-box}
      .rc-contest-composer,.rc-contest-vote-card{display:flex;flex-direction:column;gap:13px;padding:16px;border:1px solid rgba(148,163,184,.2);border-radius:17px;background:linear-gradient(145deg,#132640,#0b1729)}
      .rc-contest-composer-title{display:flex;align-items:center;gap:9px;color:#bfdbfe}.rc-contest-composer-title h2,.rc-contest-recent h2{margin:0;font-size:17px}
      .rc-contest-label{display:flex;flex-direction:column;gap:7px;color:#dbeafe;font-size:13px;font-weight:700}
      .rc-contest-label textarea,.rc-contest-label input{width:100%;box-sizing:border-box;min-height:44px;padding:11px 12px;border:1px solid rgba(148,163,184,.28);border-radius:11px;background:#071426;color:white;font:inherit;font-weight:400}
      .rc-contest-label textarea{min-height:86px;resize:vertical}
      .rc-contest-image-button{display:flex;align-items:center;gap:8px;min-height:40px;padding:9px 12px;border:1px dashed rgba(15,82,186,.42);border-radius:10px;color:#bfdbfe;background:rgba(15,82,186,.1);font-size:12px;font-weight:700;cursor:pointer}
      .rc-contest-image-button input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
      .rc-contest-cover-preview{width:100%;aspect-ratio:16/5;object-fit:cover;border-radius:10px}.rc-contest-option-preview{width:100%;max-height:180px;object-fit:contain;background:#050b14;border-radius:9px}
      .rc-contest-options-heading{display:flex;flex-direction:column;gap:3px;margin-top:3px}.rc-contest-options-heading small,.rc-contest-author,.rc-contest-result-note{color:#94a3b8;font-size:11px}
      .rc-contest-option-editor{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;padding:11px;border:1px solid rgba(148,163,184,.16);border-radius:12px;background:rgba(3,10,20,.36)}
      .rc-contest-recent{margin:22px 0 8px;display:flex;flex-direction:column;gap:11px}.rc-contest-strip{display:flex;gap:10px;overflow-x:auto;padding:2px 1px 10px;scroll-snap-type:x mandatory}
      .rc-contest-bubble{flex:0 0 164px;display:flex;flex-direction:column;gap:7px;padding:8px;text-align:left;border:1px solid rgba(148,163,184,.2);border-radius:13px;background:#101d30;color:#f8fafc;scroll-snap-align:start}
      .rc-contest-share-row{display:flex;align-items:stretch;gap:8px;width:100%}.rc-contest-share-row .rc-contest-bubble{flex:1;min-width:0}.rc-contest-share-button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:76px;padding:10px 12px;border:1px solid rgba(15,82,186,.32);border-radius:12px;background:#10233b;color:#bfdbfe;font-size:11px;font-weight:800;cursor:pointer}.rc-contest-detail-share{align-self:flex-start;min-height:38px}
      .rc-contest-bubble>img,.rc-contest-no-cover{width:100%;aspect-ratio:16/5;object-fit:cover;border-radius:8px}.rc-contest-no-cover{display:grid;place-items:center;background:#152c4b;color:#93c5fd}
      .rc-contest-bubble strong{font-size:12px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.rc-contest-bubble small{color:#93a4bd;font-size:10px}
      .rc-contest-empty{color:#94a3b8;font-size:12px}.rc-contest-view-cover{width:100%;aspect-ratio:16/5;object-fit:cover;border-radius:12px}.rc-contest-vote-card h2{margin:0;font-size:19px;line-height:1.35}.rc-contest-vote-options{display:flex;flex-direction:column;gap:9px}
      .rc-contest-vote-option{position:relative;display:flex;flex-direction:column;gap:8px;width:100%;padding:11px;border:1px solid rgba(148,163,184,.25);border-radius:12px;background:#0a1728;color:#f8fafc;text-align:left}
      .rc-contest-vote-option.selected{border-color:#facc15;background:rgba(250,204,21,.13);box-shadow:0 0 0 1px rgba(250,204,21,.18)}.rc-contest-vote-option>img{width:100%;max-height:210px;object-fit:contain;border-radius:8px;background:#050b14}.rc-contest-vote-option-text{font-size:13px;font-weight:700}.rc-contest-vote-option small{color:#bfdbfe;font-size:11px}
      .rc-contest-result-track{display:block;width:100%;height:8px;overflow:hidden;border-radius:99px;background:#1e293b}.rc-contest-result-track i{display:block;height:100%;border-radius:99px;background:#facc15;transition:width .35s ease}
      /* Make emoji glyphs actual button text (no inherited nested-span clipping). */
      .rc-emoji-picker{z-index:2147483647!important;isolation:isolate!important;visibility:visible!important;opacity:1!important;display:block!important;min-height:180px!important;background:#111d30!important;border:1px solid rgba(148,163,184,.35)!important;box-shadow:0 16px 48px rgba(0,0,0,.6)!important;color:#fff!important}
      .rc-emoji-grid{display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr))!important;gap:6px!important;min-height:120px!important}
      .rc-emoji-grid>button{font-family:"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif!important;font-size:27px!important;line-height:1.2!important;color:#fff!important;-webkit-text-fill-color:initial!important;background:rgba(148,163,184,.08)!important;border:1px solid rgba(148,163,184,.12)!important;border-radius:9px!important;min-height:42px!important;display:grid!important;place-items:center!important}
      /* Bold Roboto chat typography. */
      .rc-chat-panel,.rc-chat-header,.rc-chat-empty,.rc-composer,.rc-composer textarea,.rc-message-row,.rc-message-bubble,.rc-message-bubble *{font-family:Roboto,"Arial",sans-serif!important}
      .rc-chat-header,.rc-chat-header strong,.rc-message-bubble,.rc-message-bubble strong,.rc-composer textarea{font-weight:700!important}
      /* Chrome-safe pinned header: grid rows own header, message scroller and composer. */
      .rc-messages-layout.has-chat{height:100%!important;min-height:0!important;overflow:hidden!important;align-items:stretch!important}
      .rc-messages-layout.has-chat .rc-chat-panel{display:grid!important;grid-template-rows:64px minmax(0,1fr) auto!important;grid-template-columns:minmax(0,1fr)!important;position:relative!important;height:100%!important;min-height:0!important;max-height:100%!important;overflow:hidden!important;contain:layout paint!important;transform:none!important}
      .rc-messages-layout.has-chat .rc-chat-header{grid-row:1!important;position:relative!important;inset:auto!important;top:auto!important;z-index:100!important;display:flex!important;min-height:64px!important;max-height:64px!important;height:64px!important;overflow:hidden!important;align-self:stretch!important;transform:none!important;flex:none!important;background:#101b2d!important;border-bottom:1px solid rgba(148,163,184,.24)!important}
      .rc-messages-layout.has-chat .rc-chat-empty{grid-row:2!important;min-height:0!important;height:auto!important;max-height:none!important;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important}
      .rc-messages-layout.has-chat .rc-composer-wrap{grid-row:3!important;position:relative!important;inset:auto!important;z-index:101!important;flex:none!important;min-height:0!important;overflow:visible!important}
      .rc-features-menu{max-height:min(70dvh,480px)!important}
      .rc-feature-compose-page{position:fixed!important;inset:0!important;z-index:2147483000!important;overflow-y:auto!important;background:#071326!important;padding:calc(78px + env(safe-area-inset-top)) 14px calc(24px + env(safe-area-inset-bottom))!important;box-sizing:border-box!important}
      .rc-feature-compose-page .rc-contest-composer,.rc-feature-compose-page .rc-status-compose-page{width:min(100%,680px)!important;margin:0 auto!important}.rc-feature-compose-top{width:min(100%,680px)!important;margin:0 auto 14px!important;display:flex!important;align-items:center!important;gap:12px!important;color:#f8fafc!important;font-size:17px!important;font-weight:800!important}
      .rc-feature-fab{position:fixed!important;right:20px!important;bottom:calc(24px + env(safe-area-inset-bottom))!important;z-index:2147482600!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;min-height:50px!important;padding:0 18px!important;border:1px solid rgba(15,82,186,.38)!important;border-radius:999px!important;background:linear-gradient(135deg,#0F52BA,#0F52BA)!important;color:#fff!important;font-size:13px!important;font-weight:800!important;box-shadow:0 10px 30px rgba(0,0,0,.38)!important}
      .rc-contest-recent{margin:4px 0 16px!important}.rc-contest-strip{display:flex!important;flex-direction:column!important;overflow:visible!important;gap:10px!important}
      .rc-contest-share-row{display:flex!important;align-items:stretch!important;gap:8px!important}.rc-contest-share-row .rc-contest-bubble{width:auto!important;flex:1 1 0!important;min-width:0!important;display:grid!important;grid-template-columns:116px minmax(0,1fr)!important;grid-template-rows:auto auto!important;align-items:center!important;column-gap:12px!important;text-align:left!important}.rc-contest-share-button{flex:0 0 auto!important}
      .rc-contest-bubble>img,.rc-contest-no-cover{grid-row:1/3!important;grid-column:1!important;width:116px!important;aspect-ratio:16/5!important}
      .rc-contest-bubble strong{grid-column:2!important;grid-row:1!important}.rc-contest-bubble small{grid-column:2!important;grid-row:2!important}
      .rc-status-members-section{margin:0!important}.rc-status-member-row{min-height:64px!important}
      /* Conversation cards: deepest navy at left, fading to a softer navy at right. */
      /* The message scroller is a sibling of the header and composer, never their parent. */
      .rc-messages-layout.has-chat .rc-chat-panel {
        display: grid !important;
        grid-template-rows: 64px minmax(0, 1fr) auto !important;
        grid-template-columns: minmax(0, 1fr) !important;
        height: 100% !important; min-height: 0 !important; max-height: 100% !important;
        overflow: hidden !important; position: relative !important; transform: none !important;
        contain: layout paint !important;
      }
      .rc-messages-layout.has-chat .rc-chat-header {
        grid-row: 1 !important; grid-column: 1 !important;
        position: relative !important; inset: auto !important; z-index: 20 !important;
        height: 64px !important; min-height: 64px !important; max-height: 64px !important;
        align-self: stretch !important; overflow: hidden !important; transform: none !important;
        background: #0b1729 !important; border-bottom: 1px solid rgba(148,163,184,.24) !important;
      }
      .rc-messages-layout.has-chat .rc-chat-empty {
        grid-row: 2 !important; grid-column: 1 !important;
        display: flex !important; min-height: 0 !important; height: auto !important;
        overflow-y: auto !important; overflow-x: hidden !important;
        overscroll-behavior: contain !important; -webkit-overflow-scrolling: touch !important;
      }
      .rc-messages-layout.has-chat .rc-composer-wrap {
        grid-row: 3 !important; grid-column: 1 !important;
        position: relative !important; inset: auto !important; z-index: 21 !important;
        min-height: 0 !important; max-height: none !important; overflow: visible !important;
        background: #0b1729 !important; padding-bottom: max(8px, env(safe-area-inset-bottom)) !important;
      }
      /* A dedicated emoji glyph element avoids inherited button text clipping. */
      .rc-emoji-picker { position: fixed !important; left: 8px !important; right: 8px !important;
        bottom: calc(78px + env(safe-area-inset-bottom)) !important; width: auto !important;
        max-height: min(58dvh, 460px) !important; overflow-y: auto !important; }
      .rc-emoji-grid { display: grid !important; grid-template-columns: repeat(7, minmax(0,1fr)) !important;
        gap: 7px !important; min-height: 0 !important; }
      .rc-emoji-grid > button { display: flex !important; align-items: center !important; justify-content: center !important;
        min-width: 0 !important; min-height: 48px !important; padding: 3px !important;
        font-size: 0 !important; line-height: 1 !important; color: inherit !important;
        -webkit-text-fill-color: initial !important; overflow: visible !important; }
      .rc-emoji-grid .rc-emoji-glyph { display: block !important; visibility: visible !important; opacity: 1 !important;
        font-family: "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif !important;
        font-size: 29px !important; font-weight: 400 !important; line-height: 1.25 !important;
        font-variant-emoji: emoji !important; color: initial !important; -webkit-text-fill-color: initial !important;
        text-indent: 0 !important; }
      /* Authoritative final chat layout: only the message list scrolls. */
      .rc-messages-layout.has-chat { min-height:0!important; overflow:hidden!important; }
      .rc-messages-layout.has-chat .rc-chat-panel { display:grid!important; grid-template-rows:64px minmax(0,1fr) auto!important; grid-template-columns:minmax(0,1fr)!important; height:100%!important; min-height:0!important; max-height:100%!important; overflow:hidden!important; position:relative!important; transform:none!important; }
      .rc-messages-layout.has-chat .rc-chat-header { grid-row:1!important; grid-column:1!important; position:relative!important; top:auto!important; inset:auto!important; z-index:5!important; display:flex!important; flex:none!important; height:64px!important; min-height:64px!important; max-height:64px!important; overflow:hidden!important; transform:none!important; }
      .rc-messages-layout.has-chat .rc-chat-empty { grid-row:2!important; grid-column:1!important; min-height:0!important; height:auto!important; max-height:none!important; overflow-y:auto!important; overflow-x:hidden!important; }
      .rc-messages-layout.has-chat .rc-composer-wrap { grid-row:3!important; grid-column:1!important; position:relative!important; inset:auto!important; z-index:6!important; min-height:0!important; flex:none!important; margin:0!important; }
      /* New native emoji grid; glyphs are the button text, not nested spans. */
      .rc-emoji-picker { position:fixed!important; left:12px!important; right:12px!important; bottom:calc(86px + env(safe-area-inset-bottom))!important; z-index:2147483647!important; display:block!important; visibility:visible!important; opacity:1!important; width:auto!important; max-height:55dvh!important; min-height:220px!important; overflow-y:auto!important; background:#101b2d!important; color:#f8fafc!important; }
      .rc-emoji-grid { display:grid!important; grid-template-columns:repeat(7,minmax(0,1fr))!important; gap:8px!important; min-height:160px!important; }
      .rc-emoji-grid>button { display:grid!important; place-items:center!important; min-width:0!important; min-height:46px!important; padding:2px!important; font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif!important; font-size:28px!important; line-height:1.25!important; font-weight:400!important; color:#fff!important; -webkit-text-fill-color:currentColor!important; visibility:visible!important; opacity:1!important; background:rgba(148,163,184,.08)!important; border:1px solid rgba(148,163,184,.16)!important; border-radius:9px!important; }
      .rc-status-screen { z-index:2147483600!important; position:fixed!important; inset:0!important; display:grid!important; place-items:center!important; background:#050914f5!important; }
      .rc-status-viewer { position:relative!important; z-index:1!important; width:min(100%,440px)!important; max-height:92dvh!important; overflow:hidden!important; }
      .rc-contest-label input[type="datetime-local"] { color-scheme:dark!important; }
      .rc-contest-label small { color:#9fb0c9!important; font-size:11px!important; font-weight:400!important; }

      /* Latest targeted fixes: use unique classes so legacy emoji rules cannot override the new picker. */
      .rc-emoji-picker-v2 { position:fixed!important; left:12px!important; right:12px!important; bottom:calc(88px + env(safe-area-inset-bottom))!important; z-index:2147483647!important; display:block!important; visibility:visible!important; opacity:1!important; box-sizing:border-box!important; max-height:56dvh!important; overflow-y:auto!important; padding:14px!important; border:1px solid #34445f!important; border-radius:18px!important; background:#101d31!important; color:#f8fafc!important; box-shadow:0 16px 48px #000b!important; isolation:isolate!important; }
      .rc-emoji-picker-v2-head { display:flex!important; align-items:center!important; justify-content:space-between!important; gap:12px!important; padding:0 0 12px!important; margin:0 0 10px!important; border-bottom:1px solid #34445f!important; color:#f8fafc!important; }
      .rc-emoji-picker-v2-head>div { display:flex!important; flex-direction:column!important; gap:4px!important; }.rc-emoji-picker-v2-head strong { font-size:17px!important; }.rc-emoji-picker-v2-head small { color:#aab8cc!important; font-size:12px!important; }
      .rc-emoji-picker-v2-head>button { width:42px!important; height:42px!important; display:grid!important; place-items:center!important; border:1px solid #405574!important; border-radius:12px!important; background:#1b2c46!important; color:#e2e8f0!important; }
      .rc-emoji-grid-v2 { display:grid!important; grid-template-columns:repeat(7,minmax(0,1fr))!important; gap:7px!important; min-height:0!important; }
      .rc-emoji-grid-v2>button { display:flex!important; align-items:center!important; justify-content:center!important; min-width:0!important; min-height:44px!important; padding:2px!important; border:1px solid rgba(148,163,184,.16)!important; border-radius:9px!important; background:#1a2a41!important; color:#fff!important; font-family:system-ui,sans-serif!important; font-size:27px!important; line-height:1.2!important; font-weight:400!important; visibility:visible!important; opacity:1!important; -webkit-text-fill-color:initial!important; }
      .rc-emoji-grid-v2>button>span { display:block!important; font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif!important; font-size:27px!important; line-height:1.25!important; visibility:visible!important; opacity:1!important; color:initial!important; -webkit-text-fill-color:initial!important; }
      /* Conversation rows: dark navy, mid navy, then dark navy again. */
      /* Pin identity header in its own grid row; only message history scrolls. */
      .rc-messages-layout.has-chat { display:grid!important; grid-template-columns:minmax(0,1fr)!important; grid-template-rows:minmax(0,1fr)!important; height:calc(100dvh - 190px)!important; min-height:360px!important; max-height:calc(100dvh - 150px)!important; overflow:hidden!important; align-items:stretch!important; }
      .rc-messages-layout.has-chat .rc-chat-panel { display:grid!important; grid-template-columns:minmax(0,1fr)!important; grid-template-rows:64px minmax(0,1fr) auto!important; width:100%!important; height:100%!important; min-height:0!important; max-height:100%!important; overflow:hidden!important; position:relative!important; contain:layout paint!important; }
      .rc-messages-layout.has-chat .rc-chat-header { grid-row:1!important; grid-column:1!important; position:sticky!important; top:0!important; z-index:999!important; display:flex!important; flex:none!important; height:64px!important; min-height:64px!important; max-height:64px!important; align-self:stretch!important; overflow:hidden!important; transform:none!important; background:#0b1729!important; }
      .rc-messages-layout.has-chat .rc-chat-empty { grid-row:2!important; grid-column:1!important; min-height:0!important; height:100%!important; max-height:100%!important; overflow-y:auto!important; overflow-x:hidden!important; overscroll-behavior:contain!important; -webkit-overflow-scrolling:touch!important; }
      .rc-messages-layout.has-chat .rc-composer-wrap { grid-row:3!important; grid-column:1!important; position:relative!important; z-index:1000!important; min-height:0!important; overflow:visible!important; }
      /* Announcement list and its independent composer screen. */
      .rc-announcement-content { position:relative!important; padding-bottom:100px!important; }
      .rc-announcement-fab { position:fixed!important; right:20px!important; bottom:calc(92px + env(safe-area-inset-bottom))!important; z-index:2147482600!important; display:inline-flex!important; align-items:center!important; justify-content:center!important; gap:8px!important; min-height:50px!important; padding:0 18px!important; border:1px solid rgba(15,82,186,.4)!important; border-radius:999px!important; background:linear-gradient(135deg,#0F52BA,#0F52BA)!important; color:#fff!important; font-size:13px!important; font-weight:800!important; box-shadow:0 10px 30px #0008!important; }
      .rc-announcement-compose-page { width:min(100%,680px)!important; margin:0 auto!important; }
      /* Final requested polish: navy-black-navy cards, elevated announcement action, pinned chat chrome. */
      .rc-announcement-fab { bottom:calc(104px + env(safe-area-inset-bottom))!important; }
      @media (max-width:800px) {
        .rc-messages-layout.has-chat { display:block!important; position:fixed!important; inset:var(--rc-visual-offset,0px) 0 auto 0!important; height:var(--rc-visual-height,100dvh)!important; max-height:var(--rc-visual-height,100dvh)!important; overflow:hidden!important; }
        .rc-messages-layout.has-chat .rc-chat-panel { display:grid!important; grid-template-rows:64px minmax(0,1fr) auto!important; height:100%!important; max-height:100%!important; min-height:0!important; overflow:hidden!important; }
        .rc-messages-layout.has-chat .rc-chat-header { grid-row:1!important; position:relative!important; top:auto!important; flex:none!important; height:64px!important; min-height:64px!important; max-height:64px!important; z-index:10!important; }
        .rc-messages-layout.has-chat .rc-chat-empty { grid-row:2!important; min-height:0!important; height:auto!important; overflow-y:auto!important; overscroll-behavior:contain!important; -webkit-overflow-scrolling:touch!important; }
        .rc-messages-layout.has-chat .rc-composer-wrap { grid-row:3!important; position:relative!important; flex:none!important; z-index:11!important; }
      }
      .rc-emoji-picker-v2 { max-height:60dvh!important; }
      .rc-emoji-grid-v2 { grid-template-columns:repeat(7,minmax(0,1fr))!important; gap:6px!important; }
      .rc-emoji-grid-v2>button { min-height:46px!important; font-size:28px!important; background:linear-gradient(145deg,#1c3556,#102039)!important; border-color:rgba(125,170,225,.22)!important; }


      /* MR RICH CONNECT conversation finish: black through charcoal-black into navy. */

      /* MR RICH CONNECT emoji tiles: preserve native emoji glyph rendering. */
      .rc-emoji-picker-v2 {
        background: radial-gradient(ellipse at top right, #17365b 0%, #0c1728 52%, #070d17 100%) !important;
        border: 1px solid rgba(15,82,186,.38) !important;
        border-radius: 20px !important;
        box-shadow: 0 18px 50px rgba(0,0,0,.68), inset 0 1px 0 rgba(255,255,255,.06) !important;
      }
      .rc-emoji-picker-v2-head {
        padding: 2px 2px 12px !important;
        border-bottom: 1px solid rgba(15,82,186,.22) !important;
      }
      .rc-emoji-picker-v2-head strong {
        letter-spacing: .04em !important;
        text-transform: uppercase !important;
        background: linear-gradient(90deg,#fff 0%,#bfdbfe 70%,#0F52BA 100%) !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        color: transparent !important;
      }
      .rc-emoji-grid-v2 { gap: 8px !important; }
      .rc-emoji-grid-v2 > button {
        min-height: 46px !important;
        border: 1px solid rgba(125,170,225,.18) !important;
        border-radius: 12px !important;
        background: linear-gradient(145deg,rgba(34,58,88,.94),rgba(12,25,43,.98)) !important;
        box-shadow: inset 0 1px 0 rgba(255,255,255,.055), 0 3px 8px rgba(0,0,0,.2) !important;
        transition: transform .12s ease, border-color .12s ease, background .12s ease !important;
      }
      .rc-emoji-grid-v2 > button:active {
        transform: scale(.91) !important;
        border-color: rgba(15,82,186,.8) !important;
        background: linear-gradient(145deg,#28558a,#142b49) !important;
      }
      .rc-emoji-grid-v2 > button > span {
        font-family: "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif !important;
        font-size: 27px !important;
        line-height: 1.25 !important;
        font-variant-emoji: emoji !important;
        color: initial !important;
        -webkit-text-fill-color: initial !important;
      }
      .rc-announcement-compose-top { display:flex!important; align-items:center!important; gap:12px!important; margin:0 0 14px!important; color:#f8fafc!important; font-weight:800!important; }
      /* Final stacking order for the 2D chat entrance scene. */
      .rc-chat-panel .rc-chat-entrance-character{position:absolute!important;inset:64px 0 0!important;z-index:2!important;pointer-events:none!important;display:flex!important;align-items:flex-end!important;justify-content:flex-end!important;overflow:visible!important;margin:0!important;padding:0 10px 0 0!important;animation:none!important}
      .rc-chat-panel .rc-chat-empty{position:relative!important;z-index:3!important;background:transparent!important;background-color:transparent!important}
      .rc-chat-panel .rc-message-row{position:relative!important;z-index:3!important}
      .rc-chat-panel .rc-composer-wrap{position:relative!important;z-index:101!important}
      .rc-chat-panel .rc-chat-header{position:relative!important;z-index:100!important}
      .rc-chat-panel .rc-character-art{display:block!important;width:min(82vw,460px)!important;height:70%!important;max-height:70%!important;max-width:82vw!important;object-fit:contain!important;object-position:center bottom!important;overflow:visible!important;filter:drop-shadow(0 12px 18px rgba(0,0,0,.42))!important;flex:0 1 auto!important;}
      .rc-chat-panel .rc-chat-entrance-character{bottom:76px!important;}
      @media(prefers-reduced-motion:reduce){.rc-chat-panel .rc-chat-entrance-character{animation:none!important;display:none!important}}

      /* Match conversation casing to the PERSONAL INVITATION card. Width/layout remain unchanged. */

      /* One shared liquid-glass casing for the entire scrollable inbox list. */

      /* App-wide neutral graphite grading; blue is reserved for brand, active states and emphasis. */
      .rc-shell,.rc-shell main,.rc-shell section,.rc-shell .rc-page,.rc-shell .rc-panel,.rc-shell .rc-card,.rc-shell .rc-content,.rc-shell .rc-messages-layout,.rc-shell .rc-discover-panel,.rc-shell .rc-groups-panel,.rc-shell .rc-profile-panel,.rc-shell .rc-request-panel {
        background-color:#090909 !important;
      }
      .rc-shell { background:linear-gradient(145deg,#000 0%,#101010 48%,#292929 100%) !important; color:#f5f5f5 !important; }
      .rc-shell [class*="screen"],.rc-shell [class*="page"],.rc-shell [class*="panel"]:not(.rc-chat-panel),.rc-shell [class*="card"]:not(.rc-message-bubble) {
        background-image:linear-gradient(145deg,rgba(255,255,255,.025),rgba(0,0,0,.12)) !important;
      }
      .rc-shell button:not(.rc-primary):not(.rc-bottom-item.active):not(.rc-features-button):not(.rc-match-generate):not(.rc-message-bubble):not(.rc-contest-vote-option.selected):not(.rc-inbox-item):not(.rc-features-menu > button) {
        background:#ededed !important;color:#101010 !important;border-color:rgba(255,255,255,.32) !important;
      }
      .rc-shell button:not(.rc-primary):not(.rc-bottom-item.active):not(.rc-features-button):not(.rc-match-generate) svg { color:inherit !important; }
      .rc-shell .rc-primary,.rc-shell .rc-bottom-item.active,.rc-shell .rc-features-button,.rc-shell .rc-match-generate { background:linear-gradient(135deg,#0F52BA,#0F52BA)!important;color:#fff!important; }
      .rc-shell input:not([type=checkbox]):not([type=radio]),.rc-shell textarea,.rc-shell select { background:#111!important;color:#f5f5f5!important;border-color:#555!important; }
      /* A fixed grid header remains in view while the visual viewport shrinks for the keyboard. */
      .rc-messages-layout.has-chat .rc-chat-panel { display:grid!important;grid-template-rows:64px minmax(0,1fr) auto!important;overflow:hidden!important;contain:none!important; }
      .rc-messages-layout.has-chat .rc-chat-header { grid-row:1!important;position:sticky!important;top:0!important;align-self:start!important;z-index:2147481000!important;height:64px!important;min-height:64px!important;max-height:64px!important;background:linear-gradient(100deg,#080808,#242424)!important;border-bottom:1px solid rgba(255,255,255,.16)!important; }
      .rc-messages-layout.has-chat .rc-chat-empty { grid-row:2!important;position:relative!important;isolation:isolate!important;background-color:#030407!important;background-image:radial-gradient(1px 1px at 8% 12%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 22% 38%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 41% 17%,#fff 98%,transparent),radial-gradient(2px 2px at 64% 31%,#bfdbfe 98%,transparent),radial-gradient(1px 1px at 79% 14%,#fff 98%,transparent),radial-gradient(1px 1px at 91% 58%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 14% 78%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 53% 72%,#fff 98%,transparent),radial-gradient(1px 1px at 88% 88%,#fff 98%,transparent),radial-gradient(ellipse at 50% 45%,rgba(30,45,75,.24),transparent 65%)!important;background-size:220px 190px,310px 270px,260px 230px,370px 300px,290px 250px,330px 280px,270px 240px,340px 290px,300px 260px,100% 100%!important; }
      .rc-messages-layout.has-chat .rc-chat-empty:before { content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(ellipse at 18% 20%,rgba(45,70,110,.13),transparent 38%),radial-gradient(ellipse at 82% 72%,rgba(75,55,100,.10),transparent 40%); }
      .rc-messages-layout.has-chat .rc-chat-empty>* { position:relative;z-index:1; }
      .rc-match-backdrop { position:fixed;inset:0;z-index:2147483200;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.78);box-sizing:border-box; }
      .rc-match-panel { width:min(100%,620px);max-height:88dvh;overflow:auto;padding:20px;border:1px solid #555;border-radius:22px;background:linear-gradient(145deg,#222,#090909)!important;color:#f7f7f7;box-shadow:0 24px 80px #000b; }
      .rc-match-panel>header { display:flex;justify-content:space-between;gap:14px;align-items:flex-start;margin-bottom:18px; }.rc-match-panel h2{margin:3px 0 5px;font-size:24px}.rc-match-panel header p,.rc-match-traits p,.rc-match-note{margin:0;color:#aaa;font-size:12px;line-height:1.5}.rc-match-kicker{font-size:10px;letter-spacing:.16em;color:#93c5fd;font-weight:900}.rc-match-close{width:38px;height:38px;border-radius:50%;display:grid;place-items:center}
      .rc-match-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.rc-match-fields label{display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:800}.rc-match-fields select{min-height:43px;border:1px solid #555;border-radius:10px;padding:8px;color:#fff;background:#111}
      .rc-match-traits{margin-top:20px}.rc-match-traits>strong{display:block;margin-bottom:4px}.rc-match-traits>div{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}.rc-match-traits label{display:flex;align-items:center;gap:6px;padding:8px 10px;border:1px solid #555;border-radius:999px;background:#111;color:#ddd;font-size:11px}.rc-match-traits label.selected{border-color:#0F52BA;background:rgba(15,82,186,.2);color:#fff}.rc-match-traits input{accent-color:#0F52BA}
      .rc-match-generate{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;margin:18px 0 12px;border:0;border-radius:12px;font-weight:900}.rc-match-results{padding-top:12px;border-top:1px solid #444}.rc-match-results>strong{display:block;margin-bottom:10px}.rc-match-person{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #333}.rc-match-person img,.rc-match-avatar{width:42px;height:42px;flex:0 0 42px;object-fit:cover;border-radius:50%;display:grid;place-items:center;background:#333;color:white;font-weight:900}.rc-match-person>div{display:flex;flex:1;min-width:0;flex-direction:column;gap:3px}.rc-match-person small{color:#aaa;font-size:10px;overflow-wrap:anywhere}.rc-match-person>button{padding:8px 12px;border-radius:9px;font-weight:800}.rc-match-empty{padding:16px 0;color:#aaa;font-size:12px}.rc-match-note{margin-top:12px}
      @media(max-width:520px){.rc-match-fields{grid-template-columns:1fr}.rc-match-panel{padding:16px;max-height:90dvh}}

      /* Final requested palette and navigation/button contrast corrections. */
      .rc-shell { background:linear-gradient(145deg,#000 0%,#080808 48%,#181818 100%) !important; background-color:#080808 !important; }
      .rc-shell main,.rc-shell .rc-page,.rc-shell .rc-content-section,.rc-shell .rc-messages-layout:not(.has-chat) { background-color:transparent !important; }
      .rc-shell button:not(.rc-primary):not(.rc-bottom-item.active):not(.rc-features-button):not(.rc-match-generate):not(.rc-message-bubble):not(.rc-contest-vote-option.selected):not(.rc-inbox-item):not(.rc-features-menu > button) { background:#080808 !important; color:#f5f5f5 !important; border-color:rgba(255,255,255,.24) !important; }
      .rc-shell button:not(.rc-primary):not(.rc-bottom-item.active):not(.rc-features-button):not(.rc-match-generate) svg { color:#fff !important; }
      .rc-shell .rc-primary,.rc-shell .rc-bottom-item.active,.rc-shell .rc-features-button,.rc-shell .rc-match-generate { background:linear-gradient(135deg,#0F52BA,#0F52BA) !important; color:#fff !important; }
      .rc-shell .rc-bottom-nav { background:#000 !important; background-image:none !important; border-top:1px solid rgba(255,255,255,.12) !important; box-shadow:0 -8px 24px rgba(0,0,0,.42) !important; }
      .rc-shell .rc-bottom-item:not(.active),.rc-shell .rc-bottom-item:not(.active) .rc-bottom-icon,.rc-shell .rc-bottom-item:not(.active) .rc-bottom-label { color:#fff !important; }
      .rc-shell .rc-bottom-item.active,.rc-shell .rc-bottom-item.active .rc-bottom-icon,.rc-shell .rc-bottom-item.active .rc-bottom-label { color:#0F52BA !important; }
      /* Denser layered starfield: many fine stars plus occasional brighter distant stars. */
      .rc-messages-layout.has-chat .rc-chat-empty { background-color:#020307 !important; background-image:
        radial-gradient(1px 1px at 3% 7%,#fff 98%,transparent),radial-gradient(1px 1px at 9% 24%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 16% 11%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 23% 42%,#e0e7ff 98%,transparent),radial-gradient(1px 1px at 31% 18%,#fff 98%,transparent),radial-gradient(1px 1px at 38% 66%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 46% 9%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 53% 34%,#fff 98%,transparent),radial-gradient(1px 1px at 61% 78%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 69% 15%,#fff 98%,transparent),radial-gradient(1px 1px at 76% 51%,#e0e7ff 98%,transparent),radial-gradient(1.5px 1.5px at 84% 27%,#fff 98%,transparent),radial-gradient(1px 1px at 92% 8%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 97% 72%,#fff 98%,transparent),radial-gradient(1px 1px at 12% 88%,#fff 98%,transparent),radial-gradient(1px 1px at 34% 91%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 58% 94%,#fff 98%,transparent),radial-gradient(1px 1px at 88% 91%,#dbeafe 98%,transparent),radial-gradient(2px 2px at 27% 73%,#bfdbfe 98%,transparent),radial-gradient(2px 2px at 73% 39%,#fff 98%,transparent),radial-gradient(ellipse at 50% 45%,rgba(30,45,75,.2),transparent 68%) !important; background-size:173px 151px,211px 197px,239px 223px,281px 247px,307px 269px,337px 293px,367px 317px,397px 347px,427px 373px,457px 397px,487px 421px,517px 449px,547px 477px,577px 503px,607px 529px,637px 557px,667px 583px,697px 607px,100% 100%,100% 100%,100% 100% !important; }

      .rc-mobile-header{background:#000!important;background-image:none!important}
      /* The inbox glass casing is defined in the canonical rule-set below. */
      .rc-group-row-wrap{align-items:center!important}
      .rc-group-row-actions{display:flex;flex:0 0 78px;flex-direction:column;align-items:stretch;justify-content:center;gap:5px;padding:7px 6px;border:1px solid rgba(255,255,255,.12);border-radius:0 13px 13px 0;background:rgba(0,0,0,.42);height:100%;min-height:68px}
      .rc-group-row-actions button{display:flex;align-items:center;justify-content:center;gap:5px;min-height:27px;padding:5px 4px;border:1px solid rgba(255,255,255,.16);border-radius:7px;background:#050505;color:#fff;font-size:11px;font-weight:700}
      .rc-group-row-actions .rc-group-leave-action{color:#ffb7c2;border-color:rgba(248,113,113,.25)}
      .rc-group-info-modal{max-height:min(82dvh,760px);display:flex;flex-direction:column}
      .rc-group-description{white-space:pre-wrap;color:#d0d5df;line-height:1.55;margin:8px 0 16px}
      .rc-group-participants-heading{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-top:1px solid rgba(255,255,255,.12);font-weight:800}
      .rc-group-participants-heading span{font-size:12px;color:#aeb6c4}
      .rc-group-participants-list{overflow-y:auto;overscroll-behavior:contain;min-height:100px;max-height:48dvh;padding:2px 0}
      .rc-group-participant{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid rgba(255,255,255,.07);touch-action:pan-y;user-select:none}
      .rc-group-participant-avatar{width:37px;height:37px;flex:0 0 37px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#171717;color:#fff;font-weight:800}
      .rc-group-participant-avatar img{width:100%;height:100%;object-fit:cover}
      .rc-group-participant-name{display:flex;min-width:0;flex:1;flex-direction:column;gap:3px}
      .rc-group-participant-name strong{font-size:13px;color:#fff}
      .rc-group-participant-name small{font-size:11px;color:#aab2c0}
      .rc-hold-hint{font-size:9px!important;white-space:nowrap}


      /* Canonical Messages inbox styling.
         Keep this as the final inbox rule-set so older mobile resets cannot
         turn off the shared glass surface or reintroduce row separators. */

      /* Entries sit directly on the single shared glass surface. */


      /* Mobile cascade repair: older page-scroll rules use a more specific
         :has() selector and were stripping the casing and disabling list scroll.
         Reassert the layout and glass appearance at that same DOM depth. */
      @media (max-width:800px) {
        .rc-shell .rc-tab-panel:has(.rc-messages-layout):not(:has(.rc-messages-layout.has-chat)) {
          display:flex!important;
          flex-direction:column!important;
          height:100dvh!important;
          max-height:100dvh!important;
          min-height:0!important;
          overflow:hidden!important;
          padding:0!important;
          box-sizing:border-box!important;
        }
        .rc-shell .rc-tab-panel:has(.rc-messages-layout):not(:has(.rc-messages-layout.has-chat)) > .rc-mobile-header {
          position:relative!important;
          top:auto!important;
          flex:0 0 64px!important;
          height:64px!important;
          min-height:64px!important;
        }
        .rc-shell .rc-tab-panel:has(.rc-messages-layout):not(:has(.rc-messages-layout.has-chat)) > .rc-page-heading {
          position:relative!important;
          top:auto!important;
          flex:0 0 auto!important;
          margin:0!important;
          padding:8px 14px!important;
        }
        .rc-shell .rc-tab-panel:has(.rc-messages-layout):not(:has(.rc-messages-layout.has-chat)) > .rc-messages-layout:not(.has-chat) {
          display:flex!important;
          flex:1 1 0!important;
          flex-direction:column!important;
          width:100%!important;
          height:auto!important;
          max-height:none!important;
          min-height:0!important;
          overflow:hidden!important;
          margin:0!important;
          padding:0!important;
          box-sizing:border-box!important;
        }
      }


      /* Final inbox transparency fix:
         Keep the list's glass casing (border, blur and glass edge shadows),
         but do not paint any dark/tinted panel behind the conversation rows. */
      @media (max-width:800px) {
      }

      /* Remove the opaque page-panel layer behind the inbox glass.
         The list keeps its own translucent glass surface; its ancestors must
         remain transparent so they cannot paint a black rectangle over it. */
      @media (max-width:800px) {
        .rc-shell .rc-tab-panel:has(.rc-messages-layout):not(:has(.rc-messages-layout.has-chat)) {
          background:transparent!important;
          background-color:transparent!important;
          background-image:none!important;
          box-shadow:none!important;
        }
        .rc-shell .rc-tab-panel:has(.rc-messages-layout):not(:has(.rc-messages-layout.has-chat)) > .rc-messages-layout:not(.has-chat) {
          background:transparent!important;
          background-color:transparent!important;
          background-image:none!important;
          box-shadow:none!important;
      }

      /* Final inbox transparency override: retain the glass casing, remove the black fill. */


      /* Fresh Messages inbox renderer — isolated from all legacy conversation styles. */
      .rc-shell .rc-messages-layout:not(.has-chat){display:flex!important;flex-direction:column!important;width:100%!important;min-width:0!important;min-height:420px!important;}
      .rc-shell .rc-messages-layout.has-chat .rc-inbox-glass{display:none!important;}
      .rc-shell .rc-inbox-glass {
        position:relative!important;
        display:block!important;
        isolation:isolate!important;
        flex:1 1 0!important;
        width:100%!important;
        min-width:0!important;
        min-height:0!important;
        height:100%!important;
        overflow:hidden!important;
        box-sizing:border-box!important;
        border:1px solid rgba(224,238,255,.27)!important;
        border-radius:26px!important;
        background:transparent!important;
        background-color:transparent!important;
        background-image:none!important;
        -webkit-backdrop-filter:blur(26px) saturate(165%)!important;
        backdrop-filter:blur(26px) saturate(165%)!important;
        box-shadow:inset 0 1px 1px rgba(255,255,255,.30),inset 1px 0 1px rgba(255,255,255,.11),inset -1px 0 1px rgba(190,215,255,.10),inset 0 -1px 2px rgba(255,255,255,.13),0 12px 30px rgba(0,0,0,.20)!important;
      }
      .rc-shell .rc-inbox-glass::before {
        content:""!important;
        position:absolute!important;
        inset:0!important;
        z-index:0!important;
        pointer-events:none!important;
        border-radius:inherit!important;
        background:transparent!important;
        background-color:transparent!important;
        background-image:none!important;
      }
      .rc-shell .rc-inbox-scroll {
        position:absolute!important;
        z-index:1!important;
        inset:0!important;
        display:flex!important;
        flex-direction:column!important;
        gap:0!important;
        min-height:0!important;
        overflow-x:hidden!important;
        overflow-y:auto!important;
        padding:7px 0 calc(112px + env(safe-area-inset-bottom))!important;
        box-sizing:border-box!important;
        background:transparent!important;
        background-color:transparent!important;
        background-image:none!important;
        box-shadow:none!important;
        isolation:isolate!important;
        -webkit-overflow-scrolling:touch!important;
        overscroll-behavior-y:contain!important;
        touch-action:pan-y!important;
        scrollbar-width:thin!important;
        scrollbar-color:rgba(220,235,255,.23) transparent!important;
      }
      .rc-shell .rc-inbox-scroll::-webkit-scrollbar{width:3px!important}
      .rc-shell .rc-inbox-scroll::-webkit-scrollbar-thumb{background:rgba(220,235,255,.23)!important;border-radius:99px!important}
      .rc-shell .rc-inbox-entry{position:relative!important;display:flex!important;flex:0 0 auto!important;align-items:stretch!important;gap:4px!important;margin:0!important;padding:0 9px!important;background:transparent!important;border:0!important;box-shadow:none!important}
      .rc-shell .rc-inbox-item{
        appearance:none!important;-webkit-appearance:none!important;
        display:flex!important;align-items:center!important;gap:12px!important;
        flex:1 1 auto!important;width:100%!important;min-width:0!important;min-height:82px!important;
        margin:0!important;padding:11px 10px!important;box-sizing:border-box!important;
        border:0!important;border-bottom:0!important;border-radius:0!important;
        background:transparent!important;background-color:transparent!important;background-image:none!important;
        color:#f8fbff!important;text-align:left!important;box-shadow:none!important;
        -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
        touch-action:pan-y!important;cursor:pointer!important;
      }
      .rc-shell .rc-inbox-item:focus-visible{outline:2px solid rgba(15,82,186,.8)!important;outline-offset:-3px!important}
      .rc-shell .rc-inbox-item.is-selected{background:transparent!important;background-color:transparent!important;background-image:none!important;box-shadow:none!important}
      .rc-shell .rc-inbox-avatar{display:grid!important;place-items:center!important;flex:0 0 54px!important;width:54px!important;height:54px!important;overflow:hidden!important;border-radius:50%!important;background:rgba(31,62,112,.72)!important;color:#eff6ff!important;border:1px solid rgba(170,205,255,.13)!important;box-shadow:none!important}
      .rc-shell .rc-inbox-avatar img{display:block!important;width:100%!important;height:100%!important;object-fit:cover!important}
      .rc-shell .rc-inbox-copy{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:4px!important;min-width:0!important;padding:0!important;background:transparent!important;box-shadow:none!important}
      .rc-shell .rc-inbox-name{display:flex!important;align-items:center!important;gap:5px!important;width:100%!important;min-width:0!important;margin:0!important;padding:0!important;color:#fff!important;font-size:15px!important;font-weight:800!important;line-height:1.25!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;background:transparent!important;text-shadow:none!important;box-shadow:none!important}
      .rc-shell .rc-inbox-kind{display:block!important;margin:0!important;padding:0!important;color:rgba(169,204,255,.92)!important;font-size:12px!important;font-weight:500!important;line-height:1.25!important;background:transparent!important;text-shadow:none!important;box-shadow:none!important}
      .rc-shell .rc-inbox-preview{display:block!important;max-width:100%!important;overflow:hidden!important;margin:0!important;padding:0!important;color:rgba(222,230,243,.68)!important;font-size:12px!important;font-weight:400!important;line-height:1.35!important;white-space:nowrap!important;text-overflow:ellipsis!important;background:transparent!important;text-shadow:none!important;box-shadow:none!important}
      .rc-shell .rc-inbox-ticks{display:inline!important;margin-left:5px!important;color:#aab8ca!important;font-size:11px!important;font-weight:800!important;letter-spacing:-2px!important;background:transparent!important;text-shadow:none!important}
      .rc-shell .rc-inbox-ticks.is-read{color:#facc15!important}
      .rc-shell .rc-inbox-meta{display:flex!important;flex:0 0 auto!important;flex-direction:column!important;align-items:flex-end!important;justify-content:flex-start!important;gap:7px!important;align-self:stretch!important;min-width:34px!important;padding-top:3px!important;background:transparent!important;box-shadow:none!important}
      .rc-shell .rc-inbox-time{display:block!important;color:rgba(220,232,250,.62)!important;font-size:10px!important;line-height:1.2!important;white-space:nowrap!important;font-variant-numeric:tabular-nums!important;background:transparent!important;text-shadow:none!important}
      .rc-shell .rc-inbox-unread{display:grid!important;place-items:center!important;min-width:19px!important;height:19px!important;padding:0 5px!important;box-sizing:border-box!important;border-radius:99px!important;background:#facc15!important;color:#172033!important;font-size:10px!important;font-weight:900!important}
      .rc-shell .rc-inbox-hide{display:grid!important;place-items:center!important;align-self:center!important;flex:0 0 38px!important;width:38px!important;height:38px!important;border:1px solid rgba(255,255,255,.18)!important;border-radius:12px!important;background:rgba(255,255,255,.07)!important;color:#fff!important}
      .rc-shell .rc-inbox-empty{display:flex!important;flex-direction:column!important;align-items:center!important;gap:9px!important;margin:auto!important;padding:35px 22px!important;text-align:center!important;color:#f8fbff!important;background:transparent!important;box-shadow:none!important}
      .rc-shell .rc-inbox-empty-icon{display:grid!important;place-items:center!important;width:54px!important;height:54px!important;border-radius:50%!important;background:rgba(31,62,112,.65)!important;color:#dbeafe!important}
      .rc-shell .rc-inbox-empty p{margin:0!important;color:rgba(222,230,243,.68)!important;font-size:12px!important;line-height:1.5!important;background:transparent!important;text-shadow:none!important}
      .rc-shell .rc-inbox-empty button{display:inline-flex!important;align-items:center!important;gap:7px!important;padding:8px 12px!important;border:1px solid rgba(15,82,186,.28)!important;border-radius:10px!important;background:rgba(255,255,255,.06)!important;color:#dbeafe!important}
      @media(max-width:800px){
        .rc-shell .rc-messages-layout:not(.has-chat){display:flex!important;flex-direction:column!important;min-height:0!important;overflow:hidden!important}
        .rc-shell .rc-inbox-glass{flex:1 1 0!important;min-height:0!important;height:100%!important;margin:0!important}
        .rc-shell .rc-inbox-scroll{padding-bottom:calc(112px + env(safe-area-inset-bottom))!important}
      }

      /* iPhone-inspired liquid-glass finish for the shared Messages casing.
         The scroll layer remains independent; these highlights belong to the
         stationary casing and never intercept touch or scroll gestures. */
      .rc-shell .rc-inbox-glass {
        border:1px solid rgba(232,244,255,.42)!important;
        border-radius:30px!important;
        background:linear-gradient(145deg,rgba(218,235,255,.075) 0%,rgba(180,211,245,.035) 38%,rgba(225,240,255,.065) 72%,rgba(160,198,240,.045) 100%)!important;
        -webkit-backdrop-filter:blur(22px) saturate(190%) brightness(1.08)!important;
        backdrop-filter:blur(22px) saturate(190%) brightness(1.08)!important;
        box-shadow:
          inset 0 1.5px 1px rgba(255,255,255,.48),
          inset 1.5px 0 1px rgba(255,255,255,.20),
          inset -1.5px 0 1px rgba(178,211,255,.22),
          inset 0 -1px 2px rgba(255,255,255,.20),
          0 14px 34px rgba(0,0,0,.17),
          0 1px 0 rgba(255,255,255,.10)!important;
      }
      .rc-shell .rc-inbox-glass::before {
        content:""!important;
        position:absolute!important;
        inset:0!important;
        z-index:0!important;
        pointer-events:none!important;
        border-radius:inherit!important;
        background:
          radial-gradient(115% 48% at 8% -8%,rgba(255,255,255,.19),transparent 58%),
          radial-gradient(90% 38% at 100% 100%,rgba(126,180,255,.10),transparent 66%),
          linear-gradient(118deg,rgba(255,255,255,.075) 0%,transparent 27%,transparent 68%,rgba(219,237,255,.055) 100%)!important;
        box-shadow:
          inset 0 0 0 1px rgba(255,255,255,.075),
          inset 0 12px 22px rgba(255,255,255,.025),
          inset 0 -16px 24px rgba(128,177,235,.035)!important;
      }
      .rc-shell .rc-inbox-glass::after {
        content:""!important;
        position:absolute!important;
        inset:1px!important;
        z-index:2!important;
        pointer-events:none!important;
        border-radius:29px!important;
        opacity:.82!important;
        background:
          linear-gradient(164deg,transparent 0%,rgba(255,255,255,.12) 8%,rgba(255,255,255,.025) 14%,transparent 24%),
          linear-gradient(342deg,transparent 0%,rgba(188,220,255,.10) 7%,rgba(255,255,255,.025) 13%,transparent 25%),
          linear-gradient(90deg,rgba(255,255,255,.10),transparent 2.5%,transparent 97%,rgba(202,226,255,.12)),
          radial-gradient(75% 15% at 50% 0%,rgba(255,255,255,.12),transparent 100%)!important;
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,.34),
          inset 1px 0 0 rgba(255,255,255,.13),
          inset -1px 0 0 rgba(202,226,255,.16),
          inset 0 -1px 0 rgba(255,255,255,.15)!important;
      }
      .rc-shell .rc-inbox-scroll {
        z-index:1!important;
        background:transparent!important;
        background-color:transparent!important;
      }
      @media(max-width:800px) {
        .rc-shell .rc-inbox-glass {
          border-radius:28px!important;
        }
        .rc-shell .rc-inbox-glass::after {
          border-radius:27px!important;
        }
      }

      /* Keep conversation content optically in front of the liquid surface.
         Remove the vertical side rails so the casing reads as a floating
         rectangular liquid sheet with only soft top/bottom reflections. */
      .rc-shell .rc-inbox-glass {
        border-left-color:transparent!important;
        border-right-color:transparent!important;
        box-shadow:
          inset 0 1.5px 1px rgba(255,255,255,.42),
          inset 0 -1px 1px rgba(255,255,255,.18),
          0 14px 34px rgba(0,0,0,.15)!important;
      }
      .rc-shell .rc-inbox-glass::before {
        z-index:0!important;
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,.10),
          inset 0 -1px 0 rgba(255,255,255,.08)!important;
      }
      .rc-shell .rc-inbox-scroll {
        z-index:2!important;
        position:absolute!important;
      }
      .rc-shell .rc-inbox-glass::after {
        z-index:1!important;
        background:
          linear-gradient(164deg,transparent 0%,rgba(255,255,255,.12) 8%,rgba(255,255,255,.025) 14%,transparent 24%),
          linear-gradient(342deg,transparent 0%,rgba(188,220,255,.10) 7%,rgba(255,255,255,.025) 13%,transparent 25%),
          radial-gradient(75% 15% at 50% 0%,rgba(255,255,255,.12),transparent 100%)!important;
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,.30),
          inset 0 -1px 0 rgba(255,255,255,.12)!important;
      }
      .rc-shell .rc-inbox-item,
      .rc-shell .rc-inbox-avatar,
      .rc-shell .rc-inbox-copy,
      .rc-shell .rc-inbox-meta {
        position:relative!important;
        z-index:3!important;
      }
      @media(max-width:800px) {
        .rc-shell .rc-inbox-glass { border-left-color:transparent!important;border-right-color:transparent!important; }
      }
    /* =========================================
   MR RICH CONNECT — DEEP LIQUID GLASS
   ========================================= */

/* More transparent glass with visible depth and refraction */
.rc-shell .rc-inbox-glass {
  background:
    linear-gradient(
      125deg,
      rgba(255,255,255,.075) 0%,
      rgba(190,220,255,.025) 22%,
      rgba(255,255,255,.012) 48%,
      rgba(150,195,255,.045) 72%,
      rgba(255,255,255,.065) 100%
    ) !important;

  -webkit-backdrop-filter: blur(17px) saturate(205%) brightness(1.13) !important;
  backdrop-filter: blur(17px) saturate(205%) brightness(1.13) !important;

  border: 1px solid rgba(225,240,255,.25) !important;
  border-left: 1px solid rgba(255,255,255,.13) !important;
  border-right: 1px solid rgba(190,220,255,.14) !important;

  box-shadow:
    inset 0 2px 2px rgba(255,255,255,.34),
    inset 0 -2px 4px rgba(160,205,255,.13),
    inset 2px 0 5px rgba(255,255,255,.08),
    inset -2px 0 5px rgba(170,210,255,.09),
    0 16px 38px rgba(0,0,0,.13) !important;
}

/* Flowing light refractions inside the glass */
.rc-shell .rc-inbox-glass::before {
  background:
    radial-gradient(
      ellipse 75% 35% at 8% 0%,
      rgba(255,255,255,.23),
      transparent 75%
    ),
    radial-gradient(
      ellipse 65% 45% at 100% 100%,
      rgba(95,165,255,.14),
      transparent 75%
    ),
    radial-gradient(
      ellipse 40% 25% at 48% 48%,
      rgba(255,255,255,.045),
      transparent 100%
    ),
    linear-gradient(
      125deg,
      rgba(255,255,255,.09),
      transparent 35%,
      rgba(160,205,255,.035) 70%,
      transparent
    ) !important;

  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.19),
    inset 0 -1px 0 rgba(180,215,255,.12) !important;
}

/* Curved liquid highlights and refracted edges */
.rc-shell .rc-inbox-glass::after {
  opacity: .95 !important;
  background:
    linear-gradient(
      160deg,
      transparent 0%,
      rgba(255,255,255,.19) 9%,
      rgba(255,255,255,.025) 17%,
      transparent 30%
    ),
    linear-gradient(
      335deg,
      transparent 0%,
      rgba(160,205,255,.15) 8%,
      rgba(255,255,255,.025) 16%,
      transparent 29%
    ),
    radial-gradient(
      ellipse 90% 12% at 50% 0%,
      rgba(255,255,255,.16),
      transparent 100%
    ),
    linear-gradient(
      90deg,
      rgba(255,255,255,.09),
      transparent 3%,
      transparent 97%,
      rgba(190,220,255,.11)
    ) !important;

  box-shadow:
    inset 0 1px 1px rgba(255,255,255,.32),
    inset 0 -1px 1px rgba(190,220,255,.17) !important;
}

/* Keep conversation content above the glass reflections */
.rc-shell .rc-inbox-scroll {
  z-index: 2 !important;
  background: transparent !important;
}

/* =========================================
   BLACK HEADER FINISH
   ========================================= */

/* MR RICH CONNECT brand header */
.rc-shell .rc-mobile-header {
  background: #000 !important;
  background-color: #000 !important;
  background-image: none !important;
  border-bottom: 1px solid rgba(255,255,255,.10) !important;
}

/* Messages page title/header */
.rc-shell .rc-tab-panel:has(.rc-messages-layout) > .rc-page-heading {
  background: #000 !important;
  background-color: #000 !important;
  background-image: none !important;
  border-bottom: 1px solid rgba(255,255,255,.09) !important;
}

/* Header inside an open private or group conversation */
.rc-shell .rc-messages-layout.has-chat .rc-chat-header {
  background: #000 !important;
  background-color: #000 !important;
  background-image: none !important;
  border-bottom: 1px solid rgba(255,255,255,.12) !important;
    }

      /* MR RICH CONNECT — STATIC OUTER-SPACE INBOX */
      .rc-shell .rc-inbox-space {
        position:relative!important;display:block!important;isolation:isolate!important;
        flex:1 1 0!important;width:100%!important;min-width:0!important;min-height:0!important;
        height:100%!important;overflow:hidden!important;box-sizing:border-box!important;
        border:0!important;border-radius:0!important;background-color:#000!important;
        background-image:
          radial-gradient(circle at 8% 13%,rgba(255,255,255,.95) 0 1px,transparent 1.8px),
          radial-gradient(circle at 19% 72%,rgba(151,196,255,.9) 0 1px,transparent 1.8px),
          radial-gradient(circle at 31% 29%,rgba(255,255,255,.82) 0 1.2px,transparent 2px),
          radial-gradient(circle at 46% 84%,rgba(183,211,255,.9) 0 1px,transparent 1.8px),
          radial-gradient(circle at 59% 17%,rgba(255,255,255,.9) 0 1px,transparent 1.8px),
          radial-gradient(circle at 73% 61%,rgba(160,198,255,.85) 0 1px,transparent 1.8px),
          radial-gradient(circle at 88% 28%,rgba(255,255,255,.9) 0 1.1px,transparent 2px),
          radial-gradient(circle at 94% 88%,rgba(183,211,255,.8) 0 1px,transparent 1.8px)!important;
        -webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;
      }
      /* Static four-point stars: no transforms, timers, opacity animation or repaint loop. */
      .rc-shell .rc-inbox-space::before {
        content:""!important;position:absolute!important;inset:0!important;z-index:0!important;
        pointer-events:none!important;opacity:.9!important;animation:none!important;transform:none!important;
        background-repeat:no-repeat!important;
        background-image:
          conic-gradient(from 0deg,transparent 0 42%,rgba(255,255,255,.95) 45% 55%,transparent 58% 100%),
          conic-gradient(from 0deg,transparent 0 42%,rgba(255,255,255,.95) 45% 55%,transparent 58% 100%),
          conic-gradient(from 0deg,transparent 0 42%,rgba(160,198,255,.95) 45% 55%,transparent 58% 100%),
          conic-gradient(from 0deg,transparent 0 42%,rgba(255,255,255,.9) 45% 55%,transparent 58% 100%),
          conic-gradient(from 0deg,transparent 0 42%,rgba(183,211,255,.95) 45% 55%,transparent 58% 100%),
          conic-gradient(from 0deg,transparent 0 42%,rgba(255,255,255,.9) 45% 55%,transparent 58% 100%),
          conic-gradient(from 0deg,transparent 0 42%,rgba(160,198,255,.9) 45% 55%,transparent 58% 100%),
          conic-gradient(from 0deg,transparent 0 42%,rgba(255,255,255,.9) 45% 55%,transparent 58% 100%);
        background-size:15px 15px,9px 9px,12px 12px,7px 7px,11px 11px,6px 6px,9px 9px,13px 13px!important;
        background-position:8% 13%,19% 72%,31% 29%,46% 84%,59% 17%,73% 61%,88% 28%,94% 88%!important;
      }
      .rc-shell .rc-inbox-space::after {
        content:"✦"!important;position:absolute!important;top:17%!important;right:13%!important;
        z-index:0!important;color:rgba(190,216,255,.72)!important;font-size:17px!important;
        line-height:1!important;text-shadow:none!important;pointer-events:none!important;
        animation:none!important;transform:none!important;opacity:.85!important;
      }
      .rc-shell .rc-inbox-space .rc-inbox-scroll {
        position:absolute!important;z-index:2!important;inset:0!important;
        background:transparent!important;background-color:transparent!important;
        background-image:none!important;box-shadow:none!important;
      }
      .rc-shell .rc-inbox-space .rc-inbox-entry,
      .rc-shell .rc-inbox-space .rc-inbox-item,
      .rc-shell .rc-inbox-space .rc-inbox-copy,
      .rc-shell .rc-inbox-space .rc-inbox-meta {background:transparent!important}
      @media(max-width:800px) {
        .rc-shell .rc-messages-layout:not(.has-chat){display:flex!important;flex-direction:column!important;min-height:0!important;overflow:hidden!important}
        .rc-shell .rc-inbox-space{flex:1 1 0!important;min-height:0!important;height:100%!important;margin:0!important}
      }

      /* Desktop inbox: keep the conversation list beside the selected chat. */
      @media (min-width:801px) {
        .rc-shell .rc-messages-layout.has-chat {
          display:grid!important;grid-template-columns:minmax(250px,32%) minmax(0,1fr)!important;
          grid-template-rows:minmax(420px,calc(100dvh - 220px))!important;gap:0!important;
          width:100%!important;height:auto!important;min-height:480px!important;max-height:none!important;
          overflow:hidden!important;align-items:stretch!important;border:1px solid rgba(148,163,184,.18)!important;
          border-radius:16px!important;background:#050505!important;
        }
        .rc-shell .rc-messages-layout.has-chat .rc-inbox-space {
          display:block!important;grid-column:1!important;grid-row:1!important;width:100%!important;
          height:100%!important;min-height:0!important;max-height:none!important;overflow:hidden!important;
          border-right:1px solid rgba(148,163,184,.18)!important;
        }
        .rc-shell .rc-messages-layout.has-chat .rc-chat-panel {
          display:grid!important;grid-column:2!important;grid-row:1!important;
          grid-template-columns:minmax(0,1fr)!important;grid-template-rows:64px minmax(0,1fr) auto!important;
          width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;
          overflow:hidden!important;border-radius:0!important;
        }
        .rc-shell .rc-messages-layout.has-chat .rc-chat-header{grid-row:1!important;grid-column:1!important}
        .rc-shell .rc-messages-layout.has-chat .rc-chat-empty{grid-row:2!important;grid-column:1!important}
        .rc-shell .rc-messages-layout.has-chat .rc-composer-wrap{grid-row:3!important;grid-column:1!important}
      }
      /* Mobile: open a chat in the Messages page area, not as a full-screen takeover. */
      @media (max-width:800px) {
        .rc-shell .rc-tab-panel:has(.rc-messages-layout.has-chat) {
          position:relative!important;height:auto!important;min-height:0!important;max-height:none!important;
          overflow-x:hidden!important;overflow-y:auto!important;padding-bottom:calc(90px + env(safe-area-inset-bottom))!important;
        }
        .rc-shell .rc-messages-layout.has-chat {
          position:relative!important;inset:auto!important;z-index:1!important;display:block!important;
          width:100%!important;max-width:100%!important;height:calc(100dvh - 245px)!important;
          min-height:360px!important;max-height:none!important;margin:0!important;border-radius:14px!important;
          overflow:hidden!important;transform:none!important;
        }
        .rc-shell .rc-messages-layout.has-chat .rc-inbox-space{display:none!important}
        .rc-shell .rc-messages-layout.has-chat .rc-chat-panel {
          display:grid!important;grid-template-columns:minmax(0,1fr)!important;
          grid-template-rows:60px minmax(0,1fr) auto!important;width:100%!important;height:100%!important;
          min-height:0!important;max-height:100%!important;overflow:hidden!important;border-radius:14px!important;
        }
        .rc-shell .rc-messages-layout.has-chat .rc-chat-header{grid-row:1!important;grid-column:1!important;height:60px!important;min-height:60px!important;max-height:60px!important}
        .rc-shell .rc-messages-layout.has-chat .rc-chat-empty{grid-row:2!important;grid-column:1!important;min-height:0!important;overflow-y:auto!important}
        .rc-shell .rc-messages-layout.has-chat .rc-composer-wrap{grid-row:3!important;grid-column:1!important}
      }
      /* Web-only install action. */
      .rc-shell .rc-download-app {
        display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;
        min-height:40px!important;padding:0 16px!important;border:1px solid rgba(191,219,254,.55)!important;
        border-radius:13px!important;background:linear-gradient(135deg,#0F52BA 0%,#0F52BA 52%,#0F52BA 100%)!important;
        color:#fff!important;font-size:12px!important;font-weight:850!important;letter-spacing:.01em!important;white-space:nowrap!important;
        box-shadow:0 8px 24px rgba(15,82,186,.32),inset 0 1px 0 rgba(255,255,255,.2)!important;
        transition:transform .18s ease,box-shadow .18s ease,filter .18s ease!important;cursor:pointer!important;
      }
      .rc-shell .rc-download-app:hover{transform:translateY(-1px)!important;filter:brightness(1.08)!important;box-shadow:0 11px 28px rgba(15,82,186,.4),inset 0 1px 0 rgba(255,255,255,.22)!important}
      .rc-shell .rc-download-app:active{transform:scale(.97)!important}
      @media(max-width:800px){
        .rc-shell .rc-download-app{min-height:34px!important;padding:0 10px!important;font-size:10px!important;gap:5px!important;border-radius:11px!important}
        .rc-shell .rc-download-app svg{width:14px!important;height:14px!important}
      }

      .rc-install-nudge{position:fixed!important;right:22px!important;bottom:24px!important;z-index:2147483000!important;display:flex!important;align-items:center!important;gap:12px!important;width:min(410px,calc(100vw - 28px))!important;padding:14px!important;border:1px solid rgba(148,163,184,.26)!important;border-radius:18px!important;background:linear-gradient(145deg,rgba(18,28,48,.98),rgba(5,10,22,.98))!important;color:#f8fafc!important;box-shadow:0 18px 55px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,255,255,.08)!important;backdrop-filter:blur(18px)!important;animation:rc-install-pop .28s cubic-bezier(.2,.8,.2,1) both!important}
      .rc-install-app-icon{width:42px!important;height:42px!important;flex:0 0 42px!important;display:grid!important;place-items:center!important;border-radius:13px!important;background:linear-gradient(145deg,#0F52BA,#0F52BA)!important;color:#fff!important;box-shadow:0 6px 18px rgba(15,82,186,.3)!important}
      .rc-install-nudge-copy{display:flex!important;flex:1!important;min-width:0!important;flex-direction:column!important;gap:3px!important}.rc-install-nudge-copy strong{font-size:13px!important;font-weight:850!important}.rc-install-nudge-copy small{font-size:11px!important;line-height:1.4!important;color:#a9b8d0!important}
      .rc-install-nudge-action,.rc-install-primary{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;border:0!important;border-radius:11px!important;padding:10px 14px!important;background:linear-gradient(135deg,#0F52BA,#0F52BA)!important;color:white!important;font-size:12px!important;font-weight:850!important;cursor:pointer!important;box-shadow:0 7px 18px rgba(15,82,186,.25)!important}
      .rc-install-nudge-close,.rc-install-dialog-close{display:grid!important;place-items:center!important;width:28px!important;height:28px!important;flex:0 0 28px!important;border:0!important;border-radius:9px!important;background:rgba(255,255,255,.07)!important;color:#cbd5e1!important;cursor:pointer!important}
      .rc-install-backdrop{position:fixed!important;inset:0!important;z-index:2147483001!important;display:grid!important;place-items:center!important;padding:18px!important;background:rgba(0,0,0,.68)!important;backdrop-filter:blur(8px)!important}
      .rc-install-dialog{position:relative!important;width:min(430px,100%)!important;padding:28px!important;border:1px solid rgba(148,163,184,.24)!important;border-radius:24px!important;background:linear-gradient(155deg,#111c31,#050a14)!important;color:#f8fafc!important;box-shadow:0 28px 90px rgba(0,0,0,.6)!important}
      .rc-install-dialog-close{position:absolute!important;top:14px!important;right:14px!important}.rc-install-app-icon-large{width:54px!important;height:54px!important;margin-bottom:18px!important}.rc-install-dialog h2{margin:0 0 10px!important;font-size:21px!important;font-weight:900!important;letter-spacing:-.03em!important}.rc-install-dialog p,.rc-install-dialog li{color:#b9c7dc!important;font-size:13px!important;line-height:1.6!important}.rc-install-dialog ol{padding-left:20px!important;margin:12px 0 20px!important}.rc-install-dialog li{padding:3px 0!important}.rc-install-primary{width:100%!important;min-height:44px!important;margin-top:8px!important}
      @keyframes rc-install-pop{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
      @media(max-width:800px){.rc-install-nudge{right:12px!important;bottom:calc(86px + env(safe-area-inset-bottom))!important;width:calc(100vw - 24px)!important;gap:9px!important;padding:11px!important}.rc-install-nudge-copy strong{font-size:12px!important}.rc-install-nudge-copy small{font-size:10px!important}.rc-install-nudge-action{padding:9px 11px!important}}
      @media(prefers-reduced-motion:reduce){.rc-install-nudge{animation:none!important}}

      /* Remove Android/WebKit blue tap flashes without removing keyboard focus visibility. */
      .rc-shell, .rc-shell * { -webkit-tap-highlight-color: transparent !important; }
      .rc-shell button:focus:not(:focus-visible), .rc-shell a:focus:not(:focus-visible) { outline: none !important; }

      /* Keep chat message text selectable for copy/paste. */
      .rc-shell .rc-message-row,
      .rc-shell .rc-message-row .rc-message-bubble,
      .rc-shell .rc-message-row .rc-message-body,
      .rc-shell .rc-message-row .rc-message-sender,
      .rc-shell .rc-message-row .rc-message-time {
        -webkit-user-select: text !important;
        user-select: text !important;
      }

      /* Prevent Android WebView long-press callouts/haptic selection on status media. */
      .rc-shell .rc-status-viewer,
      .rc-shell .rc-status-viewer * {
        -webkit-touch-callout: none !important;
        -webkit-user-select: none !important;
        user-select: none !important;
      }
      .rc-shell .rc-status-viewer { touch-action: none !important; }
      .rc-shell .rc-status-image { -webkit-user-drag: none !important; user-drag: none !important; }

      /* Keep the sign-in header's logo and actions on separate, non-overlapping flex tracks. */
      .rc-shell .rc-auth-header {
        height: auto !important;
        min-height: 84px !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        row-gap: 10px !important;
      }
      .rc-shell .rc-auth-header .rc-brand { flex: 1 1 190px !important; min-width: 0 !important; }
      .rc-shell .rc-auth-header .rc-header-actions { flex: 0 1 auto !important; flex-wrap: wrap !important; justify-content: flex-end !important; min-width: 0 !important; }
      @media(max-width:600px) {
        .rc-shell .rc-auth-header { padding: 12px 14px !important; }
        .rc-shell .rc-auth-header .rc-brand-mark { width: 44px !important; height: 44px !important; }
        .rc-shell .rc-auth-header .rc-brand-type strong { font-size: 18px !important; }
        .rc-shell .rc-auth-header .rc-brand-type span { font-size: 9px !important; letter-spacing: 3px !important; }
        .rc-shell .rc-auth-header .rc-header-actions { gap: 7px !important; }
      }

      /* Global text selection is disabled throughout MR RICH CONNECT. */
      .rc-shell, .rc-shell * {
        -webkit-user-select: none !important;
        user-select: none !important;
      }

      /* Each tab owns its own vertical scroll position. */
      .rc-swipe-viewport { height: 100dvh !important; min-height: 0 !important; overflow: hidden !important; }
      .rc-swipe-stage { height: 100% !important; min-height: 0 !important; align-items: stretch !important; }
      .rc-tab-panel.rc-panel-visible {
        height: 100% !important; min-height: 0 !important; max-height: 100% !important;
        overflow-x: hidden !important; overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important; overscroll-behavior-y: contain !important;
        padding-bottom: calc(92px + env(safe-area-inset-bottom)) !important;
      }
      .rc-tab-panel.rc-panel-hidden { overflow: hidden !important; }

      /* Footer is removed from the interface. */
      .rc-footer { display: none !important; }

      /* Premium accounts retain the standard brand colours; only the tick is yellow. */
      .rc-premium-brand .rc-brand-type strong, .rc-premium-brand .rc-brand-type span { color: inherit !important; }
      .rc-premium-brand .rc-brand-mark { border-color: inherit !important; }
      .rc-premium-header-tick { color: #facc15 !important; fill: rgba(250,204,21,.14) !important; flex: 0 0 auto !important; margin-left: 2px !important; }
      .rc-premium-tick { color: #facc15 !important; fill: rgba(250,204,21,.14) !important; }

      /* Profile ranks and premium titles are text-only, without rectangular badges. */
      .rc-profile-page .rc-rank-newcomer,
      .rc-profile-page .rc-rank-sharp,
      .rc-profile-page .rc-rank-sharp-guy,
      .rc-profile-page .rc-rank-regular,
      .rc-profile-page .rc-rank-oga,
      .rc-profile-page .rc-rank-chairman,
      .rc-profile-page .rc-rank-odogwu,
      .rc-profile-page .rc-premium-title,
      .rc-discover-details .rc-premium-title {
        background: transparent !important; border: 0 !important; box-shadow: none !important;
        border-radius: 0 !important; padding: 0 !important;
      }
      .rc-profile-page .rc-current-rank { border: 0 !important; border-radius: 0 !important; background: transparent !important; }
      .rc-profile-page .rc-experience-title { background: transparent !important; border: 0 !important; padding: 0 !important; }

      /* Santa cap tucked onto the upper corner of the brand mark. */
      .rc-shell .rc-brand-mark{position:relative!important;overflow:visible!important}
      .rc-shell .rc-santa-hat {
        position:absolute!important;width:19px!important;height:13px!important;top:-8px!important;right:-5px!important;
        z-index:5!important;transform:rotate(23deg)!important;pointer-events:none!important;
      }
      .rc-shell .rc-santa-hat::before {
        content:""!important;position:absolute!important;left:2px!important;bottom:2px!important;
        width:15px!important;height:9px!important;background:#d92332!important;
        border-radius:10px 10px 2px 2px!important;clip-path:polygon(0 100%,20% 45%,48% 0,100% 100%)!important;
      }
      .rc-shell .rc-santa-hat::after {
        content:""!important;position:absolute!important;left:0!important;bottom:0!important;
        width:18px!important;height:4px!important;border-radius:5px!important;background:#fff!important;
        box-shadow:0 1px 2px rgba(0,0,0,.35)!important;
      }
      .rc-shell .rc-santa-hat i {
        position:absolute!important;top:-1px!important;right:0!important;width:5px!important;height:5px!important;
        border-radius:50%!important;background:#fff!important;box-shadow:0 0 4px rgba(255,255,255,.55)!important;
      }
      .rc-native-notification-prompt {
        position:fixed;z-index:1200;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 82px);
        display:flex;align-items:center;gap:10px;padding:12px;border:1px solid rgba(255,255,255,.16);
        border-radius:16px;background:rgba(17,25,43,.96);box-shadow:0 12px 36px rgba(0,0,0,.38);backdrop-filter:blur(18px);
      }
      .rc-native-notification-icon { width:38px;height:38px;flex:0 0 38px;border-radius:12px;display:grid;place-items:center;background:rgba(245,190,55,.16);color:#f5c84b; }
      .rc-native-notification-copy { min-width:0;flex:1;display:flex;flex-direction:column;gap:3px; }
      .rc-native-notification-copy strong { font-size:13px;color:#fff; }
      .rc-native-notification-copy small { font-size:11px;line-height:1.35;color:#c5ccda; }
      .rc-native-notification-enable { border:0;border-radius:10px;padding:9px 13px;background:#f2c34b;color:#171717;font-weight:750; }
      .rc-native-notification-dismiss { width:28px;height:28px;flex:0 0 28px;display:grid;place-items:center;border:0;background:transparent;color:#b9c1d0; }
      @media(min-width:700px) { .rc-native-notification-prompt { left:auto;right:22px;bottom:22px;width:min(390px,calc(100vw - 44px)); } }


      .rc-status-viewer{touch-action:none!important;overscroll-behavior:contain!important}
      .rc-status-viewer .rc-feed-slide-layer{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;overflow:hidden!important;will-change:transform!important;backface-visibility:hidden!important;transform-style:preserve-3d!important}
      .rc-status-viewer .rc-feed-slide-layer:not(.rc-feed-swipe-preview){z-index:1!important}
      .rc-status-viewer .rc-feed-swipe-preview{z-index:2!important;pointer-events:none!important}
      .rc-status-viewer .rc-feed-slide-layer.feed-is-dragging{animation:none!important}
      .rc-feed-add-fab{position:fixed!important;left:var(--feed-fab-left,16px)!important;top:var(--feed-fab-top,auto)!important;bottom:var(--feed-fab-bottom,calc(96px + env(safe-area-inset-bottom)))!important;z-index:120!important;width:56px!important;height:56px!important;min-width:56px!important;max-width:56px!important;min-height:56px!important;max-height:56px!important;padding:0!important;border-radius:50%!important;display:grid!important;place-items:center!important;box-sizing:border-box!important;font-size:0!important;line-height:0!important;touch-action:none!important;cursor:grab!important;box-shadow:0 8px 24px rgba(0,0,0,.42)!important}
      .rc-feed-add-fab:active{cursor:grabbing!important}
      .rc-feed-comments-page{position:fixed!important;inset:0!important;z-index:2147483647!important;background:#070d19!important;color:#fff!important;display:flex!important;flex-direction:column!important;padding:calc(12px + env(safe-area-inset-top)) 14px calc(12px + env(safe-area-inset-bottom))!important;box-sizing:border-box!important}
      .rc-feed-comments-page header{flex:0 0 auto!important}
      .rc-feed-comments-page .rc-comment-feed-preview{flex:0 0 auto!important}
      .rc-feed-comments-page .rc-feed-comments-page-list{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important}
      .rc-status-screen .rc-feed-slide-layer{position:absolute!important;inset:0!important;overflow:hidden!important}
      .rc-status-screen .rc-feed-slide-layer.feed-is-dragging{animation:none!important}.rc-status-screen .rc-feed-swipe-preview{z-index:2!important;pointer-events:none!important}
      .rc-message-avatar-button,.rc-message-sender-button{border:0!important;padding:0!important;background:transparent!important;background-color:transparent!important;box-shadow:none!important;border-radius:0!important;cursor:pointer!important;font:inherit!important}.rc-message-sender-button{display:inline-block!important;width:auto!important;min-width:0!important;align-self:flex-start!important;text-align:left!important;color:inherit;line-height:inherit!important}
      .rc-message-avatar-button{display:grid!important;place-items:center!important;flex:0 0 30px!important}
      .rc-group-participant-profile{border:0!important;padding:0!important;cursor:pointer!important;font:inherit!important}
      .rc-group-participant-profile:focus-visible,.rc-message-avatar-button:focus-visible,.rc-message-sender-button:focus-visible{outline:2px solid #0F52BA!important;outline-offset:3px!important}

      /* Performance-first overrides for decorative effects only. */
      .rc-shell .rc-profile-stars,
      .rc-shell .rc-profile-sheen,
      .rc-shell .rc-profile-card-holo::before,
      .rc-shell .rc-holo-profile-scene::before,
      .rc-shell .rc-holo-profile-scene::after,
      .rc-shell .rc-inbox-space::before,
      .rc-shell .rc-inbox-space::after {
        animation: none !important;
        transition: none !important;
      }
      .rc-shell .rc-inbox-space::before { background-attachment: initial !important; }
      /* Remove non-essential page entrance motion; preserve gesture and control behaviour. */
      .rc-shell .rc-content-section,
      .rc-shell .rc-profile-page,
      .rc-shell .rc-messages-layout {
        animation: none !important;
      }
      /* Prefer inexpensive opaque surfaces over repeated backdrop-filter compositing. */
      .rc-shell .rc-inbox-space,
      .rc-shell .rc-tab-panel.rc-panel-visible {
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
      }
      .rc-shell .rc-profile-stars,
      .rc-shell .rc-profile-sheen,
      .rc-shell .rc-inbox-space::before,
      .rc-shell .rc-inbox-space::after {
        animation: none !important;
        transition: none !important;
      }
      .rc-shell .rc-inbox-space::before { background-attachment: initial !important; }

      /* Keep inactive navigation panels mounted so their local state and scroll
         positions survive tab changes, but ask the browser to skip their layout,
         paint and hit-testing work until they become active or a swipe neighbor. */
      .rc-tab-panel.rc-panel-hidden {
        content-visibility: hidden !important;
        contain-intrinsic-size: auto 100dvh;
        pointer-events: none !important;
      }
      .rc-tab-panel.rc-panel-visible {
        content-visibility: visible !important;
        pointer-events: auto;
      }
      /* Final chat overrides: no selection on ordinary message text, but links/numbers retain long-press copy. */
      .rc-shell .rc-message-row,.rc-shell .rc-message-row .rc-message-bubble,.rc-shell .rc-message-row .rc-message-bubble *,.rc-shell .rc-message-row .rc-message-body,.rc-shell .rc-message-row .rc-message-sender,.rc-shell .rc-message-row .rc-message-time{ -webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important; }
      .rc-shell .rc-message-body{font-size:15.5px!important;line-height:1.5!important}
      .rc-shell .rc-message-body .rc-chat-yellow-link,.rc-shell .rc-message-body .rc-chat-yellow-number{-webkit-touch-callout:default!important;touch-action:pan-y!important;color:#ffdf55!important}
      .rc-shell .rc-message-bubble.mine{border:0!important;outline:0!important;box-shadow:none!important}
      .rc-shell .rc-message-action-icons{display:flex!important;justify-content:flex-end!important;gap:8px!important;margin-top:7px!important}
      .rc-shell .rc-message-action-icons button{width:30px!important;height:30px!important;min-width:30px!important;padding:0!important;display:grid!important;place-items:center!important;border:0!important;border-radius:8px!important;background:rgba(255,255,255,.12)!important;color:#eaf2ff!important}
      .rc-shell .rc-message-row .rc-message-bubble{border-radius:19px!important}
      .rc-shell .rc-message-row .rc-message-bubble.rc-message-bubble-media{padding:9px 0!important;overflow:hidden!important}
      .rc-shell .rc-message-bubble-media .rc-message-sender{margin-left:9px!important;margin-right:9px!important}
      .rc-shell .rc-message-bubble-media .rc-chat-media-message{width:100%!important;max-width:100%!important;margin:0!important}
      .rc-shell .rc-message-bubble-media .rc-message-time{margin-left:9px!important;margin-right:9px!important}
      .rc-shell .rc-message-avatar-button,.rc-shell .rc-message-avatar-button img{width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;border-radius:50%!important;overflow:hidden!important;object-fit:cover!important}
      .rc-shell .rc-message-sender-button{color:var(--rc-nickname-color)!important;text-decoration:underline!important;text-decoration-color:currentColor!important;text-decoration-thickness:1px!important;text-underline-offset:3px!important;cursor:pointer!important}
      .rc-shell .rc-public-profile-card .rc-modal-close{z-index:20!important;position:absolute!important;top:9px!important;right:9px!important;pointer-events:auto!important;display:grid!important;place-items:center!important}
      .rc-shell .rc-chat-yellow-number{display:inline!important;color:#ffdf55!important;text-decoration:none!important;font:inherit!important;cursor:pointer!important}
      .rc-shell .rc-message-group .rc-message-sender-button,.rc-shell .rc-message-sender{background:transparent!important;background-color:transparent!important;box-shadow:none!important}
      .rc-shell .rc-chat-media-message{display:block!important;width:100%!important;min-width:0!important;max-width:100%!important}
      .rc-shell .rc-chat-media-open{display:block!important;width:100%!important;max-width:100%!important;padding:0!important;border:0!important;background:transparent!important;overflow:hidden!important;border-radius:12px!important;cursor:zoom-in!important}
      .rc-shell .rc-chat-media-open img,.rc-shell .rc-chat-media-message>video,.rc-shell .rc-chat-video-preview video{display:block!important;width:100%!important;max-width:100%!important;height:auto!important;object-fit:contain!important;border-radius:12px!important}
      .rc-shell .rc-chat-video-preview{position:relative!important}
      .rc-shell .rc-chat-video-preview span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.72);color:#fff;font-size:22px;padding-left:3px;pointer-events:none}
      .rc-chat-media-viewer{position:fixed;inset:0;z-index:2147483646;background:#000;display:flex;align-items:center;justify-content:center;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);box-sizing:border-box}
      .rc-chat-media-viewer>img,.rc-chat-media-viewer>video{display:block;width:100vw;max-width:100vw;height:100%;max-height:100%;object-fit:contain;margin:0 auto}
      .rc-chat-media-viewer-close{position:absolute;z-index:2;top:calc(env(safe-area-inset-top) + 12px);right:14px;width:42px;height:42px;border:0;border-radius:50%;background:rgba(20,20,20,.7);color:#fff;display:grid;place-items:center}
      .rc-intro-ad-overlay{position:fixed;inset:0;z-index:2147483647;background:#05070d;display:flex;align-items:center;justify-content:center;padding:calc(18px + env(safe-area-inset-top)) 14px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box;color:#fff}
      .rc-intro-ad-frame{width:min(100%,720px);display:flex;flex-direction:column;align-items:stretch;gap:14px;text-align:center}
      .rc-intro-ad-label{font-size:11px;letter-spacing:.16em;font-weight:850;color:#f4cf63}
      .rc-intro-ad-media{display:block;width:100%;aspect-ratio:4/5;max-height:70dvh;overflow:hidden;border-radius:18px;background:#101827}
      .rc-intro-ad-media img{display:block;width:100%;height:100%;object-fit:contain}
      .rc-intro-ad-frame h2{margin:0;font-size:clamp(19px,4vw,27px);font-weight:850}
      .rc-intro-ad-countdown{font-size:12px;color:#b5bfd0}
      /* Fixed, single-line app identity header: independent of the swipe track. */
      .rc-global-app-header {
        position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important;
        height: 64px !important; min-height: 64px !important; box-sizing: border-box !important;
        padding: 8px 16px !important; z-index: 95 !important;
        background: rgba(5,11,24,.98) !important; border-bottom: 1px solid rgba(148,163,184,.14) !important;
        backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
      }
      .rc-brand-full { display:flex !important; min-width:0 !important; flex:1 1 auto !important; }
      .rc-brand-full strong,
      .rc-brand-full strong > span { color:#fff !important; -webkit-text-fill-color:#fff !important; white-space:nowrap !important; font-family:Manrope,sans-serif !important; font-size:18px !important; font-weight:700 !important; line-height:1.2 !important; letter-spacing:-.45px !important; }
      .rc-brand-year-flash{position:relative;display:inline-grid;align-items:center;min-height:1.25em;animation:rcBrandYearFlash 5s ease-in-out 1 both}
      .rc-brand-year-flash>span{grid-area:1/1;display:block;white-space:nowrap}
      .rc-brand-new-year{opacity:0;transform:translateY(5px) scale(.96);animation:rcBrandYearText 5s ease-in-out 1 both}
      .rc-brand-original{animation:rcBrandOriginalText 5s ease-in-out 1 both}
      @keyframes rcBrandYearFlash{0%,100%{filter:none}45%,60%{filter:drop-shadow(0 0 10px rgba(250,204,21,.42))}}
      @keyframes rcBrandOriginalText{0%,28%,76%,100%{opacity:1;transform:translateY(0) scale(1)}40%,64%{opacity:0;transform:translateY(-5px) scale(.97)}}
      @keyframes rcBrandYearText{0%,32%,72%,100%{opacity:0;transform:translateY(5px) scale(.96)}42%,62%{opacity:1;transform:translateY(0) scale(1)}}
      @media(prefers-reduced-motion:reduce){.rc-brand-year-flash,.rc-brand-year-flash>span{animation:none!important}.rc-brand-new-year{display:none!important}}
      .rc-swipe-viewport { margin-top:64px !important; }
      @media (max-width:800px) {
        .rc-swipe-viewport { height:calc(100dvh - 64px) !important; min-height:0 !important; }
        .rc-global-app-header { padding-left:14px !important; padding-right:12px !important; }
        .rc-global-app-header .rc-online-pill { font-size:10px !important; }
      }
      /* MR RICH MARKET */
      .rc-marketplace-screen { position:fixed !important; inset:0 !important; z-index:110 !important; display:flex !important; flex-direction:column !important; align-items:stretch !important; justify-content:flex-start !important; overflow:hidden !important; padding:0 !important; background:#080e1d !important; color:#f8fafc !important; }
      .rc-market-header { height:66px; flex:0 0 66px; display:flex; align-items:center; gap:13px; padding:0 16px; border-bottom:1px solid rgba(148,163,184,.15); background:#080e1d; }
      .rc-market-header > div { display:flex; flex-direction:column; gap:2px; flex:1; min-width:0; }
      .rc-market-header strong { font:800 18px Manrope,sans-serif; letter-spacing:-.5px; white-space:nowrap; }
      .rc-market-header strong span { color:#facc15; }
      .rc-market-header small { color:#8fa2c2; font-size:9px; font-weight:800; letter-spacing:1.3px; }
      .rc-market-content { width:min(100%,920px); box-sizing:border-box; margin:0 auto; padding:17px 16px 110px; overflow-y:auto; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; flex:1; }
      .rc-market-search { display:flex; align-items:center; gap:10px; min-height:48px; box-sizing:border-box; padding:0 14px; border:1px solid rgba(148,163,184,.18); border-radius:13px; background:#121f37; color:#91a4c5; }
      .rc-market-search input { flex:1; min-width:0; border:0; outline:0; background:transparent; color:#f8fafc; font-size:13px; font-family:inherit; }
      .rc-market-search input::placeholder { color:#8292ad; }
      .rc-market-search button { display:grid; place-items:center; padding:5px; color:#cbd5e1; background:transparent; border:0; }
      .rc-market-section-head { display:flex; align-items:center; justify-content:space-between; gap:10px; margin:22px 0 12px; }
      .rc-market-section-head h2 { margin:3px 0 0; font:800 18px Manrope,sans-serif; letter-spacing:-.4px; }
      .rc-market-eyebrow { color:#facc15; font-size:9px; font-weight:800; letter-spacing:1.4px; }
      .rc-market-count { color:#8494b0; font-size:10px; white-space:nowrap; }
      .rc-market-categories { display:flex; gap:8px; overflow-x:auto; padding:2px 0 8px; scrollbar-width:none; }
      .rc-market-categories::-webkit-scrollbar { display:none; }
      .rc-market-categories button { flex:0 0 auto; padding:8px 13px; border:1px solid rgba(148,163,184,.16); border-radius:22px; background:#111d32; color:#aebbd0; font-size:11px; font-weight:700; }
      .rc-market-categories button.active { border-color:#facc15; background:#facc15; color:#08101f; }
      .rc-featured-market .rc-market-section-head { margin-top:18px; }
      .rc-featured-card { animation:rc-market-slide-in .32s ease-out both; overflow:hidden; border:1px solid rgba(15,82,186,.22); border-radius:17px; background:linear-gradient(135deg,#142644,#0d192d 75%); }
      .rc-featured-photo { height:180px; position:relative; overflow:hidden; background:#14233d; }
      .rc-featured-photo img,.rc-market-product-photo img { width:100%; height:100%; object-fit:cover; display:block; }
      .rc-featured-tag { position:absolute; top:12px; left:12px; padding:6px 9px; border-radius:6px; background:#facc15; color:#101827; font-size:9px; font-weight:900; letter-spacing:1px; }
      .rc-featured-info { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; padding:13px 14px 8px; }
      .rc-featured-info h3 { margin:4px 0; font-size:17px; font-weight:800; }
      .rc-featured-info p,.rc-market-product-info p { margin:4px 0 0; color:#91a2bc; font-size:10px; }
      .rc-featured-info > strong { color:#facc15; font-size:17px; white-space:nowrap; }
      .rc-market-type { color:#8fa7cb; font-size:9px; font-weight:800; letter-spacing:.8px; text-transform:uppercase; }
      .rc-featured-controls { display:flex; justify-content:space-between; align-items:center; padding:8px 14px 13px; }
      .rc-featured-controls > div { display:flex; gap:5px; }
      .rc-featured-controls > div button { width:6px; height:6px; padding:0; border:0; border-radius:9px; background:#50617a; }
      .rc-featured-controls > div button.active { width:19px; background:#facc15; }
      .rc-featured-controls > button,.rc-market-product-info > button { display:flex; align-items:center; gap:7px; padding:8px 11px; border:0; border-radius:8px; background:#0F52BA; color:white; font-size:10px; font-weight:800; }
      .rc-featured-controls > button svg,.rc-market-product-info > button svg { transform:rotate(180deg); }
      .rc-market-image-placeholder { width:100%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; color:#9db6dc; background:radial-gradient(circle at 50% 35%,#233e68,#101d34 75%); }
      .rc-market-image-placeholder span { font-size:10px; font-weight:800; letter-spacing:1px; }
      .rc-market-trending-head { margin-top:25px; }
      .rc-market-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:11px; }
      .rc-market-product { overflow:hidden; border:1px solid rgba(148,163,184,.15); border-radius:13px; background:#101c30; min-width:0; }
      .rc-market-product-photo { height:122px; position:relative; overflow:hidden; background:#14233d; }
      .rc-market-product-kind { position:absolute; bottom:8px; left:8px; padding:4px 6px; border-radius:5px; background:rgba(4,10,22,.82); color:#facc15; font-size:8px; font-weight:900; }
      .rc-market-product-info { padding:10px; }
      .rc-market-product-info h3 { margin:4px 0 6px; font-size:13px; line-height:1.3; overflow-wrap:anywhere; }
      .rc-market-product-info > strong { color:#facc15; font-size:14px; }
      .rc-market-product-info > button { width:100%; justify-content:center; margin-top:10px; padding:9px 7px; }
      .rc-market-empty-feature,.rc-market-empty,.rc-market-loading { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:9px; padding:25px 18px; border:1px dashed rgba(148,163,184,.24); border-radius:14px; background:#101c30; color:#9eb0cb; text-align:center; }
      .rc-market-empty-feature strong,.rc-market-empty strong { color:#e5edf9; font-size:12px; }
      .rc-market-empty-feature span,.rc-market-empty span { max-width:290px; font-size:10px; line-height:1.5; }
      .rc-market-empty { margin-top:14px; padding:30px 18px; }
      .rc-market-empty button { margin-top:6px; padding:10px 15px; border:0; border-radius:9px; background:#facc15; color:#101827; font-size:11px; font-weight:900; }
      .rc-market-loading { flex-direction:row; border:0; background:transparent; }
      .rc-market-sell-fab { position:absolute; right:17px; bottom:calc(18px + env(safe-area-inset-bottom)); z-index:3; display:flex; align-items:center; gap:8px; padding:13px 17px; border:0; border-radius:28px; background:#facc15; color:#08101f; box-shadow:0 8px 24px rgba(0,0,0,.35); font-size:12px; font-weight:900; }
      .rc-market-modal-backdrop { position:fixed; inset:0; z-index:120; display:flex; align-items:center; justify-content:center; padding:14px; background:rgba(0,0,0,.76); }
      .rc-market-create-modal { position:relative; width:min(100%,480px); max-height:90dvh; overflow-y:auto; padding:25px 18px 18px; box-sizing:border-box; border:1px solid rgba(15,82,186,.25); border-radius:17px; background:#0d192d; color:#f8fafc; display:flex; flex-direction:column; gap:11px; }
      .rc-market-create-modal h2 { margin:0 0 5px; font-size:21px; }
      .rc-market-create-modal label { display:flex; flex-direction:column; gap:6px; color:#b8c7dc; font-size:11px; font-weight:700; }
      .rc-market-create-modal input:not([type=checkbox]),.rc-market-create-modal textarea,.rc-market-create-modal select { width:100%; box-sizing:border-box; padding:11px; border:1px solid rgba(148,163,184,.2); border-radius:9px; outline:0; background:#14233d; color:#f8fafc; font:inherit; }
      .rc-market-create-modal textarea { min-height:76px; resize:vertical; }
      .rc-market-form-row { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
      .rc-market-check { flex-direction:row !important; align-items:center; }
      .rc-market-check input { accent-color:#facc15; }
      @media(max-width:390px) { .rc-featured-photo { height:150px; } .rc-market-product-photo { height:105px; } .rc-market-section-head h2 { font-size:16px; } .rc-market-header strong { font-size:16px; } }

      .rc-market-category-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:9px; margin:15px 0 2px; }
      .rc-market-category-grid button { min-width:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:7px; padding:11px 4px 9px; border:1px solid rgba(148,163,184,.12); border-radius:12px; background:#111d32; color:#c7d4e8; }
      .rc-market-category-grid button span { width:38px; height:38px; display:grid; place-items:center; border-radius:11px; background:#1a2d4b; color:#78aaff; }
      .rc-market-category-grid button small { font-size:9px; font-weight:750; white-space:nowrap; }
      .rc-market-category-grid button.active { border-color:rgba(250,204,21,.65); background:rgba(250,204,21,.08); }
      .rc-market-category-grid button.active span { background:#facc15; color:#0b1424; }
      .rc-market-files-selected { color:#91a4c5; font-size:10px; line-height:1.45; overflow-wrap:anywhere; }
      .rc-market-create-modal input[type=file] { padding:9px !important; font-size:10px; }
      @keyframes rc-market-slide-in { from { opacity:.55; transform:translateX(16px); } to { opacity:1; transform:translateX(0); } }
      /* Marketplace uses a monochrome black surface; retain yellow as its accent. */
      .rc-marketplace-screen,.rc-market-header,.rc-market-content,.rc-featured-card,.rc-market-product,
      .rc-market-empty-feature,.rc-market-empty,.rc-market-create-modal { background:#000 !important; }
      .rc-market-search,.rc-market-categories button,.rc-market-category-grid button,
      .rc-market-category-grid button span,.rc-market-product-photo,.rc-featured-photo,
      .rc-market-create-modal input:not([type=checkbox]),.rc-market-create-modal textarea,
      .rc-market-create-modal select { background:#090909 !important; }
      .rc-featured-card { background:#050505 !important; border-color:rgba(255,255,255,.16) !important; }
      .rc-market-product,.rc-market-create-modal { border-color:rgba(255,255,255,.16) !important; }
      .rc-market-image-placeholder { background:#080808 !important; color:#cbd5e1 !important; }
      .rc-market-category-grid button span { color:#facc15 !important; }
      .rc-market-categories button.active,.rc-market-category-grid button.active span { background:#facc15 !important; color:#000 !important; }
      .rc-market-category-grid button.active { background:#151515 !important; border-color:#facc15 !important; }
      .rc-featured-controls > button,.rc-market-product-info > button { background:#111 !important; color:#fff !important; border:1px solid rgba(255,255,255,.2) !important; }
      .rc-market-create-modal input,.rc-market-create-modal textarea,.rc-market-create-modal select { color:#fff !important; }
      .rc-market-type,.rc-market-header small,.rc-market-count,.rc-featured-info p,.rc-market-product-info p,
      .rc-market-create-modal label { color:#c2c2c2 !important; }
      .rc-market-content { padding-bottom:calc(90px + env(safe-area-inset-bottom)) !important; }
      .rc-discover-market-results { margin:22px 0 10px; padding-top:18px; border-top:1px solid rgba(255,255,255,.12); }
      .rc-discover-market-heading { display:flex; align-items:flex-end; justify-content:space-between; gap:10px; margin-bottom:10px; }
      .rc-discover-market-heading span { color:#facc15; font-size:9px; font-weight:900; letter-spacing:1.2px; }
      .rc-discover-market-heading h2 { margin:3px 0 0; font-size:17px; font-weight:850; }
      .rc-discover-market-heading small { color:#9ca3af; font-size:11px; }
      .rc-discover-market-result { display:flex; align-items:flex-start; gap:12px; padding:12px 0; border-bottom:1px solid rgba(255,255,255,.09); cursor:pointer; }
      .rc-discover-market-thumb { flex:0 0 76px; width:76px; height:76px; display:grid; place-items:center; overflow:hidden; border-radius:9px; background:#101010; color:#facc15; }
      .rc-discover-market-thumb img { width:100%; height:100%; object-fit:cover; }
      .rc-discover-market-copy { flex:1; min-width:0; }
      .rc-discover-market-copy > span { color:#9ca3af; font-size:9px; font-weight:800; letter-spacing:.7px; }
      .rc-discover-market-copy h3 { margin:3px 0; color:#f5f5f5; font-size:14px; font-weight:800; }
      .rc-discover-market-copy strong { color:#facc15; font-size:13px; }
      .rc-discover-market-copy p { margin:4px 0; color:#c4c4c4; font-size:11px; line-height:1.4; }
      .rc-discover-market-copy small { color:#888; font-size:10px; }
      .rc-discover-market-arrow { color:#facc15; font-size:18px; }
      .rc-discover-market-none { margin:0; color:#999; font-size:12px; }

      /* Marketplace seller tools and expanded listing views */
      .rc-market-shop-button{display:flex;align-items:center;gap:5px;padding:8px 10px;border:1px solid #333;border-radius:9px;background:#101010;color:#fff;font-size:10px;font-weight:800;white-space:nowrap}
      .rc-market-detail-modal,.rc-market-seller-modal{position:relative;width:min(100%,520px);max-height:92dvh;overflow-y:auto;background:#050505;color:#fff;border:1px solid #333;border-radius:16px;padding:0 0 18px;box-sizing:border-box}
      .rc-market-detail-modal .rc-modal-close,.rc-market-seller-modal .rc-modal-close{position:sticky;float:right;top:8px;right:8px;z-index:4;margin:8px 8px -42px 0;background:rgba(0,0,0,.8);color:#fff}
      .rc-market-detail-gallery{height:min(58vh,390px);min-height:230px;background:#080808;position:relative;display:grid;place-items:center;overflow:hidden}
      .rc-market-detail-gallery>img{width:100%;height:100%;object-fit:contain}
      .rc-market-gallery-controls{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;align-items:center;gap:18px;color:#fff;text-shadow:0 1px 4px #000}
      .rc-market-gallery-controls button{display:grid;place-items:center;width:34px;height:34px;border:1px solid #555;border-radius:50%;background:#111;color:#fff}
      .rc-market-detail-copy{padding:18px;display:flex;flex-direction:column;gap:10px}.rc-market-detail-copy h2{margin:0;font-size:22px}.rc-market-detail-price{color:#facc15;font-size:23px}.rc-market-detail-copy>p{margin:0;color:#ddd;line-height:1.55;font-size:13px;white-space:pre-wrap}.rc-market-detail-meta{display:flex;flex-wrap:wrap;gap:7px}.rc-market-detail-meta span{padding:6px 8px;border:1px solid #333;border-radius:7px;color:#ccc;font-size:10px}
      .rc-market-seller-profile-button,.rc-market-call-button,.rc-market-contact-button{display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;border:1px solid #444;border-radius:9px;background:#111;color:#fff;text-decoration:none;font-size:12px;font-weight:800}.rc-market-call-button{background:#facc15;color:#000;border-color:#facc15}.rc-market-contact-button{background:#fff;color:#000;border-color:#fff}
      .rc-market-owner-actions{display:flex;gap:9px}.rc-market-owner-actions button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:10px;border:1px solid #444;border-radius:8px;background:#111;color:#fff;font-size:11px}.rc-market-owner-actions button:last-child{color:#ff8d8d}
      .rc-market-seller-modal{padding:20px;}.rc-market-seller-heading{display:flex;align-items:center;gap:12px;padding:16px 0 18px;border-bottom:1px solid #292929}.rc-market-seller-heading img,.rc-market-seller-heading>span{width:54px;height:54px;flex:0 0 54px;border-radius:50%;object-fit:cover;background:#171717;display:grid;place-items:center}.rc-market-seller-heading small{font-size:9px;letter-spacing:1.3px;color:#facc15}.rc-market-seller-heading h2{margin:4px 0;font-size:18px}.rc-market-seller-heading p{margin:0;color:#aaa;font-size:11px}.rc-market-add-listing{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;margin:14px 0 8px;padding:11px;border:0;border-radius:9px;background:#facc15;color:#000;font-size:11px;font-weight:900}.rc-market-seller-list{display:flex;flex-direction:column;gap:0}.rc-market-seller-list>button{display:flex;align-items:center;gap:11px;padding:12px 0;border:0;border-bottom:1px solid #222;background:transparent;color:#fff;text-align:left}.rc-market-seller-list>button>span:first-child{width:58px;height:58px;display:grid;place-items:center;overflow:hidden;border-radius:8px;background:#111}.rc-market-seller-list img{width:100%;height:100%;object-fit:cover}.rc-market-seller-list>button>span:nth-child(2){display:flex;flex:1;flex-direction:column;gap:5px}.rc-market-seller-list small{color:#facc15}.rc-market-seller-list>p{color:#aaa;font-size:12px}
      .rc-market-product-photo{height:178px!important}.rc-featured-photo{height:270px!important}.rc-featured-info{padding:8px 12px 3px!important;align-items:center!important}.rc-featured-info h3{font-size:15px!important}.rc-featured-controls{padding:5px 12px 9px!important}.rc-market-product-info{padding:8px!important}.rc-market-product-info>button{margin-top:6px!important}
      /* Simplified black-and-white profile page */
      .rc-profile-page .rc-profile-card-holo,.rc-profile-page .rc-privacy-card,.rc-profile-page .rc-online-rankings{background:#050505!important;border:1px solid #292929!important;box-shadow:none!important;color:#fff!important}
      .rc-profile-page .rc-profile-card-holo:before,.rc-profile-page .rc-holo-scene-glow,.rc-profile-page .rc-holo-profile-scene:before,.rc-profile-page .rc-holo-profile-scene:after{display:none!important}
      .rc-profile-page .rc-holo-profile-scene,.rc-profile-page .rc-holo-tags,.rc-profile-page .rc-holo-tag,.rc-profile-page .rc-holo-platform{background:#0a0a0a!important;border-color:#333!important;box-shadow:none!important;color:#fff!important}
      .rc-profile-page .rc-holo-tag-icon,.rc-profile-page .rc-holo-tag-copy small,.rc-profile-page .rc-holo-tag-copy strong,.rc-profile-page .rc-holo-avatar-name,.rc-profile-page .rc-profile-card-holo h2,.rc-profile-page .rc-profile-card-holo p{color:#fff!important}
      .rc-profile-page .rc-holo-tag-icon{background:#171717!important}.rc-profile-page .rc-profile-avatar-actions .rc-avatar-upload-action{color:#fff!important;border-color:#555!important;background:#111!important}
      .rc-profile-page .rc-profile-actions button,.rc-profile-page .rc-referral-summary,.rc-profile-page .rc-group-row{background:#111!important;border-color:#333!important;color:#fff!important}.rc-profile-page .rc-profile-premium-button{background:#fff!important;color:#000!important;border:1px solid #fff!important}
      .rc-profile-page .rc-experience-title,.rc-profile-page .rc-lifetime-hours,.rc-profile-page .rc-lifetime-hours span,.rc-profile-page .rc-section-title h2,.rc-profile-page .rc-section-title p{color:#fff!important}
      /* Campus Feed is a full-screen visual feed, with the story viewer untouched. */
      .rc-feed-fullscreen .rc-global-app-header{display:flex!important}.rc-feed-fullscreen .rc-swipe-viewport{margin-top:64px!important;height:calc(100dvh - 64px)!important;max-height:calc(100dvh - 64px)!important}.rc-feed-fullscreen .rc-tab-panel{padding-top:0!important;padding-bottom:calc(76px + env(safe-area-inset-bottom))!important}.rc-feed-fullscreen .rc-page-heading{display:none!important}.rc-feed-fullscreen .rc-content-section.rc-campus-feed-list{padding:12px 10px 82px!important;min-height:100%!important;box-sizing:border-box!important}
      .rc-campus-feed-list{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px!important;align-content:start}.rc-campus-feed-row.rc-campus-feed-card{position:relative;display:block!important;min-height:220px;height:clamp(190px,34vh,310px);padding:0!important;border:1px solid #303030!important;border-radius:12px!important;overflow:hidden;background:#080808!important;text-align:left}.rc-campus-feed-card .rc-campus-feed-avatar{position:absolute;top:10px;left:10px;z-index:2;width:34px!important;height:34px!important;border:2px solid #facc15!important}.rc-campus-feed-card .rc-campus-feed-identity{position:absolute;left:9px;right:9px;bottom:9px;z-index:2;display:flex;flex-direction:column;gap:3px;padding:9px;border-radius:8px;background:linear-gradient(transparent,rgba(0,0,0,.92))!important;color:#fff!important}.rc-campus-feed-card .rc-campus-feed-identity strong{font-size:12px}.rc-campus-feed-card .rc-campus-feed-identity small{font-size:9px;color:#ddd!important}.rc-campus-feed-card .rc-campus-feed-preview{position:absolute;inset:0;width:100%!important;height:100%!important;border-radius:0!important;background:#111!important}.rc-campus-feed-card .rc-campus-feed-preview img{width:100%!important;height:100%!important;object-fit:cover!important}.rc-campus-feed-card .rc-campus-feed-pending{color:#facc15!important}.rc-feed-add-fab-static{left:auto!important;right:16px!important;top:auto!important;bottom:calc(82px + env(safe-area-inset-bottom))!important;width:46px!important;height:46px!important;min-width:46px!important;min-height:46px!important;max-width:46px!important;max-height:46px!important;z-index:2147483645!important}
      @media(max-width:560px){.rc-featured-photo{height:250px!important}.rc-market-product-photo{height:155px!important}.rc-campus-feed-row.rc-campus-feed-card{height:clamp(175px,31vh,260px)}}

      .rc-market-composer-tag{display:flex;align-items:center;gap:11px;margin:0 0 10px;padding:9px 11px;border:1px solid rgba(250,204,21,.48);border-radius:14px;background:#080808;color:#fff}
      .rc-market-composer-tag-image{width:54px;height:54px;flex:0 0 54px;border-radius:9px;overflow:hidden;background:#171717;display:grid;place-items:center;color:#facc15}
      .rc-market-composer-tag-image img{width:100%;height:100%;object-fit:cover}
      .rc-market-composer-tag-copy{display:flex;flex:1;min-width:0;flex-direction:column;gap:3px}
      .rc-market-composer-tag-copy small{font-size:9px;letter-spacing:.08em;color:#facc15;font-weight:800}
      .rc-market-composer-tag-copy strong{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .rc-market-composer-tag-copy span{font-size:12px;color:#fff}
      .rc-market-composer-tag>button{border:0;background:transparent;color:#aaa;padding:7px}
      .rc-feed-music-picker{display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid rgba(39,133,255,.28);border-radius:13px;background:rgba(3,9,22,.72);color:#fff}.rc-feed-music-picker>label{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:750;color:#facc15}.rc-feed-music-picker select{width:100%;min-height:42px;padding:9px 11px;border:1px solid rgba(148,163,184,.28);border-radius:9px;background:#080e1b;color:#fff}.rc-feed-music-picker>small{font-size:11px;line-height:1.4;color:#aeb8c8}.rc-feed-music-preview{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.rc-feed-music-preview>span{display:flex;flex-direction:column;gap:3px}.rc-feed-music-preview strong{font-size:12px}.rc-feed-music-preview small{font-size:10px;color:#aeb8c8}.rc-feed-music-preview audio{width:min(100%,220px);height:34px}.rc-feed-music-audio{display:none!important}.rc-feed-music-label{position:absolute;right:76px;bottom:22px;z-index:8;display:flex;align-items:center;gap:6px;max-width:calc(100% - 110px);padding:7px 9px;border:1px solid rgba(250,204,21,.32);border-radius:999px;background:rgba(0,0,0,.7);color:#facc15;font-size:11px;pointer-events:auto}.rc-feed-music-label span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rc-feed-music-label button{border:0;border-left:1px solid rgba(255,255,255,.2);padding:0 0 0 7px;background:transparent;color:#fff;font-size:10px}
      .rc-status-media-pickers{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      .rc-status-media-pickers .rc-status-photo-button{min-width:0}
      .rc-status-video{object-fit:contain!important;background:#000!important}
      .rc-campus-feed-preview-circle video{width:100%;height:100%;object-fit:cover}
      .rc-feed-fullscreen .rc-bottom-nav{display:flex!important;z-index:2147483646!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}
      .rc-feed-fullscreen .rc-swipe-viewport{padding-bottom:calc(76px + env(safe-area-inset-bottom))!important;box-sizing:border-box!important}
      .rc-feed-fullscreen .rc-tab-panel{padding-bottom:calc(76px + env(safe-area-inset-bottom))!important}
      .rc-status-viewer{touch-action:none!important;overscroll-behavior:contain!important}
      .rc-status-tap-zone{display:none!important;pointer-events:none!important}

      /* Campus Feed classic horizontal row: circular preview, identity and engagement. */
      .rc-campus-feed-list{width:100%!important;max-width:none!important;display:flex!important;flex-direction:column!important;gap:0!important;padding:8px 0 90px!important;background:#000!important}
      .rc-campus-feed-row{width:100%!important;min-height:92px!important;display:flex!important;align-items:center!important;gap:12px!important;padding:10px 14px!important;border:0!important;border-bottom:1px solid rgba(255,255,255,.08)!important;border-radius:0!important;background:transparent!important;color:#fff!important;text-align:left!important;box-shadow:none!important}
      .rc-campus-feed-preview-circle{width:66px!important;height:66px!important;min-width:66px!important;flex:0 0 66px!important;border-radius:50%!important;overflow:hidden!important;display:block!important;position:relative!important;border:1.5px solid #facc15!important;background:#090909!important;padding:0!important;box-sizing:border-box!important}
      .rc-campus-feed-row.is-viewed .rc-campus-feed-preview-circle{border-color:#0F52BA!important;border-width:1.5px!important}.rc-campus-feed-preview-circle img,.rc-campus-feed-preview-circle video{position:absolute!important;inset:0!important;display:block!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;object-position:center!important;border-radius:50%!important;margin:0!important;padding:0!important}.rc-campus-feed-preview-circle .rc-campus-text-preview{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;border-radius:50%!important;margin:0!important}
      .rc-campus-text-preview{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;overflow:hidden;padding:7px;color:#fff;background:#050505;font-size:8px;line-height:1.2;text-align:center;overflow-wrap:anywhere}
      .rc-campus-feed-identity{min-width:0;flex:1;display:flex!important;flex-direction:column!important;gap:4px!important;background:transparent!important;padding:0!important;color:#fff!important}.rc-campus-feed-identity strong{font-size:13px!important;font-weight:750!important;display:flex;align-items:center;gap:4px}.rc-campus-feed-identity small{font-size:11px!important;color:#aeb6c2!important}
      .rc-campus-feed-tick{color:#facc15!important;fill:rgba(250,204,21,.14)!important;flex:none}.rc-campus-feed-stats{display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;gap:8px!important;max-width:128px!important;color:#d1d5db!important;font-size:10px!important}.rc-campus-feed-stats span{display:inline-flex!important;align-items:center!important;gap:3px!important;white-space:nowrap!important}.rc-campus-feed-stats span:nth-child(2) svg{color:#0F52BA!important}.rc-campus-feed-stats span:nth-child(3) svg{color:#facc15!important}
      .rc-campus-feed-row.is-pending{opacity:.65!important}.rc-status-text-only-content{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:54px 30px 110px;background:#000;color:#fff;font-size:clamp(22px,5vw,34px);font-weight:650;line-height:1.45;text-align:center;white-space:pre-wrap;overflow-wrap:anywhere;z-index:0}
      .rc-chat-market-listing-tag{display:flex;gap:10px;align-items:center;min-width:190px;max-width:min(72vw,330px);padding:9px;border-radius:12px;background:rgba(250,204,21,.09);border:1px solid rgba(250,204,21,.42);color:#fff}.rc-chat-market-listing-tag img{width:54px;height:54px;object-fit:cover;border-radius:8px}.rc-chat-market-listing-tag div{display:flex;flex-direction:column;gap:3px;min-width:0}.rc-chat-market-listing-tag small{font-size:9px;letter-spacing:.08em;color:#facc15}.rc-chat-market-listing-tag strong{font-size:13px}.rc-chat-market-listing-tag b{font-size:12px;color:#facc15}.rc-chat-market-listing-tag p{margin:2px 0 0;font-size:12px;white-space:pre-wrap}
      @media(max-width:560px){.rc-campus-feed-row{gap:9px!important;padding:9px 10px!important;min-height:84px!important}.rc-campus-feed-preview-circle{width:60px!important;height:60px!important;min-width:60px!important}.rc-campus-feed-stats{max-width:112px!important;gap:6px!important;font-size:9px!important}}
      /* Navigation is portalled to document.body, so style it without .rc-shell ancestry. */
      .rc-bottom-nav{position:fixed!important;left:50%!important;right:auto!important;bottom:max(8px,env(safe-area-inset-bottom))!important;transform:translateX(-50%)!important;width:calc(100% - 24px)!important;max-width:560px!important;min-width:0!important;height:auto!important;min-height:62px!important;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;align-items:stretch!important;justify-content:stretch!important;box-sizing:border-box!important;margin:0!important;padding:6px 8px!important;z-index:2147483646!important;overflow:visible!important;border:1px solid rgba(255,255,255,.10)!important;border-radius:20px!important;background:rgba(0,0,0,.30)!important;background-image:none!important;-webkit-backdrop-filter:blur(18px)!important;backdrop-filter:blur(18px)!important;box-shadow:0 8px 28px rgba(0,0,0,.18)!important}
      .rc-bottom-nav .rc-bottom-item{width:100%!important;min-width:0!important;max-width:none!important;flex:initial!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;margin:0!important;padding:5px 1px!important;box-sizing:border-box!important;border:0!important;border-radius:12px!important;box-shadow:none!important;background:transparent!important;color:#fff!important}
      .rc-bottom-nav .rc-bottom-item:not(.active),.rc-bottom-nav .rc-bottom-item:not(.active) .rc-bottom-icon,.rc-bottom-nav .rc-bottom-item:not(.active) .rc-bottom-label{color:#fff!important}
      .rc-bottom-nav .rc-bottom-item.active,.rc-bottom-nav .rc-bottom-item.active .rc-bottom-icon,.rc-bottom-nav .rc-bottom-item.active .rc-bottom-label{background:#0F52BA!important;color:#fff!important}
      .rc-bottom-nav .rc-bottom-label{display:block!important;max-width:100%!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;font-size:10px!important}

      /* The brand is visible on the Campus Feed list, but never over an opened feed. */
      .rc-feed-fullscreen .rc-global-app-header { display:flex !important; }
      .rc-status-screen ~ .rc-global-app-header,
      body:has(.rc-status-screen) .rc-global-app-header { display:none !important; }

      /* Open conversations have no global header: remove its reserved 64px viewport offset. */
      .rc-shell.rc-chat-open .rc-swipe-viewport { margin-top:0 !important; height:100dvh !important; max-height:100dvh !important; }
      .rc-shell.rc-chat-open .rc-swipe-stage { height:100% !important; min-height:0 !important; }
      .rc-shell.rc-chat-open .rc-tab-panel:has(.rc-messages-layout.has-chat) { height:100dvh !important; max-height:100dvh !important; }
      .rc-tab-panel:has(.rc-messages-layout.has-chat) { padding-top:0 !important; margin-top:0 !important; }
      .rc-tab-panel:has(.rc-messages-layout.has-chat) > .rc-page-heading { display:none !important; }
      .rc-messages-layout.has-chat { margin-top:0 !important; padding-top:0 !important; height:100% !important; min-height:0 !important; }
      .rc-messages-layout.has-chat .rc-chat-header { grid-row:1 !important; top:0 !important; margin-top:0 !important; }

      /* Chat composer is a solid black floating surface; don't force every chat button black. */
      .rc-messages-layout.has-chat .rc-composer-wrap { background:transparent !important; background-image:none !important; }
      .rc-messages-layout.has-chat .rc-composer { background:#000 !important; background-image:none !important; border:1px solid rgba(255,255,255,.14) !important; border-radius:18px !important; }
      .rc-shell .rc-messages-layout.has-chat button:not(.rc-send-btn):not(.rc-voice-btn) { background:transparent !important; background-image:none !important; box-shadow:none !important; }
      .rc-shell .rc-messages-layout.has-chat .rc-composer-action { background:transparent !important; }
      .rc-feed-add-fab-static{position:fixed!important;left:auto!important;right:16px!important;top:auto!important;bottom:calc(76px + env(safe-area-inset-bottom))!important;z-index:2147483645!important}
      @media(max-width:560px){.rc-campus-feed-preview-circle{width:60px!important;height:60px!important;min-width:60px!important;flex-basis:60px!important}.rc-bottom-nav{min-height:62px!important}}
      /* Shared translucent black treatment for floating feature controls. */
      .rc-features-button,.rc-question-of-day.is-notice,.rc-question-fab,.rc-floating-announcements{
        background:rgba(0,0,0,.30)!important;background-color:rgba(0,0,0,.30)!important;
        color:#fff!important;border:1px solid rgba(255,255,255,.16)!important;
        -webkit-backdrop-filter:blur(18px)!important;backdrop-filter:blur(18px)!important;
        box-shadow:0 8px 24px rgba(0,0,0,.18)!important
      }
      .rc-features-button svg,.rc-question-of-day.is-notice>svg,.rc-question-fab{color:#fff!important}
      .rc-question-of-day .rc-question-icon{background:#facc15!important;color:#090909!important}
      .rc-features-menu{background:rgba(0,0,0,.30)!important;background-color:rgba(0,0,0,.30)!important;
        border:1px solid rgba(255,255,255,.16)!important;-webkit-backdrop-filter:blur(18px)!important;backdrop-filter:blur(18px)!important;
        box-shadow:0 8px 24px rgba(0,0,0,.18)!important}
      .rc-features-menu>button{background:transparent!important;color:#fff!important;border:0!important;border-radius:12px!important}
      .rc-features-menu>button:active{background:rgba(255,255,255,.10)!important}

      /* Message surfaces are translucent; text and media remain fully opaque. */
      .rc-shell .rc-message-row .rc-message-bubble.mine{
        background:rgba(15,82,186,.15)!important;background-color:rgba(15,82,186,.15)!important;
        border:1px solid rgba(15,82,186,.24)!important;color:#f8fbff!important
      }
      .rc-shell .rc-message-row .rc-message-bubble.other{
        background:rgba(148,148,148,.15)!important;background-color:rgba(148,148,148,.15)!important;
        border:1px solid rgba(210,210,210,.16)!important;color:#f5f5f5!important
      }
      .rc-shell .rc-message-row .rc-message-bubble.mine *,
      .rc-shell .rc-message-row .rc-message-bubble.other *{color:inherit}

      /* One consistent translucent black casing for modal/popup content panels. */
      .rc-modal,.rc-match-panel,.rc-question-of-day.is-expanded,.rc-status-viewer,.rc-status-compose,
      .rc-market-create-modal,.rc-market-detail-modal,.rc-market-seller-modal,.rc-install-dialog,
      .rc-emoji-picker,.rc-group-info-modal,.rc-chat-media-viewer,
      [role="dialog"]:not(.rc-question-backdrop):not(.rc-modal-backdrop){
        background:rgba(0,0,0,.30)!important;background-color:rgba(0,0,0,.30)!important;
        -webkit-backdrop-filter:blur(18px)!important;backdrop-filter:blur(18px)!important;
        border-color:rgba(255,255,255,.16)!important;
        box-shadow:0 12px 36px rgba(0,0,0,.20)!important
      }
      .rc-modal-backdrop,.rc-question-backdrop,.rc-market-modal-backdrop,.rc-match-backdrop{
        background:rgba(0,0,0,.30)!important
      }
            /* MR RICH MYSTERY BOX: translucent daily collection panel. */
      .rc-mystery-fab{position:fixed!important;right:16px!important;bottom:calc(150px + env(safe-area-inset-bottom))!important;z-index:2147483644!important;display:flex!important;align-items:center!important;gap:7px!important;padding:10px 13px!important;border-radius:999px!important;background:rgba(0,0,0,.30)!important;color:#fff!important;border:1px solid rgba(255,255,255,.18)!important;backdrop-filter:blur(18px)!important;-webkit-backdrop-filter:blur(18px)!important;font-size:10px!important;font-weight:850!important;letter-spacing:.08em!important}
      .rc-mystery-fab.is-ready{animation:rcMysteryGlow 2.2s ease-in-out infinite}
      .rc-mystery-fab-icon{font-size:18px!important;color:#facc15!important}
      .rc-mystery-backdrop{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:18px;background:rgba(0,0,0,.68);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
      .rc-mystery-panel{position:relative;width:min(100%,440px);max-height:min(88dvh,760px);overflow:auto;padding:30px 22px 22px;border:1px solid rgba(255,255,255,.17);border-radius:26px;background:rgba(0,0,0,.30);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);box-shadow:0 24px 80px rgba(0,0,0,.48);color:#fff;text-align:center}
      .rc-mystery-close{position:absolute;right:13px;top:13px;border:0;background:transparent;color:#fff;padding:7px}
      .rc-mystery-kicker{font-size:9px;letter-spacing:.24em;color:#facc15;font-weight:800;margin:6px 0 12px}
      .rc-mystery-panel h2{font-size:clamp(19px,5vw,25px);line-height:1.2;letter-spacing:.025em;margin:0 auto 10px;max-width:340px}
      .rc-mystery-instruction{font-size:12px;line-height:1.55;color:rgba(255,255,255,.72);margin:0 auto 20px;max-width:330px}
      .rc-mystery-letters{display:flex;justify-content:center;gap:7px;margin:0 auto 24px}
      .rc-mystery-letters>div{width:38px;height:43px;display:grid;place-items:center;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.28);color:rgba(255,255,255,.42);font-weight:900;font-size:18px}
      .rc-mystery-letters>div.collected{color:#facc15;border-color:rgba(250,204,21,.48);background:rgba(250,204,21,.10);box-shadow:0 0 18px rgba(250,204,21,.12)}
      .rc-mystery-box{position:relative;width:170px;height:175px;margin:0 auto 14px;border:0;background:transparent;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer}
      .rc-mystery-box:disabled{opacity:.7;cursor:default}.rc-mystery-box.is-opening{animation:rcMysteryShake .12s linear infinite}
      .rc-mystery-box-glow{position:absolute;width:130px;height:110px;border-radius:50%;background:radial-gradient(ellipse,rgba(15,82,186,.35),transparent 70%);filter:blur(12px)}
      .rc-mystery-box-body{position:relative;z-index:1;font-size:78px;line-height:1.1;filter:drop-shadow(0 8px 20px rgba(0,0,0,.5))}
      .rc-mystery-box-lid{position:absolute;z-index:2;top:32px;width:112px;height:20px;border-radius:8px;background:linear-gradient(110deg,#0F52BA,#0F52BA,#0F52BA);border:1px solid rgba(255,255,255,.28);box-shadow:0 4px 14px rgba(15,82,186,.35);transform-origin:left center}
      .rc-mystery-box.is-opening .rc-mystery-box-lid{animation:rcMysteryLid .52s ease forwards}
      .rc-mystery-box small{position:relative;z-index:3;font-size:9px;letter-spacing:.18em;font-weight:850;color:rgba(255,255,255,.8)}
      .rc-mystery-reveal{margin:8px auto 0;padding:12px 14px;max-width:320px;border-radius:13px;border:1px solid rgba(250,204,21,.25);background:rgba(250,204,21,.08);color:#facc15;font-size:14px;font-weight:800}
      .rc-mystery-footnote{font-size:10px;color:rgba(255,255,255,.48);margin:16px 0 0}
      @keyframes rcMysteryGlow{0%,100%{box-shadow:0 0 0 rgba(250,204,21,0);border-color:rgba(255,255,255,.18)}50%{box-shadow:0 0 22px rgba(250,204,21,.34);border-color:rgba(250,204,21,.62)}}
      @keyframes rcMysteryShake{0%,100%{transform:translateX(0) rotate(0)}25%{transform:translateX(-3px) rotate(-2deg)}75%{transform:translateX(3px) rotate(2deg)}}
      @keyframes rcMysteryLid{to{transform:translate(-5px,-20px) rotate(-24deg)}}
      @media(max-width:420px){.rc-mystery-letters{gap:5px}.rc-mystery-letters>div{width:34px;height:40px}}
      /* MR RICH CONNECT update: feed composer, owner controls and profile metadata */
      .rc-mystery-fab{display:flex}
      .rc-feed-type-picker{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:18px;background:rgba(0,0,0,.10);border:1px solid rgba(255,255,255,.10);border-radius:18px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
      .rc-feed-type-picker h2{grid-column:1/-1;margin:2px 0 8px;color:#fff;font-size:19px}
      .rc-feed-type-picker>button{min-height:145px;border:1px solid rgba(255,255,255,.13);border-radius:15px;background:rgba(0,0,0,.10);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:15px}
      .rc-feed-type-picker>button>span{display:flex;align-items:center;gap:5px;color:#0F52BA}
      .rc-feed-type-picker>button strong{font-size:14px}.rc-feed-type-picker>button small{font-size:11px;color:#b8c0d0;text-align:center}
      .rc-feed-compose-mode-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}.rc-feed-compose-mode-head>span{font-size:10px;letter-spacing:1.5px;color:#aab5c8;font-weight:800}
      .rc-feed-live-preview,.rc-feed-preview-empty{position:relative;width:100%;min-height:190px;max-height:360px;border:1px solid rgba(255,255,255,.13);border-radius:16px;overflow:hidden;background:rgba(0,0,0,.10);display:grid;place-items:center;margin:12px 0}
      .rc-feed-live-preview img,.rc-feed-live-preview video{width:100%;max-height:360px;object-fit:contain;background:#05070b}.rc-feed-live-preview>span,.rc-feed-text-live-preview>span{position:absolute;top:10px;left:10px;padding:5px 8px;border-radius:7px;background:rgba(0,0,0,.48);font-size:9px;letter-spacing:1px;font-weight:800;color:#fff}
      .rc-feed-preview-empty{gap:9px;color:#b8c0d0;display:flex;flex-direction:column;font-size:12px;text-align:center;padding:24px}
      .rc-feed-text-live-preview{position:relative;min-height:190px;border:1px solid rgba(255,255,255,.12);border-radius:16px;margin:12px 0;padding:42px 18px 18px;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;overflow-wrap:anywhere;white-space:pre-wrap}
      .rc-feed-text-live-preview p{margin:0;font-size:18px;line-height:1.5;font-weight:650}
      .rc-feed-compose-extras{display:flex;flex-direction:column;gap:10px;margin:12px 0}.rc-feed-compose-extras .rc-feed-music-picker{margin:0}
      .rc-status-compose-page{background:rgba(0,0,0,.10)!important;border:1px solid rgba(255,255,255,.10)!important;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
      .rc-feed-delete-own{color:#fff!important;background:rgba(10,12,18,.58)!important;border:1px solid rgba(255,255,255,.22)!important;border-radius:12px!important;padding:8px 9px!important;display:flex!important;flex-direction:column;align-items:center;gap:3px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
      .rc-feed-delete-own small{font-size:9px;color:#fff}
      .rc-profile-page .rc-holo-tags{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:4px 0!important;align-items:flex-end!important;text-align:right!important;justify-content:center!important}
      .rc-profile-page .rc-holo-tag{background:transparent!important;border:0!important;box-shadow:none!important;justify-content:flex-end!important;text-align:right!important;padding:5px 0!important;min-height:0!important}
      .rc-profile-page .rc-holo-tag-icon{display:none!important}.rc-profile-page .rc-holo-tag-copy{align-items:flex-end!important;text-align:right!important}.rc-profile-page .rc-holo-tag-copy small{font-size:8px!important;letter-spacing:.8px!important}.rc-profile-page .rc-holo-tag-copy strong{font-size:12px!important;line-height:1.25!important}
      @media(max-width:560px){.rc-feed-type-picker{padding:12px;gap:8px}.rc-feed-type-picker>button{min-height:128px;padding:10px}.rc-feed-live-preview,.rc-feed-preview-empty,.rc-feed-text-live-preview{min-height:160px}.rc-profile-page .rc-holo-tags{padding:3px 0!important}.rc-profile-page .rc-holo-tag-copy strong{font-size:10px!important}}

      `
    }

      






</style>
  </main>
);
}
