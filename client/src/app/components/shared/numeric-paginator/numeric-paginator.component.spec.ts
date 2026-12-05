import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NumericPaginatorComponent } from './numeric-paginator.component';

describe('NumericPaginatorComponent', () => {
  let component: NumericPaginatorComponent;
  let fixture: ComponentFixture<NumericPaginatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NumericPaginatorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NumericPaginatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
