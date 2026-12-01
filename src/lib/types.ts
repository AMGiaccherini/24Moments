export const COVERS = ["busta", "regalo", "porta"] as const;
export type Cover = (typeof COVERS)[number];

export const MEDIA_KINDS = ["photo", "audio", "video"] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

export interface Gift {
  title?: string;
  code?: string;
  note?: string;
}

export interface LinkData {
  url: string;
  label?: string;
}

export interface MediaItem {
  id: string;
  day: number;
  kind: MediaKind;
  contentType: string;
  sizeBytes: number;
  url: string;
  createdAt: string;
}

export interface CalendarMeta {
  recipientName: string;
  creatorName: string;
  cover: Cover;
  year: number;
}

export interface EditorDay {
  day: number;
  editable: boolean;
  text: string | null;
  gift: Gift | null;
  link: LinkData | null;
  media: MediaItem[];
}

export interface EditorPayload {
  calendar: CalendarMeta & { viewerUrl: string };
  days: EditorDay[];
}

export type PreviewKind = "photo" | "video" | "audio" | "gift" | "letter";

export interface DayPreview {
  kind: PreviewKind;
  photoUrl?: string;
}

export interface ViewerDay {
  day: number;
  opened: boolean;
  canOpen: boolean;
  openedAt: string | null;
  preview?: DayPreview;
}

export interface ViewerPayload {
  calendar: CalendarMeta;
  days: ViewerDay[];
}

export interface DayContent {
  photos: MediaItem[];
  text: string | null;
  audio: MediaItem | null;
  video: MediaItem | null;
  gift: Gift | null;
  link: LinkData | null;
  message: string | null;
}

export interface OpenPayload {
  day: number;
  content: DayContent;
}

export interface MediaStartResponse {
  id: string;
  path: string;
  token: string;
  bucket: string;
}
