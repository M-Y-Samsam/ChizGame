import { Component, computed, input, output, model } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type GameAction = 'details' | 'save' | 'mods' | 'gamers' | 'bugs';

interface ArcButton {
  action: GameAction;
  icon: string;
  label: string;
}

const ARC_BUTTONS: ArcButton[] = [
  { action: 'save', icon: 'bookmark_border', label: 'Save' },
  { action: 'mods', icon: 'extension', label: 'Mods' },
  { action: 'gamers', icon: 'groups', label: 'Gamers' },
  { action: 'bugs', icon: 'bug_report', label: 'Bugs & Support' },
];

const ARC_ANGLES: number[] = [150, 110, 70, 30];

// باید با $main-size توی فایل SCSS یکی باشه
const MAIN_SIZE = 56;
const HIT_PADDING = 16;

const CLOSE_DELAY_MS = 150;

@Component({
  selector: 'app-game-actions',
  imports: [MatIconModule],
  templateUrl: './game-actions.component.html',
  styleUrl: './game-actions.component.scss',
})
export class GameActionsComponent {
  radiusX = input(60);
  radiusY = input(60);

  // اندازه‌ی چهار دکمه‌ی قوس (px)
  arcSize = input(40);
  // دو دکمه‌ی بالایی چقدر اضافه‌تر بالا برن (px)
  topLift = input(0);
  // دو دکمه‌ی بالایی چقدر از هم دورتر بشن (px، به هر طرف)
  topSpread = input(0);

  actionClick = output<GameAction>();

  isOpen = model(false);
  private _closeTimer: ReturnType<typeof setTimeout> | undefined;

  arcButtons = computed(() =>
    ARC_BUTTONS.map((button, index) => {
      const radians = (ARC_ANGLES[index] * Math.PI) / 180;

      // اندیس 1 و 2 همون دو دکمه‌ی بالایی هستن (110° و 70°)
      const isTop = index === 1 || index === 2;
      const side = index === 1 ? -1 : 1;

      return {
        ...button,
        x: Math.round(Math.cos(radians) * this.radiusX() + (isTop ? side * this.topSpread() : 0)),
        y: Math.round(-Math.sin(radians) * this.radiusY() - (isTop ? this.topLift() : 0)),
      };
    })
  );

  hitArea = computed(() => {
    const buttons = this.arcButtons();
    const arcSize = this.arcSize();
    const maxX = Math.max(...buttons.map(button => Math.abs(button.x)));
    const maxY = Math.max(...buttons.map(button => Math.abs(button.y)));

    return {
      width: (maxX + arcSize / 2 + HIT_PADDING) * 2,
      height: maxY + MAIN_SIZE / 2 + arcSize / 2 + HIT_PADDING,
    };
  });

  open(): void {
    this.keepOpen();
    this.isOpen.set(true);
  }

  keepOpen(): void {
    clearTimeout(this._closeTimer);
  }

  scheduleClose(): void {
    this.keepOpen();
    this._closeTimer = setTimeout(() => this.isOpen.set(false), CLOSE_DELAY_MS);
  }
}