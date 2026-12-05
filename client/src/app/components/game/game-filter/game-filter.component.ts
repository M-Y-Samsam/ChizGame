import { Component, computed, effect, input, output, Signal, signal, untracked, WritableSignal } from '@angular/core';
import { GameOrder } from '../../../enums/game-order.enum';
import { GameFilterValues } from '../../../models/helpers/game-filter-values';
import { GameParams } from '../../../models/helpers/game-params';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatIcon } from '@angular/material/icon';
import { MatSlider, MatSliderRangeThumb } from '@angular/material/slider';
import { GameAgeRange } from '../../../enums/game-age-range.enum';
import { PickerGroup, OptionPickerComponent } from '../../shared/option-picker/option-picker.component';
import { GAME_TAG_GROUPS } from '../../../extensions/game-tag-groups';
import { gameTagLabel } from '../../../extensions/game-tag-label';
import { GameTags } from '../../../enums/game-tags.enum';
import { MatchMode, MatchSwitchComponent } from '../../shared/match-switch/match-switch.component';
import { PLATFORM_GROUPS } from '../../../extensions/platform-groups';
import { platformLabel } from '../../../extensions/platform-label';
import { Platforms } from '../../../enums/platforms.enum';

type SortField = 'date' | 'title' | 'rating' | 'age' | 'size';

interface SortOption {
  value: GameOrder;
  label: string;
  field: SortField;
}

const SORT_OPTIONS: SortOption[] = [
  { value: GameOrder.Newest, label: 'Newest', field: 'date' },
  { value: GameOrder.Oldest, label: 'Oldest', field: 'date' },
  { value: GameOrder.AtoZ, label: 'A → Z', field: 'title' },
  { value: GameOrder.ZtoA, label: 'Z → A', field: 'title' },
  { value: GameOrder.TopRated, label: 'Top Rated', field: 'rating' },
  { value: GameOrder.WorstRated, label: 'Worst Rated', field: 'rating' },
  { value: GameOrder.MinAgeToMaxAge, label: 'Lowest Age First', field: 'age' },
  { value: GameOrder.MaxAgeToMinAge, label: 'Highest Age First', field: 'age' },
  { value: GameOrder.Smallest, label: 'Smallest', field: 'size' },
  { value: GameOrder.Largest, label: 'Largest', field: 'size' },
];

const fieldOf = (order: GameOrder): SortField =>
  SORT_OPTIONS.find(option => option.value === order)!.field

const AGE_STEPS: { value: GameAgeRange; label: string }[] = [
  { value: GameAgeRange.PGEI3, label: '3+' },
  { value: GameAgeRange.PGEI7, label: '7+' },
  { value: GameAgeRange.PGEI12, label: '12+' },
  { value: GameAgeRange.PGEI16, label: '16+' },
  { value: GameAgeRange.PGEI18, label: '18+' },
];

const ageIndexOf = (age: GameAgeRange): number =>
  AGE_STEPS.findIndex(step => step.value === age);

// انتهای اسلایدر حجم؛ یعنی «بدون سقف»
const SIZE_SLIDER_MAX = 150;

const TAG_PICKER_GROUPS: PickerGroup[] = GAME_TAG_GROUPS.map(group => ({
  title: group.title,
  options: group.tags.map(tag => ({ value: tag, label: gameTagLabel(tag) })),
}))

const PLATFORM_PICKER_GROUPS: PickerGroup[] = PLATFORM_GROUPS.map(group => ({
  title: group.title,
  options: group.platforms.map(platform => ({ value: platform, label: platformLabel(platform) }))
}));

@Component({
  selector: 'app-game-filter',
  imports: [MatSelect, MatOption, MatIcon, MatSlider, MatSliderRangeThumb, OptionPickerComponent, MatchSwitchComponent],
  templateUrl: './game-filter.component.html',
  styleUrl: './game-filter.component.scss'
})
export class GameFilterComponent {
  apply = output<GameFilterValues>();
  reset = output<void>();

  appliedTags = input<GameTags[]>([]);
  appliedPlatforms = input<Platforms[]>([]);

  private readonly _defaults = new GameParams();

  readonly sortOptions = SORT_OPTIONS;

