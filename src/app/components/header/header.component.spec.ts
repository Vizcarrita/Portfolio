import { TestBed } from '@angular/core/testing';
import { AppComponent } from '../../app.component';

describe('HeaderComponent', () => {
  it('cada enlace del menú apunta a una sección que existe', () => {
    const el: HTMLElement = TestBed.createComponent(AppComponent).nativeElement;
    const enlaces = [...el.querySelectorAll('app-header a')].map((a) => a.getAttribute('href')!);
    expect(enlaces).toHaveLength(5);
    for (const href of enlaces) expect(el.querySelector(href), href).not.toBeNull();
  });
});
