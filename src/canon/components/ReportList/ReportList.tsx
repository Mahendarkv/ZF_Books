import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * REPORT LIST — a card listing reports: Books' Reports Center right column
 * (zohobooks_web templates/reports/index.hbs, report-row-item.hbs, reports.scss
 * `.reports-home-container`), exactly:
 *  · white, 1px #EBEDF6, radius 10, `0 5px 10px #F1F1FA`, 20 from the nav;
 *  · a header — the view's name at 16 / 500 and a light-blue count pill
 *    (#EBF3FE, 13 / 500 in #288CF2) — then a table whose header band is
 *    #F9F9FB with 12px uppercase labels in #6C718A, 11 / 15 of padding;
 *  · rows on #EBEAF2 rules, 15 of padding: a 14px star (#CBCBCB, or #E78844
 *    for a favourite) then the report's name as a 13 / 500 link in #1C5BD9;
 *    the other cells 13px black. The whole row opens the report.
 *  · columns as Books sizes them: name 36%, folder 22% (only in the All
 *    Reports and Favorites views), created by 20%, last visited 26%.
 */

export interface ReportListRow {
  id: string;
  name: string;
  folder: string;
  createdBy: string;
  /** "07/08/2025 11:39 AM", or absent for "-". */
  lastVisited?: string;
  favourite: boolean;
}

export interface ReportListProps {
  title: string;
  rows: ReportListRow[];
  /** Show the Folder column (All Reports, Favorites). */
  showFolder?: boolean;
  onOpen: (id: string) => void;
  onToggleFavourite: (id: string) => void;
  /** Shown when there are no rows — art and a message. */
  empty?: ReactNode;
  className?: string;
}

/*  Books' solid-star and zfi-star-empty, path for path.  */
const STAR_EMPTY = 'm372.18,493.58c-10.82,0-21.69-2.61-31.74-7.89l-71.38-37.53c-8.18-4.3-17.950-4.3-26.120,0l-71.38,37.53c-23.1,12.15-50.57,10.16-71.69-5.18-21.12-15.34-31.49-40.85-27.08-66.58l13.63-79.48c1.56-9.11-1.46-18.4-8.07-24.85l-57.75-56.29C1.92,235.1-4.68,208.36,3.38,183.54s29.12-42.57,54.950-46.33l79.8-11.6c9.14-1.33,17.050-7.07,21.14-15.36l35.69-72.31C206.51,14.54,229.9,0,256,0s49.49,14.54,61.04,37.94h0l35.69,72.31c4.09,8.29,11.99,14.03,21.14,15.36l79.8,11.6c25.83,3.75,46.88,21.5,54.95,46.33s1.47,51.56-17.22,69.78l-57.74,56.29c-6.62,6.45-9.64,15.74-8.07,24.85l13.63,79.48c4.41,25.72-5.96,51.24-27.08,66.58-11.93,8.67-25.89,13.07-39.95,13.07Zm-116.18-88.64c10.88,0,21.76,2.61,31.68,7.82l71.38,37.53c9.67,5.08,20.72,4.29,29.56-2.14,8.84-6.42,13.01-16.69,11.17-27.45l-13.63-79.48c-3.79-22.09,3.53-44.61,19.58-60.25l57.74-56.29c7.82-7.63,10.48-18.38,7.1-28.77-3.38-10.39-11.85-17.53-22.66-19.1l-79.8-11.6c-22.18-3.22-41.34-17.14-51.25-37.24l-35.69-72.31c-4.84-9.8-14.25-15.65-25.17-15.65s-20.34,5.85-25.17,15.65l-35.69,72.31c-9.92,20.09-29.08,34.01-51.25,37.24l-79.8,11.6c-10.81,1.57-19.28,8.71-22.66,19.1-3.38,10.39-.72,21.15,7.1,28.77l57.75,56.29c16.05,15.64,23.36,38.170,19.58,60.25l-13.63,79.48c-1.85,10.77,2.33,21.03,11.17,27.45,8.84,6.42,19.89,7.22,29.56,2.14l71.38-37.53c9.920-5.21,20.8-7.82,31.68-7.82Z';
const STAR = 'M372.2 493.6c-10.8 0-21.7-2.6-31.7-7.9l-71.4-37.5c-8.2-4.3-17.9-4.3-26.1 0l-71.4 37.5c-23.1 12.1-50.6 10.2-71.7-5.2s-31.5-40.9-27.1-66.6l13.6-79.5c1.6-9.1-1.5-18.4-8.1-24.9l-57.7-56.3C1.9 235.1-4.7 208.4 3.4 183.5s29.1-42.6 55-46.3l79.8-11.6c9.1-1.3 17-7.1 21.1-15.4L195 37.9C206.5 14.5 229.9 0 256 0s49.5 14.5 61 37.9l35.7 72.3c4.1 8.3 12 14.1 21.1 15.4l79.8 11.6c25.8 3.8 46.9 21.5 55 46.3s1.5 51.6-17.2 69.8l-57.7 56.3c-6.6 6.4-9.6 15.7-8.1 24.9l13.6 79.5c4.4 25.7-6 51.2-27.1 66.6-11.9 8.6-26 13-40.1 13z';

