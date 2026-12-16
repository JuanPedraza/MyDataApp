import { TestBed } from '@angular/core/testing';
import { AlertaService } from './alerta';
import { provideHttpClient } from '@angular/common/http';

describe('AlertaService', () => {
  let service: AlertaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(AlertaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});