/* ============================================================================
   THE PUBLIC API OF THE ZF DESIGN CANNON.
   ----------------------------------------------------------------------------
   src/app/** may import from '@canon' and from nothing else. Deep imports such
   as '@canon/components/Button/Button' are rejected by
   scripts/check-boundaries.mjs.

   Consequence: every component's internals — file layout, class names, even
   which library it wraps — can be refactored without touching a single screen.

   RULES FOR THIS FILE
   1. Only `stable` components appear here. Anything in _incoming/ must NOT be
      exported, or screens could consume an unapproved component.
   2. Every export here needs a matching entry in registry.json. The boundary
      check fails on any mismatch in either direction.
   ========================================================================= */

/* ── Primitives ───────────────────────────────────────────────────────────── */
export { Stack, Inline, Text, Surface } from './primitives';
export type {
  StackProps, InlineProps, TextProps, SurfaceProps,
  TextSize, TextWeight, TextTone, Gap,
} from './primitives';

/* ── Icons ────────────────────────────────────────────────────────────────── */
export { Icon } from './icons';
export type { IconProps, IconName } from './icons';

/* ── Components ───────────────────────────────────────────────────────────── */
//  Only the component is public. STATUS_FAMILIES and STATUS_BADGE_STATUSES stay
//  internal: rule 5 requires a registry entry per '@canon' export, and neither is
//  a component. Stories import them directly from the folder. If a screen ever
//  needs a status legend, that is the moment to decide how the list is surfaced —
//  not now, on a guess.
export { DescriptionList } from './components/DescriptionList/DescriptionList';
export type { DescriptionListProps, DescriptionListItem } from './components/DescriptionList/DescriptionList';
export { Banner } from './components/Banner/Banner';
export type { BannerProps } from './components/Banner/Banner';
export { StatusBadge } from './components/StatusBadge/StatusBadge';
export type { StatusBadgeProps, StatusBadgeStatus, StatusBadgeEmphasis } from './components/StatusBadge/StatusBadge';
//  Beside StatusBadge because that is what it is defined against, and the pair
//  must be easy to compare when someone reaches for the wrong one: StatusBadge
//  is the state of a RECORD, FeatureBadge is a fact about the SOFTWARE.
export { FeatureBadge } from './components/FeatureBadge/FeatureBadge';
export type { FeatureBadgeProps } from './components/FeatureBadge/FeatureBadge';

/* ── Action ───────────────────────────────────────────────────────────────── */
export { Button } from './components/Button/Button';
export type { ButtonProps, ButtonIntent, ButtonEmphasis, ButtonSize } from './components/Button/Button';
export { Pill } from './components/Pill/Pill';
export type { PillProps } from './components/Pill/Pill';

