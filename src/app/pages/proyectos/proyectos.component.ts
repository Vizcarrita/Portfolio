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
      descripcion: 'Demo de una aplicación para que los trabajadores de Hexagon reconozcan públicamente el buen trabajo de su equipo: muro con filtros por valor, me gusta, comentarios y ranking.',
      imagen: 'assets/img/hexareconoce.webp',
      alt: 'Captura de pantalla del muro de reconocimientos de HexaReconoce con datos de demostración',
      tags: ['Angular', 'TypeScript', 'Tailwind', 'Vitest'],
    },
    {
      titulo: 'GestPolv',
      empresa: 'ENAEX',
      descripcion: 'Prototipo para gestionar los polvorines de Enaex: muestra el plano de cada uno, cuánto espacio queda según las reglas de apilamiento y proyecta la ocupación a partir del inventario en Excel.',
      imagen: 'assets/img/gestpolv.webp',
      alt: 'Captura de pantalla de GestPolv con los planos de los polvorines y su nivel de ocupación',
      tags: ['Angular', 'TypeScript', 'Tailwind', 'Vitest'],
    },
    {
      titulo: 'El huerto del tío Felipe',
      descripcion: 'Tienda web de frutas y verduras a domicilio en Calama: catálogo por categorías, carrito, pedido por WhatsApp y seguimiento de la entrega.',
      imagen: 'assets/img/huerto-felipe.webp',
      alt: 'Captura de pantalla de la tienda El huerto del tío Felipe con el catálogo y el resumen del pedido',
      tags: ['Angular', 'TypeScript', 'Tailwind', 'SSR'],
    },
    {
      titulo: 'Dashboard ENAEX',
      empresa: 'ENAEX',
      descripcion: 'Proyecto realizado para la empresa ENAEX, con el fin de implementar un sistema de gestión de pesos para cajas de producción.',
      imagen: 'assets/img/enaex.webp',
      alt: 'Captura de pantalla del dashboard de gestión de pesos para ENAEX',
      tags: ['Angular', 'Tailwind', 'NodeJS', 'MongoDB'],
    },
    {
      titulo: 'Dashboard Ecopetro',
      empresa: 'Ecopetro',
      descripcion: 'Proyecto realizado para la empresa Ecopetro: implementación de sistema para la gestión de combustible y rutas de viajes para los conductores.',
      imagen: 'assets/img/ecopetro.webp',
      alt: 'Captura de pantalla del sistema de gestión de combustible para Ecopetro',
      tags: ['Angular', 'PrimeNg'],
    },
    {
      titulo: 'E-Commerce',
      descripcion: 'Proyecto personal aplicando todo lo aprendido con Angular y NodeJS, responsivo y con sistema de autenticación mediante el uso de JWT.',
      imagen: 'assets/img/e-commerce.webp',
      alt: 'Captura de pantalla de la tienda e-commerce con autenticación JWT',
      tags: ['Angular', 'Tailwind', 'NodeJS', 'MongoDB'],
    },
  ];
}

