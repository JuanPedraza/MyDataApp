import { TestBed } from '@angular/core/testing';
import { NuevoReciboComponent } from './nuevo-recibo';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

describe('NuevoReciboComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NuevoReciboComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(NuevoReciboComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});