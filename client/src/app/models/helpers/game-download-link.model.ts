import { Platforms } from "../../enums/platforms.enum";

export interface GameDownloadLink {
    repackName: string;
    platform: Platforms;
    downloadLink: string;
    gameSize: number;
}