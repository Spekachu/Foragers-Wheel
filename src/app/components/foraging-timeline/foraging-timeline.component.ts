import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CATEGORY_META, ForagingSpecies, MONTHS } from '../../data/foraging-species';

@Component({
  selector: 'app-foraging-timeline',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="almanac-card overflow-hidden">
      <div class="overflow-x-auto">
        <div class="min-w-[660px]">
          <!-- Sticky 12-Month Header -->
          <div class="grid grid-cols-[210px_repeat(12,minmax(0,1fr))] items-center bg-[#f6f0e2] border-b border-[#dfd5bf] px-3 py-2.5 text-[11px] font-mono">
            <span class="uppercase tracking-wider text-[#5c7260] font-semibold">
              Species ({{ species().length }})
            </span>
            @for (m of months; track m.num) {
              @let isSelected = selectedMonth() === m.num;
              @let isToday = currentMonth() === m.num;
              <button
                type="button"
                (click)="monthSelect.emit(m.num)"
                class="py-1 rounded-lg text-center font-semibold transition-colors cursor-pointer relative"
                [class]="
                  isSelected
                    ? 'bg-[#21422c] text-[#f7f3ea]'
                    : 'text-[#394b3d] hover:bg-[#eae0cb]'
                "
                [title]="'Filter by ' + m.full"
              >
                {{ showGerman() ? m.de : m.short }}
                @if (isToday) {
                  <span
                    class="block w-1.5 h-1.5 rounded-full bg-[#c73e34] mx-auto mt-0.5"
                    title="Current month"
                  ></span>
                }
              </button>
            }
          </div>

          <!-- Species Rows -->
          @if (species().length === 0) {
            <div class="p-8 text-center text-sm text-[#5c7260]">
              No species match your current filters.
            </div>
          } @else {
            <div class="divide-y divide-[#ebe3d2]">
              @for (sp of species(); track sp.id) {
                @let isSelected = selectedSpeciesId() === sp.id;
                <button
                  type="button"
                  (click)="speciesSelect.emit(sp.id)"
                  (mouseenter)="speciesHover.emit(sp.id)"
                  (mouseleave)="speciesHover.emit(null)"
                  class="w-full text-left grid grid-cols-[210px_repeat(12,minmax(0,1fr))] items-center px-3 py-2 transition-colors cursor-pointer"
                  [class]="isSelected ? 'bg-[#e9f2eb]' : 'bg-[#fbf8f1] hover:bg-[#f4eee0]'"
                >
                  <div class="flex items-center gap-2.5 pr-2 min-w-0">
                    <div class="w-8 h-9 rounded-md bg-[#f3ecdc] border border-[#e4dac5] p-0.5 shrink-0 flex items-center justify-center overflow-hidden">
                      <img
                        [src]="'assets/botanicals/' + sp.id + '.jpg'"
                        [alt]="sp.nameEn"
                        loading="lazy"
                        class="w-full h-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <div class="min-w-0">
                      <div class="font-display font-bold text-sm text-[#1f2b22] truncate leading-tight">
                        {{ showGerman() ? sp.nameDe : sp.nameEn }}
                      </div>
                      <div class="flex items-center gap-1.5 mt-0.5">
                        <span
                          class="w-2 h-2 rounded-full shrink-0"
                          [style.backgroundColor]="categoryMeta[sp.category].color"
                        ></span>
                        @if (sp.safetyLevel !== 'beginner') {
                          <span class="font-mono text-[9.5px] font-semibold text-[#9e4f16]">
                            ⚠ Look-alike
                          </span>
                        } @else {
                          <span class="font-mono text-[9.5px] text-[#5c7260] truncate">
                            {{ categoryMeta[sp.category].label.split(' ')[0] }}
                          </span>
                        }
                      </div>
                    </div>
                  </div>

                  @for (m of months; track m.num) {
                    @let isInSeason = sp.months.includes(m.num);
                    @let isPeak = sp.peakMonths.includes(m.num);
                    @let isColSelected = selectedMonth() === m.num;
                    <div
                      class="h-7 px-0.5 flex items-center justify-center"
                      [style.backgroundColor]="isColSelected ? 'rgba(33, 66, 44, 0.08)' : 'transparent'"
                    >
                      @if (isInSeason) {
                        <div
                          class="w-full rounded-full flex items-center justify-center transition-all"
                          [style.height.px]="isPeak ? 16 : 9"
                          [style.backgroundColor]="isPeak ? categoryMeta[sp.category].color : categoryMeta[sp.category].color"
                          [style.opacity]="isPeak ? 0.96 : 0.42"
                          [title]="(showGerman() ? sp.nameDe : sp.nameEn) + ' · ' + m.full + (isPeak ? ' (Peak)' : '')"
                        >
                          @if (isPeak) {
                            <span class="text-[8px] text-white leading-none">✦</span>
                          }
                        </div>
                      }
                    </div>
                  }
                </button>
              }
            </div>
          }
        </div>
      </div>

      <!-- Timeline Legend -->
      <div class="px-4 py-2.5 bg-[#f6f0e2]/70 border-t border-[#e4dac5] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#5c7260]">
        <div class="flex items-center gap-4">
          <span class="inline-flex items-center gap-1.5">
            <span class="w-5 h-2 rounded-full bg-[#3b7a47]/45 inline-block"></span>
            In Season
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="w-5 h-3.5 rounded-full bg-[#3b7a47] text-white text-[8px] inline-flex items-center justify-center">✦</span>
            Peak Harvest
          </span>
        </div>
        <span>Click any row to inspect · Click any month to filter</span>
      </div>
    </div>
  `,
})
export class ForagingTimelineComponent {
  readonly species = input.required<ForagingSpecies[]>();
  readonly selectedMonth = input<number | null>(null);
  readonly currentMonth = input<number>(1);
  readonly selectedSpeciesId = input<string | null>(null);
  readonly showGerman = input<boolean>(false);

  readonly monthSelect = output<number>();
  readonly speciesSelect = output<string>();
  readonly speciesHover = output<string | null>();

  readonly months = MONTHS;
  readonly categoryMeta = CATEGORY_META;
}
