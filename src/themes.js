export const TABLE_THEMES = [
  { id: 'amber', name: 'Macau Gold', felt: 0x164e3f, rail: 0x2a1810, trim: 0xf59e0b },
  { id: 'crimson', name: 'VIP Crimson', felt: 0x6b1422, rail: 0x1c1012, trim: 0xfde047 },
  { id: 'navy', name: 'Midnight Blue', felt: 0x0f2d52, rail: 0x0f172a, trim: 0x38bdf8 },
  { id: 'obsidian', name: 'Obsidian Salon', felt: 0x1e222e, rail: 0x0b0c12, trim: 0xd97706 },
];
export const CARD_BACKS = [
  { id: 'gold', name: 'Gold & Ebony', primary: '#18181b', accent: '#f59e0b' },
  { id: 'crimson', name: 'Crimson Ivory', primary: '#7f1d1d', accent: '#fde047' },
  { id: 'emerald', name: 'Emerald Gold', primary: '#064e3b', accent: '#fbbf24' },
  { id: 'cobalt', name: 'Cobalt Silver', primary: '#1e3a8a', accent: '#e2e8f0' },
];
const KEY = 'baccarat3d.themePrefs.v1';
export const getTableTheme = (id) => TABLE_THEMES.find((t) => t.id === id) || TABLE_THEMES[0];
export const getCardBack = (id) => CARD_BACKS.find((b) => b.id === id) || CARD_BACKS[0];
export function loadThemePrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { tableId: getTableTheme(p.tableId).id, backId: getCardBack(p.backId).id };
  } catch { return { tableId: TABLE_THEMES[0].id, backId: CARD_BACKS[0].id }; }
}
export function saveThemePrefs(prefs) {
  try { localStorage.setItem(KEY, JSON.stringify({ tableId: getTableTheme(prefs.tableId).id, backId: getCardBack(prefs.backId).id })); } catch {}
}
