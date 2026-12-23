import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';

import { Proyecto } from '../../models/proyecto.model';

/**
 * Sección de proyectos destacados del portafolio.
 *
 * Los datos están centralizados en la clase como propiedad tipada,
 * lo que facilita su mantenimiento y extensión futura (p. ej., desde una API).
 */
@Component({
  selector: 'app-proyectos',
  imports: [NgOptimizedImage],
  templateUrl: './proyectos.component.html',
  styleUrl: './proyectos.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProyectosComponent {

  /**
   * Lista de proyectos a renderizar en el portafolio.
   * Marcado como `readonly` porque los datos no cambian en tiempo de ejecución.
   */
  readonly proyectos: Proyecto[] = [
    {
      titulo: 'HexaReconoce',
      empresa: 'Hexagon',
      descripcion: 'Aplicación para que los trabajadores reconozcan públicamente el buen trabajo de su equipo: muro con filtros por valor, me gusta, comentarios y ranking.',
      imagen: 'assets/img/hexareconoce.webp',
      alt: 'Captura de pantalla del muro de reconocimientos de HexaReconoce con datos de demostración',
      tags: ['Angular', 'TypeScript', 'Tailwind'],
    },
    {
      titulo: 'GestPolv',
      empresa: 'ENAEX',
      descripcion: 'Aplicacion para gestionar polvorines: muestra el plano de cada uno, cuánto espacio queda según las reglas de apilamiento y proyecta la ocupación a partir de los datos proporcionados',
      imagen: 'assets/img/gestpolv.webp',
      alt: 'Captura de pantalla de GestPolv con los planos de los polvorines y su nivel de ocupación',
      tags: ['Angular', 'TypeScript', 'Tailwind'],
    },
    {
      titulo: 'El huerto del tío Felipe',
      descripcion: 'Tienda web de frutas y verduras: catálogo por categorías, carrito, pedido por WhatsApp y seguimiento de la entrega.',
      imagen: 'assets/img/huerto-felipe.webp',
      alt: 'Captura de pantalla de la tienda El huerto del tío Felipe con el catálogo y el resumen del pedido',
      tags: ['Angular', 'TypeScript', 'Tailwind', 'SSR'],
    },
  ];
}

