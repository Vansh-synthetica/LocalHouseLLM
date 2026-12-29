import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BookOpen,
  Brain,
  Check,
  Cpu,
  FlaskConical,
  GraduationCap,
  Layers,
  Lock,
  MessageCircle,
  Mic,
  MoonStar,
  PenLine,
  Plus,
  Search,
  Share,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Trophy,
  WifiOff,
  Zap,
} from 'lucide-react';

import CleanLayout from '@/components/CleanLayout';
import SEO from '@/components/SEO';
import { DownloadButton } from '@/components/anvira/AvKit';
import { Magnetic, ScrollProgress } from '@/components/anvira/AvMotion';
import { formatSize, isoDay, liveRelease, releaseAnchor } from '@/data/releases';
import { useLiveReleases } from '@/data/liveReleases';

import iconAnviraNotes from '@/assets/anvira-notes/icon-anvira-notes.webp';
import phoneNotesLight from '@/assets/anvira-notes/mobile/phone-notes-light.jpg';
import phoneNotesDark from '@/assets/anvira-notes/mobile/phone-notes-dark.jpg';
import phoneStudy from '@/assets/anvira-notes/mobile/phone-study.jpg';
import phoneFlashcard from '@/assets/anvira-notes/mobile/phone-flashcard.jpg';
import phoneClub from '@/assets/anvira-notes/mobile/phone-club.jpg';
import phoneMessages from '@/assets/anvira-notes/mobile/phone-messages.jpg';
import phoneLab from '@/assets/anvira-notes/mobile/phone-lab.jpg';
import ipadNotes from '@/assets/anvira-notes/mobile/ipad-notes.jpg';
import ipadStudy from '@/assets/anvira-notes/mobile/ipad-study.jpg';
import ipadLab from '@/assets/anvira-notes/mobile/ipad-lab.jpg';
import ipadClub from '@/assets/anvira-notes/mobile/ipad-club.jpg';
import ipadMessages from '@/assets/anvira-notes/mobile/ipad-messages.jpg';

import '@/pages/anvira-mobile.css';

// Read at render time so a release newer than the build shows up (see liveReleases.ts).
const ios = liveRelease('anvira-notes-ios');
const android = liveRelease('anvira-notes-android');
/** The web app: the same build, published by the iOS release repo's GitHub Pages. */
const WEB_APP = 'https://vansh-synthetica.github.io/Anvira-Notes-iOS-release/';
const IOS_REQUIRES = 'iOS or iPadOS 26 or later';
const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Devices: CSS frames around real screenshots of the app              */
/* ------------------------------------------------------------------ */

/** What the status bar above a phone screenshot looks like: the app's own top colour, and dark or light text. */
type Bar = { bg: string; dark?: boolean };

const PHONE: Record<string, { src: string; bar: Bar; alt: string }> = {
  notesLight: { src: phoneNotesLight, bar: { bg: '#eeede8' }, alt: 'A Biology page in Anvira Notes on iPhone: headings, a numbered list and an exam tip' },
  notesDark: { src: phoneNotesDark, bar: { bg: '#1c1c1c', dark: true }, alt: 'The same Biology page in dark mode on iPhone' },
  study: { src: phoneStudy, bar: { bg: '#f4f2f7' }, alt: 'Study on iPhone: today’s due flashcards across every notebook and the next exam' },
  flashcard: { src: phoneFlashcard, bar: { bg: '#f3f1f6' }, alt: 'A flashcard in focus mode on iPhone, ready to flip and rate' },
  club: { src: phoneClub, bar: { bg: '#f3f0f9' }, alt: 'Pochi Club on iPhone: Pochi on stage with the wardrobe, colours and moves shelves' },
  messages: { src: phoneMessages, bar: { bg: '#eeede8' }, alt: 'A conversation in Messages on iPhone' },
  lab: { src: phoneLab, bar: { bg: '#f3f2f7' }, alt: 'The Physics Lab on iPhone: solve a word problem step by step' },
};

const IPhone = ({ shot, className, style }: { shot: keyof typeof PHONE; className?: string; style?: CSSProperties }) => {
  const s = PHONE[shot];
  return (
    <div className={`am-iphone ${className ?? ''}`} style={style}>
      <div
        className="am-iphone__screen"
        style={{ '--sb': s.bar.bg, '--sbt': s.bar.dark ? '#fff' : '#000', '--hi': s.bar.dark ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.8)' } as CSSProperties}
      >
        <div className="am-iphone__status" aria-hidden="true">
          <span>9:41</span>
          <span>
            <i className="sig" />
            <i className="bat" />
          </span>
        </div>
        <span className="am-iphone__island" aria-hidden="true" />
        <img src={s.src} alt={s.alt} loading="lazy" decoding="async" width={786} height={1586} />
        <span className="am-iphone__home" aria-hidden="true" />
      </div>
      <span className="am-iphone__glare" aria-hidden="true" />
    </div>
  );
};

const IPad = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={`am-ipad ${className ?? ''}`}>
    <span className="am-ipad__cam" aria-hidden="true" />
    <div className="am-ipad__screen">{children}</div>
    <span className="am-ipad__glare" aria-hidden="true" />
  </div>
);

