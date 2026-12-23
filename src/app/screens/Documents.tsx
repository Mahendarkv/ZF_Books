import { useId, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ActionBar, Avatar, Banner, Button, Checkbox, DropZone, Field, Inline, InputField, Menu, MiniList, Modal, ModuleNav, PageChrome, PageHeader,
  RadioGroup, Select, SplitView, Stack, Surface, Table, Text, useToast,
} from '@canon';
import type { MenuEntry, MiniListItem, ModuleNavEntry, TableColumn, TableSort } from '@canon';
import {
  ACCEPT, ADD_TO, DOC_FILTERS, DOC_SORTS, DOC_STRINGS as S, DOC_TOASTS, MAX_BYTES, ME_NAME,
  docIcon, formatSize, kindOf,
} from '../data/documents';
import type { DocFile, DocFolder, DocKind } from '../data/documents';
import type { Confirm, DocumentsStore, FolderModal } from './useDocuments';
import { CUSTOMERS } from '../data/customers';
import { VENDORS } from '../data/vendors';
import {
  ALL_DOCUMENTS, CANCEL_CIRCLED, COG, DELETE, DOCUMENT_INBOX, FOLDER, LEFT_ARROW, PLUS, SEARCH, SIMPLE_PLUS, STATEMENT_INBOX,
  ZOOM_IN,
} from '../data/books-glyphs';

/**
 * DOCUMENTS — Books' Documents module (zohobooks_web templates/documents.hbs,
 * documents/{allfiles,inbox,statement-inbox,folder,trash,add-folder}.hbs,
 * components/documents/{document-details,document-list-filter,inbox-intro,
 * move-to-dropdown}.hbs, styles/document-tab.scss), composed from @canon:
 *  · Books hides the sidebar on Documents (`hideNavPane()`) and shows its own
 *    dark nav in its place — `DocumentsNav` below is what Books.tsx hands the
 *    shell instead of Nav: ← Back, All Documents, INBOXES (Files, Bank
 *    Statements), Folders (search, + Add New Folder, a cog menu per folder), Trash;
 *  · each list: the title, "Upload File" (Attach From Desktop / Attach From
 *    Cloud) and the ⋯ sort / export menu; the "Filter By : File Type" band that
 *    turns into the bulk bar (✕, delete, Move to, Add to) on selection;
 *  · a file opens in the 30% details pane beside the list: Move to, Add to, the
 *    cog (Rename, Delete), the name and size, the 275×250 preview with Zoom In,
 *    and "Associated to :";
 *  · the Files inbox's drag-and-drop intro, Bank Statements' auto-upload intro,
 *    the folder modal (Folder Name, Folder Permissions) and Trash (Restore,
 *    Empty Trash, Restore All).
 * Uploads are object URLs: they preview in this session and are gone on reload.
 */

const glyph = (node: ReactNode) => <Stack gap={0} className="size-full">{node}</Stack>;
const fileName = (doc: DocFile) => `${doc.name}.${doc.ext}`;
const today = () => new Date().toLocaleDateString('en-GB');

/* ── the nav (documents.hbs) ────────────────────────────────────────────────── */

export function DocumentsNav({ store, onBack }: { store: DocumentsStore; onBack?: () => void }) {
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const { folders, docs, section } = store;
  const inboxCount = docs.filter((d) => d.inbox === 'files' && !d.trashed).length;
  const stmtCount = docs.filter((d) => d.inbox === 'statements' && !d.trashed).length;
  const shown = folders.filter((f) => f.name.toLowerCase().includes(query.trim().toLowerCase()));

  const entries: ModuleNavEntry[] = [
    { type: 'divider', id: 'div-0' },
    { id: 'all', label: S.all, icon: ALL_DOCUMENTS },
    { type: 'divider', id: 'div-1' },
    { type: 'header', id: 'inboxes', label: S.inboxes },
    { id: 'files', label: S.files, icon: DOCUMENT_INBOX, badge: inboxCount || undefined },
    { id: 'statements', label: S.statements, icon: STATEMENT_INBOX, badge: stmtCount || undefined },
    { type: 'divider', id: 'div-2' },
    {
      type: 'header', id: 'folders', label: S.folders, tall: true,
      actions: [
        ...(folders.length ? [{ label: S.searchFolders, icon: SEARCH, onSelect: () => setSearching(true) }] : []),
        { label: S.addFolder, icon: SIMPLE_PLUS, onSelect: () => store.setFolderModal({ mode: 'new' }) },
      ],
      search: {
        open: searching, value: query, onChange: setQuery, placeholder: S.searchFolders,
        closeLabel: S.closeSearch, closeIcon: CANCEL_CIRCLED, onClose: () => { setSearching(false); setQuery(''); },
      },
    },
    ...(shown.length ? shown.map((f): ModuleNavEntry => ({
      id: f.id, label: f.name, icon: FOLDER,
      menu: {
        label: `${f.name} folder actions`, icon: COG,
        entries: [
          { id: 'edit', label: 'Edit', onSelect: () => store.setFolderModal({ mode: 'edit', id: f.id }) },
          { id: 'delete', label: 'Delete', onSelect: () => store.setConfirm({ kind: 'folder', id: f.id }) },
        ],
      },
    })) : [{
      type: 'note' as const, id: 'no-folders', text: S.noFolders,
      action: searching ? undefined : { label: S.createFolder, onSelect: () => store.setFolderModal({ mode: 'new' }) },
    }]),
  ];

  return (
    <ModuleNav
      title={S.title}
      back={onBack ? { label: S.back, icon: LEFT_ARROW, onSelect: onBack } : undefined}
      entries={entries}
      footer={[{ id: 'trash', label: S.trash, icon: DELETE }]}
      currentId={section}
      onNavigate={store.setSection}
    />
  );
}

