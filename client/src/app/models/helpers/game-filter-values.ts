import { MatchMode } from "../../components/shared/match-switch/match-switch.component";
import { GameAgeRange } from "../../enums/game-age-range.enum";
import { GameOrder } from "../../enums/game-order.enum";
import { GameTags } from "../../enums/game-tags.enum";
import { Platforms } from "../../enums/platforms.enum";

export interface GameFilterValues {
    orderBy: GameOrder;
    thenBy: GameOrder;
    minAge: GameAgeRange;
    maxAge: GameAgeRange;
    minSize: number;
    maxSize: number;
    gameTags: GameTags[];
    tagMatchMode: MatchMode;
    platforms: Platforms[];
    platformMatchMode: MatchMode;
}