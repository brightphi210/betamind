'use client'

import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiAwardLine,
  RiBookOpenLine,
  RiBriefcase4Fill,
  RiCalendarEventLine,
  RiCheckLine,
  RiMapPinLine,
  RiNotification3Line,
  RiTeamLine,
  RiTicketLine,
  RiUserStarLine,
  RiVerifiedBadgeFill,
  RiVideoChatLine,
} from 'react-icons/ri';
import { Glow, LIME, Reveal, Section } from './components/UI';
import { WAITLIST_HREF } from './components/Waitlist';
// ORIGINAL LINK (uncomment after the waitlist):
// import { GET_STARTED_URL } from './lib/links';

/** Highlighted words: brighter, not bold */
const B = ({ children }: { children: ReactNode }) => <span className="text-white">{children}</span>;

/** Swap this for your own community photo, e.g. '/assets/community.png' */
const COMMUNITY_BG = 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1800&q=80';

/* ----------------------------------------------------------------
   Surfaces & texture
---------------------------------------------------------------- */

/** Page surfaces: warm near-blacks, a touch lighter than the pure-black hero */
const SURFACE = '#0d0f0b';
const SURFACE_RAISED = '#121510';

/** One grain strength for the whole page, so every section matches the hero */
const GRAIN = 0.1;

/** Fine "black sand" grain: an SVG noise tile, so there is no image file to download */
const SAND = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.86 0 0 0 0 0.87 0 0 0 0 0.8 4.2 0 0 0 -1.9'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;

/** Sand overlay, identical to the hero's */
const Grain = ({ opacity = GRAIN }: { opacity?: number }) => (
  <div aria-hidden className="pointer-events-none absolute inset-0 z-20" style={{ backgroundImage: SAND, opacity }} />
);

/** Hairline that fades out at both ends */
const Hairline = ({ className = '' }: { className?: string }) => (
  <div aria-hidden className={`pointer-events-none absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-white/[0.09] to-transparent ${className}`} />
);

/**
 * A full-width band. `raised` lifts it one step for rhythm between sections,
 * `grain` adds the hero's sand texture (used on every other section)
 */
const Band = ({ children, raised, grain, glow }: { children: ReactNode; raised?: boolean; grain?: boolean; glow?: 'left' | 'right' | 'center' }) => (
  <div className="relative" style={{ background: raised ? SURFACE_RAISED : SURFACE }}>
    {grain && <Grain />}
    {raised && <Hairline className="top-0" />}
    {glow && (
      <div
        aria-hidden
        className={`pointer-events-none absolute top-1/3 h-[420px] w-[520px] rounded-full bg-[#C8F34D]/[0.045] blur-[140px] ${glow === 'left' ? '-left-40' : glow === 'right' ? '-right-40' : 'left-1/2 -translate-x-1/2'
          }`}
      />
    )}
    <div className="relative">{children}</div>
    {raised && <Hairline className="bottom-0" />}
  </div>
);

/* ----------------------------------------------------------------
   Data (dummy where marked)
---------------------------------------------------------------- */

const opportunityCards = [
  { tag: 'Experiences', title: 'Discover events worth attending.', href: '#events', img: '/assets/hero3.webp', big: true },
  { tag: 'People', title: "Learn from those who've been there.", href: '#mentors', img: '/assets/hero2.webp', big: false },
  { tag: 'Knowledge', title: 'Find resources worth keeping.', href: '#digital-products', img: '/assets/hero6.webp', big: false },
];

type EventArtKind = 'summit' | 'brand' | 'network' | 'design' | 'momentum' | 'growth' | 'product' | 'film';

type EventItem = {
  cat: string; title: string; host: string; day: string; month: string; when: string; place: string;
  online?: boolean; price: string; about: string; art: EventArtKind;
  /** Optional real cover photo, e.g. '/assets/events/summit.webp'. Falls back to the animated art */
  image?: string;
};

// DUMMY events
const eventList: EventItem[] = [
  {
    cat: 'Creative', title: 'The Creative Economy Summit', host: 'Amara Nwosu', day: '05', month: 'Dec', when: 'Sat, 5 Dec · 10:00 AM', place: 'Lagos', price: '₦15,000', art: 'summit',
    about: 'A day of talks and conversations on building a living from creative work.',
  },
  {
    cat: 'Career', title: 'Building Your Personal Brand', host: 'Ngozi Eze', day: '10', month: 'Dec', when: 'Thu, 10 Dec · 6:00 PM', place: 'Online', online: true, price: 'Free', art: 'brand',
    about: 'Learn how to describe your work clearly and get noticed for the right things.',
  },
  {
    cat: 'Business', title: 'Founders & Innovators Meetup', host: 'Kelechi Okafor', day: '12', month: 'Dec', when: 'Sat, 12 Dec · 2:00 PM', place: 'Abuja', price: '₦5,000', art: 'network',
    about: 'Meet people who are building, swap lessons and find your next collaborator.',
  },
  {
    cat: 'Technology', title: 'Design Systems Masterclass', host: 'Tobi Adebayo', day: '16', month: 'Dec', when: 'Wed, 16 Dec · 5:00 PM', place: 'Online', online: true, price: '₦10,000', art: 'design',
    about: 'Build components, tokens and habits that keep a product consistent.',
  },
  {
    cat: 'Personal Growth', title: 'Mindset & Momentum Workshop', host: 'Amara Nwosu', day: '19', month: 'Dec', when: 'Sat, 19 Dec · 11:00 AM', place: 'Lagos', price: '₦7,500', art: 'momentum',
    about: 'Set clear goals and leave with a simple plan you can actually keep.',
  },
  {
    cat: 'Business', title: 'Small Business Growth Clinic', host: 'Ngozi Eze', day: '14', month: 'Jan', when: 'Thu, 14 Jan · 4:00 PM', place: 'Port Harcourt', price: '₦8,000', art: 'growth',
    about: 'Bring your numbers and questions, and work on what will move your business.',
  },
  {
    cat: 'Technology', title: 'Intro to Product Management', host: 'Tobi Adebayo', day: '23', month: 'Jan', when: 'Sat, 23 Jan · 12:00 PM', place: 'Online', online: true, price: 'Free', art: 'product',
    about: 'See how product teams decide what to build, from first idea to release.',
  },
  {
    cat: 'Creative', title: 'Storytelling for Filmmakers', host: 'Kelechi Okafor', day: '06', month: 'Feb', when: 'Sat, 6 Feb · 1:00 PM', place: 'Enugu', price: '₦12,000', art: 'film',
    about: 'Shape characters, scenes and structure into a story people stay with.',
  },
];

const eventCategories = ['All Events', 'Business', 'Technology', 'Creative', 'Career', 'Personal Growth'];

type AvatarLook = {
  bg: string; orb: string; skin: string; hair: string; shirt: string;
  style: 'bun' | 'fade' | 'flat' | 'puffs';
  glasses?: boolean; beard?: boolean; earrings?: boolean;
};

type Mentor = { name: string; role: string; years: string; bio: string; tags: string[]; look: AvatarLook };

// DUMMY mentors
const mentors: Mentor[] = [
  {
    name: 'Amara Nwosu', role: 'Brand Strategist', years: '6+ yrs',
    bio: 'Helps founders and creatives build brands with substance, from positioning and voice to the visual systems that carry them.',
    tags: ['Branding', 'Business'],
    look: { bg: '#C8F34D', orb: '#eaffb0', skin: '#8d5534', hair: '#17110e', shirt: '#1d2b22', style: 'bun', earrings: true },
  },
  {
    name: 'Tobi Adebayo', role: 'Product Designer', years: '5+ yrs',
    bio: 'Designs digital products people actually enjoy using, and coaches newer designers on craft, process and career growth.',
    tags: ['Design', 'Tech'],
    look: { bg: '#8fb8ff', orb: '#cfe0ff', skin: '#6f4028', hair: '#120d0b', shirt: '#f4f1e8', style: 'fade', glasses: true },
  },
  {
    name: 'Kelechi Okafor', role: 'Creative Producer', years: '8+ yrs',
    bio: 'Produces film and branded stories, and mentors people who want to turn ideas into finished work.',
    tags: ['Film', 'Creative'],
    look: { bg: '#ffb08a', orb: '#ffd9c6', skin: '#7a482d', hair: '#15100d', shirt: '#27304a', style: 'flat', beard: true },
  },
  {
    name: 'Ngozi Eze', role: 'Growth Marketer', years: '4+ yrs',
    bio: 'Builds marketing that grows steadily, and helps small teams choose the channels and habits worth their time.',
    tags: ['Marketing', 'Growth'],
    look: { bg: '#c9b5ff', orb: '#e7ddff', skin: '#9a603d', hair: '#1a120f', shirt: '#4a2340', style: 'puffs', earrings: true },
  },
];

