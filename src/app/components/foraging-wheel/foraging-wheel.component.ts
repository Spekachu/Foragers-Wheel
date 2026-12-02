import { Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CATEGORY_META,
  ForageCategory,
  ForagingSpecies,
  MONTHS,
} from '../../data/foraging-species';

const CX = 460;
const CY = 460;
const CATEGORIES: ForageCategory[] = ['greens', 'blossoms', 'berries', 'nuts', 'fungi'];

@Component({
  selector: 'app-foraging-wheel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="w-full max-w-[680px] mx-auto space-y-3">
      <div class="relative w-full aspect-square">
        <svg
          viewBox="0 0 920 920"
          class="w-full h-full block overflow-visible"
          role="img"
          aria-label="12-month seasonal foraging dial"
        >
          <defs>
            <clipPath id="centerPlateClip">
              <circle [attr.cx]="cx" [attr.cy]="cy - 22" r="76" />
            </clipPath>
          </defs>

          <!-- Outer parchment dial plate -->
          <circle [attr.cx]="cx" [attr.cy]="cy" r="444" fill="#fbf8f1" stroke="#d8ccb4" stroke-width="2" />
          <circle [attr.cx]="cx" [attr.cy]="cy" r="352" fill="#f7f2e7" stroke="#e4dac5" stroke-width="1.2" />

          <!-- 12 Clickable Month Wedges (with species count) -->
          @for (m of monthWedges(); track m.num) {
            @let isSelected = selectedMonth() === m.num;
            @let isToday = currentMonth() === m.num;
            @let isHovered = hoveredMonth() === m.num;
            <g
              class="cursor-pointer"
              (mouseenter)="hoveredMonth.set(m.num)"
              (mouseleave)="hoveredMonth.set(null)"
              (click)="monthSelect.emit(m.num)"
            >
              <!-- Soft inner slice highlight when selected or hovered -->
              <path
                [attr.d]="m.innerSlicePath"
                [attr.fill]="m.seasonTint"
                [attr.opacity]="isSelected ? 0.34 : isHovered ? 0.16 : 0"
                class="transition-opacity duration-150"
              />
              <!-- Outer month wedge -->
              <path
                [attr.d]="m.outerWedgePath"
                [attr.fill]="isSelected ? '#21422c' : m.seasonFill"
                stroke="#fbf8f1"
                stroke-width="3"
                [attr.opacity]="isHovered && !isSelected ? 0.85 : 1"
                class="transition-colors duration-150"
              />
              <!-- Month label -->
              <text
                [attr.x]="m.labelX"
                [attr.y]="m.labelY - 8"
                text-anchor="middle"
                dominant-baseline="central"
                [attr.fill]="isSelected ? '#f7f3ea' : '#1f2b22'"
                font-size="18"
                font-weight="700"
                font-family="JetBrains Mono, monospace"
              >
                {{ showGerman() ? m.de : m.short }}
              </text>
              <!-- Species count in month -->
              <text
                [attr.x]="m.labelX"
                [attr.y]="m.labelY + 13"
                text-anchor="middle"
                dominant-baseline="central"
                [attr.fill]="isSelected ? '#cce5d3' : '#56695a'"
                font-size="12.5"
                font-weight="600"
                font-family="JetBrains Mono, monospace"
              >
                {{ m.count }}
              </text>

              <!-- Current calendar month dot -->
              @if (isToday) {
                <circle
                  [attr.cx]="m.todayDotX"
                  [attr.cy]="m.todayDotY"
                  r="6"
                  fill="#c73e34"
                  stroke="#fbf8f1"
                  stroke-width="2"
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
              stroke="#e5dcc9"
              stroke-width="1.2"
              pointer-events="none"
            />
          }

          <!-- 5 Generous Category Abundance Rings (clickable to filter by category) -->
          @for (ring of categoryRings(); track ring.category) {
            <circle
              [attr.cx]="cx"
              [attr.cy]="cy"
              [attr.r]="ring.radius"
              fill="none"
              stroke="#e9e1cf"
              stroke-width="16"
              stroke-opacity="0.45"
              pointer-events="none"
            />
            @for (cell of ring.cells; track cell.month) {
              @if (cell.count > 0) {
                @let inMonth = selectedMonth() === null || selectedMonth() === cell.month;
                <path
                  [attr.d]="cell.arcPath"
                  fill="none"
                  [attr.stroke]="ring.color"
                  [attr.stroke-width]="cell.isPeak ? 16 : 11"
                  stroke-linecap="round"
                  [attr.opacity]="inMonth ? cell.opacity : 0.14"
                  class="cursor-pointer transition-opacity duration-150 hover:opacity-100"
                  (click)="categorySelect.emit(ring.category)"
                >
                  <title>{{ ring.label }}: {{ cell.count }} in {{ cell.monthName }}</title>
                </path>
              }
            }
          }

          <!-- Highlighted Active / Hovered Species Harvest Arc (right inside the month ring) -->
          @if (activeSpeciesArc(); as activeArc) {
            <g pointer-events="none">
              @for (seg of activeArc.monthArcs; track seg.month) {
                <path
                  [attr.d]="seg.path"
                  fill="none"
                  [attr.stroke]="seg.isPeak ? '#c98b1c' : '#21422c'"
                  [attr.stroke-width]="seg.isPeak ? 11 : 7"
                  stroke-linecap="round"
                  [attr.opacity]="seg.isPeak ? 0.96 : 0.72"
                />
              }
            </g>
          }

          <!-- Center Botanical Spotlight Medallion -->
          <circle
            [attr.cx]="cx"
            [attr.cy]="cy"
            r="146"
            fill="#fbf8f1"
            stroke="#d4c7ac"
            stroke-width="2.5"
          />

          @if (spotlightSpecies(); as sp) {
            <circle
              [attr.cx]="cx"
              [attr.cy]="cy - 22"
              r="78"
              fill="#f3ecdc"
              stroke="#dfd4bc"
              stroke-width="2"
            />
            <image
              [attr.href]="'assets/botanicals/' + sp.id + '.jpg'"
              [attr.x]="cx - 76"
              [attr.y]="cy - 98"
              width="152"
              height="152"
              preserveAspectRatio="xMidYMid slice"
              clip-path="url(#centerPlateClip)"
            />
            <text
              [attr.x]="cx"
              [attr.y]="cy + 78"
              text-anchor="middle"
              fill="#1f2b22"
              font-size="18"
              font-weight="700"
              font-family="Fraunces, Georgia, serif"
            >
              {{ showGerman() ? sp.nameDe : sp.nameEn }}
            </text>
            <text
              [attr.x]="cx"
              [attr.y]="cy + 102"
              text-anchor="middle"
              fill="#56695a"
              font-size="12.5"
              font-weight="600"
              font-family="JetBrains Mono, monospace"
            >
              {{ formatMonthSpan(sp.months) }}
            </text>
          } @else {
            <text
              [attr.x]="cx"
              [attr.y]="cy - 22"
              text-anchor="middle"
              fill="#5c7260"
              font-size="13"
              font-weight="600"
              letter-spacing="2"
              font-family="JetBrains Mono, monospace"
            >
              {{ selectedMonth() ? 'IN SEASON' : 'FULL YEAR' }}
            </text>
            <text
              [attr.x]="cx"
              [attr.y]="cy + 12"
              text-anchor="middle"
              fill="#1f2b22"
              font-size="30"
              font-weight="700"
              font-family="Fraunces, Georgia, serif"
            >
              {{ centerHeadline() }}
            </text>
            <text
              [attr.x]="cx"
              [attr.y]="cy + 44"
              text-anchor="middle"
              fill="#4c6151"
              font-size="14"
              font-weight="600"
              font-family="JetBrains Mono, monospace"
            >
              {{ centerSubline() }}
            </text>
          }
        </svg>
      </div>

      <!-- Clear Color Legend for the 5 Inner Category Rings + Highlight Arc -->
      <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-[#49594c]">
        @for (cat of categories; track cat) {
          <button
            type="button"
            (click)="categorySelect.emit(cat)"
            class="inline-flex items-center gap-1.5 hover:text-[#1f2b22] transition-colors cursor-pointer"
          >
            <span
              class="w-2.5 h-2.5 rounded-full shrink-0"
              [style.backgroundColor]="categoryMeta[cat].color"
            ></span>
            <span>{{ categoryMeta[cat].label }}</span>
          </button>
        }
        <span class="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[#9b6a12]">
          <span class="w-4 h-1.5 rounded-full bg-[#c98b1c] inline-block"></span>
          Peak Harvest
        </span>
      </div>
    </div>
  `,
})
export class ForagingWheelComponent {
  readonly species = input.required<ForagingSpecies[]>();
  readonly selectedMonth = input<number | null>(null);
  readonly currentMonth = input<number>(1);
  readonly selectedSpeciesId = input<string | null>(null);
  readonly hoveredSpeciesId = input<string | null>(null);
  readonly showGerman = input<boolean>(false);

  readonly monthSelect = output<number>();
  readonly categorySelect = output<ForageCategory>();

  readonly cx = CX;
  readonly cy = CY;
  readonly categories = CATEGORIES;
  readonly categoryMeta = CATEGORY_META;
  readonly hoveredMonth = signal<number | null>(null);

  readonly dividerLines = Array.from({ length: 12 }, (_, i) => {
    const angle = this.monthStartAngle(i + 1);
    return {
      x1: CX + Math.cos(angle) * 148,
      y1: CY + Math.sin(angle) * 148,
      x2: CX + Math.cos(angle) * 352,
      y2: CY + Math.sin(angle) * 352,
    };
  });

  readonly monthWedges = computed(() => {
    const list = this.species();
    const seasonFills: Record<string, string> = {
      winter: '#e7edf0',
      spring: '#e2efe1',
      summer: '#f5eccf',
      autumn: '#f1dfd0',
    };
    const seasonTints: Record<string, string> = {
      winter: '#8eb1c2',
      spring: '#6fa86d',
      summer: '#d9b54a',
      autumn: '#cf7d4e',
    };

    return MONTHS.map((m) => {
      const a0 = this.monthStartAngle(m.num);
      const a1 = this.monthEndAngle(m.num);
      const mid = (a0 + a1) / 2;
      const count = list.filter((s) => s.months.includes(m.num)).length;
      return {
        ...m,
        count,
        seasonFill: seasonFills[m.season],
        seasonTint: seasonTints[m.season],
        outerWedgePath: this.annularSectorPath(354, 434, a0, a1),
        innerSlicePath: this.annularSectorPath(148, 352, a0, a1),
        labelX: CX + Math.cos(mid) * 394,
        labelY: CY + Math.sin(mid) * 394,
        todayDotX: CX + Math.cos(mid) * 434,
        todayDotY: CY + Math.sin(mid) * 434,
      };
    });
  });

  readonly categoryRings = computed(() => {
    const list = this.species();
    const radii = [312, 280, 248, 216, 184];

    return CATEGORIES.map((cat, idx) => {
      const r = radii[idx];
      const catSpecies = list.filter((s) => s.category === cat);
      const cells = MONTHS.map((m) => {
        const activeCount = catSpecies.filter((s) => s.months.includes(m.num)).length;
        const peakCount = catSpecies.filter((s) => s.peakMonths.includes(m.num)).length;
        const a0 = this.monthStartAngle(m.num) + 0.06;
        const a1 = this.monthEndAngle(m.num) - 0.06;
        return {
          month: m.num,
          monthName: m.full,
          count: activeCount,
          isPeak: peakCount > 0,
          opacity: activeCount === 0 ? 0 : Math.min(0.95, 0.42 + activeCount * 0.2),
          arcPath: this.arcPath(r, a0, a1),
        };
      });

      return {
        category: cat,
        label: CATEGORY_META[cat].label,
        color: CATEGORY_META[cat].color,
        radius: r,
        cells,
      };
    });
  });

  readonly spotlightSpecies = computed<ForagingSpecies | null>(() => {
    const id = this.hoveredSpeciesId() ?? this.selectedSpeciesId();
    if (!id) return null;
    return this.species().find((s) => s.id === id) ?? null;
  });

  readonly activeSpeciesArc = computed(() => {
    const sp = this.spotlightSpecies();
    if (!sp) return null;
    const monthArcs = sp.months.map((m) => {
      const a0 = this.monthStartAngle(m) + 0.05;
      const a1 = this.monthEndAngle(m) - 0.05;
      return {
        month: m,
        isPeak: sp.peakMonths.includes(m),
        path: this.arcPath(341, a0, a1),
      };
    });
    return { species: sp, monthArcs };
  });

  readonly centerHeadline = computed(() => {
    const mNum = this.hoveredMonth() ?? this.selectedMonth();
    if (!mNum) return '12 Months';
    const m = MONTHS.find((x) => x.num === mNum);
    return m ? (this.showGerman() ? m.de : m.full) : 'Almanac';
  });

  readonly centerSubline = computed(() => {
    const mNum = this.hoveredMonth() ?? this.selectedMonth();
    if (!mNum) return `${this.species().length} wild edibles`;
    const count = this.species().filter((s) => s.months.includes(mNum)).length;
    return `${count} in season`;
  });

  formatMonthSpan(months: number[]): string {
    if (!months.length) return '';
    const labels = months.map((n) => {
      const m = MONTHS.find((x) => x.num === n);
      return m ? (this.showGerman() ? m.de : m.short) : '';
    });
    if (labels.length <= 3) return labels.join(' · ');
    return `${labels[0]} – ${labels[labels.length - 1]}`;
  }

  private monthStartAngle(monthNum: number): number {
    return -Math.PI / 2 + ((monthNum - 1) / 12) * Math.PI * 2;
  }

  private monthEndAngle(monthNum: number): number {
    return -Math.PI / 2 + (monthNum / 12) * Math.PI * 2;
  }

  private arcPath(r: number, startAngle: number, endAngle: number): string {
    const x1 = CX + Math.cos(startAngle) * r;
    const y1 = CY + Math.sin(startAngle) * r;
    const x2 = CX + Math.cos(endAngle) * r;
    const y2 = CY + Math.sin(endAngle) * r;
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  private annularSectorPath(rInner: number, rOuter: number, a0: number, a1: number): string {
    const ox1 = CX + Math.cos(a0) * rOuter;
    const oy1 = CY + Math.sin(a0) * rOuter;
    const ox2 = CX + Math.cos(a1) * rOuter;
    const oy2 = CY + Math.sin(a1) * rOuter;
    const ix2 = CX + Math.cos(a1) * rInner;
    const iy2 = CY + Math.sin(a1) * rInner;
    const ix1 = CX + Math.cos(a0) * rInner;
    const iy1 = CY + Math.sin(a0) * rInner;
    const largeArc = a1 - a0 > Math.PI ? 1 : 0;
    return [
      `M ${ox1.toFixed(1)} ${oy1.toFixed(1)}`,
      `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${ox2.toFixed(1)} ${oy2.toFixed(1)}`,
      `L ${ix2.toFixed(1)} ${iy2.toFixed(1)}`,
      `A ${rInner} ${rInner} 0 ${largeArc} 0 ${ix1.toFixed(1)} ${iy1.toFixed(1)}`,
      'Z',
    ].join(' ');
  }
}
