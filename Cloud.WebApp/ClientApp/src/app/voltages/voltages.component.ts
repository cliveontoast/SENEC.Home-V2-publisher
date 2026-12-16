import {
  Component,
  OnDestroy,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { VoltageSummaryService } from '../services/voltageSummary.service';
import type Highcharts from 'highcharts/esm/highcharts';
import {
  ChartConstructorType,
  HighchartsChartComponent,
} from 'highcharts-angular';
import { InitialDateService } from '../services/initial-date.service';
import { take, tap, switchMap, takeUntil } from 'rxjs/operators';
import { DailyVoltageSummaryDto } from '../dto/dailyVoltageSummaryDto';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'app-voltages',
  templateUrl: './voltages.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [HighchartsChartComponent, DatePipe],
})
export class VoltagesComponent implements OnInit, OnDestroy {
  cancel$ = new Subject<void>();
  chartConstructor: ChartConstructorType = 'chart'; // optional string, defaults to 'chart'
  chartOptions: Highcharts.Options = {
    title: { text: 'Voltages of each phase over the day' },
    chart: {
      zooming: {
        type: 'x',
      },
    },
    xAxis: {
      type: 'datetime',
      labels: {
        overflow: 'justify',
      },
    },
    yAxis: {
      title: {
        text: 'Voltage',
      },
      plotBands: [
        {
          from: 258,
          to: 400,
          color: 'rgba(255, 0, 0, 0.1)',
          label: {
            text: 'Far too high',
            style: {
              color: '#606060',
              fontSize: '12px',
            },
          },
        },
        {
          from: 255,
          to: 258,
          color: 'rgba(130, 130, 0, 0.1)',
          label: {
            text: 'Too high',
            style: {
              color: '#606060',
              fontSize: '12px',
            },
          },
        },
        {
          from: 220,
          to: 255,
          color: 'rgba(0, 0, 0, 0)',
          label: {
            text: 'Good',
            style: {
              color: '#606060',
              fontSize: '12px',
            },
          },
        },
        {
          from: 0,
          to: 220,
          color: 'rgba(0, 170, 120, 0.1)',
          label: {
            text: 'Too low',
            style: {
              color: '#606060',
              fontSize: '12px',
            },
          },
        },
      ],
    },
    series: [
      {
        type: 'spline',
        name: 'L1',
      },
      {
        type: 'spline',
        name: 'L2',
      },
      {
        type: 'spline',
        name: 'L3',
      },
    ],
    plotOptions: {
      series: {
        marker: {
          radius: 0,
        },
      },
      spline: {
        lineWidth: 4,
        states: {
          hover: {
            lineWidth: 5,
          },
        },
        marker: {
          enabled: false,
        },
        pointInterval: 3600000 / 12, // one hour / 12 = 5 min
        pointStart: Date.UTC(2018, 1, 13, 0, 0, 0),
      },
    },
  }; // required
  oneToOneFlag: boolean = true; // optional boolean, defaults to false

  displayDate: Date = new Date();

  constructor(
    private voltageSummaryService: VoltageSummaryService,
    private initialDateService: InitialDateService,
  ) {}

  ngOnDestroy(): void {
    this.cancel$.next();
    this.cancel$.complete();
  }

  ngOnInit() {
    this.initialDateService.today
      .pipe(
        take(1),
        tap((s) => (this.displayDate = s)),
        switchMap((s) => this.refresh$),
      )
      .subscribe();
    this.initialDateService.refresh$
      .pipe(switchMap(() => this.refresh$))
      .subscribe();
  }

  get refresh$(): Observable<any> {
    this.cancel$.next();
    return this.getData().pipe(
      takeUntil(this.cancel$),
      tap((a) => this.applyData(a)),
    );
  }

  refresh() {
    this.refresh$.subscribe();
  }

  private getData(): Observable<DailyVoltageSummaryDto> {
    return this.voltageSummaryService.get(this.displayDate);
  }

  private applyData(value: DailyVoltageSummaryDto) {
    this.chartOptions.plotOptions.spline.pointStart = Date.UTC(
      2019,
      5,
      19,
      0,
      0,
      0,
    );
    this.chartOptions.series[0]['data'] = value.phases[0].data;
    this.chartOptions.series[1]['data'] = value.phases[1].data;
    this.chartOptions.series[2]['data'] = value.phases[2].data;
    // A new options object tells highcharts-angular 5 to redraw the chart.
    this.chartOptions = { ...this.chartOptions };
  }

  getDay(addDays: number): Date {
    var dte = new Date(this.displayDate.toUTCString());
    dte.setDate(dte.getDate() + addDays);
    return dte;
  }

  previousDay() {
    this.displayDate = this.getDay(-1);
    this.refresh();
  }

  nextDay() {
    this.displayDate = this.getDay(+1);
    this.refresh();
  }
}