const books = [
  { type: 'E-BOOK', title: 'The Quiet Advantage', sub: 'A field guide to building a brand with substance.', bg: '#132019', fg: '#EDEBDD' },
  { type: 'WORKBOOK', title: 'Make the Move', sub: 'A practical career clarity workbook.', bg: '#26130D', fg: '#F2A489' },
  { type: 'PLAYBOOK', title: 'Ideas Into Action', sub: "A product builder's practical manual.", bg: '#12142A', fg: '#C9CEFF' },
  { type: 'GUIDE', title: 'Creative Practice', sub: 'Make better work, more consistently.', bg: '#1B200C', fg: '#DAE3A5' },
  { type: 'E-BOOK', title: 'Price It Right', sub: 'A simple guide to charging for your work.', bg: '#2A1030', fg: '#F0C2FF' },
  { type: 'TEMPLATE', title: 'Launch Plan', sub: 'Plan a release from first draft to launch day.', bg: '#0B252B', fg: '#A9E8F0' },
  { type: 'WORKBOOK', title: 'Speak With Ease', sub: 'Exercises for clearer, calmer presentations.', bg: '#2E230A', fg: '#FFE3A1' },
  { type: 'GUIDE', title: 'The First Client', sub: 'Find, pitch and keep your earliest customers.', bg: '#2A1111', fg: '#FFB9AE' },
];

const testimonials: { q: ReactNode; name: string; role: string }[] = [
  {
    q: <>Betamind made learning feel less like searching and more like <B>finding the right room at the right time</B>.</>,
    name: 'Zainab Bello', role: 'Aspiring Product Designer',
  },
  {
    q: <>I came looking for direction and found people whose experience helped me <B>make my next move with confidence</B>.</>,
    name: 'Daniel Mensah', role: 'Creative Entrepreneur',
  },
  {
    q: <>Sharing what I know became a <B>meaningful way to connect</B> with curious people who were ready to grow.</>,
    name: 'Chiamaka Eze', role: 'Brand Strategist',
  },
];

const mentorshipCards: { n: string; t: string; d: ReactNode; tags: string[] }[] = [
  {
    n: '01 · One-on-one',
    t: 'Your questions. Their experience.',
    d: <>A conversation <B>focused on your growth</B>.</>,
    tags: ['Accessible rates', 'Personalized guidance', 'Experienced professionals', 'Flexible booking'],
  },
  {
    n: '02 · Group mentorship',
    t: 'Learn better, together.',
    d: <>Learn alongside others, <B>exchange perspectives</B> and benefit from the <B>experience of a mentor</B>.</>,
    tags: ['Expert-led sessions', 'Shared learning', 'Multiple participants', 'Accessible pricing'],
  },
];

// Tokens that sit on the dashed orbit around the headline (positions match the SVG paths)
const orbitTokens = [
  { icon: RiUserStarLine, x: '6.7%', y: '26%', delay: '0s' },
  { icon: RiBookOpenLine, x: '3.3%', y: '50%', delay: '1.4s' },
  { icon: RiTicketLine, x: '10.8%', y: '70%', delay: '2.6s' },
  { icon: RiVideoChatLine, x: '93.3%', y: '26%', delay: '0.7s' },
  { icon: RiTeamLine, x: '96.7%', y: '50%', delay: '2s' },
  { icon: RiNotification3Line, x: '89.2%', y: '70%', delay: '3.1s' },
];

const offerings = [
  { icon: RiUserStarLine, label: 'One-on-one mentorship' },
  { icon: RiTeamLine, label: 'Group mentorship' },
  { icon: RiBookOpenLine, label: 'Digital products' },
  { icon: RiTicketLine, label: 'Event ticketing' },
  { icon: RiNotification3Line, label: 'Event reminders' },
  { icon: RiVideoChatLine, label: 'Live conferencing' },
];

const organizerFeatures = [
  { icon: RiTicketLine, title: 'Tickets and registrations', text: <>Create <B>free or paid events</B>, <B>sell tickets</B>, manage registrations and <B>track attendees</B>.</> },
  { icon: RiNotification3Line, title: 'Automated reminders', text: <><B>Automated event reminders</B> keep your attendees informed.</> },
  { icon: RiVideoChatLine, title: 'Live conferencing', text: <>Online events can run on <B>premium live conferencing</B> without short meeting limits.</> },
];

/* ----------------------------------------------------------------
   Shared pieces
---------------------------------------------------------------- */

const panel =
  'relative overflow-hidden rounded-3xl border border-white/[0.07] bg-gradient-to-b from-white/[0.035] to-white/[0.008] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]';

const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-[#C8F34D]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0f0b]';

/** Soft lime gradient for headline accents */
const Lime = ({ children }: { children: ReactNode }) => (
  <span className="bg-gradient-to-r from-[#C8F34D] via-[#e4ffa0] to-[#8fd6a3] bg-clip-text text-transparent">{children}</span>
);

const Tag = ({ children }: { children: ReactNode }) => (
  <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 text-[11px] font-normal uppercase tracking-[0.18em] text-white/55">
    <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: LIME }} />
    {children}
  </p>
);

const Title = ({ children }: { children: ReactNode }) => (
  <h2 className="text-balance text-4xl font-light leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl">{children}</h2>
);

/** Section heading. Only the title animates in on scroll */
const Head = ({ tag, title, children }: { tag: string; title: ReactNode; children?: ReactNode }) => (
  <div className="mx-auto max-w-2xl text-center">
    <Tag>{tag}</Tag>
    <Reveal><Title>{title}</Title></Reveal>
    {children && <div className="mt-5 space-y-3 text-pretty text-[15px] leading-relaxed text-white/55 sm:text-base">{children}</div>}
  </div>
);

/** Button-styled link. Any link to "#waitlist" opens the waitlist */
const Btn = ({ href, children, outline }: { href: string; children: ReactNode; outline?: boolean }) => (
  <a
    href={href}
    className={`group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-normal transition-all duration-300 active:scale-[0.98] ${focusRing} ${outline
      ? 'border border-white/15 bg-white/[0.03] text-white backdrop-blur hover:border-white/35 hover:bg-white/[0.07]'
      : 'bg-[#C8F34D] text-black hover:bg-[#d8ff6b] hover:shadow-[0_0_32px_-10px_#C8F34D]'
      }`}
  >
    {children}
    <RiArrowRightUpLine className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
  </a>
);

const IconBox = ({ icon: Icon }: { icon: typeof RiTicketLine }) => (
  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C8F34D]/15 bg-[#C8F34D]/[0.07] text-lg text-[#C8F34D]">
    <Icon />
  </span>
);

const ArrowBtn = ({ dir, label, onClick }: { dir: 1 | -1; label: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className={`flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/80 transition-all hover:border-white/30 hover:bg-white/[0.08] hover:text-white active:scale-95 ${focusRing}`}
  >
    {dir === -1 ? <RiArrowLeftLine className="text-lg" /> : <RiArrowRightLine className="text-lg" />}
  </button>
);

/** Carousel behaviour shared by events and digital products. `resetKey` restarts the timer */
const useCarousel = (resetKey = '') => {
  const scroller = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  /** Move by one card, or by a full page. Loops at both ends */
  const scrollCards = (dir: 1 | -1, by: 'card' | 'page' = 'page') => {
    const el = scroller.current;
    if (!el) return;
    const end = el.scrollWidth - el.clientWidth;
    if (dir === 1 && el.scrollLeft >= end - 8) return el.scrollTo({ left: 0, behavior: 'smooth' });
    if (dir === -1 && el.scrollLeft <= 8) return el.scrollTo({ left: end, behavior: 'smooth' });
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const card = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? el.clientWidth;
    el.scrollBy({ left: dir * ((by === 'card' ? card : el.clientWidth) + gap), behavior: 'smooth' });
  };

  // Auto-play. Pauses on hover, touch and keyboard focus, and is off for reduced motion
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => scrollCards(1, 'card'), 3200);
    return () => window.clearInterval(id);
    // scrollCards only reads the ref, so it is safe to leave out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, resetKey]);

  const pauseProps = {
    onPointerEnter: (e: PointerEvent) => e.pointerType === 'mouse' && setPaused(true),
    onPointerLeave: (e: PointerEvent) => e.pointerType === 'mouse' && setPaused(false),
    onTouchStart: () => setPaused(true),
    onTouchEnd: () => setPaused(false),
    onTouchCancel: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };

  return { scroller, scrollCards, pauseProps };
};

