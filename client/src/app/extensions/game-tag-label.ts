const LABEL_OVERRIDES: Record<string, string> = {
  PvE: 'PvE',
  PvP: 'PvP',
  PvPvE: 'PvPvE',
  Game2D: '2D',
  Game3D: '3D',
  Game2_5D: '2.5D',
  SamurAI: 'Samurai',
};

export function gameTagLabel(tag: string): string {
  return LABEL_OVERRIDES[tag] ?? tag.replace(/([a-z])([A-Z])/g, '$1 $2');
}