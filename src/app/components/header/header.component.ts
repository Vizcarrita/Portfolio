import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Navegación fija superior. El scroll suave está en styles.css. */
@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {}
