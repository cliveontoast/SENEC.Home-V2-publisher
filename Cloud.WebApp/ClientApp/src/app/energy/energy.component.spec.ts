import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { EnergyComponent } from './energy.component';
import { EnergySummaryService } from '../services/energySummary.service';
import { InitialDateService } from '../services/initial-date.service';
import { provideHighcharts } from 'highcharts-angular';
import { highcharts10Look } from '../highcharts-v10-look';

describe('EnergyComponent', () => {
  let component: EnergyComponent;
  let fixture: ComponentFixture<EnergyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnergyComponent],
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: 'BASE_URL', useValue: 'baseUrl/' },
        EnergySummaryService,
        InitialDateService,
        provideHighcharts({ options: highcharts10Look }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EnergyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
