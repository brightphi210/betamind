'use client'

import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiBookOpenLine,
  RiCalendarLine,
  RiCheckLine,
  RiMapPinLine,
  RiNotification3Line,
  RiTeamLine,
  RiTicketLine,
  RiUserStarLine,
  RiVideoChatLine,
} from 'react-icons/ri';
import { Glow, LIME, Modal, Reveal, Section } from './components/UI';
import { WAITLIST_HREF } from './components/Waitlist';
// ORIGINAL LINK (uncomment after the waitlist):
// import { GET_STARTED_URL } from './lib/links';

/** Highlighted words: brighter, not bold */
const B = ({ children }: { children: ReactNode }) => <span className="text-white">{children}</span>;

/** Swap this for your own community photo, e.g. '/assets/community.png' */
const COMMUNITY_BG = 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1800&q=80';

/* ----------------------------------------------------------------
   Data (dummy where marked)
---------------------------------------------------------------- */

const opportunityCards = [
  { tag: 'Experiences', title: 'Discover events worth attending.', href: '#events', img: '/assets/sec2a.png', big: true },
  { tag: 'People', title: "Learn from those who've been there.", href: '#mentors', img: '/assets/sec2b.png', big: false },
  { tag: 'Knowledge', title: 'Find resources worth keeping.', href: '#digital-products', img: '/assets/sec2c.png', big: false },
];

// DUMMY events
const eventList = [
  {
    cat: 'Creative', title: 'The Creative Economy Summit', date: 'Nov 21, 2026 · 10:00 AM', loc: 'Lagos, Nigeria', by: 'Future Africa Collective', price: '₦12,000',
    img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&q=80',
    desc: 'A day of talks and conversations with people building culture, products and possibilities across the creative economy.',
    expect: ['Keynotes and panel conversations', 'Networking with creators and founders', 'Time for questions and follow-up conversations'],
  },
  {
    cat: 'Career', title: 'Building Your Personal Brand', date: 'Nov 28, 2026 · 6:00 PM', loc: 'Online', by: 'The Growth Studio', price: 'Free',
    img: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=900&q=80',
    desc: 'A practical session on how to show up with clarity, tell your story well and be remembered for the right reasons.',
    expect: ['A step-by-step brand clarity framework', 'Live Q&A with the host', 'Take-home exercises'],
  },
  {
    cat: 'Business', title: 'Founders & Innovators Meetup', date: 'Dec 5, 2026 · 4:00 PM', loc: 'Abuja, Nigeria', by: 'StartNorth', price: '₦8,500',
    img: '/assets/sec2a.png',
    desc: 'An evening for founders and early builders to share what is working, what is not, and who can help.',
    expect: ['Lightning talks from founders', 'Structured networking', 'Open conversation with investors and mentors'],
  },
  {
    cat: 'Technology', title: 'Design Systems Masterclass', date: 'Dec 12, 2026 · 2:00 PM', loc: 'Online', by: 'Pixel Lagos', price: '₦5,000',
    img: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=900&q=80',
    desc: 'Learn how to build and maintain a design system that keeps products consistent as teams grow.',
    expect: ['Foundations: tokens, components, documentation', 'A live walkthrough of a real system', 'Q&A and resources to keep'],
  },
  {
    cat: 'Personal Growth', title: 'Mindset & Momentum Workshop', date: 'Dec 19, 2026 · 11:00 AM', loc: 'Port Harcourt, Nigeria', by: 'Rise Collective', price: 'Free',
    img: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=900&q=80',
    desc: 'A hands-on workshop on building habits and focus, so good intentions turn into steady progress.',
    expect: ['Guided reflection exercises', 'Habit-building tools you can start using today', 'A supportive group setting'],
  },
  {
    cat: 'Business', title: 'Small Business Growth Clinic', date: 'Jan 9, 2027 · 10:00 AM', loc: 'Online', by: 'Venture Hub', price: '₦3,000',
    img: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=900&q=80',
    desc: 'A working session for owners who want clearer pricing, steadier sales and a simple plan for the next quarter.',
    expect: ['Pricing and offer review', 'Live case studies', 'A one-page growth plan to take away'],
  },
  {
    cat: 'Technology', title: 'Intro to Product Management', date: 'Jan 16, 2027 · 3:00 PM', loc: 'Lagos, Nigeria', by: 'ProductCamp NG', price: 'Free',
    img: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=900&q=80',
    desc: 'A beginner-friendly session on what product managers do and how to start moving into the role.',
    expect: ['The product lifecycle explained', 'Real examples from local teams', 'Q&A with working PMs'],
  },
  {
    cat: 'Creative', title: 'Storytelling for Filmmakers', date: 'Jan 23, 2027 · 1:00 PM', loc: 'Port Harcourt, Nigeria', by: 'Frame Collective', price: '₦6,000',
    img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&q=80',
    desc: 'Learn how to shape an idea into a short film people remember, from first draft to final cut.',
    expect: ['Story structure basics', 'Scene-building exercises', 'Feedback from working producers'],
  },
];
type EventItem = (typeof eventList)[number];

