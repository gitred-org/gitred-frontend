import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CreateMenu } from './create';

describe('CreateMenu', () => {
  let component: CreateMenu;
  let fixture: ComponentFixture<CreateMenu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateMenu],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateMenu);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
