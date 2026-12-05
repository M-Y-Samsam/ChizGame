import { Component, computed, input, output, signal } from '@angular/core';
import { Games } from '../../../models/games.model';
import { PLACEHOLDER_BANNER, resolvePhotoUrl } from '../../../extensions/photo-url';
import { GameAction, GameActionsComponent } from '../../shared/game-actions/game-actions.component';

@Component({
  selector: 'app-game-card-grid',
  imports: [GameActionsComponent],
  templateUrl: './game-card-grid.component.html',
  styleUrl: './game-card-grid.component.scss'
})
export class GameCardGridComponent {
  game = input.required<Games>();
  actionClick = output<GameAction>();

  actionsOpen = signal(false);
  imageFailed = signal(false);

  imageUrl = computed(() =>
    this.imageFailed()
      ? PLACEHOLDER_BANNER
      : resolvePhotoUrl(this.game().bannerImage?.mediumPhotoUrl, PLACEHOLDER_BANNER)
  );
}