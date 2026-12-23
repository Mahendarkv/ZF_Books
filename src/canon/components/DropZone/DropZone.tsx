import { useState } from 'react';
import type { DragEvent, ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * DROP ZONE — a region that takes files dropped on it. Books' `Common::DragUpload`
 * (the Documents Files inbox wraps its "Drag & Drop Files Here" box in it): the
 * region looks like whatever it wraps until files are dragged over it, then shows
 * a 2px primary ring so the drop target is unmistakable. Picking files is the
 * wrapped content's job (its "Choose files to upload" button); this only adds
 * the drop. Files over `maxBytes` are handed to `onReject` rather than `onFiles`.
 */
export interface DropZoneProps {
  onFiles: (files: File[]) => void;
  /** Called with the files over the size limit, when any are. */
  onReject?: (files: File[]) => void;
  maxBytes?: number;
  disabled?: boolean;
  /** Names the drop target for assistive tech ("Drag & Drop Files Here"). */
  label: string;
  children: ReactNode;
  className?: string;
}

export function DropZone({ onFiles, onReject, maxBytes, disabled = false, label, children, className }: DropZoneProps) {
  const [over, setOver] = useState(false);
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes('Files');
  return (
    <div
      role="group"
      aria-label={label}
      onDragEnter={(e) => { if (!disabled && hasFiles(e)) { e.preventDefault(); setOver(true); } }}
      onDragOver={(e) => { if (!disabled && hasFiles(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }}
      onDrop={(e) => {
        if (disabled) return;
        e.preventDefault();
        setOver(false);
        const files = Array.from(e.dataTransfer.files);
        const ok = maxBytes ? files.filter((f) => f.size <= maxBytes) : files;
        const big = maxBytes ? files.filter((f) => f.size > maxBytes) : [];
        if (big.length) onReject?.(big);
        if (ok.length) onFiles(ok);
      }}
      className={cn('flex flex-col', over && 'outline-2 outline-solid outline-focus-ring outline-offset-2', className)}
    >
      {children}
    </div>
  );
}
