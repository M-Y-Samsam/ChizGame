import { environment } from '../../environments/environment.development';

export const PLACEHOLDER_BANNER = '/images/neongaming-placeholder-controller.webp';
export const PLACEHOLDER_COVER = '/images/neon-mystery-game-controller.webp';

export function resolvePhotoUrl(path: string | null | undefined, placeholder: string): string {
  return path ? environment.apiUrl + path : placeholder;
}