/* ----------------------------------------------------------------
   Events section: event card carousel with animated covers
---------------------------------------------------------------- */

/** Delay helper, so shapes inside one cover don't move in step */
const wait = (seconds: number): CSSProperties => ({ animationDelay: `${seconds}s` });

type FigureProps = {
  x: number; y: number; s?: number;
  skin: string; hair: string; shirt: string;
  style?: 'short' | 'bun' | 'puffs' | 'flat';
  glasses?: boolean; beard?: boolean; earrings?: boolean; wave?: boolean;
  delay?: number;
};

/**
 * A small animated person for the event covers, drawn like the mentor avatars:
 * it bobs, blinks and can wave. (x, y) is the centre of the head
 */
const Figure = ({ x, y, s = 1, skin, hair, shirt, style = 'short', glasses, beard, earrings, wave, delay = 0 }: FigureProps) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="bm-ev-fig" style={wait(delay)}>
      <path d="M-24 46c1-17 11-24 24-24s23 7 24 24z" fill={shirt} />
      {wave && (
        <g className="bm-ev-wave" style={{ transformOrigin: '20px 32px', ...wait(delay) }}>
          <path d="M20 32L31 14" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
          <circle cx="32" cy="11.5" r="4" fill={skin} />
        </g>
      )}
      <rect x="-4.5" y="12" width="9" height="12" rx="3" fill={skin} />
      {style === 'bun' && <circle cx="0" cy="-17" r="7" fill={hair} />}
      {style === 'puffs' && <><circle cx="-14" cy="-9" r="8" fill={hair} /><circle cx="14" cy="-9" r="8" fill={hair} /></>}
      <circle cx="-15" cy="2" r="3" fill={skin} />
      <circle cx="15" cy="2" r="3" fill={skin} />
      <circle cx="0" cy="0" r="15" fill={skin} />
      {beard && <path d="M-14 3c1 11 6 15 14 15s13-4 14-15c-3 5-6 4-14 4s-11 1-14-4z" fill={hair} />}
      {style === 'flat'
        ? <path d="M-15 -3V-8q0-9 9-9h12q9 0 9 9v5q-2-7-5-7h-20q-3 0-5 7z" fill={hair} />
        : <path d="M-15.5 -2C-17 -13 -9 -18 0 -18S17 -13 15.5 -2C12 -8 8 -11 0 -11S-12 -8 -15.5 -2z" fill={hair} />}
      <g className="bm-ev-blink" style={wait(delay)} fill="#140d0a">
        <circle cx="-5.5" cy="-1" r="1.8" />
        <circle cx="5.5" cy="-1" r="1.8" />
      </g>
      <path d="M-5 6q5 4.5 10 0" fill="none" stroke={beard ? '#fff' : '#2a140d'} strokeWidth="1.6" strokeLinecap="round" />
      {glasses && (
        <g fill="none" stroke="#0d0d0d" strokeWidth="1.3">
          <circle cx="-5.5" cy="-1" r="4.8" />
          <circle cx="5.5" cy="-1" r="4.8" />
          <path d="M-0.7 -1h1.4" />
        </g>
      )}
      {earrings && <g fill="#ffd35c"><circle cx="-15" cy="8" r="1.8" /><circle cx="15" cy="8" r="1.8" /></g>}
    </g>
  </g>
);

