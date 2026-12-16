import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { HomeConsumptionComponent } from './home-consumption.component';
import { HomeConsumptionService } from '../services/home-consumption.service';
import { InitialDateService } from '../services/initial-date.service';
import { provideHighcharts } from 'highcharts-angular';
import { highcharts10Look } from '../highcharts-v10-look';

describe('HomeConsumptionComponent', () => {
  let component: HomeConsumptionComponent;
  let fixture: ComponentFixture<HomeConsumptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeConsumptionComponent],
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: 'BASE_URL', useValue: 'baseUrl/' },
        HomeConsumptionService,
        InitialDateService,
        provideHighcharts({ options: highcharts10Look }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomeConsumptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
