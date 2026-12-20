import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';

/**
 * Sección de habilidades técnicas.
 * Muestra los lenguajes, frameworks y herramientas que domina el desarrollador.
 */
@Component({
  selector: 'app-habilidades',
  imports: [NgOptimizedImage],
  templateUrl: './habilidades.component.html',
  styleUrl: './habilidades.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HabilidadesComponent {}