  orderBy = signal<GameOrder>(this._defaults.orderBy);
  thenBy = signal<GameOrder>(this._defaults.thenBy);

  readonly tagGroups = TAG_PICKER_GROUPS;

  tags = signal<string[]>([]);
  tagMode = signal<MatchMode>(this._defaults.tagMatchMode);

  readonly platformGroups = PLATFORM_PICKER_GROUPS;

  platforms = signal<string[]>([]);
  platformMode = signal<MatchMode>(this._defaults.platformMatchMode);

  readonly ageLastIndex = AGE_STEPS.length - 1;
  readonly sizeSliderMax = SIZE_SLIDER_MAX;

  ageStart = signal(ageIndexOf(this._defaults.minAge));
  ageEnd = signal(ageIndexOf(this._defaults.maxAge));
  sizeStart = signal(this._defaults.minSize);
  sizeEnd = signal(Math.min(this._defaults.maxSize, SIZE_SLIDER_MAX));

  ageText = computed(() => {
    const from = this.formatAge(this.ageStart());
    const to = this.formatAge(this.ageEnd());

    return from === to ? from : `${from} – ${to}`;
  });

  sizeText = computed(() => {
    const from = this.formatSize(this.sizeStart());
    const to = this.formatSize(this.sizeEnd());

    return from === to ? `${from} GB` : `${from} – ${to} GB`;
  });

  // arrow function، چون mat-slider این‌ها رو بدون this صدا می‌زنه
  readonly formatAge = (index: number): string => AGE_STEPS[index].label;

  readonly formatSize = (size: number): string =>
    size === SIZE_SLIDER_MAX ? `${size}+` : `${size}`;

  thenByOptions = computed(() => {
    const field = fieldOf(this.orderBy());

    return SORT_OPTIONS.filter(option => option.field !== field);
  });

  constructor() {
  this.syncWithApplied(this.appliedTags, this.tags);
  this.syncWithApplied(this.appliedPlatforms, this.platforms);
}

private syncWithApplied(applied: Signal<readonly string[]>, draft: WritableSignal<string[]>): void {
  let previous: readonly string[] = [];

  effect(() => {
    const current = applied();
    const removed = previous.filter(item => !current.includes(item));
    const added = current.filter(item => !previous.includes(item));

    previous = current;

    if (removed.length === 0 && added.length === 0) return;

    untracked(() =>
      draft.update(items => [
        ...items.filter(item => !removed.includes(item)),
        ...added.filter(item => !items.includes(item)),
      ])
    );
  });
}

  onOrderByChange(value: GameOrder): void {
    this.orderBy.set(value);

    if (fieldOf(this.thenBy()) === fieldOf(value)) {
      const fallback = [GameOrder.TopRated, GameOrder.Newest].find(order => fieldOf(order) !== fieldOf(value))!;

      this.thenBy.set(fallback);
    }
  }

  onThenByChange(value: GameOrder): void {
    this.thenBy.set(value);
  }

  onApply(): void {
    this.apply.emit({
      orderBy: this.orderBy(),
      thenBy: this.thenBy(),
      minAge: AGE_STEPS[this.ageStart()].value,
      maxAge: AGE_STEPS[this.ageEnd()].value,
      minSize: this.sizeStart(),
      maxSize: this.sizeEnd() === SIZE_SLIDER_MAX ? this._defaults.maxSize : this.sizeEnd(),
      gameTags: this.tags() as GameTags[],
      tagMatchMode: this.tagMode(),
      platforms: this.platforms() as Platforms[],
      platformMatchMode: this.platformMode()
    });
  }

  onReset(): void {
    this.orderBy.set(this._defaults.orderBy);
    this.thenBy.set(this._defaults.thenBy);
    this.ageStart.set(ageIndexOf(this._defaults.minAge));
    this.ageEnd.set(ageIndexOf(this._defaults.maxAge));
    this.sizeStart.set(this._defaults.minSize);
    this.sizeEnd.set(Math.min(this._defaults.maxSize, SIZE_SLIDER_MAX));
    this.tags.set([]);
    this.tagMode.set(this._defaults.tagMatchMode);
    this.platforms.set([]);
    this.platformMode.set(this._defaults.platformMatchMode);

    this.reset.emit();
  }
}
