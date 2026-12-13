import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditarRecibo } from './editar-recibo';

describe('EditarRecibo', () => {
  let component: EditarRecibo;
  let fixture: ComponentFixture<EditarRecibo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditarRecibo],
    }).compileComponents();

    fixture = TestBed.createComponent(EditarRecibo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
