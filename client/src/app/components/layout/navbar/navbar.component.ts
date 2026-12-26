import { Component, computed, inject, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { LiquidGlassDirective } from '../../../shared/liquid-glass.directive';

interface NavTab {
  label: string;
  color: string;
  route: string;
}

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, LiquidGlassDirective],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  private readonly router = inject(Router);

  readonly isLoggedIn = signal(true);
  readonly menuClick = output<void>();

  readonly tabs: NavTab[] = [
    { label: 'Games', color: 'rgba(57, 255, 20, 1)', route: '/game/games-list' },
    { label: 'Mods', color: 'rgba(255, 59, 92, 1)', route: '/mod/mods-list' },
    { label: 'Gamers', color: 'rgba(176, 38, 255, 1)', route: '/gamer/gamers-list' },
    { label: 'Guides', color: 'rgba(0, 183, 255, 1)', route: '/guide/guides-list' },
    { label: 'Fix & Support', color: 'rgba(255, 200, 87, 1)', route: '/support/supports-list' }
  ];

  // آدرس فعلی، که با هر جابه‌جایی آپدیت می‌شود
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  // رنگ تبی که داخلش هستیم؛ در هوم null است
  // رنگ تبی که داخلش هستیم؛ در هوم null است
  readonly activeColor = computed(() => {
    // فقط بخش اول آدرس: game ، mod ، gamer ...
    const section = this.url().split(/[/?#]/)[1];
    return this.tabs.find((tab) => tab.route.split('/')[1] === section)?.color ?? null;
  });
}