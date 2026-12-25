import { BackRail } from '../depth/BackRail';
import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { fmtNumber } from '../../lib/format';
import { Button, Container } from '../ui';
import { HeroRailExtras } from './HeroRailExtras';
import { PersistentTicket, StaticTicketCard } from './PersistentTicket';
import { STAGES } from './stageData';

function HeroHeader({ stats, user }) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
      <div className="min-w-0 max-w-3xl xl:max-w-[66rem]">
        <h1 className="display text-[clamp(2.2rem,3.9vw,4.25rem)] leading-[1.02] text-ground-ink">
          Tonight’s leftovers can be someone’s dinner
        </h1>
        <p className="mt-3.5 max-w-[56ch] text-base text-ground-soft sm:text-lg xl:max-w-[88ch]">
          Restaurants, hostels and caterers post surplus food. Nearby NGOs claim it and pick it up before it spoils.
        </p>
      </div>

      <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button to="/browse" variant="accent" size="lg">
            See food available now
          </Button>
          {user?.role === 'donor' ? (
            <Button to="/listings/new" variant="pass-secondary" size="lg">
              Post surplus food
            </Button>
          ) : (
            <Button to="/register?role=donor" variant="pass-secondary" size="lg">
              Donate surplus food
            </Button>
          )}
        </div>
        {stats && (
          <p className="text-sm text-ground-soft lg:text-right">
            <strong className="num font-semibold text-ground-ink">{fmtNumber(stats.availableNow)}</strong> open listings
            right now from <strong className="num font-semibold text-ground-ink">{stats.community.donors}</strong>{' '}
            kitchens feeding <strong className="num font-semibold text-ground-ink">{stats.community.receivers}</strong>{' '}
            partner organisations
          </p>
        )}
      </div>
    </div>
  );
}

// Each stage owns a distinct placement in the frame so no two stages share the same layout
const STAGE_SLOTS = {
  posted: 'right-10 top-[210px] w-[420px] text-left',
  rail: 'right-10 bottom-60 w-[440px] text-left',
  claimed: 'right-10 top-[240px] w-[400px] text-left',
  shelter: 'left-10 right-10 top-[56px] flex items-end justify-between gap-10 text-left',
  collected: 'left-10 top-[240px] w-[460px] text-left',
};

function DesktopStageCopy({ stage, progress, active }) {
  const [start, end] = stage.range;
  const fadeIn = Math.min(end - 0.01, start + 0.04);
  const fadeOut = Math.max(fadeIn + 0.01, end - 0.04);
  const isLast = stage.id === 'collected';

  const opacity = useTransform(
    progress,
    isLast ? [start, fadeIn, 1] : [start, fadeIn, fadeOut, end],
    isLast ? [0, 1, 1] : [0, 1, 1, 0],
  );
  const y = useTransform(
    progress,
    isLast ? [start, fadeIn, 1] : [start, fadeIn, fadeOut, end],
    isLast ? [20, 0, 0] : [20, 0, 0, -14],
  );

  return (
    <motion.div
      className={`absolute z-30 ${STAGE_SLOTS[stage.id]}`}
      style={{ opacity, y, pointerEvents: active ? 'auto' : 'none' }}
      aria-hidden={!active}
    >
      <h2 className={`display text-[clamp(2.1rem,3.6vw,3.9rem)] leading-[1.05] text-ground-ink ${stage.id === 'shelter' ? 'max-w-xl' : ''}`}>
        {stage.heading}
      </h2>
      <p className={`${stage.id === 'shelter' ? 'max-w-md' : 'mt-4 max-w-[38ch]'} text-lg text-ground-soft`}>
        {stage.body}
      </p>
      {isLast && (
        <div className="mt-7 flex flex-wrap gap-3">
          <Button to="/browse" variant="accent" size="lg">
            Browse live tickets
          </Button>
          <Button to="/register?role=receiver" variant="pass-secondary" size="lg">
            Join as an NGO
          </Button>
        </div>
      )}
    </motion.div>
  );
}

