import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { fmtNumber } from '../../lib/format';
import { Button, Container } from '../ui';
import { PersistentTicket, StaticTicketCard } from './PersistentTicket';
import { STAGES } from './stageData';

function HeroCopy({ stats, user }) {
  return (
    <div>
      <h1 className="display text-[clamp(3rem,6.6vw,5.4rem)] leading-[0.92] text-ground-ink">
        Tonight’s leftovers can be someone’s dinner
      </h1>
      <p className="mt-5 max-w-[44ch] text-lg text-ground-soft sm:text-xl">
        Restaurants, hostels and caterers post surplus food. Nearby NGOs claim it and pick it up before it spoils.
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Button to="/browse" variant="lime" size="lg">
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
        <p className="mt-6 max-w-md text-sm text-ground-soft sm:text-base">
          <strong className="num font-semibold text-ground-ink">{fmtNumber(stats.availableNow)}</strong> open listings
          waiting right now, from <strong className="num font-semibold text-ground-ink">{stats.community.donors}</strong>{' '}
          kitchens feeding <strong className="num font-semibold text-ground-ink">{stats.community.receivers}</strong>{' '}
          partner organisations.
        </p>
      )}
    </div>
  );
}

function StagePanel({ stage, progress, active }) {
  const [start, end] = stage.range;
  const fadeIn = Math.min(end - 0.01, start + 0.045);
  const fadeOut = Math.max(fadeIn + 0.01, end - 0.045);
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
      className="col-start-1 row-start-1"
      style={{ opacity, y, pointerEvents: active ? 'auto' : 'none' }}
      aria-hidden={!active}
    >
      <h2 className="display text-[clamp(2.5rem,5.2vw,4.15rem)] leading-[0.94] text-ground-ink">
        {stage.heading}
      </h2>
      <p className="mt-4 max-w-[42ch] text-lg text-ground-soft sm:text-xl">{stage.body}</p>
      {isLast && (
        <div className="mt-7 flex flex-wrap gap-3">
          <Button to="/browse" variant="lime" size="lg">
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

function DesktopJourney({ listing, now, stats, user }) {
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
  const heroY = useTransform(smooth, [0, 0.11, 0.16], [0, 0, -16]);
  const markersOpacity = useTransform(smooth, [0.32, 0.39, 0.52, 0.57], [0, 1, 1, 0]);
  const stageNavOpacity = useTransform(smooth, [0.14, 0.20], [0, 1]);

  const jumpTo = (anchor) => {
    if (!trackRef.current) { return; }
    const rect = trackRef.current.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const distance = trackRef.current.offsetHeight - window.innerHeight + 64;
    window.scrollTo({ top: top + Math.max(0, distance) * anchor, behavior: 'smooth' });
  };

  return (
    <section
      ref={trackRef}
      className="relative hidden h-[470svh] md:block"
      aria-label="How a food pickup ticket moves across the kitchen pass"
    >
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col overflow-x-clip bg-ground">
        {/* Full-bleed steel rail runs edge-to-edge across the entire sticky pass */}
        <div className="relative mt-[76px] w-full shrink-0 lg:mt-[92px]">
          <motion.div
            className="pointer-events-none absolute -top-8 inset-x-0 z-0"
            style={{ opacity: markersOpacity }}
            aria-hidden
          >
            <Container className="flex justify-end">
              <div className="flex w-[440px] justify-between border-b border-ground-line/60 pb-1.5 text-xs font-semibold">
                <span className="text-tomato-bright">Under 1 hour</span>
                <span className="text-amber-bright">1 to 3 hours</span>
                <span className="text-lime">3 hours+</span>
              </div>
            </Container>
          </motion.div>
          <div className="steel-rail relative z-10" aria-hidden />
        </div>

        <Container className="relative z-20 -mt-1 flex flex-1 items-start pt-0">
          <div className="grid w-full grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] items-start gap-10 lg:gap-16">
            {/* Left narrative slot: Hero at scroll 0, then the 5 stages */}
            <div className="grid pt-10 lg:pt-14">
              <motion.div
                className="col-start-1 row-start-1"
                style={{ opacity: heroOpacity, y: heroY, pointerEvents: activeId === 'hero' ? 'auto' : 'none' }}
              >
                <HeroCopy stats={stats} user={user} />
              </motion.div>

              {STAGES.map((stage) => (
                <StagePanel key={stage.id} stage={stage} progress={smooth} active={activeId === stage.id} />
              ))}

              {/* Quiet stage selector to jump between pass moments */}
              <motion.nav
                aria-label="Ticket journey stages"
                className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-ground-line pt-4"
                style={{ opacity: stageNavOpacity }}
              >
                {STAGES.map((stage) => {
                  const isActive = activeId === stage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => jumpTo(stage.anchor)}
                      className={`border-b-2 pb-1 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'border-lime text-ground-ink'
                          : 'border-transparent text-ground-soft hover:text-ground-ink'
                      }`}
                    >
                      {stage.label}
                    </button>
                  );
                })}
              </motion.nav>
            </div>

            {/* Right stage: THE ONE persistent ticket attached to the steel rail */}
            <div className="relative flex justify-center pt-0 lg:justify-end">
              <PersistentTicket listing={listing} now={now} progress={smooth} />
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}

function MobileJourney({ listing, now, stats, user }) {
  const trackRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 180, damping: 28, mass: 0.45 });

  return (
    <div className="md:hidden">
      <section className="pt-8 pb-6">
        <Container>
          <HeroCopy stats={stats} user={user} />
        </Container>
      </section>

      <section ref={trackRef} className="relative" aria-label="How a food pickup ticket moves across the pass">
        <div className="sticky top-16 z-20 border-b border-ground-line bg-ground pt-4 pb-14">
          <div className="steel-rail relative z-10" aria-hidden />
          <div className="relative z-20 -mt-1 px-4">
            <PersistentTicket listing={listing} now={now} progress={smooth} compact />
          </div>
        </div>

        <div className="relative z-10 space-y-6 bg-ground pt-8 pb-16">
          {STAGES.map((stage) => (
            <Container key={stage.id} className="min-h-[38svh] border-t border-ground-line pt-6">
              <h2 className="display text-[2.35rem] leading-[0.94] text-ground-ink">{stage.heading}</h2>
              <p className="mt-3 text-base text-ground-soft">{stage.body}</p>
              {stage.id === 'collected' && (
                <div className="mt-6 flex flex-col gap-2.5">
                  <Button to="/browse" variant="lime" size="lg">
                    Browse live tickets
                  </Button>
                  <Button to="/register?role=receiver" variant="pass-secondary" size="lg">
                    Join as an NGO
                  </Button>
                </div>
              )}
            </Container>
          ))}
        </div>
      </section>
    </div>
  );
}

