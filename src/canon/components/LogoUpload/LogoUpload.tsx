import { useId, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { cn } from '../../utils/cn';

/**
 * LOGO UPLOAD — an organization logo picker, in Books' two skins (zohobooks_web
 * Common::FileUploadWidget `upload-widget-small` on Organization Profile,
 * layout.scss:5675-5830; Branding's `.item-img-container`, settings.scss /
 * txn-creation.scss), exactly:
 *  · `widget` — empty: a 250 × 80 box, 1px dashed #D7D5E2, radius 6, white,
 *    Books' upload glyph (#838195) and "Upload Your Organization Logo"; on
 *    hover the dash turns #408DFB and the glyph #2762D9. With a logo: the same
 *    label in a solid #F9F9FB strip (to replace it) over a 250 × 120 preview
 *    whose foot holds the red delete glyph.
 *  · `box` — Branding: full width, 100 tall, radius 10, #FBFBFB with a 1px
 *    dashed #DDDDDD edge, the label in Books' blue with the small upload
 *    glyph; once a logo is set it shows the logo alone.
 *
 * Files are read in the browser (a data URL is handed to `onUpload`). Books'
 * rules: gif, jpeg, png or bmp, at most 1MB — anything else is refused with
 * Books' own messages through `onError`. Drag and drop works on both skins.
 */

export interface LogoUploadProps {
  /** The current logo (a URL or data URL), or null. */
  src: string | null;
  onUpload: (dataUrl: string, file: File) => void;
  /** The widget's delete glyph. Books confirms first — do that in the handler. */
  onRemove?: () => void;
  onError?: (message: string) => void;
  variant?: 'widget' | 'box';
  label?: string;
  /** Accepted MIME types. Books: gif, jpeg, png, bmp. */
  accept?: string[];
  /** Bytes. Books: 1024000 (1MB). */
  maxBytes?: number;
  className?: string;
}

const DEFAULT_ACCEPT = ['image/gif', 'image/jpeg', 'image/png', 'image/bmp'];

/*  Books' zfi-upload (widget) and upload-mini (box).  */
function UploadGlyph({ mini = false }: { mini?: boolean }) {
  return mini ? (
    <svg viewBox="-1183 545 512 512" aria-hidden focusable="false" fill="currentColor" className="block flex-none size-upload-glyph">
      <path d="M-986.4 752l34.2-34.2v145.9c0 14 11.2 25.2 25.2 25.2 14 0 25.2-11.2 25.2-25.2V717.8l34.2 34.2c4.9 4.9 11.4 7.3 17.9 7.3s13-2.4 17.9-7.3c9.9-9.9 9.9-25.8 0-35.7l-77.3-77.3c-4.9-4.9-11.4-7.3-17.9-7.3s-13 2.4-17.9 7.3l-77.3 77.3c-9.9 9.9-9.9 25.8 0 35.7 9.8 9.8 25.9 9.8 35.7 0z" />
      <path d="M-763.9 807.7c-13.7.5-24.3 12.2-24.3 25.8V918c0 1-.9 2-2 2h-273.6c-1 0-2-.9-2-2v-84.4c0-13.7-10.7-25.4-24.3-25.8-14.3-.5-26.2 11-26.2 25.2v112.2c0 14 11.2 25.2 25.2 25.2h328c14 0 25.2-11.2 25.2-25.2V833c-.1-14.4-12-25.8-26.3-25.3z" />
    </svg>
  ) : (
    <svg viewBox="0 0 477.981 397.925" aria-hidden focusable="false" fill="currentColor" className="block flex-none size-8">
      <path d="M337.871 89.11 255.661 6.9c-4.6-4.6-10.64-6.9-16.67-6.9s-12.07 2.3-16.67 6.9l-82.21 82.21c-9.2 9.21-9.2 24.13 0 33.34 9.21 9.21 24.14 9.21 33.35 0l41.95-41.95v168.85c0 13.03 10.56 23.58 23.58 23.58s23.58-10.55 23.58-23.58V80.5l41.95 41.95c9.21 9.21 24.14 9.21 33.35 0 9.2-9.21 9.2-24.13 0-33.34Z" />
      <path d="M393.786 397.925H84.195C37.769 397.925 0 357.129 0 306.984V216.81c0-13.021 10.556-23.577 23.577-23.577s23.577 10.556 23.577 23.577v90.174c0 24.144 16.616 43.787 37.041 43.787h309.591c20.425 0 37.041-19.643 37.041-43.787v-91.272c0-13.021 10.556-23.577 23.577-23.577s23.577 10.556 23.577 23.577v91.272c0 50.145-37.77 90.941-84.195 90.941Z" />
    </svg>
  );
}

export function LogoUpload({
  src, onUpload, onRemove, onError, variant = 'widget', label = 'Upload Your Organization Logo',
  accept = DEFAULT_ACCEPT, maxBytes = 1024000, className,
}: LogoUploadProps) {
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const take = (file: File | undefined) => {
    if (!file) return;
    if (!accept.includes(file.type)) {
      const extension = (file.name.split('.').pop() ?? file.type.split('/').pop() ?? '').toLowerCase();
      onError?.(`File types with extension ${extension} are not supported.`);
      return;
    }
    if (file.size > maxBytes) {
      const max = (maxBytes / 1024000).toFixed(maxBytes < 1024000 ? 2 : 0);
      onError?.(`Maximum file size allowed is ${max}MB, please try with different file.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === 'string') onUpload(reader.result, file); };
    reader.readAsDataURL(file);
  };
  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    take(e.target.files?.[0]);
    //  Books resets the input so the same file can be chosen twice in a row.
    e.target.value = '';
  };
  const drop = {
    onDragOver: (e: DragEvent) => { e.preventDefault(); setOver(true); },
    onDragLeave: () => setOver(false),
    onDrop: (e: DragEvent) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); },
  };
  const fileInput = (
    <input
      ref={input}
      id={inputId}
      type="file"
      accept={accept.join(',')}
      onChange={onPick}
      className="sr-only"
    />
  );

  if (variant === 'box') {
    return (
      <div
        {...drop}
        className={cn(
          'relative grid place-items-center box-border w-full h-logo-box-h rounded-xlg',
          'border border-dashed bg-pref-logo-box',
          over ? 'border-pref-focus' : 'border-pref-logo-edge',
          className,
        )}
      >
        {src ? (
          <img src={src} alt="Organization logo" className="block max-w-full max-h-full object-contain" />
        ) : (
          <label htmlFor={inputId} className={cn(
            'inline-flex items-center gap-2 cursor-pointer text-body font-medium text-pref-link rounded-sm',
            'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring',
          )}>
            {fileInput}
            <UploadGlyph mini />
            {label}
          </label>
        )}
      </div>
    );
  }

  const trigger = (
    <label
      htmlFor={inputId}
      className="group/up inline-flex items-center gap-2 cursor-pointer text-body text-pref-ink"
    >
      {fileInput}
      <span className="text-pref-placeholder group-hover/up:text-pref-glyph-hover"><UploadGlyph /></span>
      {label}
    </label>
  );

  if (!src) {
    return (
      <div
        {...drop}
        className={cn(
          'grid place-items-center box-border w-upload-w h-upload-h rounded-md border border-dashed bg-surface-default',
          'transition-colors motion-reduce:transition-none',
          over ? 'border-pref-focus' : 'border-pref-edge hover:border-pref-focus',
          'has-focus-visible:border-solid has-focus-visible:border-pref-focus has-focus-visible:shadow-pref-focus',
          className,
        )}
      >
        {trigger}
      </div>
    );
  }

  return (
    <div {...drop} className={cn('w-upload-w', className)}>
      <div className={cn(
        'grid place-items-center box-border py-3 rounded-t-md border border-solid border-pref-edge bg-pref-disabled',
        'hover:border-pref-focus has-focus-visible:shadow-pref-focus',
      )}>
        {trigger}
      </div>
      <div className="flex flex-col box-border h-upload-preview-h rounded-b-md border border-t-0 border-solid border-pref-edge bg-surface-default">
        <div className="grid flex-1 min-h-0 place-items-center p-2">
          <img src={src} alt="Organization logo" className="block max-w-full max-h-full object-contain" />
        </div>
        {onRemove ? (
          <div className="flex justify-end p-2">
            <button
              type="button"
              title="Delete"
              aria-label="Delete logo"
              onClick={onRemove}
              className={cn(
                'grid place-items-center p-2 m-0 border-0 bg-transparent cursor-pointer text-pref-invalid rounded-sm',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
              )}
            >
              <svg viewBox="0 0 418 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs">
                <path d="M397.98 80.58h-96.74V53.83C301.24 24.15 277.07 0 247.37 0h-78.75c-29.71 0-53.88 24.15-53.88 53.83v26.75H20.02C8.96 80.58 0 89.53 0 100.58s8.96 20 20.02 20h17.38l17.4 310.45c2.54 45.4 40.19 80.97 85.71 80.97h137c45.52 0 83.16-35.57 85.71-80.97l17.4-310.45h17.38c11.06 0 20.02-8.95 20.02-20s-8.96-20-20.02-20Zm-242.2-26.75c0-7.63 6.21-13.83 13.84-13.83h78.75c7.63 0 13.83 6.2 13.83 13.83v26.75H155.78V53.83Zm167.45 374.97c-1.36 24.23-21.45 43.2-45.73 43.2h-137c-24.29 0-44.38-18.98-45.73-43.2L77.5 120.58h263.01l-17.27 308.22Z" />
              </svg>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