/* ── the page ──────────────────────────────────────────────────────────────── */

export function Documents({ store, onNavigate }: {
  store: DocumentsStore;
  /** Opens another section — an associated transaction, or "Add to → New Bill". */
  onNavigate: (section: string, create?: boolean) => void;
}) {
  const toast = useToast();
  const { docs, setDocs, folders, setFolders, section } = store;
  const [filter, setFilter] = useState<'all' | DocKind>('all');
  const [sort, setSort] = useState<TableSort>({ columnId: 'uploadedOn', direction: 'desc' });
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  const filterRef = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ id: string; el: HTMLElement; docIds?: string[] } | null>(null);
  const [pick, setPick] = useState<{ kind: 'customer' | 'vendor' | 'account'; docIds: string[] } | null>(null);
  const [renaming, setRenaming] = useState(false);
  const fileInputId = useId();

  const isTrash = section === 'trash';
  const folder = folders.find((f) => f.id === section);
  const title = section === 'all' ? S.all : section === 'files' ? S.files : section === 'statements' ? S.statements
    : isTrash ? S.trash : folder?.name ?? S.all;

  //  A section switch from the nav clears what the page held for the old one.
  const [seen, setSeen] = useState(section);
  if (seen !== section) { setSeen(section); setSelected(new Set()); setOpenId(null); setFilter('all'); }

  const inSection = (d: DocFile) => (isTrash ? d.trashed : !d.trashed && (
    section === 'all' ? true : section === 'files' ? d.inbox === 'files'
      : section === 'statements' ? d.inbox === 'statements' : d.folderId === section));
  const folderLabel = (d: DocFile) => (d.folderId ? folders.find((f) => f.id === d.folderId)?.name ?? ''
    : d.inbox === 'files' ? S.files : d.inbox === 'statements' ? S.statements : '');

  const rows = useMemo(() => {
    const list = docs.filter(inSection).filter((d) => filter === 'all' || kindOf(d.ext) === filter);
    const val = (d: DocFile): string | number => (sort.columnId === 'uploadedOn' ? d.at
      : sort.columnId === 'uploadedBy' ? d.uploadedBy : sort.columnId === 'folder' ? folderLabel(d) : fileName(d).toLowerCase());
    return [...list].sort((a, b) => {
      const x = val(a); const y = val(b);
      const c = x < y ? -1 : x > y ? 1 : 0;
      return sort.direction === 'asc' ? c : -c;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docs, section, filter, sort, folders]);

  const open = openId ? docs.find((d) => d.id === openId && inSection(d)) : undefined;

  /* ── actions ── */
  const upload = (files: FileList | File[]) => {
    const list = [...files];
    if (!list.length) return;
    const ok = list.filter((f) => f.size <= MAX_BYTES);
    if (ok.length < list.length) toast.error(DOC_TOASTS.tooBig);
    if (!ok.length) return;
    const now = Date.now();
    const added: DocFile[] = ok.map((f, i) => {
      const dot = f.name.lastIndexOf('.');
      return {
        id: `doc-${now}-${i}`, name: dot > 0 ? f.name.slice(0, dot) : f.name, ext: dot > 0 ? f.name.slice(dot + 1).toLowerCase() : '',
        bytes: f.size, uploadedBy: ME_NAME, uploadedOn: today(), at: now + i,
        folderId: folder ? folder.id : null,
        inbox: folder ? null : section === 'statements' ? 'statements' : 'files',
        associations: [], url: URL.createObjectURL(f), trashed: false,
      };
    });
    setDocs((all) => [...added, ...all]);
    toast.success(DOC_TOASTS.uploaded(added.length));
  };
  const chooseFiles = () => (document.getElementById(fileInputId) as HTMLInputElement | null)?.click();
  const askDelete = (ids: string[]) => {
    const blocked = docs.some((d) => ids.includes(d.id) && d.associations.length);
    store.setConfirm(blocked ? { kind: 'blocked' } : { kind: 'delete', ids });
  };
  const trash = (ids: string[]) => {
    setDocs((all) => all.map((d) => (ids.includes(d.id) ? { ...d, trashed: true, deletedOn: today() } : d)));
    setSelected(new Set()); if (openId && ids.includes(openId)) setOpenId(null);
    toast.success(DOC_TOASTS.deleted);
  };
  const restore = (ids: string[]) => {
    setDocs((all) => all.map((d) => (ids.includes(d.id) ? { ...d, trashed: false, deletedOn: undefined,
      folderId: d.folderId && folders.some((f) => f.id === d.folderId) ? d.folderId : null,
      inbox: d.folderId && folders.some((f) => f.id === d.folderId) ? d.inbox : d.inbox ?? (d.associations.length ? null : 'files') } : d)));
    setSelected(new Set()); if (openId && ids.includes(openId)) setOpenId(null);
    toast.success(DOC_TOASTS.restored);
  };
  const purge = (ids: string[]) => {
    setDocs((all) => all.filter((d) => {
      if (!ids.includes(d.id)) return true;
      if (d.url) URL.revokeObjectURL(d.url);
      return false;
    }));
    setSelected(new Set()); if (openId && ids.includes(openId)) setOpenId(null);
    toast.success(DOC_TOASTS.purged);
  };
  const move = (ids: string[], target: { folderId: string } | { inbox: 'files' }) => {
    setDocs((all) => all.map((d) => (!ids.includes(d.id) ? d : 'folderId' in target
      ? { ...d, folderId: target.folderId, inbox: null } : { ...d, folderId: null, inbox: 'files' })));
    setSelected(new Set());
    toast.success(DOC_TOASTS.moved);
  };
  const exportCsv = () => {
    const head = ['File Name', 'Uploaded By', 'Uploaded On', 'Associated to', 'Folder'];
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const lines = [head, ...rows.map((d) => [fileName(d), d.uploadedBy, d.uploadedOn,
      d.associations.map((a) => `${a.entity}: ${a.name}`).join('; '), folderLabel(d)])].map((r) => r.map(esc).join(','));
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'Documents.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  /* ── menus (one at a time, anchored to the button that opened it) ── */
  const openMenu = (id: string, el: HTMLElement | null, docIds?: string[]) => {
    if (!el) return;
    setMenu((m) => (m?.id === id ? null : { id, el, docIds }));
  };
  const toggleMenu = (id: string, docIds?: string[]) => (e: React.MouseEvent<HTMLElement>) => openMenu(id, e.currentTarget, docIds);
  //  An ActionBar action hands back no event, so its menu anchors to the
  //  control the click just focused.
  //  Falls back to the bar's button by its label where a click does not focus
  //  (Safari).
  const fromBar = (id: string, label: string) => () => {
    const focused = document.activeElement;
    const el = focused instanceof HTMLButtonElement && focused.textContent?.trim() === label ? focused
      : [...document.querySelectorAll('button')].find((x) => x.textContent?.trim() === label) ?? null;
    openMenu(id, el, [...selected]);
  };
  const menuEntriesFor = (id: string, ids: string[] = []): MenuEntry[] => {
    if (id === 'more') {
      return [
        { heading: S.sortBy },
        ...DOC_SORTS.filter((s) => !isTrash || s.id !== 'folder').map((s) => ({
          id: s.id, label: s.label, checked: sort.columnId === s.id,
          onSelect: () => setSort((cur) => ({ columnId: s.id, direction: cur.columnId === s.id && cur.direction === 'asc' ? 'desc' : 'asc' })),
        })),
        { separator: true },
        ...(isTrash ? [
          { id: 'restore-all', label: S.restoreAll, icon: 'refresh' as const, disabled: !rows.length, onSelect: () => restore(rows.map((d) => d.id)) },
          { id: 'empty', label: S.emptyTrash, icon: 'delete' as const, tone: 'danger' as const, disabled: !rows.length,
            onSelect: () => store.setConfirm({ kind: 'empty-trash' }) },
        ] : [
          { id: 'cloud', label: S.fromCloud, icon: 'upload' as const, onSelect: () => toast.info(DOC_TOASTS.cloud) },
          { id: 'export', label: S.exportDetails, icon: 'export' as const, onSelect: exportCsv },
        ]),
      ];
    }
    if (id === 'filter') {
      return DOC_FILTERS.map((f) => ({
        id: f.id, label: f.label, checked: filter === f.id, onSelect: () => { setFilter(f.id); setSelected(new Set()); },
      }));
    }
    if (id === 'upload') {
      return [
        { id: 'desktop', label: S.fromDesktop, onSelect: chooseFiles },
        { id: 'cloud', label: S.fromCloud, onSelect: () => toast.info(DOC_TOASTS.cloud) },
      ];
    }
    if (id === 'move') {
      const here = docs.filter((d) => ids.includes(d.id));
      return [
        ...(here.every((d) => d.inbox === 'files') ? [] : [{ id: 'inbox', label: S.inbox, onSelect: () => move(ids, { inbox: 'files' }) }]),
        { heading: S.folders.toUpperCase() },
        ...folders.filter((f) => !here.every((d) => d.folderId === f.id)).map((f) => ({
          id: f.id, label: f.name, onSelect: () => move(ids, { folderId: f.id }),
        })),
        { separator: true },
        { id: 'new', label: S.newFolder, icon: glyph(PLUS), onSelect: () => store.setFolderModal({ mode: 'move', docIds: ids }) },
      ];
    }
    if (id === 'addto') {
      return ADD_TO.map((e, i): MenuEntry => ('separator' in e ? { separator: true } : 'create' in e ? {
        id: e.id, label: e.label,
        onSelect: () => (e.create === 'vendor-credits'
          ? toast.info('Vendor Credits is not part of this preview.') : onNavigate(e.create, true)),
      } : { id: `${e.id}-${i}`, label: e.label, onSelect: () => setPick({ kind: e.pick, docIds: ids }) }));
    }
    if (id === 'cog' && open) {
      return [
        { id: 'rename', label: S.rename, onSelect: () => setRenaming(true) },
        { id: 'delete', label: 'Delete', onSelect: () => askDelete([open.id]) },
      ];
    }
    return [];
  };
  const menuEntries = () => (menu ? menuEntriesFor(menu.id, menu.docIds ?? []) : []);

  /* ── header: the section as the view, Upload as the CTA, ⋯ and the file-type filter ── */
  const sections = [
    { id: 'all', label: S.all }, { id: 'files', label: S.files }, { id: 'statements', label: S.statements },
    ...folders.map((f) => ({ id: f.id, label: f.name })), { id: 'trash', label: S.trash },
  ];
  const changeSection = (id: string) => { store.setSection(id); setViewMenuOpen(false); };
  const header = (
    <PageHeader
      type="list"
      title={title}
      views={sections}
      onViewChange={changeSection}
      viewMenuOpen={viewMenuOpen}
      onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
      cta={isTrash ? undefined : { label: S.upload, icon: 'upload', onSelect: chooseFiles }}
      trailing={[
        {
          id: 'more', label: 'More actions for Documents', icon: 'more', ref: moreRef, expanded: menu?.id === 'more',
          onSelect: () => openMenu('more', moreRef.current),
        },
        ...(rows.length || filter !== 'all' ? [{
          id: 'filter', label: `${S.filterBy} ${S.fileType}`, icon: 'filter' as const, ref: filterRef, expanded: menu?.id === 'filter',
          onSelect: () => openMenu('filter', filterRef.current),
        }] : []),
      ]}
    />
  );

  /* ── the bulk bar (document-list-filter.hbs's selection state) ── */
  const bulk = (density?: 'compact') => (selected.size ? (
    <ActionBar
      density={density}
      count={selected.size}
      total={rows.length}
      primary={isTrash
        ? { id: 'restore', label: S.restore, onSelect: () => restore([...selected]) }
        : { id: 'addto', label: S.addTo, onSelect: fromBar('addto', S.addTo) }}
      actions={isTrash
        ? [{ id: 'purge', label: 'Delete', onSelect: () => store.setConfirm({ kind: 'purge', ids: [...selected] }) }]
        : [
          { id: 'move', label: S.moveTo, onSelect: fromBar('move', S.moveTo) },
          { id: 'delete', label: 'Delete', onSelect: () => askDelete([...selected]) },
        ]}
      onClear={() => setSelected(new Set())}
    />
  ) : undefined);

  /* ── table ── */
  const openDoc = (d: DocFile) => { setOpenId(d.id); setRenaming(false); };
  const nameCell = (d: DocFile) => (
    <Inline gap={3} align="center" className="min-w-0">
      <img src={docIcon(d.ext)} alt="" width={16} height={16} className="flex-none" />
      <Text as="a" href="#" tone="link" weight="medium" truncate onClick={() => openDoc(d)}>{fileName(d)}</Text>
    </Inline>
  );
  const assoc = (d: DocFile) => (d.associations.length ? (
    <Stack gap={1}>
      {d.associations.map((a) => (
        <Text key={a.entity + a.name} as="span" size="body">{a.entity}: {a.name}</Text>
      ))}
    </Stack>
  ) : null);
  const by = (d: DocFile) => (d.uploadedBy === ME_NAME ? S.me : d.uploadedBy);
  const byCell = (d: DocFile) => (
    <Inline gap={3} align="center" grow>
      <Avatar name={by(d)} />
      <Text as="span" truncate>{by(d)}</Text>
    </Inline>
  );
  const col = {
    name: { id: 'name', header: 'File Name', sortable: true, cell: nameCell },
    uploadedBy: { id: 'uploadedBy', header: 'Uploaded By', sortable: true, cell: byCell },
    uploadedOn: { id: 'uploadedOn', header: 'Uploaded On', sortable: true, cell: (d: DocFile) => <Text as="span">{d.uploadedOn}</Text> },
    assoc: { id: 'assoc', header: 'Associated to', cell: assoc },
    folder: { id: 'folder', header: 'Folder', sortable: true, cell: (d: DocFile) => <Text as="span" tone="secondary">{folderLabel(d)}</Text> },
    details: { id: 'details', header: 'Details', cell: () => null },
  } satisfies Record<string, TableColumn<DocFile>>;
  const columns: TableColumn<DocFile>[] = isTrash ? [col.name, col.uploadedBy, col.uploadedOn]
    : section === 'files' || section === 'statements' ? [col.name, col.details, col.uploadedBy, col.uploadedOn]
      : folder ? [col.name, col.uploadedBy, col.uploadedOn, col.assoc]
        : [col.name, col.uploadedBy, col.uploadedOn, col.assoc, col.folder];
  const emptyMsg = isTrash ? S.trashEmpty : DOC_FILTERS.find((f) => f.id === filter)?.empty ?? DOC_FILTERS[0].empty;

  const items: MiniListItem[] = rows.map((d) => ({
    id: d.id, name: fileName(d), amount: formatSize(d.bytes), meta: [by(d), d.uploadedOn],
  }));

  /* ── the intros ── */
  const filesIntro = (
    <Stack gap={0} align="center" className="flex-1 min-h-0 overflow-auto py-bs-8 border-0 border-t border-solid border-list-rule">
      <DropZone label={S.dragDrop} maxBytes={MAX_BYTES} onFiles={upload} onReject={() => toast.error(DOC_TOASTS.tooBig)}
        className="w-doc-intro max-w-full box-border border-2 border-solid border-documents-upload-edge rounded-doc-upload overflow-hidden">
        <Stack gap={0} align="center" className="py-bs-8 text-center">
          <Stack gap={0} className="h-bs-8" />
          <img src="/illustrations/books/documents/cloud.png" alt="" width={110} height={70} className="mb-8" />
          <Text size="body-lg" weight="semibold" className="mb-3">{S.dragDrop}</Text>
          <Text size="body-sm" tone="secondary">{S.uploadHint}</Text>
          <Stack gap={0} className="mt-bs-3">
            <Button aria-haspopup="menu" aria-expanded={menu?.id === 'upload'} onClick={toggleMenu('upload')}>{S.choose}</Button>
          </Stack>
          <Stack gap={0} className="h-bs-8" />
        </Stack>
        <Inline gap={0} align="center" className="py-bs-3 bg-documents-mailin">
          <img src="/illustrations/books/documents/mail.png" alt="" width={40} height={40} className="ms-bs-7 me-bs-4 my-bs-5" />
          <Stack gap={2}>
            <Text size="body" weight="semibold">{S.viaEmail}</Text>
            <Text size="body-sm" tone="secondary">
              <Text as="a" size="inherit" tone="link" href="#" onClick={() => toast.info(DOC_TOASTS.configure)}>{S.configure}</Text> {S.escape}
            </Text>
          </Stack>
        </Inline>
      </DropZone>
    </Stack>
  );
  const stmtIntro = (
    <Stack gap={0} align="center" className="flex-1 min-h-0 overflow-auto pt-bs-9 pb-bs-3 px-10 text-center">
      <Stack gap={6} align="center" className="w-doc-intro max-w-full">
        <Text size="title" weight="bold">{S.stmtHeading}</Text>
        <img src="/illustrations/books/documents/statement-inbox.png" alt="" className="w-7/10 h-auto" />
        <Inline gap={6} justify="center" className="w-full">
          {S.stmtSteps.map((s, i) => (
            <Text key={s} size="body-sm" className="flex-1">{i + 1}.&nbsp;{s}</Text>
          ))}
        </Inline>
        <Button onClick={() => toast.info(DOC_TOASTS.enable)}>{S.enableNow}</Button>
        <Text size="body-sm" tone="secondary">{S.stmtHow}</Text>
        <Text size="subheading" className="mt-bs-5">{S.stmtWork}</Text>
        <img src="/illustrations/books/documents/flowchart-statement-inbox.png" alt={S.stmtFlowAlt} className="w-full h-auto" />
      </Stack>
    </Stack>
  );
  const showIntro = !rows.length && filter === 'all' && (section === 'files' || section === 'statements');

  return (
    <>
      <input id={fileInputId} type="file" multiple accept={ACCEPT} hidden aria-hidden tabIndex={-1}
        onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ''; }} />
      {open ? (
        <SplitView
          list={(
            <MiniList
              label={title}
              items={items}
              activeId={open.id}
              onActivate={(id) => { setOpenId(id); setRenaming(false); }}
              selection={{ selected, onChange: setSelected }}
              views={sections}
              viewId={section}
              onViewChange={changeSection}
              onCreate={isTrash ? undefined : chooseFiles}
              moreEntries={menuEntriesFor('more')}
              bar={bulk('compact')}
            />
          )}
        >
          <DocumentDetails
            key={open.id}
            doc={open}
            trash={isTrash}
            renaming={renaming}
            onRenamed={(name) => {
              setRenaming(false);
              if (name && name !== open.name) {
                setDocs((all) => all.map((d) => (d.id === open.id ? { ...d, name } : d)));
                toast.success(DOC_TOASTS.renamed);
              }
            }}
            onClose={() => setOpenId(null)}
            onMenu={(id) => toggleMenu(id, [open.id])}
            menuOpen={menu?.id}
            onRestore={() => restore([open.id])}
            onPurge={() => store.setConfirm({ kind: 'purge', ids: [open.id] })}
            onOpenAssociation={(s) => onNavigate(s)}
          />
        </SplitView>
      ) : (
        <Stack gap={0} className="h-full min-h-0">
          <PageChrome bar={bulk()}>{header}</PageChrome>
          {showIntro ? (section === 'files' ? filesIntro : stmtIntro) : (
            <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
              <Table
                caption={`${title} — ${rows.length} files`}
                columns={columns}
                rows={rows}
                rowKey={(d) => d.id}
                sort={sort}
                onSortChange={setSort}
                placement="page"
                selection={{
                  selected, onChange: setSelected,
                  allLabel: `Select all ${rows.length} documents`, rowLabel: (d) => `Select ${fileName(d)}`,
                }}
                empty={<Text tone="secondary">{emptyMsg}</Text>}
              />
            </Surface>
          )}
        </Stack>
      )}

      <Menu anchor={menu?.el ?? null} open={Boolean(menu)} onClose={() => setMenu(null)}
        align={menu?.id === 'more' || menu?.id === 'cog' ? 'end' : 'start'}
        label={menu?.id === 'addto' ? S.addTo : menu?.id === 'move' ? S.moveTo : menu?.id === 'upload' ? S.choose : 'More Actions'}
        entries={menuEntries()} />

      <FolderModalView store={store} onSaved={(f, mode, docIds) => {
        if (mode === 'move' && docIds) move(docIds, { folderId: f.id });
        toast.success(mode === 'edit' ? DOC_TOASTS.folderUpdated : DOC_TOASTS.folderCreated);
      }} />

      <PickModal pick={pick} onClose={() => setPick(null)} onSave={(kind, name) => {
        const entity = kind === 'customer' ? 'Customer' : kind === 'vendor' ? 'Vendor' : 'Account';
        setDocs((all) => all.map((d) => (pick?.docIds.includes(d.id)
          ? { ...d, associations: [...d.associations, { entity, name, section: kind === 'customer' ? 'customers' : kind === 'vendor' ? 'vendors' : 'chart-of-accounts' }] }
          : d)));
        setSelected(new Set()); setPick(null);
        toast.success(DOC_TOASTS.attached);
      }} />

      <ConfirmView store={store} onConfirm={(c) => {
        if (c.kind === 'delete') trash(c.ids);
        else if (c.kind === 'purge') purge(c.ids);
        else if (c.kind === 'empty-trash') purge(docs.filter((d) => d.trashed).map((d) => d.id));
        else if (c.kind === 'folder') {
          setDocs((all) => all.map((d) => (d.folderId === c.id ? { ...d, folderId: null, trashed: true, deletedOn: today() } : d)));
          setFolders((all) => all.filter((f) => f.id !== c.id));
          if (section === c.id) store.setSection('all');
          toast.success(DOC_TOASTS.folderDeleted);
        }
        store.setConfirm(null);
      }} />
    </>
  );
}