const eventCategories = ['All Events', 'Business', 'Technology', 'Creative', 'Career', 'Personal Growth'];

// DUMMY mentors
const mentors = [
  {
    n: '01', field: 'Creative Direction', name: 'Amara Nwosu', role: 'Brand Strategist',
    img: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=800&q=80',
    bio: 'Helps founders and creatives build brands with substance, from positioning and voice to the visual systems that carry them.',
    tags: ['Brand strategy', 'Positioning', 'Creative direction'],
  },
  {
    n: '02', field: 'Design & Technology', name: 'Tobi Adebayo', role: 'Product Designer',
    img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80',
    bio: 'Designs digital products people actually enjoy using, and coaches newer designers on craft, process and career growth.',
    tags: ['Product design', 'UX research', 'Portfolio reviews'],
  },
  {
    n: '03', field: 'Film & Storytelling', name: 'Kelechi Okafor', role: 'Creative Producer',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
    bio: 'Produces film and branded stories, and mentors people who want to turn ideas into finished work.',
    tags: ['Production', 'Storytelling', 'Project planning'],
  },
  {
    n: '04', field: 'Marketing', name: 'Ngozi Eze', role: 'Growth Marketer',
    img: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=800&q=80',
    bio: 'Builds marketing that grows steadily, and helps small teams choose the channels and habits worth their time.',
    tags: ['Growth', 'Content', 'Audience building'],
  },
];
type Mentor = (typeof mentors)[number];

const books = [
  { type: 'E-BOOK', title: 'The Quiet Advantage', sub: 'A field guide to building a brand with substance.', bg: '#132019', fg: '#EDEBDD', offset: false },
  { type: 'WORKBOOK', title: 'Make the Move', sub: 'A practical career clarity workbook.', bg: '#26130D', fg: '#F2A489', offset: true },
  { type: 'PLAYBOOK', title: 'Ideas Into Action', sub: "A product builder's practical manual.", bg: '#12142A', fg: '#C9CEFF', offset: false },
  { type: 'GUIDE', title: 'Creative Practice', sub: 'Make better work, more consistently.', bg: '#1B200C', fg: '#DAE3A5', offset: true },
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

const panel = 'relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-white/[0.01] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]';

/** Soft lime gradient for headline accents */
const Lime = ({ children }: { children: ReactNode }) => (
  <span className="bg-gradient-to-r from-[#C8F34D] via-[#e4ffa0] to-[#8fd6a3] bg-clip-text text-transparent">{children}</span>
);

/** Fine "black sand" grain: an SVG noise tile, so there is no image file to download */
const SAND = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.86 0 0 0 0 0.87 0 0 0 0 0.8 4.2 0 0 0 -1.9'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;

/** Reusable sand overlay. Keep opacity low (0.05 to 0.10) for sections */
const Sand = ({ opacity = 0.08 }: { opacity?: number }) => (
  <div
    aria-hidden
    className="pointer-events-none absolute inset-0 z-20"
    style={{
      backgroundImage: SAND,
      opacity,
      maskImage: 'linear-gradient(to bottom, transparent, black 25%, black 75%, transparent)',
      WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 25%, black 75%, transparent)',
    }}
  />
);

const Tag = ({ children }: { children: ReactNode }) => (
  <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-normal uppercase tracking-[0.15em] text-white/70">
    <span className="h-1.5 w-1.5 rounded-full" style={{ background: LIME }} />
    {children}
  </p>
);

