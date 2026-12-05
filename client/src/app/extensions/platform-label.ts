const PLATFORM_LABELS: Record<string, string> = {
    PC: 'PC',
    PlayStation1: 'PlayStation 1',
    PlayStation2: 'PlayStation 2',
    PlayStation3: 'PlayStation 3',
    PlayStation4: 'PlayStation 4',
    PlayStation5: 'PlayStation 5',
    Xbox360: 'Xbox 360',
    XboxOne: 'Xbox One',
    XboxSeriesS: 'Xbox Series S',
    XboxSeriesX: 'Xbox Series X',
    NintendoSwitch: 'Nintendo Switch',
    Android: 'Android',
    iOS: 'iOS',
    MacOS: 'macOS',
    Linux: 'Linux',
    Browser: 'Browser',
    SteamDeck: 'Steam Deck',
};

export function platformLabel(platform: string): string {
    return PLATFORM_LABELS[platform] ?? platform;
}
