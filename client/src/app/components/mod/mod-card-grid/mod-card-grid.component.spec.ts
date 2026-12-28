import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModCardGridComponent } from './mod-card-grid.component';

describe('ModCardGridComponent', () => {
  let component: ModCardGridComponent;
  let fixture: ComponentFixture<ModCardGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModCardGridComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModCardGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
