import { TestBed } from '@angular/core/testing';
import { HistorialComponent } from './historial';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

describe('HistorialComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistorialComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HistorialComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});