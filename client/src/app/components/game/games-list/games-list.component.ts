import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { GameService } from '../../../services/game.service';
import { GameParams } from '../../../models/helpers/game-params';
import { Games } from '../../../models/games.model';
import { Pagination } from '../../../models/helpers/pagination.model';
import { GameFilterComponent } from '../game-filter/game-filter.component';
import { MatIconModule } from '@angular/material/icon';
import { NumericPaginatorComponent } from '../../shared/numeric-paginator/numeric-paginator.component';
import { GameAction, GameActionsComponent } from '../../shared/game-actions/game-actions.component';
import { GameCardGridComponent } from '../game-card-grid/game-card-grid.component';
import { GameCardListComponent } from '../game-card-list/game-card-list.component';
import { gameTagLabel } from '../../../extensions/game-tag-label';
import { GameTags } from '../../../enums/game-tags.enum';
import { Platforms } from '../../../enums/platforms.enum';
import { platformLabel } from '../../../extensions/platform-label';
import { FilterChip, FilterChipGroupComponent } from '../../shared/filter-chip-group/filter-chip-group.component';
import { GameFilterValues } from '../../../models/helpers/game-filter-values';


type ViewMode = 'grid' | 'list';

const GRID_PAGE_SIZES: number[] = [9, 18, 36, 51];
const LIST_PAGE_SIZES: number[] = [5, 10, 25, 50];

@Component({
  selector: 'app-games-list',
  imports: [MatIconModule, GameFilterComponent, NumericPaginatorComponent, GameCardGridComponent, GameCardListComponent, FilterChipGroupComponent],
  templateUrl: './games-list.component.html',
  styleUrl: './games-list.component.scss'
})
export class GamesListComponent implements OnInit {
  private readonly _gameService = inject(GameService);

  gameParams = new GameParams();

  games = signal<Games[]>([]);
  pagination = signal<Pagination | undefined>(undefined);
  viewMode = signal<ViewMode>('grid');
  searchInput = signal('');
  activeTags = signal<GameTags[]>([]);
  activePlatforms = signal<Platforms[]>([]);

  tagChips = computed<FilterChip[]>(() =>
    this.activeTags().map(tag => ({ value: tag, label: gameTagLabel(tag) }))
  );

  platformChips = computed<FilterChip[]>(() =>
    this.activePlatforms().map(platform => ({ value: platform, label: platformLabel(platform) }))
  );

  pageSizeOptions = computed(() =>
    this.viewMode() === 'grid' ? GRID_PAGE_SIZES : LIST_PAGE_SIZES
  );

  onGameAction(game: Games, action: GameAction): void {
    console.log(game.slug, action);
  }

  ngOnInit(): void {
    this.gameParams.pageSize = this.pageSizeOptions()[0];

    this.getAll();
  }

  getAll(): void {
    this._gameService.getAllGames(this.gameParams).subscribe({
      next: result => {
        this.games.set(result.body ?? [])
        this.pagination.set(result.pagination)
      }
    });
  }

  changeViewMode(mode: ViewMode): void {
    if (mode === this.viewMode()) return;

    this.viewMode.set(mode);
    this.gameParams.pageSize = this.pageSizeOptions()[0];
    this.gameParams.pageNumber = 1;

    this.getAll();
  }

  onPageChange(page: number): void {
    this.gameParams.pageNumber = page;

    this.getAll();
  }

  onPageSizeChange(size: number): void {
    this.gameParams.pageSize = size;
    this.gameParams.pageNumber = 1;

    this.getAll();
  }

  onSearchInput(event: Event): void {
    this.searchInput.set((event.target as HTMLInputElement).value);
  }

  onSearchSubmit(event: Event): void {
    event.preventDefault();
    this.applySearch();
  }

  clearSearch(): void {
    this.searchInput.set('');
    this.applySearch();
  }

  private applySearch(): void {
    const term = this.searchInput().trim();

    if (term === this.gameParams.search) return;

    this.gameParams.search = term;
    this.gameParams.pageNumber = 1;

    this.getAll();
  }

  onTagClick(tag: GameTags): void {
    this.setTags([tag]);
  }

  onRemoveTag(value: string): void {
    this.setTags(this.activeTags().filter(tag => tag !== value));
  }

  onRemovePlatform(value: string): void {
    this.setPlatforms(this.activePlatforms().filter(platform => platform !== value));
  }

  onFilterApply(values: GameFilterValues): void {
    this.gameParams.orderBy = values.orderBy;
    this.gameParams.thenBy = values.thenBy;
    this.gameParams.minAge = values.minAge;
    this.gameParams.maxAge = values.maxAge;
    this.gameParams.minSize = values.minSize;
    this.gameParams.maxSize = values.maxSize;
    this.gameParams.gameTags = values.gameTags;
    this.activeTags.set(values.gameTags);
    this.gameParams.tagMatchMode = values.tagMatchMode;
    this.gameParams.platforms = values.platforms;
    this.activePlatforms.set(values.platforms);
    this.gameParams.platformMatchMode = values.platformMatchMode;
    this.gameParams.pageNumber = 1;

    this.getAll();
  }

  onFilterReset(): void {
    const pageSize = this.gameParams.pageSize;

    this.gameParams = new GameParams();
    this.gameParams.pageSize = pageSize;

    this.searchInput.set('');
    this.activeTags.set([]);
    this.activePlatforms.set([]);

    this.getAll();
  }

  private setTags(tags: GameTags[]): void {
    this.gameParams.gameTags = tags;
    this.activeTags.set(tags);
    this.gameParams.pageNumber = 1;

    this.getAll();
  }

  private setPlatforms(platforms: Platforms[]): void {
    this.gameParams.platforms = platforms;
    this.activePlatforms.set(platforms);
    this.gameParams.pageNumber = 1;

    this.getAll();
  }
}
