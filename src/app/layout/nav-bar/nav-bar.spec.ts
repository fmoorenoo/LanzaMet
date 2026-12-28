import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NavBar } from './nav-bar';

@Component({ template: '' })
class Blank {}

describe('NavBar', () => {
  it('has a tab for each section, wind among them, and marks the one on screen', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }])],
    });
    const harness = await RouterTestingHarness.create('/viento');
    const fixture = TestBed.createComponent(NavBar);
    fixture.detectChanges();
    const tabs = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('.nav-tab'),
    ];
    expect(tabs.map((tab) => tab.getAttribute('href'))).toEqual([
      '/',
      '/zonas',
      '/viento',
      '/mar',
      '/donde-ir',
    ]);
    const current = () => tabs.filter((tab) => tab.getAttribute('aria-current') === 'page');
    expect(current().map((tab) => tab.dataset['route'])).toEqual(['wind']);

    // A place's weather belongs to Hoy.
    await harness.navigateByUrl('/tiempo/famara');
    fixture.detectChanges();
    expect(current().map((tab) => tab.dataset['route'])).toEqual(['today']);
  });
});
