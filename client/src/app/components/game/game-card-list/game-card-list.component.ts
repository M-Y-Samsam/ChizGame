import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Games } from '../../../models/games.model';
import { GameTags } from '../../../enums/game-tags.enum';
import { PLACEHOLDER_COVER, resolvePhotoUrl } from '../../../extensions/photo-url';
import { gameTagLabel } from '../../../extensions/game-tag-label';
import { GameAction, GameActionsComponent } from '../../shared/game-actions/game-actions.component';
import { DatePipe } from '@angular/common';

const VISIBLE_TAGS = 4;
const HOVER_OPEN_DELAY_MS = 3000;

// نمادین: بعد از اضافه شدن به مدل بک‌اند، از game() بخون
const PLACEHOLDER_PLAYERS = '1-4';
const PLACEHOLDER_MODE = 'Online';

@Component({
  selector: 'app-game-card-list',
  imports: [MatIconModule, GameActionsComponent, DatePipe],
  templateUrl: './game-card-list.component.html',
  styleUrl: './game-card-list.component.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeTags()',
  },
})
export class GameCardListComponent {
  game = input.required<Games>();

  actionClick = output<GameAction>();
  tagClick = output<GameTags>();

  imageFailed = signal(false);
  tagsOpen = signal(false);

  readonly playersLabel = PLACEHOLDER_PLAYERS;
  readonly modeLabel = PLACEHOLDER_MODE;
  readonly tagLabel = gameTagLabel;

  private _openedByHover = false;
  private _hoverTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly _tagsWrap = viewChild<ElementRef<HTMLElement>>('tagsWrap');

  imageUrl = computed(() =>
    this.imageFailed()
      ? PLACEHOLDER_COVER
      : resolvePhotoUrl(this.game().coverImage?.smallPhotoUrl, PLACEHOLDER_COVER)
  );

  ageLabel = computed(() => this.game().minimumAge.replace('PGEI', '') + '+');

  allTags = computed(() => this.game().gameTags.filter(tag => typeof tag === 'string'));
  visibleTags = computed(() => this.allTags().slice(0, VISIBLE_TAGS));
  hiddenCount = computed(() => Math.max(this.allTags().length - VISIBLE_TAGS, 0));

  onMoreEnter(): void {
    if (this.tagsOpen() || this._hoverTimer) return;

    this._hoverTimer = setTimeout(() => {
      this._hoverTimer = undefined;
      this._openedByHover = true;
      this.tagsOpen.set(true);
    }, HOVER_OPEN_DELAY_MS);
  }

  onMoreLeave(): void {
    this.cancelHoverTimer();
  }

  onMoreClick(): void {
    this.cancelHoverTimer();

    if (this.tagsOpen() && !this._openedByHover) {
      this.tagsOpen.set(false);
    } else {
      this._openedByHover = false;
      this.tagsOpen.set(true);
    }
  }

  onWrapLeave(): void {
    this.cancelHoverTimer();

    if (this._openedByHover) this.closeTags();
  }

  closeTags(): void {
    this.cancelHoverTimer();
    this._openedByHover = false;
    this.tagsOpen.set(false);
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.tagsOpen()) return;

    const wrap = this._tagsWrap()?.nativeElement;

    if (wrap && !wrap.contains(event.target as Node)) this.closeTags();
  }

  onTagClick(tag: GameTags): void {
    this.closeTags();
    this.tagClick.emit(tag);
  }

  private cancelHoverTimer(): void {
    clearTimeout(this._hoverTimer);
    this._hoverTimer = undefined;
  }
}