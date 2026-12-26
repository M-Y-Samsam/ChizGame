import { Directive, ElementRef, OnChanges, OnDestroy, OnInit, inject, input } from '@angular/core';

@Directive({ selector: '[appLiquidGlass]' })
export class LiquidGlassDirective implements OnInit, OnChanges, OnDestroy {
  readonly refraction = input(60);
  readonly bezel = input(22);
  readonly dispersion = input(10);
  readonly blur = input(1.5);

  private static nextId = 0;
  private readonly el: HTMLElement = inject(ElementRef).nativeElement;
  private readonly id = `liquid-glass-${LiquidGlassDirective.nextId++}`;
  private svg?: SVGSVGElement;
  private observer?: ResizeObserver;

  ngOnInit(): void {
    // فقط Chromium فیلتر SVG را در backdrop-filter اجرا می‌کند
    if (!/Chrome\//.test(navigator.userAgent)) return;

    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('width', '0');
    this.svg.setAttribute('height', '0');
    this.svg.setAttribute('aria-hidden', 'true');
    this.svg.style.position = 'absolute';
    document.body.appendChild(this.svg);

    this.observer = new ResizeObserver(() => this.render());
    this.observer.observe(this.el, { box: 'border-box' });
  }

  ngOnChanges(): void {
    this.render();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.svg?.remove();
  }

  private render(): void {
    const width = this.el.offsetWidth;
    const height = this.el.offsetHeight;
    if (!this.svg || !width || !height) return;

    const radius = Math.min(
      parseFloat(getComputedStyle(this.el).borderTopLeftRadius) || 0,
      width / 2,
      height / 2,
    );
    const map = this.createMap(width, height, radius);

    // قرمز، سبز و آبی هرکدام کمی متفاوت خم می‌شوند
    const strength = this.refraction();
    const scales = [strength + this.dispersion(), strength, strength - this.dispersion()];

    const channels = scales
      .map(
        (scale, i) => `
          <feDisplacementMap in="blurred" in2="map" scale="${scale}"
            xChannelSelector="R" yChannelSelector="G" />
          <feColorMatrix type="matrix" result="channel${i}" values="${this.onlyChannel(i)}" />`,
      )
      .join('');

    this.svg.innerHTML = `
      <filter id="${this.id}" x="0" y="0" width="${width}" height="${height}"
        filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feImage href="${map}" x="0" y="0" width="${width}" height="${height}" result="map" />
        <feGaussianBlur in="SourceGraphic" stdDeviation="${this.blur()}" result="blurred" />
        ${channels}
        <feBlend in="channel0" in2="channel1" mode="screen" />
        <feBlend in2="channel2" mode="screen" />
      </filter>`;

    this.el.style.backdropFilter = `url(#${this.id}) saturate(1.5)`;
  }

  private createMap(width: number, height: number, radius: number): string {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d')!;
    const image = context.createImageData(width, height);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const px = x + 0.5;
        const py = y + 0.5;

        // فاصله از «مستطیل داخلی» که گوشه‌ها دور آن گرد شده‌اند
        const qx = px - Math.min(Math.max(px, radius), width - radius);
        const qy = py - Math.min(Math.max(py, radius), height - radius);
        const length = Math.hypot(qx, qy);

        let distance: number; // فاصله از لبه
        let nx = 0; // جهت رو به بیرون
        let ny = 0;

        if (length > 0) {
          distance = radius - length;
          nx = qx / length;
          ny = qy / length;
        } else {
          distance = Math.min(px, width - px, py, height - py);
          if (distance === px) nx = -1;
          else if (distance === width - px) nx = 1;
          else if (distance === py) ny = -1;
          else ny = 1;
        }

        const t = Math.min(Math.max(distance / this.bezel(), 0), 1);
        const power = (1 - t) ** 2; // لبه = ۱ ، وسط = ۰

        const i = (y * width + x) * 4;
        image.data[i] = 128 - nx * power * 127; // R: افقی
        image.data[i + 1] = 128 - ny * power * 127; // G: عمودی
        image.data[i + 2] = 128;
        image.data[i + 3] = 255;
      }
    }

    context.putImageData(image, 0, 0);
    return canvas.toDataURL();
  }

  private onlyChannel(channel: number): string {
    const rows = [0, 1, 2].map((row) =>
      [0, 1, 2, 3, 4].map((col) => (row === channel && col === channel ? 1 : 0)).join(' '),
    );
    return [...rows, '0 0 0 1 0'].join(' ');
  }
}