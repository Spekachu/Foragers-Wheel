import { Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ForagingSpecies, MONTHS } from '../../data/foraging-species';

interface ArcSegment {
  species: ForagingSpecies;
  path: string;
  peakPath: string | null;
  radius: number;
  labelX: number;
  labelY: number;
}

const CX = 460;
const CY = 460;

@Component({
  selector: 'app-foraging-wheel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative w-full max-w-[960px] mx-auto aspect-square">
      <svg
        viewBox="0 0 920 920"
        class="w-full h-full block overflow-visible"
        role="img"
        aria-label="12-month radial seasonal foraging wheel"
      >
        <!-- Outer decorative almanac rings -->
        <circle [attr.cx]="cx" [attr.cy]="cy" r="446" fill="#fbf8f1" stroke="#d8ccb4" stroke-width="2" />
        <circle [attr.cx]="cx" [attr.cy]="cy" r="386" fill="none" stroke="#e4dac5" stroke-width="1.2" />

        <!-- 12 Clickable Month Wedges -->
        @for (m of monthWedges(); track m.num) {
          @let isSelected = selectedMonth() === m.num;
          @let isToday = currentMonth() === m.num;
          <g
            class="cursor-pointer transition-opacity"
            (click)="monthSelect.emit(m.num)"
          >
            <!-- Full radial slice highlight when selected -->
            <path
              [attr.d]="m.innerSlicePath"
              [attr.fill]="isSelected ? m.seasonTint : 'transparent'"
              [attr.opacity]="isSelected ? 0.3 : 0"
            />
            <!-- Outer month ring wedge -->
            <path
              [attr.d]="m.outerWedgePath"
              [attr.fill]="isSelected ? '#21422c' : m.seasonFill"
              stroke="#fbf8f1"
              stroke-width="2.5"
              class="transition-colors duration-150 hover:opacity-85"
            />
            <!-- Month label -->
            <text
              [attr.x]="m.labelX"
              [attr.y]="m.labelY"
              text-anchor="middle"
              dominant-baseline="central"
              [attr.fill]="isSelected ? '#f7f3ea' : '#26362b'"
              font-size="16"
              font-weight="600"
              font-family="JetBrains Mono, monospace"
            >
              {{ showGerman() ? m.de : m.short }}
            </text>

            <!-- Current calendar month indicator dot -->
            @if (isToday) {
              <circle
                [attr.cx]="m.todayDotX"
                [attr.cy]="m.todayDotY"
                r="5.5"
                fill="#c73e34"
                stroke="#fbf8f1"
                stroke-width="2"
              />
            }
          </g>
        }

        <!-- Subtle concentric guide rings -->
        @for (seg of speciesArcs(); track seg.species.id) {
          <circle
            [attr.cx]="cx"
            [attr.cy]="cy"
            [attr.r]="seg.radius"
            fill="none"
            stroke="#ede5d4"
            stroke-width="1"
            pointer-events="none"
          />
        }

        <!-- Radial Month Divider Lines -->
        @for (line of dividerLines; track $index) {
          <line
            [attr.x1]="line.x1"
            [attr.y1]="line.y1"
            [attr.x2]="line.x2"
            [attr.y2]="line.y2"
            stroke="#e4dac5"
            stroke-width="1.2"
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
            <!-- Invisible wider hit target for effortless clicking -->
            <path
              [attr.d]="seg.path"
              fill="none"
              stroke="transparent"
              stroke-width="18"
              stroke-linecap="round"
            />
            <!-- Base active season arc -->
            <path
              [attr.d]="seg.path"
              fill="none"
              [attr.stroke]="seg.species.color"
              [attr.stroke-width]="isActive ? 13 : 8.5"
              stroke-linecap="round"
              [attr.opacity]="isActive ? 1 : inSelectedMonth ? 0.68 : 0.16"
              class="transition-all duration-150"
            />
            <!-- Peak harvest arc highlight -->
            @if (seg.peakPath) {
              <path
                [attr.d]="seg.peakPath"
                fill="none"
                [attr.stroke]="seg.species.color"
                [attr.stroke-width]="isActive ? 16 : 11"
                stroke-linecap="round"
                [attr.opacity]="isActive ? 1 : inSelectedMonth ? 0.96 : 0.22"
                class="transition-all duration-150"
              />
            }
          </g>
        }

        <!-- Center Hub -->
        <circle
          [attr.cx]="cx"
          [attr.cy]="cy"
          r="108"
          fill="#fbf8f1"
          stroke="#d5c8ae"
          stroke-width="2"
        />
        <circle
          [attr.cx]="cx"
          [attr.cy]="cy"
          r="98"
          fill="none"
          stroke="#e8dfd0"
          stroke-width="1.2"
          stroke-dasharray="4 4"
        />

        <!-- Center Hub Content -->
        @if (hoveredSpecies(); as hov) {
          <text
            [attr.x]="cx"
            [attr.y]="cy - 24"
            text-anchor="middle"
            fill="#5c7260"
            font-size="11.5"
            font-family="JetBrains Mono, monospace"
          >
            CLICK TO INSPECT
          </text>
          <text
            [attr.x]="cx"
            [attr.y]="cy + 6"
            text-anchor="middle"
            fill="#1f2b22"
            font-size="24"
            font-weight="700"
            font-family="Cormorant Garamond, serif"
          >
            {{ showGerman() ? hov.nameDe : hov.nameEn }}
          </text>
          <text
            [attr.x]="cx"
            [attr.y]="cy + 30"
            text-anchor="middle"
            fill="#5c7260"
            font-size="14"
            font-style="italic"
            font-family="Cormorant Garamond, serif"
          >
            {{ showGerman() ? hov.nameEn : hov.nameDe }}
          </text>
        } @else {
          <text
            [attr.x]="cx"
            [attr.y]="cy - 32"
            text-anchor="middle"
            fill="#5c7260"
            font-size="12"
            font-family="JetBrains Mono, monospace"
          >
            {{ selectedMonth() ? activeMonthName().toUpperCase() : 'ALL YEAR' }}
          </text>
          <text
            [attr.x]="cx"
            [attr.y]="cy + 12"
            text-anchor="middle"
            fill="#21422c"
            font-size="44"
            font-weight="700"
            font-family="Cormorant Garamond, serif"
          >
            {{ inSeasonCount() }}
          </text>
          <text
            [attr.x]="cx"
            [attr.y]="cy + 38"
            text-anchor="middle"
            fill="#5c7260"
            font-size="13"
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
  readonly cx = CX;
  readonly cy = CY;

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
    const p1 = this.polar(CX, CY, 110, angle);
    const p2 = this.polar(CX, CY, 386, angle);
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
      const labelPos = this.polar(CX, CY, 416, mid);
      const dotPos = this.polar(CX, CY, 444, mid);

      return {
        ...m,
        seasonFill: seasonFillMap[m.season],
        seasonTint: seasonTintMap[m.season],
        outerWedgePath: this.annularSector(CX, CY, 388, 444, start, end),
        innerSlicePath: this.annularSector(CX, CY, 110, 386, start, end),
        labelX: labelPos.x,
        labelY: labelPos.y,
        todayDotX: dotPos.x,
        todayDotY: dotPos.y,
      };
    });
  });

  readonly speciesArcs = computed<ArcSegment[]>(() => {
    const list = this.species();
    const minR = 128;
    const maxR = 372;
    const step = list.length > 1 ? (maxR - minR) / (list.length - 1) : 0;

    return list.map((sp, idx) => {
      const r = list.length === 1 ? 250 : minR + idx * step;
      const anchorMonth = sp.peakMonths[0] ?? sp.months[0] ?? 1;
      const anchorPos = this.polar(CX, CY, r, this.monthToAngle(anchorMonth - 0.5));
      return {
        species: sp,
        radius: r,
        path: this.buildMonthRangesPath(CX, CY, r, sp.months),
        peakPath:
          sp.peakMonths.length > 0
            ? this.buildMonthRangesPath(CX, CY, r, sp.peakMonths)
            : null,
        labelX: anchorPos.x,
        labelY: anchorPos.y,
      };
    });
  });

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

  private buildMonthRangesPath(cx: number, cy: number, r: number, months: number[]): string {
    if (months.length === 0) return '';
    const has = new Set(months);

    const visited = new Set<number>();
    const paths: string[] = [];

    for (let m = 1; m <= 12; m++) {
      if (!has.has(m) || visited.has(m)) continue;
      let start = m;
      let steps = 0;
      while (steps < 12) {
        const prev = start === 1 ? 12 : start - 1;
        if (!has.has(prev)) break;
        start = prev;
        steps++;
      }

      let len = 0;
      let cur = start;
      while (len < 12 && has.has(cur) && !visited.has(cur)) {
        visited.add(cur);
        len++;
        cur = cur === 12 ? 1 : cur + 1;
      }

      const startAngle = this.monthToAngle(start - 1) + 0.035;
      const endAngle = this.monthToAngle(start - 1 + len) - 0.035;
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