/* ── details (document-details.hbs) ───────────────────────────────────────── */

function DocumentDetails({ doc, trash, renaming, onRenamed, onClose, onMenu, menuOpen, onRestore, onPurge, onOpenAssociation }: {
  doc: DocFile;
  trash: boolean;
  renaming: boolean;
  onRenamed: (name: string) => void;
  onClose: () => void;
  onMenu: (id: string) => (e: React.MouseEvent<HTMLElement>) => void;
  menuOpen?: string;
  onRestore: () => void;
  onPurge: () => void;
  onOpenAssociation: (section: string) => void;
}) {
  const [name, setName] = useState(doc.name);
  const [zoom, setZoom] = useState(false);
  const isImage = kindOf(doc.ext) === 'image';
  const zoomIn = () => {
    if (doc.url && !isImage) window.open(doc.url, '_blank', 'noopener,noreferrer');
    else setZoom(true);
  };
  const preview = isImage && doc.url
    ? <img src={doc.url} alt={fileName(doc)} className="max-w-full max-h-full object-contain" />
    : <img src={docIcon(doc.ext)} alt="" width={96} height={96} />;

  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={3} align="center" justify="between" className="flex-none px-bs-6 py-bs-3">
        <Inline gap={3} align="center">
          {trash ? (
            <>
              <Button emphasis="secondary" size="sm" onClick={onRestore}>{S.restore}</Button>
              <Button emphasis="secondary" size="sm" icon={glyph(DELETE)} label={S.deleteFile} onClick={onPurge} />
            </>
          ) : (
            <>
              <Button emphasis="secondary" size="sm" aria-haspopup="menu" aria-expanded={menuOpen === 'move'} onClick={onMenu('move')}>{S.moveTo}</Button>
              <Button size="sm" aria-haspopup="menu" aria-expanded={menuOpen === 'addto'} onClick={onMenu('addto')}>{S.addTo}</Button>
              <Button emphasis="secondary" size="sm" icon={glyph(COG)} label="Settings" aria-haspopup="menu"
                aria-expanded={menuOpen === 'cog'} onClick={onMenu('cog')} />
            </>
          )}
        </Inline>
        <Button emphasis="tertiary" intent="neutral" icon={glyph(CANCEL_CIRCLED)} label={S.closeFile} onClick={onClose} />
      </Inline>
      <Stack gap={0} className="flex-1 min-h-0 overflow-auto px-10 pt-bs-5 pb-bs-9">
        <Stack gap={0} className="mt-bs-3 mb-bs-4 ms-bs-6">
          {renaming ? (
            <form
              onSubmit={(e) => { e.preventDefault(); onRenamed(name.trim()); }}
              onBlur={() => onRenamed(name.trim())}
              onKeyDown={(e) => { if (e.key === 'Escape') { setName(doc.name); onRenamed(doc.name); } }}
            >
              <Inline gap={2} align="center">
                <InputField aria-label="File Name" value={name} onChange={(e) => setName(e.target.value)} className="flex-1" />
                <Text size="body-sm" tone="secondary">.{doc.ext}</Text>
              </Inline>
            </form>
          ) : (
            <Text size="subheading" weight="regular" className="break-all">
              {fileName(doc)}<Text as="span" size="body-sm" tone="secondary"> - {formatSize(doc.bytes)}</Text>
            </Text>
          )}
        </Stack>
        <Stack gap={0} className="w-full mb-bs-9">
          <Stack gap={0} align="center" justify="center"
            className="relative w-doc-preview-w h-doc-preview-h mx-auto border-0 border-b border-dashed border-documents-preview-edge">
            {preview}
            <Stack gap={0} className="absolute end-0 bottom-0">
              <Button emphasis="tertiary" intent="neutral" icon={glyph(ZOOM_IN)} label={S.zoomIn} onClick={zoomIn} />
            </Stack>
          </Stack>
        </Stack>
        {trash ? null : (
          <Stack gap={0}>
            <Text as="h2" size="label" tone="secondary" className="uppercase">{S.associatedTo}&nbsp;:</Text>
            <Stack gap={3} className="py-bs-5">
              {doc.associations.length ? doc.associations.map((a) => (
                <Inline key={a.entity + a.name} gap={0} align="start">
                  <Text size="body" tone="secondary" className="w-1/3 flex-none capitalize">{a.entity}</Text>
                  <Text as="a" size="body" tone="link" href="#" onClick={() => onOpenAssociation(a.section)}>{a.name}</Text>
                </Inline>
              )) : <Text size="body" className="italic">{S.noAssociated}</Text>}
            </Stack>
          </Stack>
        )}
      </Stack>

      <Modal open={zoom} title={fileName(doc)} width="xl" onRequestClose={() => setZoom(false)}>
        <Stack gap={4} align="center" className="py-bs-5">
          {isImage && doc.url
            ? <img src={doc.url} alt={fileName(doc)} className="max-w-full h-auto" />
            : (
              <>
                <img src={docIcon(doc.ext)} alt="" width={128} height={128} />
                <Text size="body" tone="secondary">{fileName(doc)} - {formatSize(doc.bytes)}</Text>
              </>
            )}
        </Stack>
      </Modal>
    </Stack>
  );
}

