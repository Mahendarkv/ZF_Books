import { useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * DASHBOARD FOOTER — the band under Books' Home tabs (zohobooks_web
 * templates/components/home/dashboardfooter.hbs, dashboard-footer-
 * announcements.hbs, home.scss:2341-2493), exactly:
 *  · full-bleed, 50 below the page, on #F9F9F9 under a 1px DASHED #E0E0E0 edge;
 *  · a third of it an announcements carousel — white, #FAFAFC on hover, at least
 *    572 tall, padding 45 45 30, centred: an optional picture, a 16 bold title,
 *    the description in #6C718A, an optional "LEARN MORE →"; grey #F2F2F2 arrow
 *    tabs (#E8EDF1 on hover, #8D99AE glyph, radius 10) hang 19 outside its edges
 *    and hide at the first / last slide; dots 35 from the bottom — the current
 *    one Books' 12 × 5 #0091FF pill, the rest 5px #8CCDFF at 50%;
 *  · two thirds the quick links on #FCFCFC, padding 40 30 20: three columns
 *    ("OTHER ZOHO APPS", …) — 13 semibold uppercase #444 headings, #888 links
 *    5 apart; then a rule and the helpline (a 60 phone glyph, the hours and
 *    number with #222 bold figures, the languages at 12); then the copyright at
 *    11 in #888.
 */

export interface FooterSlideLink {
  label: string;
  href: string;
  /** Books' "LEARN MORE" is uppercase; "Take me there" isn't. */
  uppercase?: boolean;
  /** A badge picture in place of the label (Books' Windows store badge). */
  badge?: string;
}

export interface FooterAnnouncement {
  id: string;
  /** A picture above the title (Books' `image` / `svg`). */
  art?: ReactNode;
  title: string;
  description: string;
  /** Books' inline "Learn more →" at the end of the description (the Windows slide). */
  descriptionLink?: { label: string; href: string };
  /** The guides slide's tighter description (Books' `pb-5 w-80`). */
  narrow?: boolean;
  /** Books' mobile-app slide: the phone picture beside the QR, "Learn More →" under it. */
  device?: { phone: string; qr: string; qrAlt: string; link: FooterSlideLink };
  /** A picture after the description (the guides slide). */
  extra?: ReactNode;
  /** The slide's closing link. */
  link?: FooterSlideLink;
}

export interface FooterLink { label: string; href?: string; onSelect?: () => void }
export interface FooterColumn { title: string; links: FooterLink[] }
/** A line with one bold run — "Zoho Books India Helpline: **18005726671** (Toll Free)". */
export interface FooterRun { before: string; strong: string; after?: string }

export interface DashboardFooterProps {
  announcements: FooterAnnouncement[];
  columns: FooterColumn[];
  helpline?: { icon: ReactNode; hours: FooterRun; line: FooterRun; languages?: string };
  copyright: string;
  /** No 50px gap above — Books' Recent Updates (`.recent-updates .dashboard-footer { margin-top: 0 }`). */
  flush?: boolean;
  className?: string;
}

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

function Run({ run }: { run: FooterRun }) {
  return (
    <>
      {run.before}
      <strong className="font-semibold text-dashfoot-strong">{run.strong}</strong>
      {run.after}
    </>
  );
}

/*  Books' right-open-mini / popup-left-open, 12px.  */
const CHEVRON = {
  next: 'M158.747 512c13.885 0 27.778-5.45 38.345-16.335L391.6 294.999c20.898-21.591 20.898-56.406 0-77.971L197.092 16.35c-21.023-21.693-55.245-21.818-76.413-.268-21.17 21.53-21.283 56.578-.26 78.271l156.688 161.646-156.688 161.642c-21.018 21.703-20.905 56.748.26 78.301C131.207 506.64 144.979 512 158.747 512z',
  prev: 'M353.5 0c-13.9 0-27.8 5.5-38.3 16.3L120.7 217c-20.9 21.6-20.9 56.4 0 78l194.5 200.6c21 21.7 55.3 21.8 76.4.3 21.2-21.5 21.3-56.6.3-78.3L235.2 256 391.9 94.4c21-21.7 20.9-56.7-.3-78.3C381.1 5.4 367.3 0 353.5 0z',
} as const;

/*  Books' arrow-thin-right, 12px.  */
function ArrowRight() {
  return (
    <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block flex-none size-icon-xs">
      <path d="M485.8 230.6 326.7 71.5c-6.9-6.9-16.1-10.7-25.8-10.7s-18.9 3.8-25.8 10.7c-6.9 6.9-10.7 16.1-10.7 25.8 0 9.7 3.8 18.9 10.7 25.8l96.8 96.8H46c-20.1 0-36.5 16.4-36.5 36.5S25.9 292.9 46 292.9h325.8l-96.8 96.7c-6.9 6.9-10.7 16.1-10.7 25.8 0 9.7 3.8 18.9 10.7 25.8 6.9 6.9 16.1 10.7 25.8 10.7s18.9-3.8 25.8-10.7l159.1-159.1c14.3-14.2 14.3-37.3.1-51.5z" />
    </svg>
  );
}

function SlideLink({ link, className }: { link: FooterSlideLink; className?: string }) {
  return (
    <a href={link.href} target="_blank" rel="noreferrer noopener" aria-label={link.badge ? link.label : undefined}
      className={cn('inline-flex items-center gap-2 text-body text-homehead-link no-underline hover:underline',
        link.uppercase && 'uppercase', FOCUS, className)}>
      {link.badge ? <img src={link.badge} alt="" className="block h-icon-xl w-auto" /> : <>{link.label}<ArrowRight /></>}
    </a>
  );
}

function Carousel({ slides }: { slides: FooterAnnouncement[] }) {
  const [at, setAt] = useState(0);
  const slide = slides[at];
  if (!slide) return null;
  const arrow = (dir: 'prev' | 'next') => (
    <button
      type="button"
      aria-label={dir === 'next' ? 'Next announcement' : 'Previous announcement'}
      onClick={() => setAt((i) => (dir === 'next' ? i + 1 : i - 1))}
      className={cn(
        'absolute top-dash-arrow-top grid place-items-center box-border px-5 py-dash-arrow-py border-0 rounded-xlg cursor-pointer',
        'bg-dashfoot-arrow hover:bg-dashfoot-arrow-hover text-dashfoot-arrow-glyph',
        dir === 'next' ? '-end-dash-arrow-out' : '-start-dash-arrow-out',
        FOCUS,
      )}
    >
      <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs">
        <path d={CHEVRON[dir]} />
      </svg>
    </button>
  );
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Announcements"
      className={cn(
        'relative box-border min-h-dash-carousel px-dash-carousel-pad pt-dash-carousel-pad pb-bs-7 text-center',
        'bg-surface-default hover:bg-dashfoot-card-hover transition-colors motion-reduce:transition-none',
      )}
    >
      {at > 0 ? arrow('prev') : null}
      {at < slides.length - 1 ? arrow('next') : null}
      <div aria-live="polite" aria-atomic className="flex flex-col items-center">
        {slide.art ? <div className="mt-bs-2">{slide.art}</div> : null}
        <p className="m-0 mb-books-13 text-books-16 font-bold text-text-default">{slide.title}</p>
        <p className={cn('m-0 text-body leading-books text-dashfoot-muted', slide.narrow ? 'pb-bs-5 w-4/5 mx-auto' : 'pb-bs-7')}>
          {slide.description}
          {slide.descriptionLink ? <>{' '}<SlideLink link={slide.descriptionLink} className="align-middle" /></> : null}
        </p>
        {slide.device ? (
          <div className="grid grid-cols-12 w-full -mt-bs-3">
            <div className="col-span-7 flex justify-center">
              <img src={slide.device.phone} alt="" className="block w-full h-auto max-w-dash-mobile" />
            </div>
            <div className="col-span-5 flex flex-col items-center">
              <img src={slide.device.qr} alt={slide.device.qrAlt} className="block w-full h-auto max-w-dash-qr mt-dash-qr-top" />
              <SlideLink link={slide.device.link} className="mt-bs-5" />
            </div>
          </div>
        ) : null}
        {slide.extra}
        {slide.link ? <SlideLink link={slide.link} className="mb-bs-4" /> : null}
      </div>
      {slides.length > 1 ? (
        <div className="absolute bottom-bs-8 start-dash-dots-inset end-dash-dots-inset flex items-center justify-center">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Show announcement ${i + 1} of ${slides.length}`}
              aria-current={i === at || undefined}
              onClick={() => setAt(i)}
              className={cn('grid place-items-center mx-1 p-0 border-0 bg-transparent cursor-pointer rounded-full', FOCUS)}
            >
              {i === at
                ? <span className="block w-6 h-bs-2 rounded-full bg-dashfoot-dot" />
                : <span className="block size-bs-2 rounded-full bg-dashfoot-dot-idle opacity-50" />}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function DashboardFooter({ announcements, columns, helpline, copyright, flush = false, className }: DashboardFooterProps) {
  return (
    <footer
      className={cn(
        flush ? 'mt-0' : 'mt-dash-footer-gap',
        'bg-dashfoot-surface border-0 border-t border-dashed border-dashfoot-edge',
        className,
      )}
    >
      <div className="grid grid-cols-3 max-lg:grid-cols-1 overflow-hidden">
        <Carousel slides={announcements} />
        <div className="col-span-2 max-lg:col-span-1 box-border pt-bs-9 px-bs-7 pb-bs-5 bg-dashfoot-links overflow-hidden">
          <nav aria-label="Footer" className={cn('grid grid-cols-3 max-md:grid-cols-1', helpline && 'px-bs-4')}>
            {columns.map((c) => (
              <div key={c.title} className="px-bs-4">
                <p className="m-0 mb-books-13 text-body font-semibold uppercase text-dashfoot-heading">{c.title}</p>
                <ul className="list-none m-0 p-0">
                  {c.links.map((l) => (
                    <li key={l.label} className="py-bs-2">
                      {l.href ? (
                        <a href={l.href} target="_blank" rel="noreferrer noopener"
                          className={cn('text-body text-dashfoot-link no-underline hover:underline', FOCUS)}>{l.label}</a>
                      ) : (
                        <button type="button" onClick={l.onSelect}
                          className={cn('p-0 m-0 border-0 bg-transparent cursor-pointer text-body text-dashfoot-link hover:underline', FOCUS)}>
                          {l.label}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          {helpline ? (
            <div className="mb-bs-7 text-body leading-books text-text-default">
              <hr className="mt-bs-4 mb-books-13 border-0 border-t border-solid border-dashfoot-edge" />
              <div className="flex items-start">
                <span aria-hidden className="block flex-none size-dash-support mx-bs-4 mt-bs-2">{helpline.icon}</span>
                <div className="w-dash-helpline">
                  <p className="m-0 mb-bs-1"><Run run={helpline.hours} /></p>
                  <p className="m-0 mb-books-13"><Run run={helpline.line} /></p>
                  {helpline.languages ? <span className="text-body-sm text-dashfoot-muted">{helpline.languages}</span> : null}
                </div>
              </div>
            </div>
          ) : null}
          <p className="m-0 px-bs-4 text-books-11 text-dashfoot-link">{copyright}</p>
        </div>
      </div>
    </footer>
  );
}
