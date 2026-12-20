import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ContactameComponent } from './contactame.component';

describe('ContactameComponent', () => {
  let comp: ContactameComponent;
  let form: HTMLFormElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ContactameComponent],
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(ContactameComponent);
    comp = fixture.componentInstance;
    form = fixture.nativeElement.querySelector('form');
    (form.querySelector('#message') as HTMLTextAreaElement).value = 'hola';
  });

  afterEach(() => vi.unstubAllGlobals());

  const submit = () =>
    comp.enviar(Object.defineProperty(new SubmitEvent('submit', { cancelable: true }), 'target', { value: form }));

  it('marca ok y limpia el formulario cuando Formspree responde 200', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })));
    await submit();
    expect(comp.estado()).toBe('ok');
    expect((form.querySelector('#message') as HTMLTextAreaElement).value).toBe('');
  });

  it('marca error y conserva lo escrito si la red falla', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await submit();
    expect(comp.estado()).toBe('error');
    expect((form.querySelector('#message') as HTMLTextAreaElement).value).toBe('hola');
  });

  it('marca error si Formspree responde con un código de error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 422 })));
    await submit();
    expect(comp.estado()).toBe('error');
  });
});
