import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NuevoRecibo } from './nuevo-recibo';

describe('NuevoRecibo', () => {
  let component: NuevoRecibo;
  let fixture: ComponentFixture<NuevoRecibo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NuevoRecibo],
    }).compileComponents();

    fixture = TestBed.createComponent(NuevoRecibo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