const Title = ({ children }: { children: ReactNode }) => (
  <h2 className="text-4xl font-light leading-[1.04] tracking-tight text-white sm:text-5xl">{children}</h2>
);

const Head = ({ tag, title, children }: { tag: string; title: ReactNode; children?: ReactNode }) => (
  <Reveal className="mx-auto max-w-2xl text-center">
    <Tag>{tag}</Tag>
    <Title>{title}</Title>
    {children && <div className="mt-5 space-y-3 text-[16px] leading-relaxed text-white/65">{children}</div>}
  </Reveal>
);

/** Button-styled link. Any link to "#waitlist" opens the waitlist */
const Btn = ({ href, children, outline }: { href: string; children: ReactNode; outline?: boolean }) => (
  <a
    href={href}
    className={`group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-normal transition-all active:scale-[0.98] ${outline
      ? 'border border-white/15 bg-white/[0.03] text-white backdrop-blur hover:border-white/40 hover:bg-white/[0.07]'
      : 'bg-gradient-to-b from-[#dcff7a] to-[#C8F34D] text-black shadow-[0_0_30px_-12px_#C8F34D] hover:shadow-[0_0_40px_-8px_#C8F34D]'
      }`}
  >
    {children}
    <RiArrowRightUpLine className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
  </a>
);

const IconBox = ({ icon: Icon }: { icon: typeof RiTicketLine }) => (
  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#C8F34D]/25 bg-[#C8F34D]/10 text-xl text-[#C8F34D]">
    <Icon />
  </span>
);

/* ----------------------------------------------------------------
   Events section + modal
---------------------------------------------------------------- */