/* ── the folder modal (add-folder.hbs) ────────────────────────────────────── */

const USERS = [
  { value: 'role-admin', label: 'Admin', description: 'Role' },
  { value: 'role-staff', label: 'Staff', description: 'Role' },
  { value: 'user-me', label: ME_NAME, description: 'User' },
];

function FolderModalView({ store, onSaved }: {
  store: DocumentsStore;
  onSaved: (folder: DocFolder, mode: FolderModal['mode'], docIds?: string[]) => void;
}) {
  const m = store.folderModal;
  const base = m?.mode === 'edit' ? store.folders.find((f) => f.id === m.id) : undefined;
  const key = m ? `${m.mode}-${base?.id ?? ''}` : 'closed';
  return m ? <FolderForm key={key} mode={m.mode} base={base} store={store}
    docIds={m.mode === 'move' ? m.docIds : undefined} onSaved={onSaved} /> : null;
}

function FolderForm({ mode, base, store, docIds, onSaved }: {
  mode: FolderModal['mode'];
  base?: DocFolder;
  store: DocumentsStore;
  docIds?: string[];
  onSaved: (folder: DocFolder, mode: FolderModal['mode'], docIds?: string[]) => void;
}) {
  const [name, setName] = useState(base?.name ?? '');
  const [shared, setShared] = useState<'all' | 'custom'>(base?.shared ?? 'all');
  const [users, setUsers] = useState<string[]>(base?.users ?? []);
  const [errors, setErrors] = useState<string[]>([]);
  const close = () => store.setFolderModal(null);
  const save = () => {
    const e: string[] = [];
    if (!name.trim()) e.push(S.folderNameEmpty);
    if (shared === 'custom' && !users.length) e.push(S.folderRoleEmpty);
    setErrors(e);
    if (e.length) return;
    const folder: DocFolder = { id: base?.id ?? `fld-${Date.now()}`, name: name.trim(), shared, users: shared === 'custom' ? users : [] };
    store.setFolders((all) => (base ? all.map((f) => (f.id === base.id ? folder : f)) : [...all, folder]));
    onSaved(folder, mode, docIds);
    close();
  };
  return (
    <Modal
      open
      width="sm"
      title={mode === 'edit' ? S.editFolder : S.newFolder}
      onRequestClose={close}
      primaryAction={{ label: 'Save', onSelect: save }}
      secondaryAction={{ label: 'Cancel', onSelect: close }}
    >
      <Stack gap={8}>
        {errors.length ? (
          <Banner tone="danger">
            <Stack gap={1}>{errors.map((m) => <Text key={m} as="span" size="body" tone="inherit">{m}</Text>)}</Stack>
          </Banner>
        ) : null}
        <Field label={S.folderName} required value={name} onChange={(e) => setName(e.target.value)}
          error={errors.includes(S.folderNameEmpty)} message={errors.includes(S.folderNameEmpty) ? S.folderNameEmpty : undefined} />
        <Stack gap={4}>
          <RadioGroup label={S.folderPermissions} required value={shared} onChange={(v) => setShared(v as 'all' | 'custom')}
            options={[{ value: 'all', label: S.folderPublic }, { value: 'custom', label: S.folderCustom }]} />
          {shared === 'custom' ? (
            <Stack gap={3} className="px-8">
              <Text size="body" tone="secondary">{S.customUsers}</Text>
              {USERS.map((u) => (
                <Checkbox key={u.value} label={u.label} description={u.description}
                  error={errors.includes(S.folderRoleEmpty)}
                  selection={users.includes(u.value) ? 'checked' : 'unchecked'}
                  onSelectionChange={(n) => setUsers((cur) => (n === 'checked' ? [...cur, u.value] : cur.filter((x) => x !== u.value)))} />
              ))}
            </Stack>
          ) : null}
        </Stack>
        <Banner tone="info">{S.folderNote}</Banner>
      </Stack>
    </Modal>
  );
}

