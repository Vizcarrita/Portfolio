import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

export type EstadoEnvio = 'idle' | 'enviando' | 'ok' | 'error';

/**
 * Sección de contacto.
 * Envía el formulario a Formspree con fetch para mostrar carga, éxito y error
 * sin sacar al usuario del portafolio.
 */
@Component({
  selector: 'app-contactame',
  imports: [],
  templateUrl: './contactame.component.html',
  styleUrl: './contactame.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactameComponent {
  readonly estado = signal<EstadoEnvio>('idle');

  async enviar(ev: SubmitEvent): Promise<void> {
    ev.preventDefault();
    if (this.estado() === 'enviando') return;

    const form = ev.target as HTMLFormElement;
    this.estado.set('enviando');
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.reset();
      this.estado.set('ok');
    } catch {
      // Se conserva lo escrito para que el usuario pueda reintentar.
      this.estado.set('error');
    }
  }
}
