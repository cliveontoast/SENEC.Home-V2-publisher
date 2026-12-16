import {
  Component,
  OnDestroy,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import type Highcharts from 'highcharts/esm/highcharts';
import {
  ChartConstructorType,
  HighchartsChartComponent,
} from 'highcharts-angular';
import { TemperatureSummaryService } from '../services/temperatureSummary.service';
import { InitialDateService } from '../services/initial-date.service';
import { take, tap, switchMap, takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';
import { DailyEquipmentStatesSummaryDto } from '../dto/dailyEquipmentStatesSummaryDto';
import { EquipmentStateService } from '../services/equipment-state.service';

@Component({
  selector: 'app-equipment-state',
  templateUrl: './equipment-state.component.html',
  styleUrls: ['./equipment-state.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [HighchartsChartComponent, DatePipe],
})
export class EquipmentStateComponent implements OnInit, OnDestroy {
  cancel$ = new Subject<void>();
  chartConstructor: ChartConstructorType = 'chart'; // optional string, defaults to 'chart'
  chartOptions: Highcharts.Options = {
    title: { text: 'States of the battery' },
    chart: {
      type: 'area',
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
        text: 'Seconds',
      },
    },
    plotOptions: {
      area: {
        //stacking: 'normal',
        stacking: 'percent',
        lineColor: '#ffffff',
        lineWidth: 1,
        marker: {
          lineWidth: 1,
          lineColor: '#ffffff',
        },
        accessibility: {
          point: {
            descriptionFormatter: function (point) {
              function round(x) {
                return Math.round(x * 100) / 100;
              }
              return (
                point.index +
                1 +
                ', ' +
                point.category +
                ', ' +
                point.y +
                ' seconds, ' +
                round(point.percentage) +
                '%, ' +
                point.series.name
              );
            },
          },
        },
        pointStart: Date.UTC(2018, 1, 1),
        pointInterval: 3600000 / 12, // one hour / 12 = 5 min
      },
    },
  }; // required
  oneToOneFlag: boolean = true; // optional boolean, defaults to false

  displayDate: Date = new Date();

  constructor(
    private equipmentStateService: EquipmentStateService,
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

  private getData(): Observable<DailyEquipmentStatesSummaryDto> {
    return this.equipmentStateService.get(this.displayDate);
  }

  private applyData(value: DailyEquipmentStatesSummaryDto) {
    //this.chartOptions.plotOptions.spline.pointStart = Date.UTC(2019, 5, 19, 0, 0, 0);
    this.chartOptions.series = value.states as Highcharts.SeriesAreaOptions[];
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
