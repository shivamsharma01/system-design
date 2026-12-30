import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { DesignRegistryService } from '../../services/design-registry.service';
import { ContentSectionId } from '../../../shared/models';
import { IconComponent, IconName } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  private readonly registry = inject(DesignRegistryService);
  private readonly router = inject(Router);
  protected readonly icons: Record<ContentSectionId, IconName> = {
    'interview-questions': 'list',
    fundamentals: 'book',
    'system-design': 'network',
    'high-level-design': 'server',
    'low-level-design': 'code',
    'design-patterns': 'layers',
    miscellaneous: 'hash',
  };
  protected readonly sections = this.registry.getSections().map((section) => ({
    ...section,
    count: this.registry.getBySection(section.id).length,
  }));
  protected readonly published = this.registry.getPublishedMeta().length;
  protected readonly total = this.registry.getAllMeta().length;
  protected readonly article = computed(() => {
    const path =
      this.router.lastSuccessfulNavigation()?.finalUrl?.root.children['primary']?.segments;
    return path?.[0]?.path === 'designs' ? this.registry.getMeta(path[1].path) : undefined;
  });
  protected readonly active = computed(() => {
    const section = this.router.lastSuccessfulNavigation()?.finalUrl?.queryParams['section'];
    return (
      this.article()?.section ?? this.sections.find((s) => s.id === section)?.id ?? 'system-design'
    );
  });
  protected readonly groups = computed(() => {
    const id = this.active();
    return this.registry.getCategories(id).map((category) => ({
      category,
      designs: this.registry
        .getByCategory(category, id)
        .sort((a, b) => a.title.localeCompare(b.title)),
    }));
  });
}
