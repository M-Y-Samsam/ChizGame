import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModCardListComponent } from './mod-card-list.component';

describe('ModCardListComponent', () => {
  let component: ModCardListComponent;
  let fixture: ComponentFixture<ModCardListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModCardListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModCardListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