/* ── Form ─────────────────────────────────────────────────────────────────── */
export { Field } from './components/Field/Field';
export type { FieldProps } from './components/Field/Field';
//  `filterByFormat` is deliberately NOT re-exported here. The boundary check
//  requires every `@canon` export to be a registry entry, and it is a helper,
//  not a component — the registry would be describing a function as something
//  reviewable in Storybook. `ProductTable` imports it by path, which is what a
//  sibling component should do anyway.
export { InputField } from './components/InputField/InputField';
export { Textarea } from './components/Textarea/Textarea';
export type { TextareaProps } from './components/Textarea/Textarea';
export type { InputFieldProps, InputFormat } from './components/InputField/InputField';
export { Radio } from './components/Radio/Radio';
export { RadioGroup } from './components/RadioGroup/RadioGroup';
export type { RadioGroupProps, RadioGroupOption } from './components/RadioGroup/RadioGroup';
//  Beside RadioGroup because that is the choice a caller is making: a dot
//  beside two words is RadioGroup, a card with a description or a tile in a
//  grid is this one. Both are a fieldset of radios underneath.
export { OptionCardGroup } from './components/OptionCardGroup/OptionCardGroup';
export type { OptionCardGroupProps, OptionCardItem } from './components/OptionCardGroup/OptionCardGroup';
export type { RadioProps } from './components/Radio/Radio';
export { Checkbox } from './components/Checkbox/Checkbox';
export type { CheckboxProps, CheckboxSelection } from './components/Checkbox/Checkbox';
export { Toggle } from './components/Toggle/Toggle';
export type { ToggleProps, ToggleSize } from './components/Toggle/Toggle';
export { Tabs } from './components/Tabs/Tabs';
export type { TabsProps, TabItem } from './components/Tabs/Tabs';
export { CreatePage } from './components/CreatePage/CreatePage';
export type { CreatePageProps } from './components/CreatePage/CreatePage';
export { FormSection } from './components/FormSection/FormSection';
export type { FormSectionProps } from './components/FormSection/FormSection';
export { FormRow } from './components/FormRow/FormRow';
export type { FormRowProps } from './components/FormRow/FormRow';
export { Select } from './components/Select/Select';
export type { SelectProps, SelectOption } from './components/Select/Select';
export { Divider } from './components/Divider/Divider';
export type { DividerProps } from './components/Divider/Divider';
export { Segmented } from './components/Segmented/Segmented';
export type { SegmentedProps, SegmentOption } from './components/Segmented/Segmented';
export { Stepper } from './components/Stepper/Stepper';
export type { StepperProps, StepperTone } from './components/Stepper/Stepper';

/* ── Data display ─────────────────────────────────────────────────────────── */
//  `AccordionItem` is public because `Accordion` takes children rather than an
//  items array — a screen cannot use one without the other. `AccordionNote`,
//  `SidePanelBody` and `WizardPanel` are not: they are body-slot placeholders
//  for the stories, and shipping a placeholder as API is how a design system
//  ends up owning someone else's empty state. Backlog decision 4. `StepperField`
//  and `NavFlyout` stay internal for the same shape of reason — `Field` already
//  labels a control, and a flyout is Nav's own overlay, not a component.
//  `avatarTint` is NOT exported. It is the hash `Avatar` derives its own colour
//  with, so a screen never needs it — and rule 5 wants a registry entry per
//  '@canon' export, which a hash function has no business having. Same call as
//  STATUS_FAMILIES above; the stories import it straight from the folder.
export { Avatar } from './components/Avatar/Avatar';
export type { AvatarProps, AvatarSize, AvatarTint } from './components/Avatar/Avatar';
export { ProductTable } from './components/ProductTable/ProductTable';
export type { ProductTableProps } from './components/ProductTable/ProductTable';
export type { ProductColumn, ProductRow, TotalRow, ProductCellKind } from './components/ProductTable/types';
export { ProductTotals } from './components/ProductTable/ProductTotals';
export type { ProductTotalsProps } from './components/ProductTable/ProductTotals';
export { SplitButton } from './components/SplitButton/SplitButton';
export type { SplitButtonProps } from './components/SplitButton/SplitButton';
export { Table } from './components/Table/Table';
export type { TableProps, TableColumn, TableSort } from './components/Table/Table';
export { Accordion, AccordionItem } from './components/Accordion/Accordion';
export type { AccordionProps, AccordionItemProps } from './components/Accordion/Accordion';

/* ── Navigation ───────────────────────────────────────────────────────────── */
export { ActionBar } from './components/ActionBar/ActionBar';
export type { ActionBarProps, ActionBarAction, ActionBarIconAction } from './components/ActionBar/ActionBar';
export { AppShell } from './components/AppShell/AppShell';
export type { AppShellProps } from './components/AppShell/AppShell';
export { Wizard } from './components/Wizard/Wizard';
export type { WizardProps, WizardOrientation, Step, StepState } from './components/Wizard/Wizard';
export { MiniList } from './components/MiniList/MiniList';
export type { MiniListProps, MiniListItem } from './components/MiniList/MiniList';
export { SplitView } from './components/SplitView/SplitView';
export type { SplitViewProps } from './components/SplitView/SplitView';
export { Nav } from './components/Nav/Nav';
export type { NavProps, NavNode } from './components/Nav/Nav';
export { TopBar } from './components/TopBar/TopBar';
export type { TopBarProps, TopBarAction } from './components/TopBar/TopBar';
export { PageChrome } from './components/PageChrome/PageChrome';
export type { PageChromeProps } from './components/PageChrome/PageChrome';
export { DetailsToolbar } from './components/DetailsToolbar/DetailsToolbar';
export type { DetailsToolbarProps, DetailsToolbarGroup, DetailsToolbarItem } from './components/DetailsToolbar/DetailsToolbar';
export { PageHeader } from './components/PageHeader/PageHeader';
export type { PageHeaderProps, HeaderAction, HeaderCta } from './components/PageHeader/PageHeader';

