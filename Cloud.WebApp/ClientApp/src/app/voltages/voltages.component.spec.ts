import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { VoltagesComponent } from './voltages.component';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { VoltageSummaryService } from '../services/voltageSummary.service';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

describe('CounterComponent', () => {
  let component: VoltagesComponent;
  let fixture: ComponentFixture<VoltagesComponent>;
  let httpMock: HttpTestingController;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [VoltagesComponent],
      imports: [
        FormsModule
      ],
      providers: [
        VoltageSummaryService,
        { provide: 'BASE_URL', useValue: 'baseUrl/' },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting()
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VoltagesComponent);
    component = fixture.componentInstance;
    httpMock = fixture.debugElement.injector.get<HttpTestingController>(HttpTestingController as Type<HttpTestingController>);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display a match', waitForAsync(() => {
    //const result = {
    //  characterPositions: [0, 1],
    //  error: null,
    //} as MatchesDto;

    //component.text = 'fff';
    //component.subText = 'ff';
    //component.search();

    //const req = httpMock.expectOne('baseUrl/api/SubtextMatch?text=fff&subText=ff');
    //req.flush(result);

    //expect(req.request.method).toBe('GET');
    //expect(component.matches.characterPositions).toEqual(result.characterPositions);
    //expect(component.matches.errorType).toEqual(result.errorType);
  }));

  it('should display no match', waitForAsync(() => {
    //const nonResult = {
    //  characterPositions: [0, 1],
    //  error: null,
    //} as MatchesDto;

    //component.text = 'foo';
    //component.subText = 'bar';
    //component.matches = nonResult;
    //component.search();

    //const req = httpMock.expectOne('baseUrl/api/SubtextMatch?text=foo&subText=bar');
    //req.error({} as ErrorEvent);

    //expect(req.request.method).toBe('GET');
    //expect(component.matches).toBeFalsy();
  }));
});
