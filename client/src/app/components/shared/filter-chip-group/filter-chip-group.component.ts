import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export interface FilterChip {
  value: string;
  label: string;
}

const VISIBLE_CHIPS = 5;
const HOVER_OPEN_DELAY_MS = 3000;

@Component({
  selector: 'app-filter-chip-group',
  imports: [MatIconModule],
  templateUrl: './filter-chip-group.component.html',
  styleUrl: './filter-chip-group.component.scss',
  host: {
    '[attr.data-kind]': 'kind()',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closePopup()',
  },
})
export class FilterChipGroupComponent {
  chips = input.required<FilterChip[]>();
  kind = input<'tag' | 'platform'>('tag');

  remove = output<string>();

  popupOpen = signal(false);

  visibleChips = computed(() => this.chips().slice(0, VISIBLE_CHIPS));
  hiddenCount = computed(() => Math.max(this.chips().length - VISIBLE_CHIPS, 0));
  hiddenChips = computed(() => this.chips().slice(VISIBLE_CHIPS))

  private _openedByHover = false;
  private _hoverTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly _wrap = viewChild<ElementRef<HTMLElement>>('wrap');

  onMoreEnter(): void {
    if (this.popupOpen() || this._hoverTimer) return;

    this._hoverTimer = setTimeout(() => {
      this._hoverTimer = undefined;
      this._openedByHover = true;
      this.popupOpen.set(true);
    }, HOVER_OPEN_DELAY_MS);
  }

  onMoreLeave(): void {
    this.cancelHoverTimer();
  }

  onMoreClick(): void {
    this.cancelHoverTimer();

    if (this.popupOpen() && !this._openedByHover) {
      this.popupOpen.set(false);
    } else {
      this._openedByHover = false;
      this.popupOpen.set(true);
    }
  }

  onWrapLeave(): void {
    this.cancelHoverTimer();

    if (this._openedByHover) this.closePopup();
  }

  closePopup(): void {
    this.cancelHoverTimer();
    this._openedByHover = false;
    this.popupOpen.set(false);
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.popupOpen()) return;

    const wrap = this._wrap()?.nativeElement;

    // composedPath موقع کلیک ساخته می‌شه، پس حتی اگه ضربدر بعدش از DOM حذف بشه درست کار می‌کنه
    if (wrap && !event.composedPath().includes(wrap)) this.closePopup();
  }

  onRemove(value: string): void {
    // اگه این آخرین چیپِ مخفی بود، پنجره‌ی +N دیگه معنی نداره
    if (this.hiddenCount() <= 1) this.closePopup();

    this.remove.emit(value);
  }

  private cancelHoverTimer(): void {
    clearTimeout(this._hoverTimer);
    this._hoverTimer = undefined;
  }
}