/* ── Overlay ──────────────────────────────────────────────────────────────── */
export { Modal } from './components/Modal/Modal';
export type { ModalProps, ModalWidth, ModalAction } from './components/Modal/Modal';
export { ColumnConfig } from './components/ColumnConfig/ColumnConfig';
export type { ColumnConfigProps, ColumnConfigItem } from './components/ColumnConfig/ColumnConfig';
export { Menu } from './components/Menu/Menu';
export type { MenuProps, MenuEntry, MenuItem, MenuHeading } from './components/Menu/Menu';
export { SidePanel } from './components/SidePanel/SidePanel';
export type { SidePanelProps } from './components/SidePanel/SidePanel';

/* ── Registry (for tooling and docs, not for rendering) ───────────────────── */
export { registry, stableComponents, incomingComponents, findComponent } from './registry';
export type { ComponentSpec, ComponentStatus, ComponentCategory } from './types';
export { FloatingDock } from './components/FloatingDock/FloatingDock';
export type { FloatingDockProps } from './components/FloatingDock/FloatingDock';
export { ReorderList } from './components/ReorderList/ReorderList';
export type { ReorderListProps, ReorderItem } from './components/ReorderList/ReorderList';
export { RichTextEditor } from './components/RichTextEditor/RichTextEditor';
export type { RichTextEditorProps } from './components/RichTextEditor/RichTextEditor';
export { Progress } from './components/Progress/Progress';
export type { ProgressProps } from './components/Progress/Progress';
//  Beside Progress for the same reason: a continuous fraction is Progress, a
//  countable set of steps is StepProgress, and the two are one import apart so
//  the choice is visible at the point of reaching for either.
export { StepProgress } from './components/StepProgress/StepProgress';
export type { StepProgressProps } from './components/StepProgress/StepProgress';
export { Upload } from './components/Upload/Upload';
export type { UploadProps, UploadFile, UploadFileState } from './components/Upload/Upload';
export { SettingsBar } from './components/SettingsBar/SettingsBar';
export type { SettingsBarProps } from './components/SettingsBar/SettingsBar';
export { SettingsPage } from './components/SettingsPage/SettingsPage';
export type { SettingsPageProps, SettingsSection, SettingsCard, SettingsGroup, SettingsLink, SettingsTone } from './components/SettingsPage/SettingsPage';
export { IntegrationCard } from './components/IntegrationCard/IntegrationCard';
export type { IntegrationCardProps } from './components/IntegrationCard/IntegrationCard';
export { SettingsMatrix } from './components/SettingsMatrix/SettingsMatrix';
export type { SettingsMatrixProps, SettingsMatrixColumn, SettingsMatrixRow } from './components/SettingsMatrix/SettingsMatrix';
export { SettingsNav } from './components/SettingsNav/SettingsNav';
export type { SettingsNavProps } from './components/SettingsNav/SettingsNav';
export { SettingsShell } from './components/SettingsShell/SettingsShell';
export type { SettingsShellProps } from './components/SettingsShell/SettingsShell';
export { FormFooter } from './components/FormFooter/FormFooter';
export type { FormFooterProps } from './components/FormFooter/FormFooter';
export { DetailsMenuBar } from './components/DetailsMenuBar/DetailsMenuBar';
export type { DetailsMenuBarProps } from './components/DetailsMenuBar/DetailsMenuBar';
export { HelpCard } from './components/HelpCard/HelpCard';
export type { HelpCardProps, HelpCardAction } from './components/HelpCard/HelpCard';
export { FilterDropdown } from './components/FilterDropdown/FilterDropdown';
export type { FilterDropdownProps, FilterOption } from './components/FilterDropdown/FilterDropdown';
export { TypingText } from './components/TypingText/TypingText';
export type { TypingTextProps } from './components/TypingText/TypingText';
export { InsightCard } from './components/InsightCard/InsightCard';
export type { InsightCardProps, InsightRun } from './components/InsightCard/InsightCard';
export { ForecastChart } from './components/ForecastChart/ForecastChart';
export type { ForecastChartProps, ForecastPoint } from './components/ForecastChart/ForecastChart';
export { AgingBar } from './components/AgingBar/AgingBar';
export type { AgingBarProps, AgingSegment } from './components/AgingBar/AgingBar';
export { LineItemEditor } from './components/LineItemEditor/LineItemEditor';
export type { LineItem, LineItemEditorProps } from './components/LineItemEditor/LineItemEditor';
export { SummaryTotals } from './components/SummaryTotals/SummaryTotals';
export type { SummaryTotalsProps } from './components/SummaryTotals/SummaryTotals';
export { DocumentPreview } from './components/DocumentPreview/DocumentPreview';
export type { DocumentPreviewProps } from './components/DocumentPreview/DocumentPreview';
// Sales B — Invoices, Payments Received, Credit Notes.
export { WhatsNext } from './components/WhatsNext/WhatsNext';
export type { WhatsNextProps, WhatsNextAction } from './components/WhatsNext/WhatsNext';
export { ReceiptPreview } from './components/ReceiptPreview/ReceiptPreview';
export type { ReceiptPreviewProps } from './components/ReceiptPreview/ReceiptPreview';
export { ListIntro } from './components/ListIntro/ListIntro';
export type { ListIntroProps } from './components/ListIntro/ListIntro';
export { StatusRibbon } from './components/StatusRibbon/StatusRibbon';
export type { StatusRibbonProps, StatusRibbonTone } from './components/StatusRibbon/StatusRibbon';
// Sales C — Sales Contracts, Scheduled Invoices.
export { EntityStatus } from './components/EntityStatus/EntityStatus';
export type { EntityStatusProps, EntityStatusTone } from './components/EntityStatus/EntityStatus';
export { PricingItemEditor } from './components/PricingItemEditor/PricingItemEditor';
export type { PricingItem, PricingItemEditorProps, PricingTier } from './components/PricingItemEditor/PricingItemEditor';
export { ChoiceBand } from './components/ChoiceBand/ChoiceBand';
export type { ChoiceBandProps, ChoiceBandOption } from './components/ChoiceBand/ChoiceBand';
export { ListTable } from './components/ListTable/ListTable';
export type { ListTableProps, ListColumn, ListSort } from './components/ListTable/ListTable';
export { ListHeader } from './components/ListHeader/ListHeader';
export type { ListHeaderProps, ListView } from './components/ListHeader/ListHeader';
export { AgentCard } from './components/AgentCard/AgentCard';
export type { AgentCardProps, AgentCardBadge } from './components/AgentCard/AgentCard';
export { VendorCard } from './components/VendorCard/VendorCard';
export type { VendorCardProps } from './components/VendorCard/VendorCard';
export { StepStrip } from './components/StepStrip/StepStrip';
export type { StepStripProps } from './components/StepStrip/StepStrip';
export { ChatThread } from './components/ChatThread/ChatThread';
export type { ChatThreadProps, ChatTurn } from './components/ChatThread/ChatThread';
export { DashboardFooter } from './components/DashboardFooter/DashboardFooter';
export type {
  DashboardFooterProps, FooterAnnouncement, FooterColumn, FooterLink, FooterRun, FooterSlideLink,
} from './components/DashboardFooter/DashboardFooter';
export { PromptStrip } from './components/PromptStrip/PromptStrip';
export type { PromptStripProps } from './components/PromptStrip/PromptStrip';
export { ReactionPicker } from './components/ReactionPicker/ReactionPicker';
export type { ReactionPickerProps, Reaction } from './components/ReactionPicker/ReactionPicker';
export { ToolButton } from './components/ToolButton/ToolButton';
export type { ToolButtonProps } from './components/ToolButton/ToolButton';
export { HeaderBand } from './components/HeaderBand/HeaderBand';
export type { HeaderBandProps } from './components/HeaderBand/HeaderBand';
export { CardNav } from './components/CardNav/CardNav';
export type { CardNavProps, CardNavItem, CardNavReorder } from './components/CardNav/CardNav';
export { ReportList } from './components/ReportList/ReportList';
export type { ReportListProps, ReportListRow } from './components/ReportList/ReportList';
export { ReportToolbar } from './components/ReportToolbar/ReportToolbar';
export type { ReportToolbarProps } from './components/ReportToolbar/ReportToolbar';
export { FilterBar, FilterChip } from './components/FilterBar/FilterBar';
export type { FilterBarProps, FilterChipProps, FilterPart } from './components/FilterBar/FilterBar';
export { ReportTools } from './components/ReportTools/ReportTools';
export type { ReportToolsProps, ReportTool } from './components/ReportTools/ReportTools';
export { ReportSheet } from './components/ReportSheet/ReportSheet';
export type { ReportSheetProps, SheetColumn, SheetRow } from './components/ReportSheet/ReportSheet';
export { ReportChart } from './components/ReportChart/ReportChart';
export type { ReportChartProps, ChartKind } from './components/ReportChart/ReportChart';
export { ReportsSlider } from './components/ReportsSlider/ReportsSlider';
export type { ReportsSliderProps, SliderFolder } from './components/ReportsSlider/ReportsSlider';
export { CustomizePanel } from './components/CustomizePanel/CustomizePanel';
export type { CustomizePanelProps, CustomizeTab } from './components/CustomizePanel/CustomizePanel';
export { ColumnPicker } from './components/ColumnPicker/ColumnPicker';
export type { ColumnPickerProps, ColumnOption } from './components/ColumnPicker/ColumnPicker';
export { TokenSelect } from './components/TokenSelect/TokenSelect';
export type { TokenSelectProps, TokenOption } from './components/TokenSelect/TokenSelect';
export { SharePermissions } from './components/SharePermissions/SharePermissions';
export type { SharePermissionsProps, SharedWith, SharePermission, SharePerson, ShareEntry } from './components/SharePermissions/SharePermissions';
export { ScheduleList } from './components/ScheduleList/ScheduleList';
export type { ScheduleListProps, ScheduleRow } from './components/ScheduleList/ScheduleList';
export { PrintArea } from './components/PrintArea/PrintArea';
export type { PrintAreaProps } from './components/PrintArea/PrintArea';
export { PreferenceRow } from './components/PreferenceRow/PreferenceRow';
export type { PreferenceRowProps } from './components/PreferenceRow/PreferenceRow';
export { FieldInput } from './components/FieldInput/FieldInput';
export type { FieldInputProps } from './components/FieldInput/FieldInput';
export { ComboSelect } from './components/ComboSelect/ComboSelect';
export type { ComboSelectProps, ComboOption } from './components/ComboSelect/ComboSelect';
export { PrefAlert } from './components/PrefAlert/PrefAlert';
export type { PrefAlertProps } from './components/PrefAlert/PrefAlert';
export { LogoUpload } from './components/LogoUpload/LogoUpload';
export type { LogoUploadProps } from './components/LogoUpload/LogoUpload';
export { ThemeSelection } from './components/ThemeSelection/ThemeSelection';
export type { ThemeSelectionProps, PaneAppearance, AccentColor } from './components/ThemeSelection/ThemeSelection';
export { Toast, ToastProvider } from './components/Toast/Toast';
export type { ToastProps, ToastTone, ToastProviderProps } from './components/Toast/Toast';
export { useToast } from './components/Toast/context';
export type { ToastApi, ToastOptions } from './components/Toast/context';
export { Popover } from './components/Popover/Popover';
export type { PopoverProps } from './components/Popover/Popover';
export { DropdownList } from './components/DropdownList/DropdownList';
export type { DropdownListProps, DropdownListItem, DropdownListFootItem } from './components/DropdownList/DropdownList';
export { Flyout, FlyoutHeader } from './components/Flyout/Flyout';
export type { FlyoutProps, FlyoutHeaderProps } from './components/Flyout/Flyout';
export { QuickCreateMenu } from './components/QuickCreateMenu/QuickCreateMenu';
export type { QuickCreateMenuProps, QuickCreateSection, QuickCreateItem } from './components/QuickCreateMenu/QuickCreateMenu';
export { OrgSwitcherPanel } from './components/OrgSwitcherPanel/OrgSwitcherPanel';
export type { OrgSwitcherPanelProps, OrgSwitcherOrg } from './components/OrgSwitcherPanel/OrgSwitcherPanel';
export { NotificationsPanel } from './components/NotificationsPanel/NotificationsPanel';
export type { NotificationsPanelProps } from './components/NotificationsPanel/NotificationsPanel';
export { ReferPanel } from './components/ReferPanel/ReferPanel';
export type { ReferPanelProps } from './components/ReferPanel/ReferPanel';
export { ProfilePanel } from './components/ProfilePanel/ProfilePanel';
export type { ProfilePanelProps, ProfileLink } from './components/ProfilePanel/ProfilePanel';
export { AppsPanel } from './components/AppsPanel/AppsPanel';
export type { AppsPanelProps, AppsPanelApp, AppsPanelCategory } from './components/AppsPanel/AppsPanel';

