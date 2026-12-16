import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { VoltagesComponent } from './voltages.component';
import { VoltageSummaryService } from '../services/voltageSummary.service';
import { InitialDateService } from '../services/initial-date.service';
import { provideHighcharts } from 'highcharts-angular';
import { highcharts10Look } from '../highcharts-v10-look';

describe('VoltagesComponent', () => {
  let component: VoltagesComponent;
  let fixture: ComponentFixture<VoltagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VoltagesComponent, FormsModule],
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: 'BASE_URL', useValue: 'baseUrl/' },
        VoltageSummaryService,
        InitialDateService,
        provideHighcharts({ options: highcharts10Look }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VoltagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
