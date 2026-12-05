import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatchSwitchComponent } from './match-switch.component';

describe('MatchSwitchComponent', () => {
  let component: MatchSwitchComponent;
  let fixture: ComponentFixture<MatchSwitchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchSwitchComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MatchSwitchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
