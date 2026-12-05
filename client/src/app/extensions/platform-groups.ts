import { Platforms } from "../enums/platforms.enum";

export interface PlatformGroup {
    title: string;
    platforms: Platforms[];
}

export const PLATFORM_GROUPS: PlatformGroup[] = [
    {
        title: 'PC & Desktop',
        platforms: [
            Platforms.PC, 
            Platforms.MacOS, 
            Platforms.Linux, 
            Platforms.SteamDeck, 
            Platforms.Browser
        ]
    },
    {
        title: 'PlayStation',
        platforms:[
            Platforms.PlayStation1,
            Platforms.PlayStation2,
            Platforms.PlayStation3,
            Platforms.PlayStation4,
            Platforms.PlayStation5,
        ] 
    },
    {
        title: 'Xbox',
        platforms: [
            Platforms.Xbox360,
            Platforms.XboxOne,
            Platforms.XboxSeriesS,
            Platforms.XboxSeriesX
        ]
    },
    {
        title: 'Nintendo',
        platforms: [Platforms.NintendoSwitch]
    },
    {
        title: 'Mobile',
        platforms: [Platforms.Android, Platforms.iOS]
    }
];