/* ── "Add to" Customer / Vendor / Account ─────────────────────────────────── */

const ACCOUNTS = ['Petty Cash', 'Undeposited Funds', 'Sales', 'Other Expenses', 'Cost of Goods Sold', 'Office Supplies'];

function PickModal({ pick, onClose, onSave }: {
  pick: { kind: 'customer' | 'vendor' | 'account' } | null;
  onClose: () => void;
  onSave: (kind: 'customer' | 'vendor' | 'account', name: string) => void;
}) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  if (!pick) return null;
  const label = pick.kind === 'customer' ? 'Customer' : pick.kind === 'vendor' ? 'Vendor' : 'Account';
  const options = (pick.kind === 'customer' ? CUSTOMERS.map((c) => c.displayName)
    : pick.kind === 'vendor' ? VENDORS.map((v) => v.displayName) : ACCOUNTS).map((n) => ({ value: n, label: n }));
  const close = () => { setValue(''); setError(false); onClose(); };
  return (
    <Modal open width="sm" title={`${S.addTo} ${label}`} onRequestClose={close}
      primaryAction={{ label: 'Save', onSelect: () => { if (!value) { setError(true); return; } onSave(pick.kind, value); setValue(''); } }}
      secondaryAction={{ label: 'Cancel', onSelect: close }}>
      <Field label={`${label} Name`} required error={error} message={error ? `Select a ${label.toLowerCase()}.` : undefined}>
        {({ id, required, describedBy }) => (
          <Select id={id} required={required} error={error} ariaDescribedBy={describedBy} options={options} value={value}
            placeholder={`Select ${label}`} onChange={(v) => { setValue(v); setError(false); }} />
        )}
      </Field>
    </Modal>
  );
}

/* ── confirmations ────────────────────────────────────────────────────────── */

function ConfirmView({ store, onConfirm }: { store: DocumentsStore; onConfirm: (c: Confirm) => void }) {
  const c = store.confirm;
  if (!c) return null;
  const close = () => store.setConfirm(null);
  if (c.kind === 'blocked') {
    return (
      <Modal open variant="confirm" width="sm" title={S.deleteTitle} onRequestClose={close}
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        primaryAction={{ label: 'OK', onSelect: close }}>
        <Text size="body">{S.cannotDelete}</Text>
      </Modal>
    );
  }
  const text = c.kind === 'folder' ? S.deleteFolderConfirm : c.kind === 'delete' ? S.deleteConfirm : S.trashConfirm;
  return (
    <Modal open variant="confirm" width="sm" title={c.kind === 'folder' ? 'Delete Folder' : S.deleteTitle} onRequestClose={close}
      icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
      primaryAction={{ label: c.kind === 'empty-trash' ? S.emptyTrash : 'Delete', onSelect: () => onConfirm(c) }}
      secondaryAction={{ label: 'Cancel', onSelect: close }}>
      <Text size="body">{text}</Text>
    </Modal>
  );
}
