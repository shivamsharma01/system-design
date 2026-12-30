import { DesignContent } from '../../../shared/models';
import { ANGULAR_INTERVIEW_META } from './angular-interview.meta';

const content: DesignContent = {
  meta: ANGULAR_INTERVIEW_META,
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          type: 'markdown',
          value:
            'Angular interviews for senior frontend and full-stack roles now assume **standalone components**, **signals**, and **OnPush** change detection. Strong answers connect framework mechanics to user-visible behavior: why a view updates, where state lives, and how a route loads.',
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'How to answer',
          body: 'Name the default, then the production choice, then the failure mode. Example: default change detection checks the whole tree; OnPush checks when inputs, events, or signals change; mutating an object without a new reference is the classic missed update.',
        },
      ],
    },
    {
      id: 'components-and-signals',
      title: 'Components and Signals',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'Standalone components vs NgModules?',
              answer:
                'A **standalone** component declares its own `imports` and can be bootstrapped or lazy-loaded directly. An **NgModule** groups declarations, imports, and providers. New Angular apps should be standalone-first: routes import components, and shared UI is imported where it is used. NgModules remain for older libraries and some Material APIs.',
            },
            {
              question: 'What problem do signals solve compared with RxJS?',
              answer:
                'A **signal** is a synchronous reactive value. Reading it in a template or `computed()` records a dependency; writing it schedules a precise update. **RxJS** is for streams over time: HTTP, websockets, debounced search, cancellation. Use signals for local UI state and `toSignal` / `toObservable` at the boundary. Do not wrap every click in a Subject.',
            },
            {
              question: 'computed vs effect vs linkedSignal?',
              answer:
                '`computed()` derives a value and must stay pure. `effect()` runs side effects when dependencies change — logging, persistence, imperative third-party widgets. `linkedSignal` holds writable state that resets when a source signal changes, which is useful for a form field derived from a selected record. Prefer `computed` unless you truly need a side effect.',
            },
            {
              question: 'How does OnPush change detection work?',
              answer:
                'With **OnPush**, Angular skips a component unless an input reference changes, an event originated from the component or its children, an async pipe emitted, or a signal read in the template changed. Mutating `this.user.name` without replacing `this.user` will not refresh an OnPush view. Immutable updates or signals fix that.',
            },
            {
              question: 'What does zoneless Angular change?',
              answer:
                'Zone.js patched async APIs so Angular knew when to run change detection. **Zoneless** apps rely on signals, the async pipe, `markForCheck`, and framework-aware APIs. Third-party code that updates state outside Angular must notify the framework. The payoff is less magic and fewer unnecessary checks.',
            },
          ],
        },
      ],
    },
    {
      id: 'di-routing-http',
      title: 'DI, Routing, and HTTP',
      blocks: [
        {
          type: 'interviewQa',
          variant: 'sketch',
          items: [
            {
              question: 'How does Angular dependency injection resolve a token?',
              answer:
                "Angular walks the injector tree from the requesting component toward the root. `providedIn: 'root'` creates an application-wide singleton. A component-level `providers` array creates an instance scoped to that component subtree. `inject()` and constructor injection use the same injector. Optional dependencies use `{ optional: true }`.",
            },
            {
              question: 'What is the difference between canActivate and canMatch?',
              answer:
                '`canMatch` decides whether a route **matches** at all, which is the right place to hide a lazy admin bundle from unauthorized users. `canActivate` runs after a match and can still redirect. Prefer `canMatch` for authorization that should prevent downloading the chunk.',
            },
            {
              question: 'Why lazy-load feature routes?',
              answer:
                'Lazy loading splits the bundle so the first page does not download every screen. In Angular this is `loadComponent` or `loadChildren`. Combine it with route-level providers when a feature needs its own services. Preload strategies can fetch likely next routes after the first paint.',
            },
            {
              question: 'How should HttpClient errors be handled?',
              answer:
                'Handle expected failures close to the call: map 404 to an empty state, 401 to login, 409 to a conflict message. Use an interceptor for cross-cutting concerns such as auth headers, correlation IDs, and retry of idempotent GETs. Do not retry POST blindly. Always type the response and unsubscribe or use `takeUntilDestroyed` / the async pipe.',
            },
            {
              question: 'What is hydration and why can it fail?',
              answer:
                'With SSR, the server sends HTML and the client **hydrates** it instead of re-rendering from scratch. Hydration fails when server and client DOM differ: invalid HTML, browser-only APIs during render, or random IDs. Keep render pure, defer browser-only work, and use stable identifiers.',
            },
          ],
        },
      ],
    },
    {
      id: 'best-practices',
      title: 'Best Practices',
      blocks: [
        {
          type: 'bestPractices',
          practices: [
            'Default new components to **standalone + OnPush**.',
            'Keep templates free of heavy method calls; use `computed()` for derived view state.',
            'Put HTTP and mapping in services, not components.',
            'Lazy-load routes and provide feature services at the route injector.',
            'Treat RxJS as the async boundary and signals as the UI state model.',
          ],
        },
      ],
    },
  ],
};

export default content;
