import { TestBed } from '@angular/core/testing';
import { EditarReciboComponent } from './editar-recibo';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

describe('EditarReciboComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditarReciboComponent],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of({ get: () => '1' }) },
        },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EditarReciboComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});