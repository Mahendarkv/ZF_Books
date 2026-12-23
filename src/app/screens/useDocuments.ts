import { useState } from 'react';
import { DOCUMENTS, DOC_FOLDERS } from '../data/documents';
import type { DocFile, DocFolder } from '../data/documents';

/**
 * Documents' state, shared by its nav (DocumentsNav, which Books.tsx hands the
 * shell in place of the sidebar) and its page (Documents): the files, the
 * folders, the current section, and the folder modal / confirmations either
 * side can open.
 */

export type FolderModal = { mode: 'new' } | { mode: 'edit'; id: string } | { mode: 'move'; docIds: string[] };
export type Confirm =
  | { kind: 'delete'; ids: string[] }
  | { kind: 'blocked' }
  | { kind: 'purge'; ids: string[] }
  | { kind: 'empty-trash' }
  | { kind: 'folder'; id: string };

/* ── state shared by the nav and the page ───────────────────────────────────── */

export interface DocumentsStore {
  docs: DocFile[];
  setDocs: React.Dispatch<React.SetStateAction<DocFile[]>>;
  folders: DocFolder[];
  setFolders: React.Dispatch<React.SetStateAction<DocFolder[]>>;
  /** 'all' | 'files' | 'statements' | 'trash' | a folder id. */
  section: string;
  setSection: (s: string) => void;
  folderModal: FolderModal | null;
  setFolderModal: (m: FolderModal | null) => void;
  confirm: Confirm | null;
  setConfirm: (c: Confirm | null) => void;
}

export function useDocumentsStore(): DocumentsStore {
  const [docs, setDocs] = useState<DocFile[]>(DOCUMENTS);
  const [folders, setFolders] = useState<DocFolder[]>(DOC_FOLDERS);
  const [section, setSection] = useState('all');
  const [folderModal, setFolderModal] = useState<FolderModal | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  return { docs, setDocs, folders, setFolders, section, setSection, folderModal, setFolderModal, confirm, setConfirm };
}