// Settings → AI Integration → MCP. Admitted from _incoming/ after review.
export { CheckboxGroup } from './components/CheckboxGroup/CheckboxGroup';
export type { CheckboxGroupProps, CheckboxGroupOption } from './components/CheckboxGroup/CheckboxGroup';
export { StepList } from './components/StepList/StepList';
export type { StepListProps, StepListItem } from './components/StepList/StepList';
export { Coachmark } from './components/Coachmark/Coachmark';
export type { CoachmarkProps } from './components/Coachmark/Coachmark';
export { EmptyState } from './components/EmptyState/EmptyState';
export type { EmptyStateProps } from './components/EmptyState/EmptyState';
export { VideoCard } from './components/VideoCard/VideoCard';
export type { VideoCardProps } from './components/VideoCard/VideoCard';
export { ResourceCard, ResourceCardGrid } from './components/ResourceCard/ResourceCard';
export type { ResourceCardProps, ResourceCardGridProps, ResourceCardTone } from './components/ResourceCard/ResourceCard';
export { PromoBanner } from './components/PromoBanner/PromoBanner';
export type { PromoBannerProps } from './components/PromoBanner/PromoBanner';

// Books Home — the dashboard panels and the canon's first charts.
export { DashboardPanel, DashboardGrid } from './components/DashboardPanel/DashboardPanel';
export type { DashboardPanelProps, DashboardGridProps } from './components/DashboardPanel/DashboardPanel';
export { StackedBar } from './components/StackedBar/StackedBar';
export type { StackedBarProps, StackedBarSegment } from './components/StackedBar/StackedBar';
export { AreaChart } from './components/AreaChart/AreaChart';
export type { AreaChartProps, AreaChartPoint } from './components/AreaChart/AreaChart';
export { BarChart } from './components/BarChart/BarChart';
export type { BarChartProps, BarChartSeries } from './components/BarChart/BarChart';
export { DonutChart } from './components/DonutChart/DonutChart';
export type { DonutChartProps, DonutSlice } from './components/DonutChart/DonutChart';
export { PatternBand } from './components/PatternBand/PatternBand';
export type { PatternBandProps } from './components/PatternBand/PatternBand';
export { ChartKey } from './components/ChartKey/ChartKey';
export type { ChartKeyProps } from './components/ChartKey/ChartKey';
// Books' frame — the right-hand tool rail and the bottom status strip.
export { UtilityRail, UtilityRailTile } from './components/UtilityRail/UtilityRail';
export { VerticalTabs } from './components/VerticalTabs/VerticalTabs';
export type { VerticalTabsProps, VerticalTabItem } from './components/VerticalTabs/VerticalTabs';
export { EmbedFrame } from './components/EmbedFrame/EmbedFrame';
export type { EmbedFrameProps } from './components/EmbedFrame/EmbedFrame';
export { LinkedMarks } from './components/LinkedMarks/LinkedMarks';
export type { LinkedMarksProps, LinkedMark } from './components/LinkedMarks/LinkedMarks';
export { MarkCluster } from './components/MarkCluster/MarkCluster';
export { GlowCard } from './components/GlowCard/GlowCard';
export type { GlowCardProps } from './components/GlowCard/GlowCard';
export { LiveBadge } from './components/LiveBadge/LiveBadge';
export type { LiveBadgeProps } from './components/LiveBadge/LiveBadge';
export { PermissionTags } from './components/PermissionTags/PermissionTags';
export type { PermissionTagsProps, PermissionTag } from './components/PermissionTags/PermissionTags';
export { IconTile } from './components/IconTile/IconTile';
export type { IconTileProps, IconTileTone } from './components/IconTile/IconTile';
export { Disclosure } from './components/Disclosure/Disclosure';
export type { DisclosureProps, DisclosureMeta } from './components/Disclosure/Disclosure';
export { CopyField } from './components/CopyField/CopyField';
export type { CopyFieldProps } from './components/CopyField/CopyField';
export { CapabilityTags } from './components/CapabilityTags/CapabilityTags';
export type { CapabilityTagsProps } from './components/CapabilityTags/CapabilityTags';
export { LogoTabs } from './components/LogoTabs/LogoTabs';
export type { LogoTabsProps, LogoTab } from './components/LogoTabs/LogoTabs';
export { GuideBand } from './components/GuideBand/GuideBand';
export { MenuTrigger } from './components/MenuTrigger/MenuTrigger';
export type { MenuTriggerProps } from './components/MenuTrigger/MenuTrigger';
export type { GuideBandProps, GuideBandColumn } from './components/GuideBand/GuideBand';
export type { MarkClusterProps, ClusterMark } from './components/MarkCluster/MarkCluster';
export type {
  UtilityRailProps, UtilityRailEntry, UtilityRailTool, UtilityRailTileProps,
} from './components/UtilityRail/UtilityRail';
export { StatusBar, StatusBarItem } from './components/StatusBar/StatusBar';
export type { StatusBarProps, StatusBarItemProps } from './components/StatusBar/StatusBar';
// Books Home tabs — Getting Started's task list and Recent Updates' feed.
export { TaskChecklist } from './components/TaskChecklist/TaskChecklist';
export type { TaskChecklistProps, ChecklistTask, ChecklistSubtask } from './components/TaskChecklist/TaskChecklist';
export { UpdateFeed } from './components/UpdateFeed/UpdateFeed';
export type { UpdateFeedProps, UpdateFeedEntry } from './components/UpdateFeed/UpdateFeed';
// Books' Documents — the module nav that replaces the sidebar while Documents is open.
export { ModuleNav } from './components/ModuleNav/ModuleNav';
export type { ModuleNavProps, ModuleNavEntry, ModuleNavItem, ModuleNavHeader, ModuleNavAction } from './components/ModuleNav/ModuleNav';
export { DropZone } from './components/DropZone/DropZone';
export type { DropZoneProps } from './components/DropZone/DropZone';