/** Animated cover illustrations (inline SVG, so there are no image files to download) */
const eventArt: Record<EventArtKind, { bg: string; scene: ReactNode }> = {
  // speaker on stage, slides behind, crowd in front, sweeping spotlights
  summit: {
    bg: '#1a1233',
    scene: (
      <>
        <path className="bm-ev-sweep" style={{ transformOrigin: '70px 0px' }} d="M70 0L20 170H140Z" fill="#c9b5ff" opacity="0.22" />
        <path className="bm-ev-sweep" style={{ transformOrigin: '250px 0px', ...wait(-2.5) }} d="M250 0L180 170H300Z" fill="#C8F34D" opacity="0.18" />
        <rect x="116" y="46" width="132" height="70" rx="8" fill="#2b1f52" stroke="#c9b5ff" strokeOpacity="0.5" />
        {[26, 38, 30, 40, 22].map((h, i) => <rect key={i} className="bm-ev-bar" style={wait(i * -0.3)} x={138 + i * 18} y={104 - h} width="9" height={h} rx="4.5" fill="#C8F34D" />)}
        <rect x="38" y="116" width="48" height="36" rx="4" fill="#43317a" />
        <Figure x={62} y={80} s={0.8} skin="#8d5534" hair="#17110e" shirt="#C8F34D" style="bun" earrings wave />
        <rect y="150" width="320" height="50" fill="#0e0a1d" />
        {[20, 62, 104, 146, 188, 230, 272, 308].map((x, i) => (
          <g key={x} className="bm-ev-bob" style={wait(i * -0.4)}>
            <circle cx={x} cy="160" r="11" fill="#43317a" />
            <path d={`M${x - 20} 202q2-28 20-28t20 28z`} fill="#43317a" />
          </g>
        ))}
      </>
    ),
  },
  // a personal brand: one person at the centre of a signal, with profile chips around
  brand: {
    bg: '#0f2a22',
    scene: (
      <>
        {[0, 1, 2].map((i) => <circle key={i} className="bm-ev-pulse" style={wait(i * -1)} cx="160" cy="100" r="82" fill="none" stroke="#C8F34D" strokeWidth="2" />)}
        <circle cx="160" cy="100" r="48" fill="#C8F34D" />
        <Figure x={160} y={88} s={1.1} skin="#8d5534" hair="#17110e" shirt="#0f2a22" style="bun" earrings />
        <g className="bm-ev-float"><rect x="36" y="48" width="62" height="26" rx="13" fill="#f4f1e8" /><circle cx="50" cy="61" r="6" fill="#ff8a5b" /><rect x="62" y="58" width="26" height="6" rx="3" fill="#0f2a22" opacity="0.5" /></g>
        <g className="bm-ev-float" style={wait(-2)}><rect x="224" y="126" width="62" height="26" rx="13" fill="#f4f1e8" /><circle cx="238" cy="139" r="6" fill="#4a9fe8" /><rect x="250" y="136" width="26" height="6" rx="3" fill="#0f2a22" opacity="0.5" /></g>
      </>
    ),
  },
  // four people connecting through a spark
  network: {
    bg: '#33170d',
    scene: (
      <>
        {/* scaled down so the art stays clear of the date badge */}
        <g transform="translate(24 28) scale(0.85)">
          <g className="bm-ev-flow" fill="none" stroke="#ffb08a" strokeWidth="2" strokeDasharray="5 7">
            <path d="M160 100L72 54M160 100L250 48M160 100L66 150M160 100L252 148M72 54L250 48M66 150L252 148" />
          </g>
          <circle className="bm-ev-pulse" cx="160" cy="100" r="54" fill="none" stroke="#ffb08a" strokeWidth="2" />
          <circle cx="160" cy="100" r="28" fill="#f4f1e8" />
          <path d="M164 82l-16 22h11l-4 15 17-23h-11z" fill="#ff7a45" />
          <g className="bm-ev-float"><Figure x={72} y={54} s={0.55} skin="#8d5534" hair="#17110e" shirt="#ffd35c" style="bun" earrings delay={0} /></g>
          <g className="bm-ev-float" style={wait(-1.1)}><Figure x={250} y={48} s={0.55} skin="#6f4028" hair="#120d0b" shirt="#C8F34D" style="flat" beard delay={-0.8} /></g>
          <g className="bm-ev-float" style={wait(-2.2)}><Figure x={66} y={150} s={0.55} skin="#9a603d" hair="#1a120f" shirt="#c9b5ff" style="puffs" earrings delay={-1.6} /></g>
          <g className="bm-ev-float" style={wait(-3.3)}><Figure x={252} y={148} s={0.55} skin="#7a482d" hair="#15100d" shirt="#8fb8ff" glasses delay={-2.4} /></g>
        </g>
      </>
    ),
  },
  // design canvas with a moving cursor and a designer beside it
  design: {
    bg: '#10183a',
    scene: (
      <>
        {/* scaled down so the art stays clear of the date badge */}
        <g transform="translate(24 28) scale(0.85)">
          <rect x="44" y="34" width="216" height="134" rx="12" fill="#1b2657" />
          {[0, 1, 2].map((i) => <circle key={i} cx={60 + i * 12} cy="48" r="3.5" fill={['#ff7a6b', '#ffd35c', '#C8F34D'][i]} />)}
          <rect className="bm-ev-spin" x="68" y="74" width="44" height="44" rx="10" fill="#8fb8ff" />
          <circle className="bm-ev-float" cx="153" cy="96" r="24" fill="#C8F34D" />
          <path className="bm-ev-spin" style={wait(-3)} d="M214 70l26 46h-52z" fill="#ff9ec4" />
          <rect x="68" y="136" width="94" height="8" rx="4" fill="#f4f1e8" opacity="0.7" />
          <rect x="68" y="150" width="60" height="8" rx="4" fill="#f4f1e8" opacity="0.3" />
          <g className="bm-ev-cursor"><path d="M182 118l30 12-13 4-5 13z" fill="#fff" stroke="#10183a" strokeWidth="2" /></g>
          <Figure x={286} y={128} s={0.6} skin="#6f4028" hair="#120d0b" shirt="#f4f1e8" glasses wave delay={-0.5} />
        </g>
      </>
    ),
  },
  // rocket lifting off while two people cheer
  momentum: {
    bg: '#2b0f2e',
    scene: (
      <>
        <circle className="bm-ev-pulse" cx="160" cy="200" r="130" fill="none" stroke="#ff9ec4" strokeWidth="3" />
        <circle cx="160" cy="214" r="78" fill="#ff8a5b" />
        {([[48, 50], [92, 108], [236, 42], [276, 112], [206, 88], [112, 36]] as const).map(([x, y], i) => <circle key={x} className="bm-ev-twinkle" style={wait(i * -0.5)} cx={x} cy={y} r="3" fill="#fff" />)}
        <g className="bm-ev-rise">
          <path className="bm-ev-flame" d="M150 122q10 38 20 0z" fill="#ffd35c" />
          <path d="M143 104l-16 24 18-4zM177 104l16 24-18-4z" fill="#C8F34D" />
          <path d="M160 40c24 22 24 56 15 84h-30c-9-28-9-62 15-84z" fill="#f4f1e8" />
          <circle cx="160" cy="80" r="10" fill="#4a9fe8" stroke="#2b0f2e" strokeWidth="3" />
        </g>
        <Figure x={98} y={152} s={0.55} skin="#9a603d" hair="#1a120f" shirt="#2b0f2e" style="puffs" earrings wave delay={-0.4} />
        <Figure x={222} y={152} s={0.55} skin="#7a482d" hair="#15100d" shirt="#2b0f2e" style="flat" beard wave delay={-1.2} />
      </>
    ),
  },
  // growing chart with the owner next to it
  growth: {
    bg: '#1c260b',
    scene: (
      <>
        {/* scaled down so the art stays clear of the date badge */}
        <g transform="translate(16 36) scale(0.84)">
          {[60, 100, 140].map((y) => <path key={y} d={`M36 ${y}H284`} stroke="#fff" strokeOpacity="0.07" />)}
          {[34, 52, 46, 78, 104].map((h, i) => <rect key={h} className="bm-ev-bar" style={wait(i * -0.45)} x={48 + i * 40} y={170 - h} width="26" height={h} rx="7" fill={i === 4 ? '#C8F34D' : '#5b7a22'} />)}
          <path className="bm-ev-flow" d="M44 128L106 98L150 108L226 42" fill="none" stroke="#f4f1e8" strokeWidth="3" strokeDasharray="8 6" strokeLinecap="round" />
          <g className="bm-ev-float"><circle cx="226" cy="42" r="14" fill="#ffd35c" /><path d="M220 46l12-9m-9-1h9v9" fill="none" stroke="#1c260b" strokeWidth="2.5" strokeLinecap="round" /></g>
          <Figure x={300} y={116} s={0.7} skin="#9a603d" hair="#1a120f" shirt="#C8F34D" style="puffs" earrings wave delay={-0.7} />
        </g>
      </>
    ),
  },
  // product board with moving cards and a product manager
  product: {
    bg: '#0b252b',
    scene: (
      <>
        {/* scaled down so the art stays clear of the date badge */}
        <g transform="translate(18 28) scale(0.85)">
          {[0, 1, 2].map((col) => (
            <g key={col}>
              <rect x={30 + col * 78} y="44" width="72" height="132" rx="10" fill="#123942" />
              <rect x={40 + col * 78} y="54" width="34" height="6" rx="3" fill={['#ff8a5b', '#ffd35c', '#C8F34D'][col]} />
              {[0, 1].map((row) => (
                <g key={row} className="bm-ev-float" style={wait(col * -1.3 + row * -0.6)}>
                  <rect x={38 + col * 78} y={72 + row * 48} width="56" height="38" rx="7" fill="#f4f1e8" />
                  <rect x={45 + col * 78} y={81 + row * 48} width="38" height="5" rx="2.5" fill="#0b252b" opacity="0.65" />
                  <rect x={45 + col * 78} y={92 + row * 48} width="24" height="5" rx="2.5" fill="#0b252b" opacity="0.3" />
                </g>
              ))}
            </g>
          ))}
          <Figure x={306} y={110} s={0.7} skin="#6f4028" hair="#120d0b" shirt="#ffd35c" glasses wave delay={-0.9} />
        </g>
      </>
    ),
  },
  // clapperboard, film strip and two filmmakers
  film: {
    bg: '#2a1111',
    scene: (
      <>
        <path className="bm-ev-sweep" style={{ transformOrigin: '320px 30px' }} d="M320 30L0 70V170Z" fill="#ffd35c" opacity="0.12" />
        <rect x="102" y="92" width="116" height="74" rx="8" fill="#f4f1e8" />
        <rect x="116" y="112" width="88" height="6" rx="3" fill="#2a1111" opacity="0.6" />
        <rect x="116" y="128" width="58" height="6" rx="3" fill="#2a1111" opacity="0.3" />
        <circle className="bm-ev-twinkle" cx="195" cy="148" r="6" fill="#ff5a4e" />
        <g className="bm-ev-clap" style={{ transformOrigin: '104px 88px' }}>
          <rect x="102" y="70" width="116" height="20" rx="5" fill="#111" />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${112 + i * 28} 70h13l-10 20h-13z`} fill="#f4f1e8" />)}
        </g>
        <Figure x={54} y={110} s={0.78} skin="#7a482d" hair="#15100d" shirt="#27304a" style="flat" beard wave delay={-0.3} />
        <Figure x={268} y={118} s={0.7} skin="#9a603d" hair="#1a120f" shirt="#ff8a5b" style="puffs" earrings delay={-1.4} />
        <rect y="180" width="320" height="20" fill="#120707" />
        <path className="bm-ev-flow" d="M0 190H320" stroke="#f4f1e8" strokeOpacity="0.6" strokeWidth="9" strokeDasharray="12 9" />
      </>
    ),
  },
};

const EventArt = ({ kind }: { kind: EventArtKind }) => (
  <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 h-full w-full">
    <rect width="320" height="200" fill={eventArt[kind].bg} />
    {eventArt[kind].scene}
  </svg>
);

/** Real image when provided (and it loads), otherwise the animated illustration */
const EventCover = ({ e }: { e: EventItem }) => {
  const [failed, setFailed] = useState(false);
  return (
    <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
      {e.image && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={e.image}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <EventArt kind={e.art} />
      )}
      {/* keeps the badges readable */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-transparent" />
    </div>
  );
};

/** Same design language as the mentor card: dark surface, white pill button, icon rows */
const EventCard = ({ e }: { e: EventItem }) => {
  const PlaceIcon = e.online ? RiVideoChatLine : RiMapPinLine;
  return (
    <article className="group flex w-[82%] max-w-[340px] shrink-0 snap-start flex-col rounded-3xl border border-white/[0.08] bg-[#111111] p-3 transition-colors duration-500 hover:border-[#C8F34D]/40 sm:w-[calc((100%-1.25rem)/2)] sm:max-w-none lg:w-[calc((100%-3.75rem)/4)]">
      {/* animated cover */}
      <div className="relative aspect-[8/5] overflow-hidden rounded-2xl border border-white/10">
        <EventCover e={e} />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">{e.cat}</span>
        <span aria-hidden className="absolute right-2.5 top-2.5 flex w-11 flex-col items-center rounded-xl bg-white py-1.5 text-black shadow-lg">
          <span className="text-base font-bold leading-none">{e.day}</span>
          <span className="mt-0.5 text-[10px] font-semibold uppercase leading-none tracking-wider text-black/55">{e.month}</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
        <h3 className="line-clamp-2 min-h-[2.75em] text-lg font-semibold leading-snug tracking-tight">{e.title}</h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-white/50">
          <span className="truncate">By {e.host}</span>
          <RiVerifiedBadgeFill aria-label="Verified" className="shrink-0 text-[#4a9fe8]" />
        </p>
        <p className="mt-2 flex items-center gap-2 text-sm text-white/50"><RiCalendarEventLine aria-hidden className="shrink-0" />{e.when}</p>
        <p className="mt-2 flex items-center gap-2 text-sm text-white/50"><PlaceIcon aria-hidden className="shrink-0" />{e.place}</p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-white/55">{e.about}</p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
            <span className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-white/85">{e.price}</span>
            <a
              href={WAITLIST_HREF} /* ORIGINAL: href="/events" */
              aria-label={`${e.price === 'Free' ? 'Register for' : 'Get a ticket for'} ${e.title}`}
              className={`rounded-full bg-white px-5 py-2 text-[13px] font-semibold text-black transition-all hover:bg-[#C8F34D] active:scale-95 ${focusRing}`}
            >
              {e.price === 'Free' ? 'Register' : 'Get ticket'}
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};

const EventsSection = () => {
  const [active, setActive] = useState('All Events');
  const { scroller, scrollCards, pauseProps } = useCarousel(active);

  const shown = active === 'All Events' ? eventList : eventList.filter((e) => e.cat === active);

  return (
    <Section id="events">
      <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
        <div className="max-w-xl">
          <Tag>Events &amp; experiences</Tag>
          <Reveal><Title>Make your next <Lime>outing</Lime> count.</Title></Reveal>
          <div className="mt-5 space-y-3 text-[15px] leading-relaxed text-white/55 sm:text-base">
            <p>Not every event deserves a space on your calendar. <B>Find the ones that do.</B></p>
            <p>From <B>industry conferences</B> and <B>business workshops</B> to <B>webinars</B>, <B>masterclasses</B> and <B>networking experiences</B>, Betamind makes it easier to <B>find what&apos;s happening</B> and <B>get involved</B>.</p>
          </div>
        </div>
        <div><Btn href={WAITLIST_HREF} /* ORIGINAL: href="/events" */>Find Your Next Event</Btn></div>
      </div>

      <div {...pauseProps}>
        <div className="mt-10 flex items-center justify-between gap-4">
          <div className="min-w-0 overflow-x-auto rounded-full border border-white/[0.07] bg-white/[0.02] p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex w-max gap-1">
              {eventCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setActive(c)}
                  aria-pressed={active === c}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-[13px] transition-colors duration-300 ${focusRing} ${active === c
                    ? 'bg-[#C8F34D] text-black'
                    : 'text-white/55 hover:bg-white/[0.06] hover:text-white'
                    }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="hidden shrink-0 gap-2 sm:flex">
            <ArrowBtn dir={-1} label="Previous events" onClick={() => scrollCards(-1)} />
            <ArrowBtn dir={1} label="Next events" onClick={() => scrollCards(1)} />
          </div>
        </div>

        <div
          key={active}
          ref={scroller}
          className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {shown.map((e) => <EventCard key={e.title} e={e} />)}
        </div>
        <p className="mt-3 text-center text-[11px] text-white/30">Sample events</p>
      </div>
    </Section>
  );
};

/* ----------------------------------------------------------------
   Digital products carousel
---------------------------------------------------------------- */

const ProductsCarousel = () => {
  const { scroller, scrollCards, pauseProps } = useCarousel();

  return (
    <div className="mt-10" {...pauseProps}>
      <div className="flex justify-end gap-2">
        <ArrowBtn dir={-1} label="Previous products" onClick={() => scrollCards(-1)} />
        <ArrowBtn dir={1} label="Next products" onClick={() => scrollCards(1)} />
      </div>

      {/* py-2 leaves room for the hover lift */}
      <div
        ref={scroller}
        className="mt-3 flex snap-x snap-mandatory gap-4 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {books.map((b) => (
          <div key={b.title} className="w-[68%] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]">
            <Link
              href={WAITLIST_HREF} /* ORIGINAL: href="/digital-products" */
              className={`group block h-full p-3 transition-all duration-500 hover:-translate-y-1 hover:border-[#C8F34D]/50 ${panel} ${focusRing}`}
            >
              <div
                className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 p-4 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)] sm:p-5"
                style={{ background: b.bg, color: b.fg }}
              >
                {/* spine + sheen for a printed-cover feel */}
                <span aria-hidden className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/40 to-transparent" />
                <span aria-hidden className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
                <div className="relative">
                  <p className="text-[10px] font-normal tracking-widest opacity-70">{b.type}</p>
                  <h3 className="mt-3 font-serif text-2xl font-normal leading-none sm:text-3xl">{b.title}</h3>
                </div>
                <div className="relative">
                  <p className="text-[11px] opacity-80">{b.sub}</p>
                  <p className="mt-3 text-[9px] tracking-widest opacity-50">BETAMIND EDITIONS · 2026</p>
                </div>
              </div>
              <div className="px-1 pb-1">
                <h4 className="mt-4 truncate text-base font-normal">{b.title}</h4>
                <p className="text-sm text-white/50">By Amara Okafor</p>
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-3">
                  <p className="text-xl font-normal">₦6,500</p>
                  <RiArrowRightUpLine className="text-white/40 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#C8F34D]" />
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-[11px] text-white/30">Sample products</p>
    </div>
  );
};

/* ----------------------------------------------------------------
   Mentors section: highlight cards with animated avatars
---------------------------------------------------------------- */

/** Animated illustrated profile picture (inline SVG: it floats, blinks and has a drifting backdrop) */
const Avatar = ({ look, label }: { look: AvatarLook; label: string }) => (
  <svg viewBox="0 0 64 64" role="img" aria-label={label} className="h-full w-full">
    <rect width="64" height="64" fill={look.bg} />
    <circle className="bm-av-orb" cx="16" cy="18" r="18" fill={look.orb} />
    <g className="bm-av-body">
      <path d="M8 66c1-14 11-20 24-20s23 6 24 20z" fill={look.shirt} />
      <path d="M27 37h10v11c-2.5 3-7.5 3-10 0z" fill={look.skin} />
      <g className="bm-av-head">
        {look.style === 'bun' && <><circle cx="32" cy="9" r="7" fill={look.hair} /><circle cx="32" cy="27" r="17" fill={look.hair} /></>}
        {look.style === 'puffs' && <><circle cx="17" cy="17" r="9" fill={look.hair} /><circle cx="47" cy="17" r="9" fill={look.hair} /></>}
        <circle cx="19" cy="30" r="3" fill={look.skin} />
        <circle cx="45" cy="30" r="3" fill={look.skin} />
        <rect x="19.5" y="15" width="25" height="28" rx="12.5" fill={look.skin} />
        {look.beard && <path d="M20 30c1 10 6 14 12 14s11-4 12-14c-3 5-6 4-12 4s-9 1-12-4z" fill={look.hair} />}
        {look.style === 'flat' && <path d="M19.5 26V13q0-4 4-4h17q4 0 4 4v13q-2-6-4-6H23.5q-2 0-4 6z" fill={look.hair} />}
        {look.style === 'fade' && <path d="M19.5 27c-1-10 5-14 12.5-14s13.5 4 12.5 14c-2-5-4-7-6-7H25.5c-2 0-4 2-6 7z" fill={look.hair} />}
        {(look.style === 'bun' || look.style === 'puffs') && <path d="M19.5 27c-.5-9 5-13 12.5-13s13 4 12.5 13c-4-1-8-4-10-8-3 5-9 8-15 8z" fill={look.hair} />}
        <g className="bm-av-eyes" fill="#140d0a">
          <circle cx="26.5" cy="28.5" r="1.7" />
          <circle cx="37.5" cy="28.5" r="1.7" />
        </g>
        <path d="M27.5 36q4.5 4 9 0" fill="none" stroke={look.beard ? '#fff' : '#2a140d'} strokeWidth="1.6" strokeLinecap="round" />
        {look.glasses && (
          <g fill="none" stroke="#0d0d0d" strokeWidth="1.2">
            <circle cx="26.5" cy="28.5" r="4.5" />
            <circle cx="37.5" cy="28.5" r="4.5" />
            <path d="M31 28.5h2" />
          </g>
        )}
        {look.earrings && <g fill="#ffd35c"><circle cx="18.5" cy="34.5" r="1.6" /><circle cx="45.5" cy="34.5" r="1.6" /></g>}
      </g>
    </g>
  </svg>
);

const MentorCard = ({ m, index }: { m: Mentor; index: number }) => (
  <article className="group flex w-[82%] max-w-[300px] shrink-0 snap-start flex-col rounded-3xl border border-white/[0.08] bg-[#111111] p-5 transition-all duration-500 hover:-translate-y-1 hover:border-[#C8F34D]/40 hover:shadow-[0_24px_50px_-28px_rgba(200,243,77,0.45)] sm:w-auto sm:max-w-none">
    <div className="flex items-start justify-between gap-3">
      {/* negative delay so the avatars don't move in step */}
      <div className="h-16 w-16 overflow-hidden rounded-2xl border border-white/10" style={{ '--bm-delay': `${index * -1.3}s` } as CSSProperties}>
        <Avatar look={m.look} label={`${m.name}'s profile picture`} />
      </div>
      <a
        href={WAITLIST_HREF} /* ORIGINAL: href={GET_STARTED_URL} */
        aria-label={`Follow ${m.name}`}
        className={`rounded-full bg-white px-5 py-2 text-[13px] font-semibold text-black transition-all hover:bg-[#C8F34D] active:scale-95 ${focusRing}`}
      >
        Follow
      </a>
    </div>

    <h3 className="mt-5 flex items-center gap-1.5 text-lg font-semibold tracking-tight">
      <span className="truncate">{m.name}</span>
      <RiVerifiedBadgeFill aria-label="Verified" className="shrink-0 text-[#4a9fe8]" />
    </h3>
    <p className="mt-2 flex items-center gap-2 text-sm text-white/50"><RiBriefcase4Fill aria-hidden className="shrink-0" />{m.role}</p>
    <p className="mt-2 flex items-center gap-2 text-sm text-white/50"><RiAwardLine aria-hidden className="shrink-0" />{m.years}</p>
    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-white/55">{m.bio}</p>

    <ul className="mt-auto flex flex-wrap gap-2 pt-4">
      {m.tags.map((t) => (
        <li key={t} className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-white/80">{t}</li>
      ))}
    </ul>
  </article>
);

const MentorsSection = () => (
  <Section id="mentors">
    <Head tag="Featured mentors" title={<>People worth <Lime>learning</Lime> from.</>}>
      <p>You don&apos;t have to figure everything out on your own.</p>
      <p>Get access to <B>experienced professionals</B> who can share <B>practical knowledge</B>, offer guidance and help you approach your next challenge with greater clarity.</p>
    </Head>

    {/* Swipeable on phones, grid from tablet up */}
    <div className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pt-1 [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
      {mentors.map((m, i) => <MentorCard key={m.name} m={m} index={i} />)}
    </div>
    <p className="mt-3 text-center text-[11px] text-white/30">Sample profiles</p>

    <div className="mt-8 flex justify-center">
      <Btn outline href={WAITLIST_HREF} /* ORIGINAL: href="/become-a-mentor" */>Become a mentor</Btn>
    </div>
  </Section>
);

/* ----------------------------------------------------------------
   Page
---------------------------------------------------------------- */

const Page = () => {
  return (
    <main className="overflow-x-clip text-white" style={{ background: SURFACE }}>
      {/* ============ 1. HERO ============ */}
      {/* Exactly one screen tall. The image takes the space left over and is cut off at the bottom */}
      <section className="relative flex h-screen min-h-[600px] flex-col overflow-hidden bg-black pt-[88px] supports-[height:100svh]:h-[100svh] md:pt-24">
        {/* Black sand texture */}
        <Grain />

        {/* faint grid behind the headline */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '56px 56px' }}
        />
        <Glow at="bottom" />

        <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 flex-col px-5 text-center sm:px-8">
          {/* Dashed orbit with floating tokens (wide screens) */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-[min(520px,62vh)] xl:block">
            <svg viewBox="0 0 1200 520" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" strokeWidth="1.2" strokeDasharray="5 9">
              <path className="bm-dash" stroke="#C8F34D" strokeOpacity="0.4" d="M300 40C80 80 20 180 40 260C60 340 140 380 230 400" />
              <path className="bm-dash" stroke="#ffffff" strokeOpacity="0.25" d="M900 40C1120 80 1180 180 1160 260C1140 340 1060 380 970 400" />
            </svg>
            {orbitTokens.map(({ icon: Icon, x, y, delay }) => (
              <div key={x + y} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
                <span
                  className="bm-float flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-[#20251a] to-[#080907] text-xl text-[#C8F34D] shadow-[0_12px_30px_-8px_rgba(200,243,77,0.35)]"
                  style={{ animationDelay: delay }}
                >
                  <Icon />
                </span>
              </div>
            ))}
          </div>

          <div>
            <div className="-mb-2"><Tag>Discover · Connect · Grow</Tag></div>
            <Reveal>
              <h1 className="mx-auto max-w-3xl text-[clamp(2.5rem,min(11vw,9vh),5.25rem)] font-light leading-[1.02] tracking-tight">
                The right room <Lime>changes</Lime> things.
              </h1>
            </Reveal>
            <p className="mx-auto mt-[2vh] max-w-xl text-[15px] leading-relaxed text-white/70 sm:text-[17px]">
              Where <B>users</B> access <B>quality, affordable knowledge</B> and mentorship, <B>mentors monetize</B> what they know, and <B>creators host events</B> and <B>sell digital products</B>, all in <B>one platform</B>.
            </p>
            <div className="mt-[2.5vh] flex justify-center">
              {/* ORIGINAL BUTTON: label "Get started", href={GET_STARTED_URL} */}
              <Btn href={WAITLIST_HREF}>Join Waitlist</Btn>
            </div>
          </div>

          {/* Image: fills the rest of the screen */}
          <div className="relative mt-[2vh] min-h-[180px] flex-1">
            <div className="absolute inset-0 overflow-hidden">
              <div aria-hidden className="absolute inset-x-[14%] bottom-0 top-[8%] rounded-t-full lg:border border-b-0 border-white/10 from-[#C8F34D]/15 to-transparent lg:bg-gradient-to-b" />
              {/* HERO_IMAGE_POSITION: if hero.png has empty space at the top, make -mt-[4%] bigger, e.g. -mt-[10%] */}
              <div className="relative mx-auto -mt-[35%] w-full max-w-[760px] -translate-x-[6.5%] sm:w-full sm:translate-x-0 lg:-mt-[30%]">
                <Image
                  src="/assets/hero1.png"
                  width={1200}
                  height={1000}
                  priority
                  sizes="(min-width: 768px) 760px, 115vw"
                  alt="People connecting at a Betamind event"
                  className="h-auto w-full"
                />
              </div>
              {/* <div aria-hidden className="absolute right-0 left-0 max-w-full  bottom-0 h-16 bg-gradient-to-t from-black to-transparent" /> */}
            </div>
          </div>
        </div>

        {/* Moving strip of what Betamind offers */}
        <div className="relative z-10 shrink-0 overflow-hidden border-y border-white/[0.08] py-4" style={{ background: SURFACE }}>
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#0d0f0b] to-transparent" />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#0d0f0b] to-transparent" />
          <div className="bm-marquee flex w-max">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
                {[...offerings, ...offerings].map(({ icon: Icon, label }, i) => (
                  <li key={`${label}-${i}`} className="flex items-center gap-3 whitespace-nowrap px-7 text-[13px] font-normal text-white/60">
                    <Icon className="text-lg" style={{ color: LIME }} /> {label}
                    <span aria-hidden className="ml-7 h-1 w-1 rounded-full bg-white/20" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* Sand texture alternates: hero, 3rd, 5th, 7th and 9th sections */}
      <div className="relative">
        {/* ============ 2. A WORLD OF OPPORTUNITIES ============ */}
        <Band glow="right">
          <Section id="explore">
            <Head tag="A world of opportunities" title={<>Knowledge, made easier to <Lime>access</Lime>.</>}>
              <p>Sometimes, progress begins with <B>attending the right event</B>. Sometimes, it&apos;s a <B>conversation with someone who&apos;s been there before</B>. And sometimes, it&apos;s finding <B>the resource that gives you a fresh perspective</B>.</p>
              <p>Betamind brings <B>mentorship</B>, <B>digital products</B>, <B>events</B> and <B>live experiences</B> together <B>in one platform</B>.</p>
            </Head>

            <div className="mt-12 grid gap-4 lg:grid-cols-[1.5fr_1fr] lg:grid-rows-2">
              {opportunityCards.map((c) => (
                <div key={c.tag} className={c.big ? 'lg:row-span-2' : ''}>
                  <Link
                    href={c.href}
                    className={`group block h-full ${panel} transition-all duration-500 hover:border-[#C8F34D]/50 ${focusRing} ${c.big ? 'min-h-[380px] sm:min-h-[460px] lg:min-h-[560px]' : 'min-h-[260px]'}`}
                  >
                    <Image
                      src={c.img}
                      alt={c.tag}
                      fill
                      sizes={c.big ? '(min-width: 1024px) 620px, 100vw' : '(min-width: 1024px) 420px, 100vw'}
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-8">
                      <div>
                        <p className="mb-2 text-[11px] font-normal uppercase tracking-[0.15em]" style={{ color: LIME }}>{c.tag}</p>
                        <h3 className="max-w-xs text-2xl font-normal leading-[1.05] tracking-tight md:text-3xl">{c.title}</h3>
                      </div>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C8F34D] text-black shadow-[0_0_24px_-8px_#C8F34D] transition-transform duration-300 group-hover:rotate-45">
                        <RiArrowRightUpLine />
                      </span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </Section>
        </Band>

        {/* ============ 3. EVENTS ============ */}
        <Band raised grain glow="left">
          <EventsSection />
        </Band>

        {/* ============ 4. FOR EVENT ORGANIZERS ============ */}
        <Band>
          <Section id="organizers">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <Tag>For event organizers</Tag>
                <Reveal><Title>Don&apos;t just fill seats. Get <Lime>people</Lime> through the door.</Title></Reveal>
                <ul className="mt-8 space-y-2">
                  {organizerFeatures.map((f) => (
                    <li key={f.title} className="flex gap-4 rounded-2xl border border-transparent p-4 transition-colors duration-300 hover:border-white/[0.07] hover:bg-white/[0.025]">
                      <IconBox icon={f.icon} />
                      <div>
                        <h3 className="text-lg font-normal">{f.title}</h3>
                        <p className="mt-1 text-[15px] leading-relaxed text-white/60">{f.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-6"><Btn href={WAITLIST_HREF} /* ORIGINAL: href="/events" */>Host Your Event</Btn></div>
              </div>

              <div>
                <div className={`${panel} p-6 sm:p-10`}>
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-[0.06] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
                    style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}
                  />
                  <div aria-hidden className="absolute -bottom-24 left-1/2 h-64 w-80 -translate-x-1/2 rounded-full bg-[#C8F34D]/20 blur-3xl" />
                  <Image
                    src="/assets/phone.png"
                    alt="Betamind event reminders on a phone"
                    width={1000}
                    height={900}
                    sizes="(min-width: 1024px) 480px, 100vw"
                    className="relative h-auto w-full object-contain"
                  />
                </div>
              </div>
            </div>
          </Section>
        </Band>

        {/* ============ 5. MENTORSHIP ============ */}
        <Band raised grain glow="center">
          <Section id="mentorship">
            <Head tag="Mentorship" title={<>Experience is better when it&apos;s <Lime>shared</Lime>.</>}>
              <p>You don&apos;t have to figure everything out on your own.</p>
              <p>Connect with <B>quality mentors</B> and <B>experienced professionals</B> at <B>accessible rates</B>.</p>
              <p>Whether you prefer <B>personal guidance</B> or <B>learning alongside others</B>, there&apos;s a mentorship experience for you.</p>
            </Head>

            <div className="mt-12 grid gap-4 md:grid-cols-2">
              {mentorshipCards.map((c, i) => (
                <div key={c.n}>
                  <div className={`${panel} group h-full p-7 transition-colors duration-500 hover:border-white/[0.14] md:p-9`}>
                    <span aria-hidden className="absolute -right-2 -top-8 text-[130px] font-light leading-none tracking-tight text-white/[0.035] transition-colors duration-500 group-hover:text-[#C8F34D]/[0.07]">0{i + 1}</span>
                    <IconBox icon={i === 0 ? RiUserStarLine : RiTeamLine} />
                    <p className="mb-3 mt-8 text-[11px] font-normal uppercase tracking-[0.15em]" style={{ color: LIME }}>{c.n}</p>
                    <h3 className="text-3xl font-normal leading-[1.05] tracking-tight md:text-4xl">{c.t}</h3>
                    <p className="mt-4 max-w-md text-white/65">{c.d}</p>
                    <ul className="mt-8 grid gap-3 border-t border-white/[0.08] pt-6 sm:grid-cols-2">
                      {c.tags.map((t) => (
                        <li key={t} className="flex items-center gap-2.5 text-sm text-white/75">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C8F34D]/12 text-xs" style={{ color: LIME }}>
                            <RiCheckLine />
                          </span>
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </Band>

        {/* ============ 6. FEATURED MENTORS ============ */}
        <Band>
          <MentorsSection />
        </Band>

        {/* ============ 7. KNOWLEDGE MARKETPLACE ============ */}
        <Band raised grain glow="left">
          <Section id="digital-products">
            <Head tag="The knowledge marketplace" title={<>Good <Lime>knowledge</Lime> deserves to be within reach.</>}>
              <p>Some lessons come through experience. Others come in <B>a book, a guide or a resource</B> that helps you <B>see things differently</B>.</p>
              <p>Explore <B>digital products</B> from mentors and creators. Find materials you can <B>learn from, return to and put into practice</B>.</p>
            </Head>

            <ProductsCarousel />
            <div className="mt-8 flex justify-center"><Btn href={WAITLIST_HREF} /* ORIGINAL: href="/digital-products" */>Explore Digital Products</Btn></div>
          </Section>
        </Band>

        {/* ============ 8. CREATE WITH BETAMIND ============ */}
        <Band glow="right">
          <Section id="creators">
            <Head tag="Create with Betamind" title={<>What you know can take <Lime>someone</Lime> further.</>}>
              <p>Your <B>experience, expertise and ideas</B> have value. Betamind gives you a place to put them to work.</p>
              <p>Whether you want to <B>bring people together</B>, <B>guide someone through their journey</B> or <B>package your knowledge into valuable resources</B>, there&apos;s room to create.</p>
            </Head>

            <div className="mt-12 grid gap-4 md:grid-cols-2">
              <div>
                <div className={`${panel} flex h-full flex-col p-7 transition-colors duration-500 hover:border-white/[0.14] md:p-9`}>
                  <div className="mb-8 flex items-center gap-3">
                    <IconBox icon={RiTicketLine} />
                    <p className="text-[11px] font-normal uppercase tracking-[0.15em] text-white/55">For creators &amp; event hosts</p>
                  </div>
                  <h3 className="text-3xl font-light leading-[1.08] tracking-tight md:text-4xl">Bring people together.</h3>
                  <p className="mb-8 mt-5 max-w-md text-white/65">Have something worth bringing people together for? <B>Create an event</B>, <B>sell tickets</B>, <B>manage attendees</B>, communicate with participants and <B>host live experiences</B>.</p>
                  <div className="mt-auto"><Btn outline href={WAITLIST_HREF} /* ORIGINAL: href="/events" */>Start Hosting</Btn></div>
                </div>
              </div>

              <div>
                <div className={`${panel} flex h-full flex-col !border-[#C8F34D]/35 p-7 md:p-9`}>
                  <div aria-hidden className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#C8F34D]/20 blur-3xl" />
                  <div className="relative mb-8 flex items-center gap-3">
                    <IconBox icon={RiUserStarLine} />
                    <p className="text-[11px] font-normal uppercase tracking-[0.15em]" style={{ color: LIME }}>For mentors</p>
                  </div>
                  <h3 className="relative text-3xl font-light leading-[1.08] tracking-tight md:text-4xl">Turn your expertise into income.</h3>
                  <p className="relative mt-5 max-w-md text-white/65">Share what you&apos;ve learned. Offer <B>one-on-one or group mentorship</B>, sell <B>digital products</B>, host <B>events</B> and <B>earn from your expertise</B>.</p>
                  <p className="relative mb-8 mt-4 max-w-md text-white/65"><B>Share what you know.</B> Reach people who need it.</p>
                  <div className="relative mt-auto"><Btn href={WAITLIST_HREF} /* ORIGINAL: href="/become-a-mentor" */>Become a Mentor</Btn></div>
                </div>
              </div>
            </div>
          </Section>
        </Band>

        {/* ============ 9. TESTIMONIALS ============ */}
        <section className="relative overflow-hidden px-5 py-16 sm:px-8 md:py-24 lg:px-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={COMMUNITY_BG} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover grayscale" />
          <div className="absolute inset-0" style={{ background: 'rgba(13,15,11,0.84)' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d0f0b] via-transparent to-[#0d0f0b]" />
          <Grain />

          <div className="relative z-10 mx-auto max-w-[1080px]">
            <Head tag="Resources for your next step" title={<>Growth feels different when you&apos;re <Lime>not doing it alone.</Lime></>}>
              <p>Find the people who understand what you&apos;re building, <B>share what they&apos;ve learned</B>, and make the journey feel possible.</p>
            </Head>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {testimonials.map((t) => (
                <div key={t.name}>
                  <figure className="flex h-full flex-col rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition-colors duration-500 hover:border-white/[0.16] md:p-7">
                    <span className="font-serif text-5xl leading-none" style={{ color: LIME }}>&ldquo;</span>
                    <blockquote className="mb-6 mt-2 leading-relaxed text-white/80">{t.q}</blockquote>
                    <figcaption className="mt-auto flex items-center gap-3 border-t border-white/[0.08] pt-4">
                      <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-[#dcff7a] to-[#C8F34D] font-normal text-black">{t.name[0]}</span>
                      <span>
                        <span className="block font-normal">{t.name}</span>
                        <span className="block text-sm text-white/50">{t.role}</span>
                      </span>
                    </figcaption>
                  </figure>
                </div>
              ))}
            </div>

            <p className="mt-3 text-center text-[11px] text-white/30">Sample testimonials</p>

            <div className="mt-8 flex justify-center"><Btn href={WAITLIST_HREF} /* ORIGINAL: href={GET_STARTED_URL} */>Join the community</Btn></div>
          </div>
        </section>

        {/* ============ 10. FINAL CTA ============ */}
        <Band>
          <Section>
            <div className={`${panel} px-6 py-16 md:py-24`}>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.06] [mask-image:radial-gradient(ellipse_at_bottom,black,transparent_70%)]"
                style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '48px 48px' }}
              />
              <div aria-hidden className="absolute -bottom-40 left-1/2 h-80 w-[640px] -translate-x-1/2 rounded-full bg-[#C8F34D]/25 blur-3xl" />
              {/* floating event cover */}
              <div aria-hidden className="bm-float absolute left-8 top-10 hidden h-24 w-36 -rotate-6 overflow-hidden rounded-2xl border border-white/10 shadow-2xl lg:block">
                <div className="relative h-full w-full"><EventArt kind="brand" /></div>
              </div>
              {/* floating mentor avatar */}
              <div aria-hidden className="bm-float absolute bottom-10 right-8 hidden h-28 w-28 rotate-6 overflow-hidden rounded-2xl border border-white/10 shadow-2xl lg:block" style={{ animationDelay: '1.5s' }}>
                <Avatar look={mentors[0].look} label="" />
              </div>

              <div className="relative mx-auto max-w-xl text-center">
                <Tag>Your next step is here</Tag>
                <Reveal><Title>Something worth <Lime>discovering</Lime> is waiting.</Title></Reveal>
                <p className="mx-auto mt-5 max-w-sm text-white/65">
                  <B>Learn. Connect. Create. Monetize.</B> Knowledge made affordable and accessible.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Btn href={WAITLIST_HREF} /* ORIGINAL: href={GET_STARTED_URL} */>Get started</Btn>
                  <Btn outline href={WAITLIST_HREF} /* ORIGINAL: href="/events" */>Host an Event</Btn>
                </div>
              </div>
            </div>
          </Section>
        </Band>
      </div>

      <style>{`
        @keyframes bm-marquee { to { transform: translateX(-50%); } }
        @keyframes bm-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -10px; } }
        .bm-marquee { animation: bm-marquee 45s linear infinite; }
        .bm-marquee:hover { animation-play-state: paused; }
        .bm-float { animation: bm-float 5s ease-in-out infinite; }
        @keyframes bm-dash { to { stroke-dashoffset: -140; } }
        .bm-dash { animation: bm-dash 8s linear infinite; }
        .bm-ev-sweep { animation: bm-ev-sweep 6s ease-in-out infinite; }
        .bm-ev-bar, .bm-ev-pulse, .bm-ev-spin, .bm-ev-twinkle, .bm-ev-flame, .bm-ev-blink { transform-box: fill-box; transform-origin: center; }
        .bm-ev-bar { transform-origin: bottom; animation: bm-ev-bar 2.4s ease-in-out infinite; }
        .bm-ev-pulse { animation: bm-ev-pulse 3s ease-out infinite; }
        .bm-ev-spin { animation: bm-ev-spin 12s linear infinite; }
        .bm-ev-twinkle { animation: bm-ev-twinkle 2.6s ease-in-out infinite; }
        .bm-ev-flame { transform-origin: top; animation: bm-ev-flame 0.5s ease-in-out infinite; }
        .bm-ev-float { animation: bm-ev-float 4s ease-in-out infinite; }
        .bm-ev-bob { animation: bm-ev-float 2.8s ease-in-out infinite; }
        .bm-ev-rise { animation: bm-ev-float 2.2s ease-in-out infinite; }
        .bm-ev-flow { animation: bm-ev-flow 6s linear infinite; }
        .bm-ev-cursor { animation: bm-ev-cursor 5s ease-in-out infinite; }
        .bm-ev-clap { animation: bm-ev-clap 3s ease-in-out infinite; }
        .bm-ev-fig { animation: bm-ev-fig 3.4s ease-in-out infinite; }
        .bm-ev-blink { animation: bm-av-blink 4.2s infinite; }
        .bm-ev-wave { animation: bm-ev-wave 1.2s ease-in-out infinite; }
        @keyframes bm-ev-sweep { 0%, 100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg); } }
        @keyframes bm-ev-bar { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.55); } }
        @keyframes bm-ev-pulse { from { transform: scale(0.45); opacity: 0.9; } to { transform: scale(1.35); opacity: 0; } }
        @keyframes bm-ev-spin { to { transform: rotate(360deg); } }
        @keyframes bm-ev-twinkle { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.25; transform: scale(0.6); } }
        @keyframes bm-ev-flame { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.6); } }
        @keyframes bm-ev-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes bm-ev-flow { to { stroke-dashoffset: -168; } }
        @keyframes bm-ev-cursor { 0%, 100% { transform: translate(0, 0); } 35% { transform: translate(-52px, -24px); } 70% { transform: translate(26px, -34px); } }
        @keyframes bm-ev-clap { 0%, 55%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-22deg); } }
        @keyframes bm-ev-fig { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2.5px); } }
        @keyframes bm-ev-wave { 0%, 100% { transform: rotate(8deg); } 50% { transform: rotate(-22deg); } }
        .bm-av-body { animation: bm-av-bob 3.6s ease-in-out var(--bm-delay, 0s) infinite; }
        .bm-av-head { transform-origin: 32px 42px; animation: bm-av-tilt 5.4s ease-in-out var(--bm-delay, 0s) infinite; }
        .bm-av-eyes { transform-origin: 32px 28.5px; animation: bm-av-blink 4.2s var(--bm-delay, 0s) infinite; }
        .bm-av-orb { animation: bm-av-orb 7s ease-in-out var(--bm-delay, 0s) infinite; }
        @keyframes bm-av-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.6px); } }
        @keyframes bm-av-tilt { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
        @keyframes bm-av-blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(0.1); } }
        @keyframes bm-av-orb { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(28px, 14px); } }
        @media (prefers-reduced-motion: reduce) { .bm-marquee, .bm-float, .bm-dash, .bm-av-body, .bm-av-head, .bm-av-eyes, .bm-av-orb, [class*='bm-ev-'] { animation: none !important; } }
      `}</style>
    </main>
  );
}

export default Page;