function Star({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 512 493.6" aria-hidden focusable="false" className="block size-icon-sm">
      <path d={on ? STAR : STAR_EMPTY} fill="currentColor" />
    </svg>
  );
}

const TH = 'box-border py-reports-cell-y px-bs-4 text-start text-body-sm font-medium uppercase text-reports-head-text bg-reports-head-band sticky top-0';
const TD = 'box-border py-bs-4 px-bs-4 text-body leading-books-normal text-reports-cell border-0 border-t border-solid border-reports-rule';

export function ReportList({ title, rows, showFolder = false, onOpen, onToggleFavourite, empty, className }: ReportListProps) {
  return (
    <section
      aria-label={title}
      className={cn(
        'box-border flex flex-col min-w-0 min-h-0 flex-1 overflow-y-auto pb-15',
        'bg-surface-default border border-solid border-reports-card-edge rounded-xlg shadow-reports-card',
        className,
      )}
    >
      <div className="flex items-center gap-2 px-bs-4 py-bs-3 my-bs-1">
        <h2 className="m-0 truncate text-subheading leading-books-normal font-medium text-reports-nav-text">{title}</h2>
        <span className="flex-none px-5 py-bs-1 rounded-full bg-reports-count text-body font-medium text-reports-count-text">{rows.length}</span>
      </div>
      {rows.length ? (
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th scope="col" className={cn(TH, 'w-9/25 ps-15')}>Report Name</th>
              {showFolder ? <th scope="col" className={cn(TH, 'w-11/50')}>Folder</th> : null}
              <th scope="col" className={cn(TH, 'w-1/5')}>Created By</th>
              <th scope="col" className={cn(TH, 'w-13/50')}>Last Visited</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} onClick={() => onOpen(r.id)} className="cursor-pointer hover:bg-reports-head-band">
                <td className={cn(TD, 'ps-15')}>
                  <span className="flex items-center">
                    <button
                      type="button"
                      aria-pressed={r.favourite}
                      aria-label={r.favourite ? `Remove ${r.name} from Favourites` : `Mark ${r.name} as Favorite`}
                      title={r.favourite ? 'Remove from Favourites' : 'Mark as Favorite'}
                      onClick={(e) => { e.stopPropagation(); onToggleFavourite(r.id); }}
                      className={cn(
                        'grid place-items-center flex-none p-0 me-bs-2 border-0 bg-transparent cursor-pointer rounded-sm',
                        r.favourite ? 'text-reports-star-on' : 'text-reports-star hover:text-reports-nav-glyph',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                      )}
                    >
                      <Star on={r.favourite} />
                    </button>
                    <a
                      href={`#report/${r.id}`}
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onOpen(r.id); }}
                      className={cn(
                        'min-w-0 truncate font-medium text-reports-link no-underline hover:underline rounded-sm',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                      )}
                    >
                      {r.name}
                    </a>
                  </span>
                </td>
                {showFolder ? <td className={TD}>{r.folder}</td> : null}
                <td className={TD}>{r.createdBy}</td>
                <td className={TD}>{r.lastVisited ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex flex-col items-center gap-5 py-20 text-center text-body text-reports-nav-text">{empty}</div>
      )}
    </section>
  );
}
