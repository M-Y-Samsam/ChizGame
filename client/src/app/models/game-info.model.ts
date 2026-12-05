import { GameAgeRange } from "../enums/game-age-range.enum";
import { GameTags } from "../enums/game-tags.enum";
import { Platforms } from "../enums/platforms.enum";
import { GameDownloadLink } from "./helpers/game-download-link.model";
import { GameRequirement } from "./helpers/game-requirement.model";

export interface GameInfo {
    title: string;
    slug: string;

    shortDes: string;
    fullDes: string;

    mainStoryHours: number;
    completionistHours: number;
    isGamePlayableAfterEnding: boolean;

    criticRating: number;

    trailerUrl: string;

    gameTags: GameTags[];

    developer: string;
    publisher:  string;
    releaseDate: string;

    minimumAge: GameAgeRange;

    platforms: Platforms[];

    minimumRequirements: GameRequirement;
    maximumRequirements: GameRequirement;

    size: number;

    downloadLinks: GameDownloadLink[];
}