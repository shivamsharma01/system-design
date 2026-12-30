import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DesignMeta } from '../../models';
import { DifficultyBadgeComponent } from '../difficulty-badge/difficulty-badge.component';
import { ReadingTimeComponent } from '../reading-time/reading-time.component';
import { IconComponent } from '../icon/icon.component';

/** Catalog card linking to a design page. Used on the home grid. */
@Component({
  selector: 'app-design-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DifficultyBadgeComponent, ReadingTimeComponent, IconComponent],
  template: `
    <a class="card" [routerLink]="['/designs', meta().slug]">
      <div class="card__top">
        <span
          class="card__icon"
          aria-hidden="true"
          [style.background]="meta().heroGradient || defaultGradient"
          >{{ meta().icon || '#' }}</span
        >
        <p class="card__category">{{ meta().category }}</p>
        @if (meta().status === 'draft') {
          <span class="card__draft">Draft</span>
        }
        <app-icon name="arrow-right" [size]="18" />
      </div>
      <div class="card__body">
        <h3 class="card__title">{{ meta().title }}</h3>
        <p class="card__tagline">{{ meta().tagline }}</p>
      </div>
      <div class="card__footer">
        <app-difficulty-badge [difficulty]="meta().difficulty" />
        <app-reading-time [minutes]="meta().readingTimeMin" />
      </div>
    </a>
  `,
  styleUrl: './design-card.component.scss',
})
export class DesignCardComponent {
  readonly meta = input.required<DesignMeta>();
  protected readonly defaultGradient = 'linear-gradient(135deg, #4f46e5 0%, #0f172a 100%)';
}
