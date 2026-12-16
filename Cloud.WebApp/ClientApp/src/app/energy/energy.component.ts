import {
  Component,
  OnDestroy,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { EnergySummaryService } from '../services/energySummary.service';
import type Highcharts from 'highcharts/esm/highcharts';
import {
  ChartConstructorType,
  HighchartsChartComponent,
} from 'highcharts-angular';
import { InitialDateService } from '../services/initial-date.service';
import { take, tap, switchMap, takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';
import { DailyEnergySummaryDto } from '../dto/dailyEnergySummaryDto';

@Component({
  selector: 'app-energy',
  templateUrl: './energy.component.html',
  styleUrls: ['./energy.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [HighchartsChartComponent, DatePipe],
})
export class EnergyComponent implements OnInit, OnDestroy {
  cancel$ = new Subject<void>();
  chartConstructor: ChartConstructorType = 'chart'; // optional string, defaults to 'chart'
  chartOptions: Highcharts.Options = {
    title: { text: 'Battery capacity over the day' },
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
        text: 'Battery capacity',
      },
      plotBands: [
        {
          from: 100,
          to: 10000,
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
          from: 95,
          to: 100,
          color: 'rgba(130, 130, 0, 0.1)',
          label: {
            text: 'High',
            style: {
              color: '#606060',
              fontSize: '12px',
            },
          },
        },
        {
          from: 5,
          to: 95,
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
          to: 5,
          color: 'rgba(0, 170, 120, 0.1)',
          label: {
            text: 'Low',
            style: {
              color: '#606060',
              fontSize: '12px',
            },
          },
        },
        {
          from: -10000,
          to: 0,
          color: 'rgba(255, 0, 0, 0.1)',
          label: {
            text: 'Far too low',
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
        type: 'area',
        name: 'Battery Percentage',
      },
    ],
    tooltip: {
      split: true,
      // valueSuffix: ' watt'
    },
    plotOptions: {
      series: {
        marker: {
          radius: 0,
        },
        // Highcharts 11+ drops plotOptions.area.pointStart when the chart updates.
        pointStart: Date.UTC(2018, 1, 13, 0, 0, 0),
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
      area: {
        stacking: 'normal',
        lineColor: '#666666',
        lineWidth: 0,
        marker: {
          lineWidth: 4,
          lineColor: '#666666',
        },
        pointInterval: 3600000 / 12, // one hour / 12 = 5 min
        pointStart: Date.UTC(2018, 1, 13, 0, 0, 0),
      },
    },
  }; // required
  oneToOneFlag: boolean = true; // optional boolean, defaults to false

  displayDate: Date = new Date();

  constructor(
    private energySummaryService: EnergySummaryService,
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

  private getData(): Observable<DailyEnergySummaryDto> {
    return this.energySummaryService.get(this.displayDate);
  }
  private applyData(value: DailyEnergySummaryDto) {
    this.chartOptions.plotOptions.spline.pointStart = Date.UTC(
      2019,
      5,
      19,
      0,
      0,
      0,
    );
    this.chartOptions.series[0]['data'] = value.batteryCapacity.data;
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
