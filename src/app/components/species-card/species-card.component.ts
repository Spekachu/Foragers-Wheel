import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CATEGORY_META,
  ForagingSpecies,
  HABITAT_META,
  MONTHS,
} from '../../data/foraging-species';

@Component({
  selector: 'app-species-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (species(); as sp) {
      <article class="almanac-card overflow-hidden flex flex-col">
        <!-- Vintage Botanical Plate Frame -->
        <button
          type="button"
          (click)="lightboxOpen.set(true)"
          class="group relative w-full bg-[#f3ecdc] border-b border-[#e4dac5] p-4 flex items-center justify-center overflow-hidden cursor-zoom-in"
          [title]="'Click to enlarge botanical plate of ' + sp.nameEn"
        >
          <img
            [src]="'assets/botanicals/' + sp.id + '.jpg'"
            [alt]="'Vintage botanical illustration of ' + sp.nameEn + ' (' + sp.scientificName + ')'"
            class="max-h-72 w-auto object-contain rounded shadow-sm mix-blend-multiply group-hover:scale-[1.03] transition-transform duration-300"
          />
          <span class="absolute bottom-2.5 right-3 font-mono text-[10px] px-2 py-0.5 rounded-md bg-[#fbf8f1]/90 text-[#4c5e4f] border border-[#ddd3bf] opacity-80 group-hover:opacity-100">
            Zoom Plate
          </span>
        </button>

        <div class="p-6 flex flex-col gap-5">
          <!-- Header -->
          <div class="flex items-start justify-between gap-4 border-b border-[#e4dac5] pb-4">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#efe8d8] text-[#26362b] font-semibold"
                >
                  <span class="w-2 h-2 rounded-full" [style.backgroundColor]="sp.color"></span>
                  {{ categoryMeta[sp.category].label }}
                </span>
                <span
                  class="font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full font-semibold"
                  [class]="
                    sp.safetyLevel === 'beginner'
                      ? 'bg-[#e3f1e5] text-[#1f592c]'
                      : sp.safetyLevel === 'caution'
                      ? 'bg-[#faeacc] text-[#7c4d0f]'
                      : 'bg-[#f8dede] text-[#852121]'
                  "
                >
                  {{
                    sp.safetyLevel === 'beginner'
                      ? 'Beginner-Friendly'
                      : sp.safetyLevel === 'caution'
                      ? 'Look-Alike Caution'
                      : 'Expert ID Needed'
                  }}
                </span>
              </div>

              <h2 class="font-display text-3xl font-bold text-[#1f2b22] mt-2 leading-tight">
                {{ showGerman() ? sp.nameDe : sp.nameEn }}
              </h2>
              <p class="text-sm text-[#5c7260] mt-0.5">
                <span class="font-medium text-[#2c3d30]">
                  {{ showGerman() ? sp.nameEn : sp.nameDe }}
                </span>
                <span class="mx-1.5 opacity-50">·</span>
                <span class="italic font-display text-base">{{ sp.scientificName }}</span>
              </p>
            </div>

            <button
              type="button"
              (click)="toggleSpotted.emit(sp.id)"
              class="shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors"
              [class]="
                isSpotted()
                  ? 'bg-[#21422c] text-[#f7f3ea] border-[#21422c]'
                  : 'bg-white text-[#26362b] border-[#d8ccb4] hover:border-[#21422c]'
              "
              title="Track wild edibles you have spotted in nature"
            >
              {{ isSpotted() ? '✓ Spotted' : '+ Mark Spotted' }}
            </button>
          </div>

          <!-- 12-Month Mini Calendar Strip -->
          <div>
            <div class="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#5c7260] mb-1.5">
              <span>Seasonal Window</span>
              <span>Peak months highlighted</span>
            </div>
            <div class="grid grid-cols-12 gap-1">
              @for (m of months; track m.num) {
                @let active = sp.months.includes(m.num);
                @let peak = sp.peakMonths.includes(m.num);
                <div class="text-center">
                  <div
                    class="h-3 rounded-sm transition-colors"
                    [style.backgroundColor]="active ? sp.color : '#eae2d0'"
                    [style.opacity]="peak ? 1 : active ? 0.48 : 0.7"
                    [title]="m.full + (peak ? ' (Peak)' : active ? ' (In Season)' : '')"
                  ></div>
                  <span class="block font-mono text-[9px] text-[#5c7260] mt-1">
                    {{ (showGerman() ? m.de : m.short).slice(0, 1) }}
                  </span>
                </div>
              }
            </div>
          </div>

          <!-- Habitats -->
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="font-mono text-[10px] uppercase tracking-wider text-[#5c7260] mr-1">
              Habitats:
            </span>
            @for (hab of sp.habitats; track hab) {
              <span class="text-xs px-2.5 py-0.5 rounded-lg bg-[#f0eadc] border border-[#dfd5bf] text-[#2b3b2f]">
                {{ habitatMeta[hab].label }}
              </span>
            }
          </div>

          <!-- Edible Parts, Flavor & Kitchen -->
          <div class="space-y-3 text-sm text-[#2c382f] leading-relaxed">
            <div>
              <h3 class="font-mono text-[10px] uppercase tracking-wider text-[#5c7260] font-semibold">
                Edible Parts
              </h3>
              <p class="mt-0.5">{{ sp.edibleParts }}</p>
            </div>

            <div>
              <h3 class="font-mono text-[10px] uppercase tracking-wider text-[#5c7260] font-semibold">
                Flavor &amp; Kitchen Ideas
              </h3>
              <p class="mt-0.5">{{ sp.flavorNotes }} {{ sp.culinaryUses }}</p>
            </div>
          </div>

          <!-- Look-Alike Safety Warning -->
          <div
            class="rounded-xl p-3.5 border text-xs leading-relaxed"
            [class]="
              sp.safetyLevel === 'beginner'
                ? 'bg-[#f4f1e6] border-[#dcd2bc] text-[#453d2e]'
                : sp.safetyLevel === 'caution'
                ? 'bg-[#fdf3de] border-[#e6c485] text-[#613d0a]'
                : 'bg-[#fceaea] border-[#e3a8a8] text-[#6b1d1d]'
            "
          >
            <span class="font-mono text-[10px] uppercase tracking-wider font-semibold block mb-1">
              Identification &amp; Look-Alikes
            </span>
            {{ sp.lookAlikeWarning }}
          </div>

          <!-- Honorable Harvest Ethos -->
          <div class="rounded-xl p-3.5 bg-[#eaf2eb] border border-[#c3d9c6] text-xs text-[#1f4228] leading-relaxed">
            <span class="font-mono text-[10px] uppercase tracking-wider font-semibold block mb-1">
              Honorable Harvest
            </span>
            {{ sp.honorableHarvest }}
          </div>
        </div>
      </article>

      <!-- Fullscreen Botanical Plate Lightbox -->
      @if (lightboxOpen()) {
        <div
          class="fixed inset-0 z-50 bg-[#141f17]/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          (click)="lightboxOpen.set(false)"
        >
          <div
            class="almanac-card max-w-2xl w-full p-5 sm:p-6 flex flex-col items-center gap-4 max-h-[92vh]"
            (click)="$event.stopPropagation()"
          >
            <div class="w-full flex items-center justify-between gap-4">
              <div>
                <h3 class="font-display text-2xl font-bold text-[#1f2b22]">
                  {{ showGerman() ? sp.nameDe : sp.nameEn }}
                </h3>
                <p class="italic text-xs text-[#5c7260]">{{ sp.scientificName }}</p>
              </div>
              <button
                type="button"
                (click)="lightboxOpen.set(false)"
                class="px-3 py-1.5 rounded-xl bg-[#efe8d8] hover:bg-[#e5dcc7] text-xs font-semibold text-[#26362b]"
              >
                Close
              </button>
            </div>
            <div class="overflow-y-auto w-full flex justify-center bg-[#f3ecdc] rounded-xl p-4 border border-[#e4dac5]">
              <img
                [src]="'assets/botanicals/' + sp.id + '.jpg'"
                [alt]="'Botanical plate of ' + sp.nameEn"
                class="max-h-[70vh] w-auto object-contain mix-blend-multiply"
              />
            </div>
          </div>
        </div>
      }
    }
  `,
})
export class SpeciesCardComponent {
  readonly species = input<ForagingSpecies | null>(null);
  readonly showGerman = input<boolean>(false);
  readonly isSpotted = input<boolean>(false);

  readonly toggleSpotted = output<string>();
  readonly lightboxOpen = signal<boolean>(false);

  readonly months = MONTHS;
  readonly categoryMeta = CATEGORY_META;
  readonly habitatMeta = HABITAT_META;
}