function DesktopJourney({ listing, railListings, now, stats, user }) {
  const trackRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    // Ends a screen early: the impact section slides up over the pinned stage
    offset: ['start start', 'end 200%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 170, damping: 28, mass: 0.45 });
  const [activeId, setActiveId] = useState('hero');

  useMotionValueEvent(smooth, 'change', (v) => {
    if (v < STAGES[0].range[0]) {
      setActiveId('hero');
      return;
    }
    const found = STAGES.find((s) => v >= s.range[0] && v < s.range[1]) ?? STAGES.at(-1);
    setActiveId(found.id);
  });

  // Ground tone shifts slightly across stages while remaining deep kitchen green
  const heroBg = useTransform(smooth, [0, 0.14], [1, 0]);
  const railBg = useTransform(smooth, [0.33, 0.40, 0.50, 0.55], [0, 0.22, 0.22, 0]);
  const tearBg = useTransform(smooth, [0.51, 0.58, 0.67, 0.72], [0, 0.34, 0.34, 0]);

  const heroOpacity = useTransform(smooth, [0, 0.11, 0.16], [1, 1, 0]);
  const heroY = useTransform(smooth, [0, 0.11, 0.16], [0, 0, -24]);

  // Rail drops smoothly from y=322 (clear below hero copy) and fades completely away once the ticket is collected
  const railY = useTransform(smooth, [0, 0.16, 0.245, 0.42, 0.60, 0.77, 0.95], [322, 112, 112, 134, 96, 290, 148]);
  const railOpacity = useTransform(smooth, [0, 0.82, 0.88], [1, 1, 0]);

  const markersOpacity = useTransform(smooth, [0.32, 0.38, 0.49, 0.54], [0, 1, 1, 0]);
  const routeOpacity = useTransform(smooth, [0.69, 0.74, 0.83, 0.87], [0, 1, 1, 0]);
  const stageNavOpacity = useTransform(smooth, [0.13, 0.19], [0, 1]);

  const jumpTo = (anchor) => {
    if (!trackRef.current) { return; }
    const rect = trackRef.current.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const distance = trackRef.current.offsetHeight - 2 * window.innerHeight + 64;
    window.scrollTo({ top: top + Math.max(0, distance) * anchor, behavior: 'smooth' });
  };

  return (
    <section
      ref={trackRef}
      className="relative hidden h-[600svh] md:block"
      aria-label="How a food pickup ticket moves across the kitchen pass"
    >
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden bg-ground">
        {/* Subtle ground shifts across stages */}
        <motion.div className="pointer-events-none absolute inset-0 bg-ground-deep" style={{ opacity: tearBg }} aria-hidden />
        <motion.div className="pointer-events-none absolute inset-0 bg-ground-alt" style={{ opacity: railBg }} aria-hidden />
        <motion.div className="pointer-events-none absolute inset-0 bg-ground" style={{ opacity: heroBg }} aria-hidden />

        <BackRail listings={[listing, ...railListings]} now={now} className="absolute inset-x-0 bottom-16 h-40" />

        {/* Top hero headline & both buttons stay completely clear above the crowded rail */}
        <motion.div
          className="absolute inset-x-0 top-0 z-30 pt-7 lg:pt-9"
          style={{ opacity: heroOpacity, y: heroY, pointerEvents: activeId === 'hero' ? 'auto' : 'none' }}
        >
          <Container>
            <HeroHeader stats={stats} user={user} />
          </Container>
        </motion.div>

        {/* Full-bleed steel rail carrying real draggable neighbor tickets in the hero */}
        <motion.div className="absolute inset-x-0 top-0 z-20" style={{ y: railY }}>
          <motion.div
            className="pointer-events-none absolute -top-9 inset-x-0 z-0"
            style={{ opacity: markersOpacity }}
            aria-hidden
          >
            <Container className="flex justify-between border-b border-ground-line pb-2 text-sm font-semibold">
              <span className="text-tomato-bright">Under 1 hour</span>
              <span className="text-soon-bright">1 to 3 hours</span>
              <span className="text-accent">3 hours+</span>
            </Container>
          </motion.div>

          <motion.div className="steel-rail relative z-10" style={{ opacity: railOpacity }} aria-hidden />

          {/* Hero neighbor tickets hang along the full width and can be dragged & swung */}
          <div className="relative z-10 -mt-1">
            <HeroRailExtras listings={railListings} now={now} progress={smooth} />
          </div>

          {/* Full-width pass travel path sits cleanly below both tickets during "To the shelter" */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-[425px] z-0"
            style={{ opacity: routeOpacity }}
            aria-hidden
          >
            <Container>
              <div className="flex items-center justify-between gap-6 border-t-2 border-dashed border-accent/70 pt-3 text-sm font-semibold text-ground-ink">
                <span>Kitchen</span>
                <span className="inline-flex items-center gap-2 text-accent">
                  <span>On the way</span>
                  <ArrowRight className="size-4" />
                </span>
                <span>Partner shelter</span>
              </div>
            </Container>
          </motion.div>

          {/* THE ONE persistent ticket, foreground in hero and scaling huge through every stage */}
          <div className="relative z-30 -mt-1 flex justify-center pt-0 pointer-events-none">
            <div className="pointer-events-auto">
              <PersistentTicket listing={listing} now={now} progress={smooth} />
            </div>
          </div>
        </motion.div>

        {/* Distinctly positioned stage narratives */}
        <Container className="pointer-events-none absolute inset-0 z-30">
          {STAGES.map((stage) => (
            <DesktopStageCopy key={stage.id} stage={stage} progress={smooth} active={activeId === stage.id} />
          ))}
        </Container>

        {/* Persistent quiet stage jump links */}
        <motion.nav
          aria-label="Ticket journey stages"
          className="absolute inset-x-0 bottom-5 z-40"
          style={{ opacity: stageNavOpacity }}
        >
          <Container className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-ground-line/70 pt-3">
            {STAGES.map((stage) => {
              const isActive = activeId === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => jumpTo(stage.anchor)}
                  className={`border-b-2 pb-1 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'border-accent text-ground-ink'
                      : 'border-transparent text-ground-soft hover:text-ground-ink'
                  }`}
                >
                  {stage.label}
                </button>
              );
            })}
          </Container>
        </motion.nav>
      </div>
    </section>
  );
}

