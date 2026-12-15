// Прості SVG-іконки (stroke = currentColor)
export const ICON = {
  pencil: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1z"/><path d="M14 7l3 3"/><path d="M19 3v2M20 4h-2" opacity=".7"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.4-3.4 3-5.2 6-5.2s5.6 1.8 6 5.2"/><circle cx="17.5" cy="9" r="2.4"/><path d="M17 14.2c2.4.2 3.9 1.8 4.2 4.3"/>',
  template: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="M8 14h2M12 14h2M8 17h2"/>',
  crown: '<path d="M3.5 8l4.6 4.2L12 5l3.9 7.2L20.5 8l-1.8 10.5H5.3z"/><path d="M5.5 21h13"/>',
  camera: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8l1.4 2.4 2.7-.6.9 2.6 2.6.9-.6 2.7L21.2 12l-2.2 1.2.6 2.7-2.6.9-.9 2.6-2.7-.6L12 21.2l-1.4-2.4-2.7.6-.9-2.6-2.6-.9.6-2.7L2.8 12l2.2-1.2-.6-2.7 2.6-.9.9-2.6 2.7.6z"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  today: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><circle cx="12" cy="15" r="2" fill="currentColor"/>',
  undo: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 010 12" transform="translate(0 -6)"/>',
  redo: '<path d="M15 7l5 5-5 5"/><path d="M20 12H10a6 6 0 000 12" transform="translate(0 -6)"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  bars: '<path d="M5 20V14M12 20V8M19 20V4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
} as const;
export type IconName = keyof typeof ICON;