const Rise = ({ children, className, delay = 0, y = 30 }: { children: ReactNode; className?: string; delay?: number; y?: number }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '0px 0px -60px 0px' }}
    transition={{ duration: 0.85, ease: EASE, delay }}
  >
    {children}
  </motion.div>
);

const Head = ({ eyebrow, icon, title, lead, center }: { eyebrow: string; icon: ReactNode; title: ReactNode; lead?: ReactNode; center?: boolean }) => (
  <div className={`am-head ${center ? 'am-head--center' : ''}`}>
    <Rise>
      <span className="am-eyebrow">
        {icon}
        {eyebrow}
      </span>
    </Rise>
    <Rise delay={0.05}>
      <h2 className="am-h2">{title}</h2>
    </Rise>
    {lead && (
      <Rise delay={0.1}>
        <p className="am-lead">{lead}</p>
      </Rise>
    )}
  </div>
);

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const HeroLine = ({ children, delay, glow }: { children: ReactNode; delay: number; glow?: boolean }) => (
  <motion.span
    className={`am-hero__line ${glow ? 'am-hero__line--glow' : ''}`}
    initial={{ opacity: 0, y: 36, filter: 'blur(12px)' }}
    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
    transition={{ duration: 1, ease: EASE, delay }}
  >
    {children}
  </motion.span>
);

const Chip = ({ className, icon, title, sub, delay }: { className: string; icon: ReactNode; title: string; sub: string; delay: number }) => (
  <motion.span
    className={`am-chip ${className}`}
    initial={{ opacity: 0, y: 16, scale: 0.94 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.8, ease: EASE, delay }}
    aria-hidden="true"
  >
    <i>{icon}</i>
    <span>
      {title}
      <small>{sub}</small>
    </span>
  </motion.span>
);

const Hero = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const tilt = useTransform(scrollYProgress, [0.2, 0.55], [14, 0]);
  const ipadY = useTransform(scrollYProgress, [0, 1], [60, -40]);
  const phoneY = useTransform(scrollYProgress, [0, 1], [120, -110]);
  const phone2Y = useTransform(scrollYProgress, [0, 1], [40, -160]);

  return (
    <section className="am-hero am-night" id="top" data-nav-dark>
      <div className="am-hero__sky" aria-hidden="true" />
      <div className="am-shell">
        <div className="am-hero__copy">
          <motion.a
            href="#get"
            className="am-badge"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <img src={iconAnviraNotes} alt="" width={28} height={28} />
            <span>
              <b>New</b> · Anvira Notes {ios.version} for iPhone &amp; iPad
            </span>
            <ArrowRight />
          </motion.a>
          <h1 className="am-hero__title">
            <HeroLine delay={0.08}>Your whole study desk.</HeroLine>
            <HeroLine delay={0.22} glow>
              Now in your pocket.
            </HeroLine>
          </h1>
          <motion.p
            className="am-hero__sub"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}
          >
            Anvira Notes for iPhone and iPad: your notebooks, flashcards that know when you’ll forget,
            the subject labs, Pochi Club and messages — redrawn for touch, with an AI that runs on the
            device itself.
          </motion.p>
          <motion.div
            className="am-actions"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.52 }}
          >
            <Magnetic>
              <a className="am-btn am-btn--moon" href={WEB_APP} target="_blank" rel="noopener noreferrer">
                Open the web app <ArrowUpRight />
              </a>
            </Magnetic>
            <a className="am-btn am-btn--glass" href="#get">
              Ways to install <ArrowRight />
            </a>
          </motion.div>
          <motion.p
            className="am-hero__fine"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.7 }}
          >
            Free · {IOS_REQUIRES} · also on <a href="#android">Android</a>
          </motion.p>
        </div>

        <motion.div
          ref={ref}
          className="am-hero__stage"
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.45 }}
          style={{ perspective: 1600 }}
        >
          <span className="am-hero__halo" aria-hidden="true" />
          <motion.div className="am-hero__ipad" style={{ y: ipadY, rotateX: tilt, transformOrigin: '50% 100%' }}>
            <IPad>
              <img src={ipadStudy} alt="Anvira Notes on iPad in dark mode: Study with today’s cards, notebooks and the labs" width={1791} height={1251} />
            </IPad>
            <motion.div className="am-hero__phone" style={{ y: phoneY }}>
              <IPhone shot="notesLight" />
            </motion.div>
            <motion.div className="am-hero__phone am-hero__phone--right" style={{ y: phone2Y }}>
              <IPhone shot="club" />
            </motion.div>
            <Chip className="am-chip--1" icon={<Brain />} title="AI on the device" sub="Works offline" delay={1.1} />
            <Chip className="am-chip--2" icon={<Zap />} title="9 cards due" sub="About 2 minutes" delay={1.25} />
            <Chip className="am-chip--3" icon={<PenLine />} title="Apple Pencil" sub="Write your answers" delay={1.4} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Platforms                                                           */
