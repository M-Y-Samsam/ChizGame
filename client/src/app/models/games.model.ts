import { GameAgeRange } from "../enums/game-age-range.enum";
import { GameTags } from "../enums/game-tags.enum";
import { Platforms } from "../enums/platforms.enum";
import { GamePhoto } from "./game-photo.model";
import { GameDownloadLink } from "./helpers/game-download-link.model";
import { GameRequirement } from "./helpers/game-requirement.model";

export interface Games {
        id: string;
        title: string;
        slug: string;
    
        shortDes: string;
        fullDes: string;
    
        mainStoryHours: number;
        completionistHours: number;
        isGamePlayableAfterEnding: boolean;
    
        criticRating: number;

        coverImage: GamePhoto;
        bannerImage: GamePhoto;
        logoImage: GamePhoto;
        screenshots: GamePhoto[];
    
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