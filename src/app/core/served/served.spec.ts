import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Served } from './served';
import { SERVED_ID, ServedStore } from './served.store';

@Component({ imports: [Served], template: `<p lmServed="island"></p>` })
class Place {}

function serve(text: string): void {
  const block = document.createElement('script');
  block.id = SERVED_ID;
  block.type = 'application/json';
  block.textContent = text;
  document.body.append(block);
}

describe('the data a page was served with', () => {
  afterEach(() => document.getElementById(SERVED_ID)?.remove());

  const page = JSON.stringify({
    path: '/mar',
    description: 'Mareas, 28 de diciembre.',
    texts: { island: 'Olas <b>de 2 m</b>' },
  });

  it('stays on screen, as text, in the place that carries its name', async () => {
    serve(page);
    const fixture = TestBed.createComponent(Place);
    await fixture.whenStable();
    const place = (fixture.nativeElement as HTMLElement).querySelector('p')!;
    expect(place.dataset['served']).toBe('island');
    expect(place.textContent).toBe('Olas <b>de 2 m</b>');
    expect(place.children).toHaveLength(0);
  });

  it('keeps its description for its own address only', () => {
    serve(page);
    const store = TestBed.inject(ServedStore);
    expect(store.description('/mar?x=1#curva')).toBe('Mareas, 28 de diciembre.');
    expect(store.description('/')).toBeNull();
  });

  it('is simply empty when there is none, or it is broken', () => {
    expect(TestBed.inject(ServedStore).text('island')).toBe('');
    TestBed.resetTestingModule();
    serve('{"path":');
    expect(TestBed.inject(ServedStore).text('island')).toBe('');
    expect(TestBed.inject(ServedStore).description('/')).toBeNull();
  });
});