const EventDetail = ({ e, onJoin }: { e: EventItem; onJoin: () => void }) => (
  <div className="text-white">
    <div className="relative h-56 sm:h-64">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={e.img} alt={e.title} className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      <span className="absolute bottom-4 left-6 rounded-full bg-[#C8F34D] px-4 py-2 text-sm font-normal text-black shadow-sm">{e.price}</span>
    </div>

    <div className="p-6 sm:p-8">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-normal uppercase tracking-[0.15em] text-white/60">{e.cat}</span>
        <span className="text-white/40">Illustrative event</span>
      </div>
      <h3 className="mt-3 text-3xl font-normal leading-tight tracking-tight">{e.title}</h3>
      <p className="mt-4 text-[15px] leading-relaxed text-white/70">{e.desc}</p>

      <div className="mt-6 grid gap-3 rounded-2xl bg-white/[0.05] p-4 text-sm text-white/70 sm:grid-cols-2">
        <p className="flex items-center gap-3"><RiCalendarLine className="text-lg" /> {e.date}</p>
        <p className="flex items-center gap-3"><RiMapPinLine className="text-lg" /> {e.loc}</p>
        <p className="sm:col-span-2">Hosted by <strong className="font-normal text-white">{e.by}</strong></p>
      </div>

      <h4 className="mt-7 text-sm font-normal uppercase tracking-wide text-white/60">What to expect</h4>
      <ul className="mt-3 space-y-2.5 text-[15px] text-white/75">
        {e.expect.map((x) => (
          <li key={x} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C8F34D] text-xs text-black"><RiCheckLine /></span>
            {x}
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap gap-3">
        <div className="contents" onClick={onJoin}>
          <Btn href={WAITLIST_HREF} /* ORIGINAL: href={GET_STARTED_URL} */>Register for this event</Btn>
        </div>
      </div>
    </div>
  </div>
);

const EventsSection = () => {
  const [active, setActive] = useState('All Events');
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [open, setOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const shown = active === 'All Events' ? eventList : eventList.filter((e) => e.cat === active);

  // One full "page" per click (4 cards on desktop, 2 on tablet, 1 on mobile). 20px = gap-5
  const scrollCards = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * (el.clientWidth + 20), behavior: 'smooth' });
  };

  return (
    <Section id="events">
      <Reveal className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
        <div className="max-w-xl">
          <Tag>Events &amp; experiences</Tag>
          <Title>Make your next <Lime>outing</Lime> count.</Title>
          <div className="mt-5 space-y-3 text-[16px] leading-relaxed text-white/65">
            <p>Not every event deserves a space on your calendar. <B>Find the ones that do.</B></p>
            <p>From <B>industry conferences</B> and <B>business workshops</B> to <B>webinars</B>, <B>masterclasses</B> and <B>networking experiences</B>, Betamind makes it easier to <B>find what&apos;s happening</B> and <B>get involved</B>.</p>
          </div>
        </div>
        <div><Btn href={WAITLIST_HREF} /* ORIGINAL: href="/events" */>Find Your Next Event</Btn></div>
      </Reveal>

      <Reveal delay={150} className="mt-10 flex items-center justify-between gap-4">
        <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {eventCategories.map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${active === c ? 'bg-white text-black' : 'bg-white/[0.07] text-white/70 hover:bg-white/15'
                }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="hidden shrink-0 gap-3 sm:flex">
          <button onClick={() => scrollCards(-1)} aria-label="Previous events" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.07] transition-colors hover:bg-white/15">
            <RiArrowLeftLine className="text-lg" />
          </button>
          <button onClick={() => scrollCards(1)} aria-label="Next events" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.07] transition-colors hover:bg-white/15">
            <RiArrowRightLine className="text-lg" />
          </button>
        </div>
      </Reveal>

      <Reveal delay={200} className="mt-6">
        <div
          key={active}
          ref={scroller}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {shown.map((e) => (
            <button
              key={e.title}
              type="button"
              onClick={() => { setSelected(e); setOpen(true); }}
              className="group relative h-[420px] w-[86%] shrink-0 snap-start overflow-hidden rounded-[28px] text-left text-white sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={e.img} alt={e.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

              <span className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1.5 text-[11px] font-normal uppercase tracking-wider backdrop-blur">
                {e.cat}
              </span>
              <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-normal text-black">
                {e.price}
              </span>

              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="text-2xl font-medium leading-[1.1] tracking-tight">{e.title}</h3>
                <p className="mt-3 flex items-center gap-2 text-[13px] text-white/75">
                  <RiCalendarLine className="shrink-0" /> {e.date}
                </p>
                <p className="mt-1.5 flex items-center gap-2 text-[13px] text-white/75">
                  <RiMapPinLine className="shrink-0" /> {e.loc}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="truncate text-xs text-white/55">By {e.by}</span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:scale-110">
                    <RiArrowRightUpLine />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </Reveal>

      <Modal open={open} onClose={() => setOpen(false)} label="Event details">
        {selected && <EventDetail e={selected} onJoin={() => setOpen(false)} />}
      </Modal>
    </Section>
  );
};

/* ----------------------------------------------------------------
   Mentors section (4 per row) + modal
---------------------------------------------------------------- */

const MentorDetail = ({ m, onJoin }: { m: Mentor; onJoin: () => void }) => (
  <div className="grid text-white md:grid-cols-[0.85fr_1.15fr]">
    <div className="relative h-72 md:h-auto md:min-h-[460px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={m.img} alt={m.name} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0f100e] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0f100e]/60" />
    </div>

    <div className="p-6 sm:p-8">
      <p className="text-[11px] font-normal uppercase tracking-wide" style={{ color: LIME }}>{m.n} · {m.field}</p>
      <h3 className="mt-2 text-3xl font-normal tracking-tight">{m.name}</h3>
      <p className="text-white/60">{m.role}</p>
      <p className="mt-5 text-[15px] leading-relaxed text-white/75">{m.bio}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {m.tags.map((t) => (
          <span key={t} className="rounded-full border border-white/20 px-3 py-1.5 text-xs text-white/80">{t}</span>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="text-sm font-normal">One-on-one</p>
          <p className="mt-1 text-xs text-white/60">A conversation focused on your growth.</p>
        </div>
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="text-sm font-normal">Group mentorship</p>
          <p className="mt-1 text-xs text-white/60">Learn alongside others with an expert guiding the session.</p>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <div className="contents" onClick={onJoin}>
          <Btn href={WAITLIST_HREF} /* ORIGINAL: href={GET_STARTED_URL} */>Book a session</Btn>
          <Link
            href={WAITLIST_HREF} /* ORIGINAL: href="/become-a-mentor" */
            className="inline-flex items-center rounded-full border border-white/20 px-5 py-2.5 text-sm font-normal text-white transition-colors hover:bg-white/10"
          >
            Become a mentor
          </Link>
        </div>
      </div>
      <p className="mt-5 text-[11px] text-white/30">Sample profile</p>
    </div>
  </div>
);

const MentorsSection = () => {
  const [selected, setSelected] = useState<Mentor | null>(null);
  const [open, setOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  const scrollCards = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <Section id="mentors">
      <Head tag="Featured mentors" title={<>People worth <Lime>learning</Lime> from.</>}>
        <p>You don&apos;t have to figure everything out on your own.</p>
        <p>Get access to <B>experienced professionals</B> who can share <B>practical knowledge</B>, offer guidance and help you approach your next challenge with greater clarity.</p>
      </Head>

      <Reveal className="mt-10">
        <div
          ref={scroller}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {mentors.map((m) => (
            <button
              key={m.n}
              type="button"
              onClick={() => { setSelected(m); setOpen(true); }}
              className="group relative h-[380px] w-[78%] shrink-0 snap-start overflow-hidden rounded-3xl text-left text-white sm:w-[46%] lg:w-[calc((100%-3.75rem)/4)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.img} alt={m.name} className="absolute inset-0 h-full w-full object-cover grayscale transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[10px] font-normal" style={{ color: LIME }}>{m.n} · {m.field}</p>
                <h3 className="mt-1 text-xl font-normal tracking-tight">{m.name}</h3>
                <p className="text-sm text-white/60">{m.role}</p>
                <div className="mt-3 flex items-center justify-between border-t border-white/20 pt-3 text-xs font-normal" style={{ color: LIME }}>
                  View Profile <RiArrowRightUpLine className="text-base text-white" />
                </div>
              </div>
            </button>
          ))}
        </div>
        <div className="mt-4 flex justify-end gap-3 lg:hidden">
          <button onClick={() => scrollCards(-1)} aria-label="Previous mentors" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.07] text-white"><RiArrowLeftLine /></button>
          <button onClick={() => scrollCards(1)} aria-label="Next mentors" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.07] text-white"><RiArrowRightLine /></button>
        </div>
      </Reveal>

      <Modal open={open} onClose={() => setOpen(false)} label="Mentor profile">
        {selected && <MentorDetail m={selected} onJoin={() => setOpen(false)} />}
      </Modal>
    </Section>
  );
};

/* ----------------------------------------------------------------
   Page (all dark)
---------------------------------------------------------------- */

const Page = () => {
  return (
    <main className="overflow-x-clip bg-black text-white">
      {/* ============ 1. HERO ============ */}
      {/* Exactly one screen tall. The image takes the space left over and is cut off at the bottom */}
      <section className="relative flex h-screen min-h-[600px] flex-col overflow-hidden bg-black pt-[88px] supports-[height:100svh]:h-[100svh] md:pt-24">
        {/* Black sand texture, hero only (toned down from 0.32) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-20 opacity-[0.14]" style={{ backgroundImage: SAND }} />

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

          <Reveal>
            <div className="-mb-2"><Tag>Discover · Connect · Grow</Tag></div>
            <h1 className="mx-auto max-w-3xl text-[clamp(2.5rem,min(11vw,9vh),5.25rem)] font-light leading-[1.02] tracking-tight">
              The right room <Lime>changes</Lime> things.
            </h1>
            <p className="mx-auto mt-[2vh] max-w-xl text-[15px] leading-relaxed text-white/70 sm:text-[17px]">
              Where <B>users</B> access <B>quality, affordable knowledge</B> and mentorship, <B>mentors monetize</B> what they know, and <B>creators host events</B> and <B>sell digital products</B>, all in <B>one platform</B>.
            </p>
            <div className="mt-[2.5vh] flex justify-center">
              {/* ORIGINAL BUTTON: label "Get started", href={GET_STARTED_URL} */}
              <Btn href={WAITLIST_HREF}>Join Waitlist</Btn>
            </div>
          </Reveal>

          {/* Image: fills the rest of the screen */}
          <div className="relative mt-[2vh] min-h-[180px] flex-1">
            <div className="absolute inset-0 overflow-hidden">
              <div aria-hidden className="absolute inset-x-[14%] bottom-0 top-[8%] rounded-t-full border border-b-0 border-white/10 lg:bg-gradient-to-b from-[#C8F34D]/15 to-transparent" />
              <Reveal delay={150}>
                {/* HERO_IMAGE_POSITION: if hero.png has empty space at the top, make -mt-[4%] bigger, e.g. -mt-[10%] */}
                <div className="relative mx-auto lg:-mt-[30%] -mt-[30%] w-full max-w-[760px] -translate-x-[6.5%] sm:w-full sm:translate-x-0">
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
              </Reveal>
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black to-transparent" />
            </div>
          </div>
        </div>

        {/* Moving strip of what Betamind offers */}
        <div className="relative z-10 shrink-0 overflow-hidden border-y border-white/10 bg-[#0a0b08] py-4">
          <div className="bm-marquee flex w-max">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
                {[...offerings, ...offerings].map(({ icon: Icon, label }, i) => (
                  <li key={`${label}-${i}`} className="flex items-center gap-3 whitespace-nowrap px-7 text-sm font-medium text-white/75">
                    <Icon className="text-lg" style={{ color: LIME }} /> {label}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 2. A WORLD OF OPPORTUNITIES ============ */}
      <div className="relative">
        <Sand opacity={0.07} />
        <Section id="explore">
          <Head tag="A world of opportunities" title={<>Knowledge, made easier to <Lime>access</Lime>.</>}>
            <p>Sometimes, progress begins with <B>attending the right event</B>. Sometimes, it&apos;s a <B>conversation with someone who&apos;s been there before</B>. And sometimes, it&apos;s finding <B>the resource that gives you a fresh perspective</B>.</p>
            <p>Betamind brings <B>mentorship</B>, <B>digital products</B>, <B>events</B> and <B>live experiences</B> together <B>in one platform</B>.</p>
          </Head>

          <div className="mt-12 grid gap-4 lg:grid-cols-[1.5fr_1fr] lg:grid-rows-2">
            {opportunityCards.map((c, i) => (
              <Reveal key={c.tag} delay={i * 100} className={c.big ? 'lg:row-span-2' : ''}>
                <Link
                  href={c.href}
                  className={`group block h-full ${panel} transition-colors hover:border-[#C8F34D]/60 ${c.big ? 'min-h-[380px] sm:min-h-[460px] lg:min-h-[560px]' : 'min-h-[260px]'}`}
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
                      <p className="mb-2 text-xs font-normal uppercase" style={{ color: LIME }}>{c.tag}</p>
                      <h3 className="max-w-xs text-2xl font-normal leading-[1.05] tracking-tight md:text-3xl">{c.title}</h3>
                    </div>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C8F34D] text-black transition-transform group-hover:rotate-45">
                      <RiArrowRightUpLine />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Section>
      </div>

      {/* ============ 3. EVENTS ============ */}
      <EventsSection />

      {/* ============ 4. FOR EVENT ORGANIZERS ============ */}
      <Section id="organizers">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <Reveal>
            <Tag>For event organizers</Tag>
            <Title>Don&apos;t just fill seats. Get <Lime>people</Lime> through the door</Title>
            <ul className="mt-8 divide-y divide-white/10">
              {organizerFeatures.map((f) => (
                <li key={f.title} className="flex gap-4 py-5">
                  <IconBox icon={f.icon} />
                  <div>
                    <h3 className="text-lg font-normal">{f.title}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-white/65">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6"><Btn href={WAITLIST_HREF} /* ORIGINAL: href="/events" */>Host Your Event</Btn></div>
          </Reveal>

          <Reveal delay={150}>
            <div className={`${panel} p-6 sm:p-10`}>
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
          </Reveal>
        </div>
      </Section>

      {/* ============ 5. MENTORSHIP ============ */}
      <div className="relative">
        <Sand opacity={0.07} />
        <Section id="mentorship">
          <Head tag="Mentorship" title={<>Experience is better when it&apos;s <Lime>shared</Lime>.</>}>
            <p>You don&apos;t have to figure everything out on your own.</p>
            <p>Connect with <B>quality mentors</B> and <B>experienced professionals</B> at <B>accessible rates</B>.</p>
            <p>Whether you prefer <B>personal guidance</B> or <B>learning alongside others</B>, there&apos;s a mentorship experience for you.</p>
          </Head>

          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {mentorshipCards.map((c, i) => (
              <Reveal key={c.n} delay={i * 120}>
                <div className={`${panel} h-full p-7 md:p-9`}>
                  <span aria-hidden className="absolute -right-2 -top-8 text-[150px] font-normal leading-none tracking-tight text-white/[0.04]">0{i + 1}</span>
                  <IconBox icon={i === 0 ? RiUserStarLine : RiTeamLine} />
                  <p className="mb-3 mt-8 text-xs font-normal uppercase tracking-wider" style={{ color: LIME }}>{c.n}</p>
                  <h3 className="text-3xl font-normal leading-[1.05] tracking-tight md:text-4xl">{c.t}</h3>
                  <p className="mt-4 max-w-md text-white/70">{c.d}</p>
                  <ul className="mt-8 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-2">
                    {c.tags.map((t) => (
                      <li key={t} className="flex items-center gap-2 text-sm text-white/80">
                        <RiCheckLine className="shrink-0" style={{ color: LIME }} /> {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      </div>

      {/* ============ 6. FEATURED MENTORS ============ */}
      <MentorsSection />

      {/* ============ 7. KNOWLEDGE MARKETPLACE ============ */}
      <div className="relative">
        <Sand opacity={0.07} />
        <Section id="digital-products">
          <Head tag="The knowledge marketplace" title={<>Good <Lime>knowledge</Lime> deserves to be within reach.</>}>
            <p>Some lessons come through experience. Others come in <B>a book, a guide or a resource</B> that helps you <B>see things differently</B>.</p>
            <p>Explore <B>digital products</B> from mentors and creators. Find materials you can <B>learn from, return to and put into practice</B>.</p>
          </Head>

          <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {books.map((b, i) => (
              <Reveal key={i} delay={i * 100}>
                <Link href={WAITLIST_HREF} /* ORIGINAL: href="/digital-products" */ className={`group block h-full p-3 transition-all hover:-translate-y-1 hover:border-[#C8F34D]/60 ${panel}`}>
                  <div className="flex aspect-[4/5] flex-col justify-between rounded-2xl border border-white/10 p-4 sm:p-5" style={{ background: b.bg, color: b.fg }}>
                    <div>
                      <p className="text-[10px] font-normal tracking-widest opacity-70">{b.type}</p>
                      <h3 className="mt-3 font-serif text-2xl font-normal leading-none sm:text-3xl">{b.title}</h3>
                    </div>
                    <div>
                      <p className="text-[11px] opacity-80">{b.sub}</p>
                      <p className="mt-3 text-[9px] tracking-widest opacity-50">BETAMIND EDITIONS · 2026</p>
                    </div>
                  </div>
                  <div className="px-1 pb-1">
                    <p className="mt-4 text-[11px] font-normal uppercase" style={{ color: LIME }}>E-Book</p>
                    <h4 className="mt-1 text-base font-normal">{b.title}</h4>
                    <p className="text-sm text-white/55">By Amara Okafor</p>
                    <p className="mt-3 border-t border-white/10 pt-3 text-xl font-normal">₦6,500</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex justify-center"><Btn href={WAITLIST_HREF} /* ORIGINAL: href="/digital-products" */>Explore Digital Products</Btn></div>
        </Section>
      </div>

      {/* ============ 8. CREATE WITH BETAMIND ============ */}
      <Section id="creators">
        <Head tag="Create with Betamind" title={<>What you know can take <Lime>someone</Lime> further.</>}>
          <p>Your <B>experience, expertise and ideas</B> have value. Betamind gives you a place to put them to work.</p>
          <p>Whether you want to <B>bring people together</B>, <B>guide someone through their journey</B> or <B>package your knowledge into valuable resources</B>, there&apos;s room to create.</p>
        </Head>

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <Reveal>
            <div className={`${panel} flex h-full flex-col p-7 md:p-9`}>
              <p className="mb-8 text-sm font-normal uppercase text-white/55">For creators &amp; event hosts</p>
              <h3 className="text-4xl font-normal leading-[1.05] tracking-tight md:text-5xl">Bring people together.</h3>
              <p className="mb-8 mt-5 max-w-md text-white/70">Have something worth bringing people together for? <B>Create an event</B>, <B>sell tickets</B>, <B>manage attendees</B>, communicate with participants and <B>host live experiences</B>.</p>
              <div className="mt-auto"><Btn outline href={WAITLIST_HREF} /* ORIGINAL: href="/events" */>Start Hosting</Btn></div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className={`${panel} flex h-full flex-col !border-[#C8F34D]/40 p-7 md:p-9`}>
              <div aria-hidden className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#C8F34D]/20 blur-3xl" />
              <p className="mb-8 text-sm font-normal uppercase" style={{ color: LIME }}>For mentors</p>
              <h3 className="text-4xl font-normal leading-[1.05] tracking-tight md:text-5xl">Turn your expertise into income.</h3>
              <p className="mt-5 max-w-md text-white/70">Share what you&apos;ve learned. Offer <B>one-on-one or group mentorship</B>, sell <B>digital products</B>, host <B>events</B> and <B>earn from your expertise</B>.</p>
              <p className="mb-8 mt-4 max-w-md text-white/70"><B>Share what you know.</B> Reach people who need it.</p>
              <div className="relative mt-auto"><Btn href={WAITLIST_HREF} /* ORIGINAL: href="/become-a-mentor" */>Become a Mentor</Btn></div>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ============ 9. TESTIMONIALS ============ */}
      <section className="relative overflow-hidden px-5 py-16 sm:px-8 md:py-20 lg:px-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={COMMUNITY_BG} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover grayscale" />
        <div className="absolute inset-0 bg-black/80" />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />

        <div className="relative z-10 mx-auto max-w-[1080px]">
          <Head tag="Resources for your next step" title={<>Growth feels different when you&apos;re <Lime>not doing it alone.</Lime></>}>
            <p>Find the people who understand what you&apos;re building, <B>share what they&apos;ve learned</B>, and make the journey feel possible.</p>
          </Head>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 120}>
                <figure className="flex h-full flex-col rounded-[28px] border border-white/10 bg-black/60 p-6 backdrop-blur-md">
                  <span className="text-4xl font-normal leading-none" style={{ color: LIME }}>&ldquo;</span>
                  <blockquote className="mb-6 mt-3 text-white/90">{t.q}</blockquote>
                  <figcaption className="mt-auto flex items-center gap-3 border-t border-white/10 pt-4">
                    <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C8F34D] font-normal text-black">{t.name[0]}</span>
                    <span>
                      <span className="block font-normal">{t.name}</span>
                      <span className="block text-sm text-white/55">{t.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 flex justify-center"><Btn href={WAITLIST_HREF} /* ORIGINAL: href={GET_STARTED_URL} */>Join the community</Btn></div>
        </div>
      </section>

      {/* ============ 10. FINAL CTA ============ */}
      <Section>
        <div className={`${panel} px-6 py-16 md:py-24`}>
          <div aria-hidden className="absolute -bottom-40 left-1/2 h-80 w-[640px] -translate-x-1/2 rounded-full bg-[#C8F34D]/25 blur-3xl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={eventList[1].img} alt="" aria-hidden className="absolute left-8 top-10 hidden h-32 w-28 -rotate-6 rounded-2xl border border-white/10 object-cover lg:block" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mentors[0].img} alt="" aria-hidden className="absolute bottom-10 right-8 hidden h-36 w-28 rotate-6 rounded-2xl border border-white/10 object-cover lg:block" />

          <Reveal className="relative mx-auto max-w-xl text-center">
            <Tag>Your next step is here</Tag>
            <Title>Something worth <Lime>discovering</Lime> is waiting.</Title>
            <p className="mx-auto mt-5 max-w-sm text-white/70">
              <B>Learn. Connect. Create. Monetize.</B> Knowledge made affordable and accessible.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Btn href={WAITLIST_HREF} /* ORIGINAL: href={GET_STARTED_URL} */>Get started</Btn>
              <Btn outline href={WAITLIST_HREF} /* ORIGINAL: href="/events" */>Host an Event</Btn>
            </div>
          </Reveal>
        </div>
      </Section>

      <style>{`
        @keyframes bm-marquee { to { transform: translateX(-50%); } }
        @keyframes bm-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .bm-marquee { animation: bm-marquee 45s linear infinite; }
        .bm-marquee:hover { animation-play-state: paused; }
        .bm-float { animation: bm-float 5s ease-in-out infinite; }
        @keyframes bm-dash { to { stroke-dashoffset: -140; } }
        .bm-dash { animation: bm-dash 8s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .bm-marquee, .bm-float, .bm-dash { animation: none; } }
      `}</style>
    </main>
  );
}

export default Page;