import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { RepoCreate } from './repo-create';

describe('RepoCreate', () => {
  let component: RepoCreate;
  let fixture: ComponentFixture<RepoCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RepoCreate],
      providers: [provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(RepoCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
