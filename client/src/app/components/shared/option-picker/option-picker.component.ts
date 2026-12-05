import { Component, computed, ElementRef, inject, input, model, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

export interface PickerOption {
  value: string;
  label: string;
}

export interface PickerGroup {
  title: string;
  options: PickerOption[];
}

interface FlatResult extends PickerOption {
  group: string;
}

@Component({
  selector: 'app-option-picker',
  imports: [MatIcon],
  templateUrl: './option-picker.component.html',
  styleUrl: './option-picker.component.scss',
  host: {
    '[attr.data-kind]': 'kind()',
    '(document:click)': 'onDocumentClick($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class OptionPickerComponent {
  title = input.required<string>();
  groups = input.required<PickerGroup[]>();
  kind = input<'tag' | 'platform'>('tag');
  placeholder = input('Search...');

  selected = model<string[]>([]);

  query = signal('');

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);

  isOpen = signal(false);

  selectedSet = computed(() => new Set(this.selected()));

  results = computed<FlatResult[] | null>(() => {
    const term = this.query().trim().toLowerCase();

    if (!term) return null;

    return this.groups().flatMap(group =>
      group.options
        .filter(option => option.label.toLowerCase().includes(term))
        .map(option => ({ ...option, group: group.title }))
    );
  });

  onQureyInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  clearQuery(): void {
    this.query.set('');
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  onDocumentClick(event: MouseEvent): void {
    if (!event.composedPath().includes(this._host.nativeElement)) {
      this.close();
    }
  }

  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;

    if (next && !this._host.nativeElement.contains(next)) {
      this.close();
    }
  }

  toggle(value: string): void {
    this.selected.update(current =>
      current.includes(value) ? current.filter(item => item !== value) : [...current, value]
    );
  }
}