/* ------------------------------------------------------------------ */

const PLATFORMS = [
  { icon: <Smartphone />, name: 'iPhone', text: 'One hand, one tab bar: notes, study and messages within a thumb’s reach.' },
  { icon: <Tablet />, name: 'iPad', text: 'Sidebar and page side by side, the labs full screen, Apple Pencil for answers.' },
  { icon: <Sparkles />, name: 'Web app', text: 'Open it in Safari and add it to your Home Screen. No install, always current.' },
  { icon: <Layers />, name: 'Android', text: 'The same touch app as a signed .apk, with its own on-device AI.' },
];

const Platforms = () => (
  <section className="am-section--tight" style={{ paddingTop: 0 }}>
    <div className="am-shell">
      <Rise className="am-platforms">
        {PLATFORMS.map((p) => (
          <div key={p.name} className="am-platform">
            {p.icon}
            <b>{p.name}</b>
            <span>{p.text}</span>
          </div>
        ))}
      </Rise>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Story: the phone stays put, the screens change as you read          */
/* ------------------------------------------------------------------ */

const STEPS: { shot: keyof typeof PHONE; n: string; title: string; text: string; points: string[] }[] = [
  {
    shot: 'notesLight',
    n: '01 · Notes',
    title: 'Pages that feel at home under your thumb.',
    text: 'Headings, lists, tables and checklists, with a formatting bar that rides above the keyboard. Every notebook you make is kept on the device itself.',
    points: ['Search the words inside every notebook', 'Dictate instead of typing', 'Page history: go back to any earlier version'],
  },
  {
    shot: 'study',
    n: '02 · Study',
    title: 'One Today screen for everything that’s due.',
    text: 'Cards from every notebook gather in one session, with the next exam counting down beside them. Each notebook’s Guide has a study guide, cheat sheet, mind map, grades and workload.',
    points: ['FSRS spaced repetition: reviews come back right before you’d forget', 'Practice problems you can work with Apple Pencil', 'Quizzes and lessons made from your own notes'],
  },
  {
    shot: 'flashcard',
    n: '03 · Focus',
    title: 'Flip, rate, next. Nothing else on screen.',
    text: 'Focus mode fills the screen with one card at a time. Stop whenever you like: every rating you gave is kept and the rest wait for later.',
    points: ['Again, Hard, Good or Easy, one tap each', 'Soft motion that settles instead of snapping', 'Light or dark, to match the room'],
  },
  {
    shot: 'club',
    n: '04 · Pochi Club',
    title: 'Study earns Tuna Coins. Pochi spends them.',
    text: 'Pochi, your study cat, has a whole club now: a wardrobe, colours, moves, homes and quests. Try anything on before you buy it.',
    points: ['Quests that reward real studying', 'Moves taught part by part', 'Pochi waits at home on the Study screen'],
  },
  {
    shot: 'messages',
    n: '05 · Messages',
    title: 'Your class, a tap away.',
    text: 'Direct chats and study groups with the people you study with — share a page, a file or a quick question without leaving your notes.',
    points: ['Replies, edits and photos', 'Study groups for a whole class', 'The same conversations as on your PC'],
  },
];

const Story = () => {
  const [on, setOn] = useState(0);
  const steps = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setOn(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    steps.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="am-section" id="tour">
      <div className="am-shell">
        <Head
          eyebrow="Made for touch"
          icon={<Smartphone />}
          title={
            <>
              Not shrunk to fit. <em>Rebuilt for your hands.</em>
            </>
          }
          lead="The touch app is its own design, made for a thumb, a finger or a Pencil. Scroll through a day with it."
        />
        <div className="am-story">
          <div className="am-story__device">
            <div className="am-iphone">
              <div className="am-iphone__screen am-story__screen" style={{ '--sb': PHONE[STEPS[on].shot].bar.bg } as CSSProperties}>
                <div className="am-iphone__status" aria-hidden="true">
                  <span>9:41</span>
                  <span>
                    <i className="sig" />
                    <i className="bat" />
                  </span>
                </div>
                <span className="am-iphone__island" aria-hidden="true" />
                <div className="am-story__screens">
                  {STEPS.map((s, i) => (
                    <img
                      key={s.shot}
                      src={PHONE[s.shot].src}
                      alt={i === on ? PHONE[s.shot].alt : ''}
                      aria-hidden={i === on ? undefined : true}
                      className={i === on ? 'is-on' : ''}
                      loading="lazy"
                      decoding="async"
                      width={786}
                      height={1586}
                    />
                  ))}
                </div>
                <span className="am-iphone__home" aria-hidden="true" />
              </div>
              <span className="am-iphone__glare" aria-hidden="true" />
            </div>
          </div>
          <div className="am-story__steps">
            {STEPS.map((s, i) => (
              <div
                key={s.n}
                ref={(el) => (steps.current[i] = el)}
                data-i={i}
                className={`am-step ${i === on ? 'is-on' : ''}`}
              >
                <span className="am-step__n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <ul>
                  {s.points.map((p) => (
                    <li key={p}>
                      <Check />
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="am-step__shot">
                  <IPhone shot={s.shot} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* AI on the device                                                    */
/* ------------------------------------------------------------------ */

const AI_CARDS = [
  {
    icon: <Sparkles />,
    c: 'linear-gradient(135deg, #8b6cff, #ff5fa2)',
    title: 'Apple Intelligence, built in',
    text: 'On iPhones and iPads with Apple Intelligence, Apple’s own model answers right away — nothing to download, nothing leaves the device.',
    tag: 'Apple Foundation Models',
  },
  {
    icon: <Cpu />,
    c: 'linear-gradient(135deg, #45a6ff, #2fd6a3)',
    title: 'Open models on the graphics chip',
    text: 'Download a model such as Qwen once, in the app. It runs on the device’s GPU with Metal: Ask AI, flashcards, quizzes and lessons, offline.',
    tag: 'llama.cpp · Metal',
  },
  {
    icon: <AudioLines />,
    c: 'linear-gradient(135deg, #ffc43d, #ff7a2f)',
    title: 'Lectures into notes',
    text: 'Record a class and Whisper turns it into text on the device, even from a quiet voice at the back of the room — and labels who spoke when.',
    tag: 'Whisper · on device',
  },
];

const OnDevice = () => (
  <section className="am-section--tight">
    <div className="am-band am-night">
      <div className="am-section">
        <div className="am-shell">
          <Head
            center
            eyebrow="AI on the device"
            icon={<Brain />}
            title={
              <>
                Clever offline. <em>Private by design.</em>
              </>
            }
            lead="Anvira Notes runs its AI where your notes are: on your iPhone or iPad. No account with an AI company, no meter running, and it keeps working on a plane."
          />
          <div className="am-ai">
            {AI_CARDS.map((card, i) => (
              <Rise key={card.title} delay={i * 0.08} className="am-ai__card">
                <span className="am-ai__icon" style={{ '--c': card.c } as CSSProperties}>
                  {card.icon}
                </span>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                <span className="am-ai__tag">{card.tag}</span>
              </Rise>
            ))}
          </div>
          <Rise delay={0.1} className="am-ai__foot">
            <span>
              <WifiOff /> Works with no connection
            </span>
            <span>
              <Lock /> Notes stay on the device
            </span>
            <span>
              <Mic /> Dictation and recording
            </span>
            <span>
              <Zap /> Your own AI key, if you prefer
            </span>
          </Rise>
          <p className="am-ai__note">
            On-device AI and transcription run in the installed app (.ipa). In the web app, AI works with
            your own key from providers that allow it in a browser.
          </p>
        </div>
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* iPad                                                                */
/* ------------------------------------------------------------------ */

const IPAD_TABS = [
  { id: 'notes', label: 'Notes', icon: <BookOpen />, src: ipadNotes, cap: 'Notebooks down the side, the page beside them — like a desk, not a phone blown up.' },
  { id: 'study', label: 'Study', icon: <GraduationCap />, src: ipadStudy, cap: 'Today’s session, every notebook’s Guide and the next exam on one screen.' },
  { id: 'labs', label: 'Labs', icon: <FlaskConical />, src: ipadLab, cap: 'Chemistry, Physics, Math, Code and Research — the full labs, with room to work.' },
  { id: 'club', label: 'Pochi Club', icon: <Trophy />, src: ipadClub, cap: 'The club on the big screen: the stage, the shelves and the fitting room together.' },
  { id: 'messages', label: 'Messages', icon: <MessageCircle />, src: ipadMessages, cap: 'Conversations beside the chat list, the way iPad apps should be.' },
];

const IPadSection = () => {
  const [tab, setTab] = useState(0);
  return (
    <section className="am-section" id="ipad">
      <div className="am-shell">
        <Head
          center
          eyebrow="iPad"
          icon={<Tablet />}
          title={
            <>
              On iPad, it’s <em>a desk.</em>
            </>
          }
          lead="A big screen deserves a real layout. Anvira Notes on iPad keeps the sidebar, the page and the tools in view at once — in landscape or portrait."
        />
        <div className="am-ipadrow">
          <Rise>
            <div className="am-tabs" role="tablist" aria-label="iPad screens">
              {IPAD_TABS.map((t, i) => (
                <button key={t.id} role="tab" aria-selected={i === tab} aria-controls="am-ipad-panel" onClick={() => setTab(i)}>
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>
          </Rise>
          <Rise y={60}>
            <IPad>
              <div className="am-ipadrow__screen" id="am-ipad-panel" role="tabpanel" aria-label={IPAD_TABS[tab].label}>
                {IPAD_TABS.map((t, i) => (
                  <motion.img
                    key={t.id}
                    src={t.src}
                    alt={i === tab ? `Anvira Notes on iPad: ${t.label}` : ''}
                    aria-hidden={i === tab ? undefined : true}
                    loading="lazy"
                    decoding="async"
                    width={1791}
                    height={1251}
                    initial={false}
                    animate={{ opacity: i === tab ? 1 : 0, scale: i === tab ? 1 : 1.02 }}
                    transition={{ duration: 0.6, ease: EASE }}
                  />
                ))}
              </div>
            </IPad>
          </Rise>
          <p className="am-ipadrow__cap" aria-live="polite">
            {IPAD_TABS[tab].cap}
          </p>
          <div className="am-grid3">
            <Rise className="am-mini">
              <PenLine />
              <div>
                <b>Apple Pencil</b>
                <span>Write practice answers with pressure; a resting palm never draws.</span>
              </div>
            </Rise>
            <Rise className="am-mini" delay={0.06}>
              <Search />
              <div>
                <b>Search everything</b>
                <span>Words inside pages, across every notebook, as you type.</span>
              </div>
            </Rise>
            <Rise className="am-mini" delay={0.12}>
              <FlaskConical />
              <div>
                <b>Five labs</b>
                <span>3D molecules, physics sims, a math solver, Code Lab and Research Studio.</span>
              </div>
            </Rise>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Light & dark, Pochi Club                                            */
/* ------------------------------------------------------------------ */

const LightDark = () => (
  <section className="am-section">
    <div className="am-shell am-duo">
      <div>
        <Head
          eyebrow="Light & dark"
          icon={<MoonStar />}
          title={
            <>
              By day, by night. <em>Always easy on the eyes.</em>
            </>
          }
          lead="Notes and Study each follow your choice of light or dark, with calm colours and type that stays sharp at any size."
        />
        <Rise delay={0.1} className="am-actions">
          <span className="am-btn am-btn--line am-btn--small" aria-hidden="true">
            <Sun /> Light
          </span>
          <span className="am-btn am-btn--ink am-btn--small" aria-hidden="true">
            <MoonStar /> Dark
          </span>
        </Rise>
      </div>
      <Rise className="am-duo__phones" y={60}>
        <span className="am-duo__sun" aria-hidden="true" />
        <IPhone shot="notesLight" />
        <IPhone shot="notesDark" />
      </Rise>
    </div>
  </section>
);

const CLUB_POINTS = ['A wardrobe to try on', 'Colours for every part', 'Moves, taught step by step', 'Homes to decorate', 'Quests for real study', 'A wallet of Tuna Coins'];

const Club = () => (
  <section className="am-section--tight">
    <div className="am-shell">
      <Rise className="am-club">
        <div>
          <span className="am-eyebrow">
            <Trophy /> Pochi Club
          </span>
          <h2 className="am-h2">Studying, with a friend who notices.</h2>
          <p className="am-lead">
            Every review and every lesson earns Tuna Coins. Pochi turns them into outfits, colours, moves and
            a home of its own — a little reason to open your notes again tomorrow.
          </p>
          <ul className="am-club__list">
            {CLUB_POINTS.map((p) => (
              <li key={p}>
                <Check />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="am-club__stage">
          <IPhone shot="club" />
          <div className="am-club__coins">
            <span className="am-chip" aria-hidden="true">
              <i style={{ '--c': 'linear-gradient(135deg, #ffc43d, #ff7a2f)' } as CSSProperties}>
                <Trophy />
              </i>
              <span>
                Quest complete
                <small>Tuna Coins earned</small>
              </span>
            </span>
          </div>
        </div>
      </Rise>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Everything else                                                     */
/* ------------------------------------------------------------------ */

const Everything = () => (
  <section className="am-section">
    <div className="am-shell">
      <Head
        center
        eyebrow="Everything you study with"
        icon={<Layers />}
        title={
          <>
            The whole app. <em>Nothing left on the PC.</em>
          </>
        }
        lead="The phone and tablet app is the same Anvira Notes, with the same notebooks, study tools and labs."
      />
      <div className="am-bento">
        <Rise className="am-tile am-tile--4 am-tile--wide">
          <span className="am-tile__icon c-v">
            <FlaskConical />
          </span>
          <h3>Five labs in your bag</h3>
          <p>
            Build molecules in 3D, run physics simulations for motion, heat and electricity, solve and graph
            equations, learn to code with lessons, and gather sources in Research Studio.
          </p>
          <div className="am-tile__shot">
            <IPhone shot="lab" />
          </div>
        </Rise>
        <Rise className="am-tile am-tile--2" delay={0.06}>
          <span className="am-tile__icon c-p">
            <Zap />
          </span>
          <span className="am-tile__big">FSRS</span>
          <h3>Spaced repetition that adapts</h3>
          <p>Each card is scheduled for the moment you’re about to forget it — fewer reviews, more remembered.</p>
        </Rise>
        <Rise className="am-tile am-tile--2">
          <span className="am-tile__icon c-a">
            <Mic />
          </span>
          <h3>Record, then read</h3>
          <p>A lecture becomes tidy notes with headings and speakers, and the recording stays as it was.</p>
        </Rise>
        <Rise className="am-tile am-tile--2" delay={0.06}>
          <span className="am-tile__icon c-m">
            <GraduationCap />
          </span>
          <h3>Guides for every notebook</h3>
          <p>A study guide, cheat sheet and mind map from your own notes, plus grades and workload.</p>
        </Rise>
        <Rise className="am-tile am-tile--2" delay={0.12}>
          <span className="am-tile__icon c-s">
            <ShieldCheck />
          </span>
          <h3>Yours, on the device</h3>
          <p>Notebooks live in the app’s own storage on your iPhone or iPad. Share pages out when you choose.</p>
        </Rise>
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Get it                                                              */
/* ------------------------------------------------------------------ */

const GetIt = () => (
  <section className="am-section" id="get">
    <div className="am-shell">
      <Head
        center
        eyebrow="Get it"
        icon={<ArrowRight />}
        title={
          <>
            Three ways in. <em>All free.</em>
          </>
        }
        lead="Anvira Notes isn’t on the App Store yet. Start with the web app in a minute, or install the app for AI on the device."
      />
      <div className="am-get">
        <Rise className="am-way am-way--hero">
          <span className="am-way__tag">Quickest · iPhone &amp; iPad</span>
          <h3>The web app</h3>
          <p>The same app, straight from Safari. It updates itself every time you open it.</p>
          <ol>
            <li>
              <span>
                Open <b>the web app</b> in Safari
              </span>
            </li>
            <li>
              <span>
                Tap Share
                <span className="am-way__share" aria-hidden="true">
                  <Share />
                </span>
                then <b>Add to Home Screen</b>
              </span>
            </li>
            <li>
              <span>
                Open it from your Home Screen and <b>sign in</b>
              </span>
            </li>
          </ol>
          <div className="am-way__cta">
            <a className="am-btn am-btn--moon" href={WEB_APP} target="_blank" rel="noopener noreferrer">
              Open the web app <ArrowUpRight />
            </a>
            <span className="am-way__fine">Works on any iPhone or iPad with {IOS_REQUIRES}. No download.</span>
          </div>
        </Rise>
        <Rise className="am-way" delay={0.06}>
          <span className="am-way__tag">With on-device AI</span>
          <h3>The iPhone &amp; iPad app</h3>
          <p>Everything in the web app, plus AI and transcription that run on the device.</p>
          <ol>
            <li>
              <span>
                Download <b>Anvira-Notes-{ios.version}.ipa</b>
              </span>
            </li>
            <li>
              <span>
                Install it with <b>Sideloadly</b> or <b>AltStore</b> and your Apple ID
              </span>
            </li>
            <li>
              <span>
                In Settings, turn on <b>Developer Mode</b> and trust your Apple ID under <b>VPN &amp; Device Management</b>
              </span>
            </li>
          </ol>
          <div className="am-way__cta">
            <DownloadButton product="anvira-notes-ios" label={`Download .ipa · ${ios.version}`} className="am-btn am-btn--ink" />
            <span className="am-way__fine">
              v{ios.version}
              {ios.installer && <> · {formatSize(ios.installer.size)}</>} · SHA-256 published ·{' '}
              <Link to={`/releases/anvira-notes-ios#${releaseAnchor('anvira-notes-ios', ios.version)}`}>what’s new</Link>
            </span>
          </div>
        </Rise>
        <Rise className="am-way" delay={0.12}>
          <div id="android" style={{ position: 'absolute', top: -100 }} aria-hidden="true" />
          <span className="am-way__tag">Android</span>
          <h3>Anvira Notes for Android</h3>
          <p>The same touch app as a signed .apk, with on-device AI on the phone’s processor.</p>
          <ol>
            <li>
              <span>
                Download the <b>.apk</b>
              </span>
            </li>
            <li>
              <span>
                Allow <b>unknown apps</b> for your browser once, then tap <b>Install</b>
              </span>
            </li>
            <li>
              <span>
                Sign in and pick a model in the <b>AI</b> tab
              </span>
            </li>
          </ol>
          <div className="am-way__cta">
            <DownloadButton product="anvira-notes-android" label={`Download .apk · ${android.version}`} className="am-btn am-btn--line" />
            <span className="am-way__fine">
              Android 7.0+ · 64-bit ARM
              {android.installer && <> · {formatSize(android.installer.size)}</>} · updates itself ·{' '}
              <Link to="/releases/anvira-notes-android">releases</Link>
            </span>
          </div>
        </Rise>
      </div>
      <Rise delay={0.1}>
        <p className="am-req">
          Already installed? A banner in the app tells you when a new version is out: the web app reloads into
          it, the iPhone &amp; iPad app opens the new .ipa, and your notebooks are kept.{' '}
          <Link to="/releases/anvira-notes-ios">
            iPhone &amp; iPad releases &amp; checksums <ArrowRight />
          </Link>
        </p>
      </Rise>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* FAQ, final                                                          */
/* ------------------------------------------------------------------ */

const FAQS = [
  {
    q: 'Is Anvira Notes on the App Store?',
    a: `Not yet. You can use it today in two ways: the web app, which you open in Safari and add to your Home Screen, or the app itself as an .ipa that you install with Sideloadly or AltStore. Both are free.`,
  },
  {
    q: 'What’s the difference between the web app and the .ipa?',
    a: 'They are the same app with the same notebooks, Study, labs, Pochi Club and messages. The installed app adds what needs the device itself: AI that runs on the iPhone or iPad (Apple Intelligence or a downloaded model) and lecture transcription with Whisper. In the web app, AI works with your own key from providers that allow it in a browser.',
  },
  {
    q: 'Does the AI need an internet connection?',
    a: 'Only once, to download a model in the app. After that Ask AI, flashcards, quizzes and lessons run on the device with no connection. On iPhones and iPads with Apple Intelligence, Apple’s built-in model needs no download at all.',
  },
  {
    q: 'Which iPhones and iPads does it run on?',
    a: `Any iPhone or iPad with ${IOS_REQUIRES}. Apple’s own model appears on devices with Apple Intelligence; on others, download an open model such as Qwen in the app.`,
  },
  {
    q: 'Why does the sideloaded app need refreshing?',
    a: 'Apps installed with a free Apple ID are signed for 7 days by Apple. AltStore and Sideloadly can refresh the app for you; your notebooks stay where they are. With a paid developer account the app lasts a year — or use the web app, which never expires.',
  },
  {
    q: 'Where are my notebooks kept?',
    a: 'On your iPhone or iPad, in the app’s own storage. Messages travel to the people you send them to, and the AI runs on the device unless you choose to use your own AI key with a provider.',
  },
  {
    q: 'Is there an Android version?',
    a: 'Yes — Anvira Notes for Android is the same touch app, published as a signed .apk for Android 7.0 or later on 64-bit ARM phones. It updates itself from inside the app.',
  },
];

const Faq = () => (
  <section className="am-section--tight" id="faq">
    <div className="am-shell">
      <Head center eyebrow="FAQ" icon={<Plus />} title="Good questions." />
      <div className="am-faq">
        {FAQS.map((f, i) => (
          <Rise key={f.q} delay={i * 0.04}>
            <details>
              <summary>
                {f.q}
                <i aria-hidden="true">
                  <Plus />
                </i>
              </summary>
              <p>{f.a}</p>
            </details>
          </Rise>
        ))}
      </div>
    </div>
  </section>
);

const Final = () => (
  <section className="am-section--tight" style={{ paddingBottom: 'clamp(40px, 6vw, 80px)' }}>
    <div className="am-shell">
      <Rise className="am-final am-night">
        <img src={iconAnviraNotes} alt="" width={84} height={84} />
        <h2>Take your notes with you.</h2>
        <p>Free on iPhone, iPad and Android. Open the web app now, and install the app when you want AI on the device.</p>
        <div className="am-actions">
          <Magnetic>
            <a className="am-btn am-btn--moon" href={WEB_APP} target="_blank" rel="noopener noreferrer">
              Open the web app <ArrowUpRight />
            </a>
          </Magnetic>
          <a className="am-btn am-btn--glass" href="#get">
            All the ways to install <ArrowRight />
          </a>
        </div>
        <div className="am-final__links">
          <Link to="/anvira-notes">
            Anvira Notes for Windows <ArrowRight />
          </Link>
          <Link to="/releases/anvira-notes-ios">
            Release notes <ArrowRight />
          </Link>
          <Link to="/account/profile">
            Your Anvira account <ArrowRight />
          </Link>
        </div>
      </Rise>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */

const AnviraNotesMobile = () => {
  useLiveReleases();
  return (
    <CleanLayout>
      <SEO
        title="Anvira Notes for iPhone & iPad — Free AI Notes & Study App"
        description="Free AI notes and study app for iPhone, iPad and Android: notebooks, flashcards, subject labs and lecture transcription, with AI that runs on the device."
        ogImage="/og/anvira-notes.png"
        ogImageAlt="Anvira Notes for iPhone, iPad and Android"
        ogImageWidth={1200}
        ogImageHeight={630}
        modifiedTime={ios.date}
        keywords="Anvira Notes iPhone, Anvira Notes iPad, Anvira Notes iOS, iPad notes app, iPhone study app, on-device AI iPhone, Apple Intelligence notes, flashcards app iPhone, FSRS iOS, lecture transcription iPhone, Whisper on device, Apple Pencil study, Anvira Notes Android, LocalHouseLLM"
        canonical="https://localhousellm.com/anvira-notes/mobile"
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'SoftwareApplication',
              '@id': 'https://localhousellm.com/anvira-notes/mobile#app-ios',
              name: 'Anvira Notes for iPhone & iPad',
              applicationCategory: 'EducationalApplication',
              operatingSystem: IOS_REQUIRES,
              softwareVersion: ios.version,
              datePublished: isoDay(ios.date),
              dateModified: isoDay(ios.date),
              releaseNotes: 'https://localhousellm.com/releases/anvira-notes-ios',
              url: 'https://localhousellm.com/anvira-notes/mobile',
              ...(ios.installer && { downloadUrl: ios.installer.url, fileSize: formatSize(ios.installer.size) }),
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
              publisher: { '@id': 'https://localhousellm.com/#organization' },
              description:
                'Anvira Notes for iPhone and iPad: notebooks, FSRS flashcards, five subject labs, Pochi Club and messages, with AI (Apple Intelligence or downloaded models on Metal) and Whisper transcription that run on the device. Available as a web app and as an .ipa.',
            },
            {
              '@type': 'SoftwareApplication',
              '@id': 'https://localhousellm.com/anvira-notes/mobile#app-android',
              name: 'Anvira Notes for Android',
              applicationCategory: 'EducationalApplication',
              operatingSystem: 'Android 7.0 or later (64-bit ARM)',
              softwareVersion: android.version,
              releaseNotes: 'https://localhousellm.com/releases/anvira-notes-android',
              url: 'https://localhousellm.com/anvira-notes/mobile#android',
              publisher: { '@id': 'https://localhousellm.com/#organization' },
              ...(android.installer && { downloadUrl: android.installer.url, fileSize: formatSize(android.installer.size) }),
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'LocalHouseLLM', item: 'https://localhousellm.com/' },
                { '@type': 'ListItem', position: 2, name: 'Anvira Notes', item: 'https://localhousellm.com/anvira-notes' },
                { '@type': 'ListItem', position: 3, name: 'iPhone, iPad and Android', item: 'https://localhousellm.com/anvira-notes/mobile' },
              ],
            },
            {
              '@type': 'FAQPage',
              mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
            },
          ],
        }}
      />
      <MotionConfig reducedMotion="user">
        <div className="am">
          <ScrollProgress />
          <Hero />
          <div className="am-dawn" aria-hidden="true" />
          <Platforms />
          <Story />
          <OnDevice />
          <IPadSection />
          <LightDark />
          <Club />
          <Everything />
          <GetIt />
          <Faq />
          <Final />
        </div>
      </MotionConfig>
    </CleanLayout>
  );
};

export default AnviraNotesMobile;