function MobileStageText({ stage, progress, active }) {
  const [start, end] = stage.range;
  const fadeIn = Math.min(end - 0.01, start + 0.03);
  const fadeOut = Math.max(fadeIn + 0.01, end - 0.03);
  const isLast = stage.id === 'collected';

  const opacity = useTransform(
    progress,
    isLast ? [start, fadeIn, 1] : [start, fadeIn, fadeOut, end],
    isLast ? [0, 1, 1] : [0, 1, 1, 0],
  );
  const y = useTransform(
    progress,
    isLast ? [start, fadeIn, 1] : [start, fadeIn, fadeOut, end],
    isLast ? [10, 0, 0] : [10, 0, 0, -8],
  );

  return (
    <motion.div
      className="col-start-1 row-start-1"
      style={{ opacity, y, pointerEvents: active ? 'auto' : 'none' }}
      aria-hidden={!active}
    >
      <h2 className="display text-[1.85rem] leading-[1.08] text-ground-ink">{stage.heading}</h2>
      <p className="mt-2.5 text-[0.95rem] leading-snug text-ground-soft">{stage.body}</p>
      {isLast && (
        <div className="mt-4 flex flex-col gap-2">
          <Button to="/browse" variant="accent" size="md">
            Browse live tickets
          </Button>
          <Button to="/register?role=receiver" variant="pass-secondary" size="md">
            Join as an NGO
          </Button>
        </div>
      )}
    </motion.div>
  );
}

