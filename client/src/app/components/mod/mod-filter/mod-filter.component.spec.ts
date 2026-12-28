import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModFilterComponent } from './mod-filter.component';

describe('ModFilterComponent', () => {
  let component: ModFilterComponent;
  let fixture: ComponentFixture<ModFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModFilterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
