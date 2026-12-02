import { Component, HostListener, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CATEGORY_META,
  FORAGING_SPECIES,
  ForageCategory,
  ForagingSpecies,
  HABITAT_META,
  Habitat,
  MONTHS,
} from './data/foraging-species';
import { ForagingTimelineComponent } from './components/foraging-timeline/foraging-timeline.component';
import { SpeciesCardComponent } from './components/species-card/species-card.component';

const STORAGE_KEY = 'foragersWheel_spotted';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ForagingTimelineComponent, SpeciesCardComponent],
  template: `
    <div class="min-h-screen flex flex-col">
      <!-- Top Editorial Header -->
      <header class="border-b border-[#dfd5bf] bg-[#fbf8f1]/90 backdrop-blur-md sticky top-0 z-30">
        <div class="max-w-[1600px] mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="font-mono text-[10px] uppercase tracking-[0.22em] text-[#5c7260] font-semibold">
              Central Europe &amp; Austria · Wild Edibles Almanac
            </p>
            <h1 class="font-display text-2xl sm:text-3xl font-bold text-[#1f2b22] leading-none mt-0.5">
              Forager's Almanac
            </h1>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <!-- Cards | Timeline View Switcher -->
            <div class="inline-flex rounded-xl bg-[#efe8d8] p-0.5 border border-[#d6cab2]">
              <button
                type="button"
                (click)="viewMode.set('cards')"
                class="px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                [class]="viewMode() === 'cards' ? 'bg-[#21422c] text-[#f7f3ea]' : 'text-[#49594c] hover:text-[#1f2b22]'"
              >
                Field Cards
              </button>
              <button
                type="button"
                (click)="viewMode.set('timeline')"
                class="px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                [class]="viewMode() === 'timeline' ? 'bg-[#21422c] text-[#f7f3ea]' : 'text-[#49594c] hover:text-[#1f2b22]'"
              >
                12-Month Timeline
              </button>
            </div>

            <span class="font-mono text-xs px-3 py-1.5 rounded-xl bg-[#efe8d8] text-[#26362b] border border-[#ddd3bf]">
              Spotted: <strong>{{ spottedIds().size }}</strong>/{{ allSpecies.length }}
            </span>

            <button
              type="button"
              (click)="jumpToToday()"
              class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#efe8d8] text-[#21422c] border border-[#d6cab2] hover:bg-[#e5dcc7] transition-colors cursor-pointer"
            >
              Today ({{ currentMonthShort }})
            </button>

            <div class="inline-flex rounded-xl bg-[#efe8d8] p-0.5 border border-[#d6cab2]">
              <button
                type="button"
                (click)="showGerman.set(false)"
                class="px-2.5 py-1 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer"
                [class]="!showGerman() ? 'bg-[#21422c] text-[#f7f3ea]' : 'text-[#49594c]'"
              >
                EN
              </button>
              <button
                type="button"
                (click)="showGerman.set(true)"
                class="px-2.5 py-1 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer"
                [class]="showGerman() ? 'bg-[#21422c] text-[#f7f3ea]' : 'text-[#49594c]'"
              >
                DE
              </button>
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-8 py-5 sm:py-6 space-y-5">
        <!-- Interactive 12-Month Seasonal Abundance Strip -->
        <section class="almanac-card p-3.5 sm:p-4 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-mono text-[10px] uppercase tracking-wider text-[#5c7260] font-semibold">
                Seasonal Calendar
              </span>
              <span class="text-xs text-[#49594c]">
                @if (selectedMonth() !== null) {
                  Showing <strong>{{ visibleListSpecies().length }}</strong> wild edibles in <strong>{{ selectedMonthName() }}</strong>
                } @else {
                  Showing all <strong>{{ filteredSpecies().length }}</strong> wild edibles across the year
                }
              </span>
            </div>

            <div class="flex items-center gap-2">
              @if (selectedMonth() !== null) {
                <button
                  type="button"
                  (click)="selectedMonth.set(null)"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#efe8d8] text-[#26362b] hover:bg-[#e5dcc7] transition-colors cursor-pointer"
                >
                  Show All 12 Months
                </button>
              }
            </div>
          </div>

          <div class="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
            @for (m of monthStrip(); track m.num) {
              @let isSelected = selectedMonth() === m.num;
              @let isToday = currentMonth === m.num;
              <button
                type="button"
                (click)="onMonthSelect(m.num)"
                class="group rounded-xl border px-1.5 py-2 flex flex-col items-center justify-between gap-1.5 transition-all cursor-pointer relative"
                [class]="
                  isSelected
                    ? 'bg-[#21422c] text-[#f7f3ea] border-[#21422c] shadow-sm'
                    : 'bg-[#fbf8f1] text-[#26362b] border-[#e2d8c3] hover:border-[#21422c]/60 hover:bg-white'
                "
                [title]="m.full + ': ' + m.count + ' species in season'"
              >
                <div class="flex items-center gap-1">
                  <span class="font-mono text-[11px] font-bold">
                    {{ showGerman() ? m.de : m.short }}
                  </span>
                  @if (isToday) {
                    <span
                      class="w-1.5 h-1.5 rounded-full bg-[#c73e34] shrink-0"
                      title="Current month"
                    ></span>
                  }
                </div>

                <!-- Mini Vertical Abundance Bar -->
                <div class="w-full h-7 flex items-end justify-center px-1">
                  <div
                    class="w-full max-w-[26px] rounded-t-md transition-all"
                    [style.height.%]="m.barPct"
                    [style.backgroundColor]="isSelected ? '#7cd49c' : m.seasonColor"
                    [style.opacity]="m.count > 0 ? (isSelected ? 0.95 : 0.72) : 0.15"
                  ></div>
                </div>

                <span
                  class="font-mono text-[10px] font-semibold leading-none"
                  [class]="isSelected ? 'text-[#cce5d3]' : 'text-[#5c7260]'"
                >
                  {{ m.count }}
                </span>
              </button>
            }
          </div>
        </section>

        <!-- Filter & Instant Search Bar -->
        <section class="almanac-card p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              (click)="selectedCategory.set(null)"
              class="px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border cursor-pointer"
              [class]="
                selectedCategory() === null
                  ? 'bg-[#21422c] text-[#f7f3ea] border-[#21422c]'
                  : 'bg-white text-[#344538] border-[#dcd2bc] hover:border-[#21422c]'
              "
            >
              All Categories
            </button>
            @for (cat of categories; track cat) {
              <button
                type="button"
                (click)="toggleCategory(cat)"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border cursor-pointer"
                [class]="
                  selectedCategory() === cat
                    ? 'bg-[#21422c] text-[#f7f3ea] border-[#21422c]'
                    : 'bg-white text-[#344538] border-[#dcd2bc] hover:border-[#21422c]'
                "
              >
                <span
                  class="w-2 h-2 rounded-full"
                  [style.backgroundColor]="categoryMeta[cat].color"
                ></span>
                {{ categoryMeta[cat].label }}
              </button>
            }
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <input
              type="search"
              [value]="searchQuery()"
              (input)="onSearchInput($event)"
              placeholder="Search wild garlic, Bärlauch, pesto..."
              class="w-full sm:w-56 px-3 py-1.5 rounded-xl text-xs bg-white border border-[#dcd2bc] text-[#26362b] placeholder:text-[#7c8c7e] focus:outline-none focus:border-[#21422c]"
            />

            <select
              aria-label="Filter by habitat"
              [value]="selectedHabitat() ?? ''"
              (change)="onHabitatChange($event)"
              class="px-3 py-1.5 rounded-xl text-xs font-medium bg-white border border-[#dcd2bc] text-[#26362b] focus:outline-none focus:border-[#21422c]"
            >
              <option value="">All Habitats</option>
              @for (hab of habitats; track hab) {
                <option [value]="hab">{{ habitatMeta[hab].label }}</option>
              }
            </select>
          </div>
        </section>

        <!-- Primary Workspace: Visual Cards or 12-Month Timeline + Sticky Botanical Field Guide -->
        <section class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div class="xl:col-span-8 min-w-0">
            @if (viewMode() === 'timeline') {
              <app-foraging-timeline
                [species]="filteredSpecies()"
                [selectedMonth]="selectedMonth()"
                [currentMonth]="currentMonth"
                [selectedSpeciesId]="selectedSpeciesId()"
                [showGerman]="showGerman()"
                (monthSelect)="onMonthSelect($event)"
                (speciesSelect)="selectSpecies($event, true)"
              />
            } @else {
              @if (visibleListSpecies().length === 0) {
                <div class="almanac-card p-10 text-center space-y-2">
                  <p class="text-sm text-[#5c7260]">
                    No wild edibles match this filter combination.
                  </p>
                  <button
                    type="button"
                    (click)="resetFilters()"
                    class="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#21422c] text-[#f7f3ea] cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              } @else {
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  @for (sp of visibleListSpecies(); track sp.id) {
                    @let isSelected = selectedSpeciesId() === sp.id;
                    <button
                      type="button"
                      (click)="selectSpecies(sp.id, true)"
                      class="text-left almanac-card p-4 transition-all duration-150 hover:-translate-y-0.5 flex gap-4 items-center cursor-pointer"
                      [class]="isSelected ? 'ring-2 ring-[#21422c] border-[#21422c]' : ''"
                    >
                      <div class="w-16 h-20 rounded-xl bg-[#f3ecdc] border border-[#e4dac5] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                        <img
                          [src]="'assets/botanicals/' + sp.id + '.jpg'"
                          [alt]="sp.nameEn"
                          loading="lazy"
                          class="w-full h-full object-contain mix-blend-multiply"
                        />
                      </div>

                      <div class="flex-1 min-w-0 flex flex-col justify-between gap-2">
                        <div class="flex items-start justify-between gap-2">
                          <div class="min-w-0">
                            <div class="font-display font-bold text-lg text-[#1f2b22] leading-snug truncate">
                              {{ showGerman() ? sp.nameDe : sp.nameEn }}
                            </div>
                            <div class="text-xs text-[#5c7260] truncate">
                              {{ showGerman() ? sp.nameEn : sp.nameDe }}
                            </div>
                          </div>
                          <span
                            class="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                            [style.backgroundColor]="categoryMeta[sp.category].color"
                          ></span>
                        </div>

                        <p class="text-xs text-[#3b4a3e] line-clamp-2 leading-relaxed">
                          {{ sp.flavorNotes }}
                        </p>

                        <div class="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-[#ebe3d2] text-[10px] font-mono text-[#5c7260]">
                          <div class="flex items-center gap-1.5">
                            <span>{{ formatMonthSpan(sp.months) }}</span>
                            @if (sp.safetyLevel !== 'beginner') {
                              <span class="px-1.5 py-0.5 rounded bg-[#fdf0df] border border-[#e8c697] text-[#964912] font-semibold">
                                ⚠ Look-alike
                              </span>
                            }
                          </div>
                          @if (spottedIds().has(sp.id)) {
                            <span class="text-[#21422c] font-semibold">✓ Spotted</span>
                          }
                        </div>
                      </div>
                    </button>
                  }
                </div>
              }
            }
          </div>

          <!-- Sticky Field Card on Wide Desktop (xl+) -->
          <div class="hidden xl:block xl:col-span-4 xl:sticky xl:top-24">
            <app-species-card
              [species]="selectedSpecies()"
              [showGerman]="showGerman()"
              [isSpotted]="selectedSpecies() ? spottedIds().has(selectedSpecies()!.id) : false"
              (toggleSpotted)="toggleSpotted($event)"
              (zoomPlate)="lightboxSpecies.set($event)"
            />
          </div>
        </section>
      </main>

      <!-- Responsible Foraging Disclaimer & Attribution Footer -->
      <footer class="border-t border-[#dfd5bf] bg-[#fbf8f1]/70 py-6 mt-8">
        <div class="max-w-[1600px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#5c7260]">
          <p class="max-w-3xl">
            <strong>Safety Note:</strong> Educational almanac only—always verify wild plants and
            mushrooms with multiple field guides or a local expert before consuming.
            <span class="opacity-80">
              Vintage botanical plates: Public Domain via Wikimedia Commons (Thomé, Sturm, Köhler, Lindman).
            </span>
          </p>
          <a
            href="https://spekachu.github.io/"
            class="font-mono text-[#21422c] hover:underline shrink-0"
          >
            Built by Spencer Johnson →
          </a>
        </div>
      </footer>

      <!-- Mobile / Tablet Botanical Field Card Modal (< xl) -->
      @if (mobileCardOpen() && selectedSpecies()) {
        <div
          class="xl:hidden fixed inset-0 z-[90] bg-[#141f17]/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-6"
          (click)="mobileCardOpen.set(false)"
        >
          <div
            class="w-full max-w-lg max-h-[88vh] overflow-y-auto relative"
            (click)="$event.stopPropagation()"
          >
            <button
              type="button"
              (click)="mobileCardOpen.set(false)"
              class="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-xl bg-[#fbf8f1]/95 border border-[#d8ccb4] text-xs font-semibold text-[#1f2b22] shadow-sm cursor-pointer"
            >
              ✕ Close
            </button>
            <app-species-card
              [species]="selectedSpecies()"
              [showGerman]="showGerman()"
              [isSpotted]="selectedSpecies() ? spottedIds().has(selectedSpecies()!.id) : false"
              (toggleSpotted)="toggleSpotted($event)"
              (zoomPlate)="lightboxSpecies.set($event)"
            />
          </div>
        </div>
      }

      <!-- Fullscreen Botanical Plate Lightbox -->
      @if (lightboxSpecies(); as sp) {
        <div
          class="fixed inset-0 z-[100] bg-[#141f17]/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          (click)="lightboxSpecies.set(null)"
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
                (click)="lightboxSpecies.set(null)"
                class="px-3 py-1.5 rounded-xl bg-[#efe8d8] hover:bg-[#e5dcc7] text-xs font-semibold text-[#26362b] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div class="overflow-y-auto w-full flex justify-center bg-[#f3ecdc] rounded-xl p-4 border border-[#e4dac5]">
              <img
                [src]="'assets/botanicals/' + sp.id + '.jpg'"
                [alt]="'Botanical plate of ' + sp.nameEn"
                class="max-h-[72vh] w-auto object-contain mix-blend-multiply"
              />
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class AppComponent {
  readonly allSpecies = FORAGING_SPECIES;
  readonly categoryMeta = CATEGORY_META;
  readonly habitatMeta = HABITAT_META;
  readonly categories: ForageCategory[] = ['greens', 'blossoms', 'berries', 'nuts', 'fungi'];
  readonly habitats: Habitat[] = ['woodland', 'meadow', 'forest-edge', 'creekside'];

  readonly currentMonth = new Date().getMonth() + 1;
  readonly currentMonthShort = MONTHS[this.currentMonth - 1]?.short ?? 'Nov';

  readonly viewMode = signal<'cards' | 'timeline'>('cards');
  readonly selectedMonth = signal<number | null>(this.currentMonth);
  readonly selectedCategory = signal<ForageCategory | null>(null);
  readonly selectedHabitat = signal<Habitat | null>(null);
  readonly searchQuery = signal<string>('');
  readonly showGerman = signal<boolean>(false);
  readonly selectedSpeciesId = signal<string>('wild_garlic');
  readonly mobileCardOpen = signal<boolean>(false);
  readonly lightboxSpecies = signal<ForagingSpecies | null>(null);

  @HostListener('window:keydown.escape')
  onEscape(): void {
    this.lightboxSpecies.set(null);
    this.mobileCardOpen.set(false);
  }

  readonly spottedIds = signal<Set<string>>(this.loadSpotted());

  readonly filteredSpecies = computed<ForagingSpecies[]>(() => {
    const cat = this.selectedCategory();
    const hab = this.selectedHabitat();
    const q = this.searchQuery().trim().toLowerCase();
    return this.allSpecies.filter((sp) => {
      if (cat && sp.category !== cat) return false;
      if (hab && !sp.habitats.includes(hab)) return false;
      if (q) {
        const hay = `${sp.nameEn} ${sp.nameDe} ${sp.scientificName} ${sp.flavorNotes} ${sp.culinaryUses}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  readonly monthStrip = computed(() => {
    const list = this.filteredSpecies();
    const seasonColors: Record<string, string> = {
      winter: '#6d93a8',
      spring: '#4d8c52',
      summer: '#c9972a',
      autumn: '#b8643a',
    };
    const counts = MONTHS.map((m) => list.filter((s) => s.months.includes(m.num)).length);
    const maxCount = Math.max(4, ...counts);
    return MONTHS.map((m, i) => ({
      ...m,
      count: counts[i],
      barPct: counts[i] === 0 ? 10 : Math.max(22, Math.round((counts[i] / maxCount) * 100)),
      seasonColor: seasonColors[m.season],
    }));
  });

  readonly visibleListSpecies = computed<ForagingSpecies[]>(() => {
    const m = this.selectedMonth();
    return this.filteredSpecies().filter((sp) => (m === null ? true : sp.months.includes(m)));
  });

  readonly selectedSpecies = computed<ForagingSpecies | null>(() => {
    const id = this.selectedSpeciesId();
    return (
      this.allSpecies.find((s) => s.id === id) ??
      this.visibleListSpecies()[0] ??
      this.allSpecies[0] ??
      null
    );
  });

  readonly selectedMonthName = computed(() => {
    const m = this.selectedMonth();
    return MONTHS.find((x) => x.num === m)?.full ?? '';
  });

  constructor() {
    const inSeasonNow = this.allSpecies.find((s) => s.months.includes(this.currentMonth));
    if (inSeasonNow) {
      this.selectedSpeciesId.set(inSeasonNow.id);
    }
  }

  selectSpecies(id: string, openMobileDrawer = false): void {
    this.selectedSpeciesId.set(id);
    if (openMobileDrawer) {
      this.mobileCardOpen.set(true);
    }
  }

  toggleCategory(cat: ForageCategory): void {
    this.selectedCategory.set(this.selectedCategory() === cat ? null : cat);
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  resetFilters(): void {
    this.selectedCategory.set(null);
    this.selectedHabitat.set(null);
    this.selectedMonth.set(null);
    this.searchQuery.set('');
  }

  formatMonthSpan(months: number[]): string {
    if (!months.length) return '';
    const labels = months.map((n) => {
      const m = MONTHS.find((x) => x.num === n);
      return m ? (this.showGerman() ? m.de : m.short) : '';
    });
    if (labels.length <= 3) return labels.join(' · ');
    return `${labels[0]}–${labels[labels.length - 1]}`;
  }

  onMonthSelect(month: number): void {
    const next = this.selectedMonth() === month ? null : month;
    this.selectedMonth.set(next);
    if (next !== null) {
      const firstInMonth = this.filteredSpecies().find((s) => s.months.includes(next));
      if (firstInMonth) {
        this.selectedSpeciesId.set(firstInMonth.id);
      }
    }
  }

  jumpToToday(): void {
    this.selectedMonth.set(this.currentMonth);
    const first = this.filteredSpecies().find((s) => s.months.includes(this.currentMonth));
    if (first) this.selectedSpeciesId.set(first.id);
  }

  onHabitatChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value as Habitat | '';
    this.selectedHabitat.set(val || null);
  }

  toggleSpotted(id: string): void {
    this.spottedIds.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  private loadSpotted(): Set<string> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  }
}
