import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Search } from './search';

describe('Search', () => {
  let component: Search;
  let fixture: ComponentFixture<Search>;
  const navigations: unknown[][] = [];

  beforeEach(async () => {
    navigations.length = 0;
    await TestBed.configureTestingModule({
      imports: [Search],
      providers: [
        {
          provide: Router,
          useValue: {
            navigate: (...args: unknown[]) => {
              navigations.push(args);
              return Promise.resolve(true);
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Search);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate with the trimmed query', () => {
    component.search('  angular  ');

    expect(navigations).toEqual([[['/search'], { queryParams: { q: 'angular' } }]]);
  });
});
