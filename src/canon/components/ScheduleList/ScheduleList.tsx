import { cn } from '../../utils/cn';

/**
 * SCHEDULE LIST — Books' Scheduled Reports (zohobooks_web
 * reports/index/scheduledlist.hbs, schedulelist-rowitem.hbs), in the Reports
 * Center's list card: the title band, then a table — Report Name, Frequency,
 * Scheduled by, Next scheduled on, Email Recipients, Status (green Active / red
 * Inactive), File format — with Books' header band (#F9F9FB, 12px uppercase
 * #6C718A) and rows on #EBEAF2 rules. A row opens its schedule.
 */

export interface ScheduleRow {
  id: string;
  reportName: string;
  /** "Weekly". */
  frequency: string;
  scheduledBy: string;
  /** "14/12/2026 09:00 AM". */
  next: string;
  recipients: string[];
  active: boolean;
  /** "PDF" · "CSV" · "XLS". */
  fileFormat: string;
}

export interface ScheduleListProps {
  title?: string;
  rows: ScheduleRow[];
  onOpen: (id: string) => void;
  className?: string;
}

const TH = 'box-border py-reports-cell-y px-bs-4 text-start text-body-sm font-medium uppercase text-reports-head-text bg-reports-head-band sticky top-0 whitespace-nowrap';
const TD = 'box-border py-bs-4 px-bs-4 text-body leading-books-normal text-reports-cell border-0 border-t border-solid border-reports-rule';

export function ScheduleList({ title = 'Scheduled Reports', rows, onOpen, className }: ScheduleListProps) {
  return (
    <section
      aria-label={title}
      className={cn(
        'box-border flex flex-col min-w-0 min-h-0 flex-1 overflow-y-auto pb-15',
        'bg-surface-default border border-solid border-reports-card-edge rounded-xlg shadow-reports-card',
        className,
      )}
    >
      <h2 className="m-0 p-bs-4 text-books-16 leading-books-normal font-medium text-reports-nav-text">{title}</h2>
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {['Report Name', 'Frequency', 'Scheduled by', 'Next scheduled on', 'Email Recipients', 'Status', 'File format'].map((h) => (
              <th key={h} scope="col" className={TH}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} onClick={() => onOpen(r.id)} className="cursor-pointer hover:bg-reports-head-band">
              <td className={TD}>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpen(r.id); }}
                  className="p-0 m-0 border-0 bg-transparent cursor-pointer text-start text-body font-medium text-reports-link hover:underline focus-visible:outline-2 focus-visible:outline-focus-ring rounded-sm"
                >
                  {r.reportName}
                </button>
              </td>
              <td className={TD}>{r.frequency}</td>
              <td className={TD}>{r.scheduledBy}</td>
              <td className={TD}>{r.next}</td>
              <td className={TD}>
                {r.recipients[0]}
                {r.recipients.length > 1 ? <span className="text-reports-head-text">{` +${r.recipients.length - 1}`}</span> : null}
              </td>
              <td className={cn(TD, r.active ? 'text-success-text' : 'text-danger-text')}>{r.active ? 'Active' : 'Inactive'}</td>
              <td className={TD}>{r.fileFormat}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
