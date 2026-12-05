import { Component, computed, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

type PageItem = number | 'dots';

@Component({
  selector: 'app-numeric-paginator',
  imports: [MatIcon, MatSelectModule],
  templateUrl: './numeric-paginator.component.html',
  styleUrl: './numeric-paginator.component.scss'
})
export class NumericPaginatorComponent {
  currentPage = input.required<number>();
  totalPage = input.required<number>();
  pageSize = input.required<number>();
  pageSizeOptions = input<number[]>();

  pageChange = output<number>();
  pageSizeChange = output<number>();

  pages = computed<PageItem[]>(() => {
  const total = this.totalPage();
  const current = this.currentPage();

  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  // از اینجا به بعد همیشه دقیقاً ۷ آیتم برمی‌گرده تا عرض نوار ثابت بمونه
  if (current <= 4) {
    return [1, 2, 3, 4, 5, 'dots', total];
  }

  if (current >= total - 3) {
    return [1, 'dots', total - 4, total - 3, total - 2, total - 1, total];
  }

  return [1, 'dots', current - 1, current, current + 1, 'dots', total];
});

  goTo(page: number): void {
    if (page < 1 || page > this.totalPage() || page === this.currentPage()) return;

    this.pageChange.emit(page);
  }
}
