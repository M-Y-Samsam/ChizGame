import { GameOrder } from "../../enums/game-order.enum";
import { GameTags } from "../../enums/game-tags.enum";
import { PaginationParams } from "./pagination-params.model";
import { Platforms } from "../../enums/platforms.enum";
import { GameAgeRange } from "../../enums/game-age-range.enum";

export class GameParams extends PaginationParams {
    orderBy: GameOrder = GameOrder.Newest;
    thenBy: GameOrder = GameOrder.TopRated;
    search: string = '';
    gameTags: GameTags[] = [];
    tagMatchMode: 'OR' | 'AND' = 'OR';
    platforms: Platforms[] = [];
    platformMatchMode: 'OR' | 'AND' = 'OR';
    minAge: GameAgeRange = GameAgeRange.PGEI3;
    maxAge: GameAgeRange = GameAgeRange.PGEI18;
    minSize: number = 0;
    maxSize: number = 1000;
}