function MobileJourney({ listing, now, stats, user }) {
  const trackRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 180, damping: 28, mass: 0.45 });
  const [activeId, setActiveId] = useState('hero');

  useMotionValueEvent(smooth, 'change', (v) => {
    if (v < STAGES[0].range[0]) {
      setActiveId('hero');
      return;
    }
    const found = STAGES.find((s) => v >= s.range[0] && v < s.range[1]) ?? STAGES.at(-1);
    setActiveId(found.id);
  });

  const heroOpacity = useTransform(smooth, [0, 0.11, 0.16], [1, 1, 0]);

  const jumpTo = (anchor) => {
    if (!trackRef.current) { return; }
    const rect = trackRef.current.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const distance = trackRef.current.offsetHeight - window.innerHeight + 64;
    window.scrollTo({ top: top + Math.max(0, distance) * anchor, behavior: 'smooth' });
  };

  return (
    <div className="md:hidden">
      {/* First screen hero: headline + buttons + live count completely clear */}
      <section className="pt-7 pb-6">
        <Container>
          <HeroHeader stats={stats} user={user} />
        </Container>
      </section>

      {/* Locked sticky ticket + matched text stage: ZERO gap, ZERO mismatch */}
      <section ref={trackRef} className="relative h-[380svh]" aria-label="How a food pickup ticket moves across the pass">
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col overflow-hidden bg-ground pt-4">
          <div className="steel-rail relative z-10 shrink-0" aria-hidden />
          <div className="relative z-20 -mt-1 shrink-0 px-4">
            <PersistentTicket listing={listing} now={now} progress={smooth} compact />
          </div>

          <Container className="relative z-30 mt-auto flex flex-col justify-end border-t border-ground-line/70 bg-ground pt-4 pb-5">
            <div className="grid min-h-[155px] items-start">
              <motion.div
                className="col-start-1 row-start-1"
                style={{ opacity: heroOpacity, pointerEvents: activeId === 'hero' ? 'auto' : 'none' }}
              >
                <p className="text-base font-semibold text-ground-ink">
                  Scroll to see what happens next
                </p>
                <p className="mt-1 text-sm text-ground-soft">
                  Posted, sorted by time left, claimed with a code, collected, and marked done.
                </p>
              </motion.div>
              {STAGES.map((stage) => (
                <MobileStageText key={stage.id} stage={stage} progress={smooth} active={activeId === stage.id} />
              ))}
            </div>

            <nav aria-label="Ticket journey stages" className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-ground-line/60 pt-3">
              {STAGES.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => jumpTo(stage.anchor)}
                  className={`border-b-2 pb-0.5 text-xs font-semibold transition-colors ${
                    activeId === stage.id ? 'border-accent text-ground-ink' : 'border-transparent text-ground-soft'
                  }`}
                >
                  {stage.label}
                </button>
              ))}
            </nav>
          </Container>
        </div>
      </section>
    </div>
  );
}

function ReducedMotionJourney({ listing, railListings, now, stats, user }) {
  const staticStates = [
    { stage: STAGES[0], state: 'available' },
    { stage: STAGES[1], state: 'urgent' },
    { stage: STAGES[2], state: 'claimed' },
    { stage: STAGES[4], state: 'collected' },
  ];

  const heroRow = [listing, ...railListings.slice(0, 3)];

  return (
    <div>
      <section className="pt-10 pb-12 sm:pt-14">
        <Container>
          <HeroHeader stats={stats} user={user} />
        </Container>
        <div className="steel-rail relative z-10 mt-10" aria-hidden />
        <Container className="relative z-20 -mt-1 grid gap-8 pt-0 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {heroRow.map((item, i) => (
            <StaticTicketCard
              key={item._id ?? i}
              listing={item}
              now={now}
              state={i === 0 ? 'urgent' : 'available'}
              clipClass={i === 0 ? 'block' : i === 1 ? 'hidden sm:block' : 'hidden lg:block'}
            />
          ))}
        </Container>
      </section>

      <section className="border-t border-ground-line py-16 sm:py-20" aria-label="How a food pickup works">
        <Container>
          <h2 className="display text-3xl text-ground-ink sm:text-4xl">
            From posted to collected
          </h2>
        </Container>
        <div className="steel-rail relative z-10 mt-8" aria-hidden />
        <Container className="relative z-20 -mt-1 grid gap-8 pt-0 sm:grid-cols-2 lg:grid-cols-4">
          {staticStates.map(({ stage, state }, i) => (
            <div key={stage.id} className="space-y-4">
              <StaticTicketCard
                listing={listing}
                now={now}
                state={state}
                clipClass={i === 0 ? 'block' : i === 1 ? 'hidden sm:block' : 'hidden lg:block'}
              />
              <div>
                <h3 className="display-mid text-xl text-ground-ink">{stage.heading}</h3>
                <p className="mt-1.5 text-sm text-ground-soft">{stage.body}</p>
              </div>
            </div>
          ))}
        </Container>
      </section>
    </div>
  );
}

export function TicketJourney({ listing, railListings, now, stats, user }) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <ReducedMotionJourney listing={listing} railListings={railListings} now={now} stats={stats} user={user} />;
  }
  return (
    <>
      <DesktopJourney listing={listing} railListings={railListings} now={now} stats={stats} user={user} />
      <MobileJourney listing={listing} now={now} stats={stats} user={user} />
    </>
  );
}
