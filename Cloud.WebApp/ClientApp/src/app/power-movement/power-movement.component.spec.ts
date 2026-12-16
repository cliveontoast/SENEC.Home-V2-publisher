import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { PowerMovementComponent } from './power-movement.component';
import { PowerMovementService } from '../services/power-movement.service';
import { InitialDateService } from '../services/initial-date.service';
import { provideHighcharts } from 'highcharts-angular';
import { highcharts10Look } from '../highcharts-v10-look';

describe('PowerMovementComponent', () => {
  let component: PowerMovementComponent;
  let fixture: ComponentFixture<PowerMovementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PowerMovementComponent],
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: 'BASE_URL', useValue: 'baseUrl/' },
        PowerMovementService,
        InitialDateService,
        provideHighcharts({ options: highcharts10Look }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PowerMovementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
