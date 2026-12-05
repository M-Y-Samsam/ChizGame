import { Component, computed, input, model } from '@angular/core';

export type MatchMode = 'OR' | 'AND';

@Component({
  selector: 'app-match-switch',
  imports: [],
  templateUrl: './match-switch.component.html',
  styleUrl: './match-switch.component.scss',
  host: { '[attr.data-kind]': 'kind()' },
})
export class MatchSwitchComponent {
  value = model<MatchMode>('OR');
  kind = input<'tag' | 'platform'>('tag');
  noun = input('tags');
  
  name = computed(() => `match-mode-${this.kind()}`);

  hint = computed(() =>
    this.value() === 'OR'
      ? `Games with at least one of the selected ${this.noun()}.`
      : `Games with all of the selected ${this.noun()}.`
  );
}
