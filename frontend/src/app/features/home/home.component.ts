import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DesignRegistryService } from '../../core/services/design-registry.service';
import { SeoService } from '../../core/services/seo.service';
import { DesignCardComponent } from '../../shared/components/design-card/design-card.component';
import { IconComponent } from '../../shared/components/icon/icon.component';

/** Landing page: catalog filtered by top-level section, then category. */
@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DesignCardComponent, IconComponent, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly registry = inject(DesignRegistryService);
  private readonly seo = inject(SeoService);

  protected readonly sections = this.registry.getSections();
  private readonly router = inject(Router);
  readonly section = input<string>();
  readonly category = input<string>();
  readonly sort = input<string>();
  protected readonly current = computed(
    () =>
      this.sections.find((s) => s.id === this.section()) ??
      this.registry.getSection('system-design')!,
  );
  protected readonly categories = computed(() => this.registry.getCategories(this.current().id));
  protected readonly selectedCategory = computed(
    () => this.categories().find((c) => c === this.category()) ?? '',
  );

  protected readonly filtered = computed(() => {
    const section = this.current().id;
    const category = this.selectedCategory();
    let list = this.registry.getBySection(section);
    if (category) {
      list = list.filter((m) => m.category === category);
    }
    const sort = this.sort();
    return list.sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === 'published' ? -1 : 1;
      }
      if (sort === 'title') return a.title.localeCompare(b.title);
      if (sort === 'time') return a.readingTimeMin - b.readingTimeMin;
      return (b.popularity ?? 0) - (a.popularity ?? 0);
    });
  });

  constructor() {
    this.seo.setDefault();
  }

  update(key: 'section' | 'category' | 'sort', value: string): void {
    void this.router.navigate(['/'], {
      queryParams: key === 'section' ? { section: value } : { [key]: value || null },
      queryParamsHandling: key === 'section' ? 'replace' : 'merge',
    });
  }
}
