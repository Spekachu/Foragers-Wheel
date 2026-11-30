import { Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ForagingSpecies, MONTHS } from '../../data/foraging-species';

interface ArcSegment {
  species: ForagingSpecies;
  path: string;
  peakPath: string | null;
  radius: number;
}

@Component({
  selector: 'app-foraging-wheel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative w-full max-w-[620px] mx-auto aspect-square">
      <svg
        viewBox="0 0 640 640"
        class="w-full h-full block overflow-visible"
        role="img"
        aria-label="12-month radial seasonal foraging wheel"
      >
        <!-- Subtle outer decorative almanac rings -->
        <circle cx="320" cy="320" r="306" fill="#fbf8f1" stroke="#d8ccb4" stroke-width="1.5" />
        <circle cx="320" cy="320" r="258" fill="none" stroke="#e4dac5" stroke-width="1" />

        <!-- 12 Clickable Month Wedges -->
        @for (m of monthWedges(); track m.num) {
          @let isSelected = selectedMonth() === m.num;
          @let isToday = currentMonth() === m.num;
          <g
            class="cursor-pointer transition-opacity"
            (click)="monthSelect.emit(m.num)"
          >
            <!-- Full radial subtle slice highlight when selected -->
            <path
              [attr.d]="m.innerSlicePath"
              [attr.fill]="isSelected ? m.seasonTint : 'transparent'"
              [attr.opacity]="isSelected ? 0.35 : 0"
            />
            <!-- Outer month ring wedge -->
            <path
              [attr.d]="m.outerWedgePath"
              [attr.fill]="isSelected ? '#21422c' : m.seasonFill"
              stroke="#fbf8f1"
              stroke-width="2"
              class="transition-colors duration-150 hover:opacity-85"
            />
            <!-- Month label -->
            <text
              [attr.x]="m.labelX"
              [attr.y]="m.labelY"
              text-anchor="middle"
              dominant-baseline="central"
              [attr.fill]="isSelected ? '#f7f3ea' : '#26362b'"
              font-size="12"
              font-weight="600"
              font-family="JetBrains Mono, monospace"
            >
              {{ showGerman() ? m.de : m.short }}
            </text>

            <!-- Small indicator dot for current calendar month -->
            @if (isToday) {
              <circle
                [attr.cx]="m.todayDotX"
                [attr.cy]="m.todayDotY"
                r="4"
                fill="#c73e34"
                stroke="#fbf8f1"
                stroke-width="1.5"
              />
            }
          </g>
        }

        <!-- Radial Month Divider Lines -->
        @for (line of dividerLines; track $index) {
          <line
            [attr.x1]="line.x1"
            [attr.y1]="line.y1"
            [attr.x2]="line.x2"
            [attr.y2]="line.y2"
            stroke="#e4dac5"
            stroke-width="1"
            pointer-events="none"
          />
        }

        <!-- Concentric Species Seasonal Arcs -->
        @for (seg of speciesArcs(); track seg.species.id) {
          @let isActive = selectedSpeciesId() === seg.species.id || hoveredId() === seg.species.id;
          @let inSelectedMonth = selectedMonth() === null || seg.species.months.includes(selectedMonth()!);
          <g
            class="cursor-pointer"
            (mouseenter)="hoveredId.set(seg.species.id)"
            (mouseleave)="hoveredId.set(null)"
            (click)="speciesSelect.emit(seg.species.id)"
          >
            <!-- Base active season arc -->
            <path
              [attr.d]="seg.path"
              fill="none"
              [attr.stroke]="seg.species.color"
              [attr.stroke-width]="isActive ? 10 : 6.5"
              stroke-linecap="round"
              [attr.opacity]="isActive ? 1 : inSelectedMonth ? 0.72 : 0.16"
              class="transition-all duration-150"
            />
            <!-- Peak harvest arc highlight -->
            @if (seg.peakPath) {
              <path
                [attr.d]="seg.peakPath"
                fill="none"
                [attr.stroke]="seg.species.color"
                [attr.stroke-width]="isActive ? 12 : 8.5"
                stroke-linecap="round"
                [attr.opacity]="isActive ? 1 : inSelectedMonth ? 0.96 : 0.2"
                class="transition-all duration-150"
              />
            }
          </g>
        }

        <!-- Center Hub -->
        <circle
          cx="320"
          cy="320"
          r="86"
          fill="#fbf8f1"
          stroke="#d5c8ae"
          stroke-width="1.5"
        />
        <circle
          cx="320"
          cy="320"
          r="78"
          fill="none"
          stroke="#e8dfd0"
          stroke-width="1"
          stroke-dasharray="3 3"
        />

        <!-- Center Hub Content -->
        @if (hoveredSpecies(); as hov) {
          <text
            x="320"
            y="302"
            text-anchor="middle"
            fill="#5c7260"
            font-size="10"
            font-family="JetBrains Mono, monospace"
          >
            CLICK TO INSPECT
          </text>
          <text
            x="320"
            y="324"
            text-anchor="middle"
            fill="#1f2b22"
            font-size="18"
            font-weight="700"
            font-family="Cormorant Garamond, serif"
          >
            {{ showGerman() ? hov.nameDe : hov.nameEn }}
          </text>
          <text
            x="320"
            y="344"
            text-anchor="middle"
            fill="#5c7260"
            font-size="11"
            font-style="italic"
            font-family="Cormorant Garamond, serif"
          >
            {{ showGerman() ? hov.nameEn : hov.nameDe }}
          </text>
        } @else {
          <text
            x="320"
            y="296"
            text-anchor="middle"
            fill="#5c7260"
            font-size="10"
            font-family="JetBrains Mono, monospace"
          >
            {{ selectedMonth() ? activeMonthName().toUpperCase() : 'ALL YEAR' }}
          </text>
          <text
            x="320"
            y="328"
            text-anchor="middle"
            fill="#21422c"
            font-size="30"
            font-weight="700"
            font-family="Cormorant Garamond, serif"
          >
            {{ inSeasonCount() }}
          </text>
          <text
            x="320"
            y="348"
            text-anchor="middle"
            fill="#5c7260"
            font-size="10.5"
            font-family="Plus Jakarta Sans, sans-serif"
          >
            wild edibles
          </text>
        }
      </svg>
    </div>
  `,
})
export class ForagingWheelComponent {
  readonly species = input.required<ForagingSpecies[]>();
  readonly selectedMonth = input<number | null>(null);
  readonly currentMonth = input<number>(1);
  readonly selectedSpeciesId = input<string | null>(null);
  readonly showGerman = input<boolean>(false);

  readonly monthSelect = output<number>();
  readonly speciesSelect = output<string>();

  readonly hoveredId = signal<string | null>(null);

  readonly hoveredSpecies = computed(() => {
    const id = this.hoveredId();
    if (!id) return null;
    return this.species().find((s) => s.id === id) ?? null;
  });

  readonly activeMonthName = computed(() => {
    const m = this.selectedMonth();
    return MONTHS.find((x) => x.num === m)?.full ?? 'All Year';
  });

  readonly inSeasonCount = computed(() => {
    const m = this.selectedMonth();
    if (!m) return this.species().length;
    return this.species().filter((s) => s.months.includes(m)).length;
  });

  readonly dividerLines = MONTHS.map((_, idx) => {
    const angle = this.monthToAngle(idx);
    const p1 = this.polar(320, 320, 88, angle);
    const p2 = this.polar(320, 320, 258, angle);
    return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
  });

  readonly monthWedges = computed(() => {
    const seasonFillMap: Record<string, string> = {
      winter: '#e3eae9',
      spring: '#e2efe1',
      summer: '#f4edd3',
      autumn: '#f0dfd0',
    };
    const seasonTintMap: Record<string, string> = {
      winter: '#9ab7c4',
      spring: '#7cc285',
      summer: '#e0b94a',
      autumn: '#d48248',
    };

    return MONTHS.map((m, idx) => {
      const start = this.monthToAngle(idx);
      const end = this.monthToAngle(idx + 1);
      const mid = (start + end) / 2;
      const labelPos = this.polar(320, 320, 282, mid);
      const dotPos = this.polar(320, 320, 304, mid);

      return {
        ...m,
        seasonFill: seasonFillMap[m.season],
        seasonTint: seasonTintMap[m.season],
        outerWedgePath: this.annularSector(320, 320, 260, 304, start, end),
        innerSlicePath: this.annularSector(320, 320, 88, 258, start, end),
        labelX: labelPos.x,
        labelY: labelPos.y,
        todayDotX: dotPos.x,
        todayDotY: dotPos.y,
      };
    });
  });

  readonly speciesArcs = computed<ArcSegment[]>(() => {
    const list = this.species();
    const minR = 102;
    const maxR = 246;
    const step = list.length > 1 ? (maxR - minR) / (list.length - 1) : 0;

    return list.map((sp, idx) => {
      const r = list.length === 1 ? 174 : minR + idx * step;
      return {
        species: sp,
        radius: r,
        path: this.buildMonthRangesPath(320, 320, r, sp.months),
        peakPath:
          sp.peakMonths.length > 0
            ? this.buildMonthRangesPath(320, 320, r, sp.peakMonths)
            : null,
      };
    });
  });

  // January starts at top (-90 deg)
  private monthToAngle(monthIndex0: number): number {
    return -Math.PI / 2 + (monthIndex0 / 12) * Math.PI * 2;
  }

  private polar(cx: number, cy: number, r: number, angle: number): { x: number; y: number } {
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  }

  private annularSector(
    cx: number,
    cy: number,
    rInner: number,
    rOuter: number,
    startAngle: number,
    endAngle: number
  ): string {
    const p1 = this.polar(cx, cy, rOuter, startAngle);
    const p2 = this.polar(cx, cy, rOuter, endAngle);
    const p3 = this.polar(cx, cy, rInner, endAngle);
    const p4 = this.polar(cx, cy, rInner, startAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return [
      `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
      `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
      'Z',
    ].join(' ');
  }

  // Supports wrap-around winter ranges (e.g. Oct, Nov, Dec, Jan, Feb) as continuous arcs!
  private buildMonthRangesPath(cx: number, cy: number, r: number, months: number[]): string {
    if (months.length === 0) return '';
    const has = new Set(months);

    // Find contiguous runs on the 1..12 circle
    const visited = new Set<number>();
    const paths: string[] = [];

    for (let m = 1; m <= 12; m++) {
      if (!has.has(m) || visited.has(m)) continue;
      // Walk backward to find start of run (unless all 12 months are active)
      let start = m;
      let steps = 0;
      while (steps < 12) {
        const prev = start === 1 ? 12 : start - 1;
        if (!has.has(prev)) break;
        start = prev;
        steps++;
      }

      // Walk forward to measure run length
      let len = 0;
      let cur = start;
      while (len < 12 && has.has(cur) && !visited.has(cur)) {
        visited.add(cur);
        len++;
        cur = cur === 12 ? 1 : cur + 1;
      }

      const startAngle = this.monthToAngle(start - 1) + 0.04;
      const endAngle = this.monthToAngle(start - 1 + len) - 0.04;
      const p1 = this.polar(cx, cy, r, startAngle);
      const p2 = this.polar(cx, cy, r, endAngle);
      const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
      paths.push(
        `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
      );
    }

    return paths.join(' ');
  }
}