function ReducedMotionJourney({ listing, now, stats, user }) {
  const staticStates = [
    { stage: STAGES[0], state: 'available' },
    { stage: STAGES[1], state: 'urgent' },
    { stage: STAGES[2], state: 'claimed' },
    { stage: STAGES[4], state: 'collected' },
  ];

  return (
    <div>
      <section className="pt-10 pb-14 sm:pt-14">
        <div className="steel-rail relative z-10" aria-hidden />
        <Container className="relative z-20 -mt-1 grid items-start gap-10 md:grid-cols-[1.1fr_0.9fr]">
          <div className="pt-8 md:pt-12">
            <HeroCopy stats={stats} user={user} />
          </div>
          <div className="relative z-20 mx-auto w-full max-w-[360px] pt-0">
            <StaticTicketCard listing={listing} now={now} state="urgent" />
          </div>
        </Container>
      </section>

      <section className="border-t border-ground-line py-16 sm:py-20" aria-label="How a food pickup ticket moves across the pass">
        <Container>
          <h2 className="display text-4xl text-ground-ink sm:text-5xl">
            From kitchen pass to collected
          </h2>
        </Container>
        <div className="steel-rail mt-8" aria-hidden />
        <Container className="-mt-1 grid gap-8 pt-1 sm:grid-cols-2 lg:grid-cols-4">
          {staticStates.map(({ stage, state }) => (
            <div key={stage.id} className="space-y-4">
              <StaticTicketCard listing={listing} now={now} state={state} />
              <div>
                <h3 className="display-mid text-2xl text-ground-ink">{stage.heading}</h3>
                <p className="mt-1.5 text-sm text-ground-soft">{stage.body}</p>
              </div>
            </div>
          ))}
        </Container>
      </section>
    </div>
  );
}

export function TicketJourney({ listing, now, stats, user }) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <ReducedMotionJourney listing={listing} now={now} stats={stats} user={user} />;
  }
  return (
    <>
      <DesktopJourney listing={listing} now={now} stats={stats} user={user} />
      <MobileJourney listing={listing} now={now} stats={stats} user={user} />
    </>
  );
}
