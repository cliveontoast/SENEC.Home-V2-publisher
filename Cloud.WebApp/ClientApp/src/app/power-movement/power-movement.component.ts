import {
  Component,
  OnDestroy,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { PowerMovementService } from '../services/power-movement.service';
import type Highcharts from 'highcharts/esm/highcharts';
import {
  ChartConstructorType,
  HighchartsChartComponent,
} from 'highcharts-angular';
import { InitialDateService } from '../services/initial-date.service';
import { take, tap, switchMap, takeUntil } from 'rxjs/operators';
import { PowerMovementDto } from '../dto/dailyPowerMovementDto';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'app-power-movement',
  templateUrl: './power-movement.component.html',
  styleUrls: ['./power-movement.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [HighchartsChartComponent, DatePipe],
})
export class PowerMovementComponent implements OnInit, OnDestroy {
  cancel$ = new Subject<void>();
  chartConstructor: ChartConstructorType = 'chart'; // optional string, defaults to 'chart'

  solarChartOptions: Highcharts.Options = {
    title: { text: 'Solar production' },
    chart: {
      // type: 'area',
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
        text: 'Total Watts',
      },
      plotBands: [
        {
          from: 6000,
          to: 20000,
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
          from: 3000,
          to: 6000,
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
          from: 0,
          to: 3000,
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
          from: -20000,
          to: 0,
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
        type: 'area',
        color: '#C2E0A1',
        lineColor: '#47A530',
        lineWidth: 1,
        name: 'Sun to community',
      },
      {
        type: 'area',
        color: '#FFD145',
        lineColor: '#C4A136',
        lineWidth: 1,
        name: 'Sun to battery',
      },
      {
        type: 'area',
        color: '#5DDD40',
        lineColor: '#47B72C',
        lineWidth: 1,
        name: 'Sun to home',
      },
    ],
    tooltip: {
      split: true,
      valueSuffix: ' watts',
    },
    plotOptions: {
      series: {
        marker: {
          radius: 0,
        },
      },
      spline: {
        lineWidth: 2,
        states: {
          hover: {
            lineWidth: 2,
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

  batteryChartOptions: Highcharts.Options = {
    title: { text: 'Battery charge and discharge' },
    chart: {
      // type: 'area',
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
        text: 'Total Watts',
      },
      plotBands: [
        {
          from: 6000,
          to: 20000,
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
          from: 3000,
          to: 6000,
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
          from: 0,
          to: 3000,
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
          from: -20000,
          to: 0,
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
        type: 'area',
        color: '#FFD145',
        lineColor: '#C4A136',
        lineWidth: 1,
        name: 'Sun to battery',
      },
      {
        type: 'area',
        color: 'brown',
        fillOpacity: 1, // Highcharts 10 drew named colours solid
        lineColor: 'black',
        lineWidth: 1,
        name: 'Grid to battery',
      },
      {
        type: 'area',
        color: 'gray',
        fillOpacity: 1, // Highcharts 10 drew named colours solid
        lineColor: '#006AFF',
        lineWidth: 1,
        name: 'zero',
      },
      {
        type: 'area',
        color: 'lightblue',
        fillOpacity: 1, // Highcharts 10 drew named colours solid
        lineColor: '#006AFF',
        lineWidth: 1,
        name: 'Battery to home',
      },
      {
        type: 'area',
        color: '#5DDD40',
        lineColor: '#47B72C',
        lineWidth: 1,
        name: 'Battery to grid',
      },
      // {
      //   type: 'spline',
      //   color: 'red',
      //   name: 'Consumption'
      // },
    ],
    tooltip: {
      split: true,
      valueSuffix: ' watts',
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
        lineWidth: 2,
        states: {
          hover: {
            lineWidth: 2,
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

  homeChartOptions: Highcharts.Options = {
    title: { text: 'Home consumption' },
    chart: {
      // type: 'area',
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
        text: 'Total Watts',
      },
      plotBands: [
        {
          from: 6000,
          to: 20000,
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
          from: 3000,
          to: 6000,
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
          from: 0,
          to: 3000,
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
          from: -20000,
          to: 0,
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
        type: 'area',
        color: '#5DDD40',
        lineColor: '#47B72C',
        lineWidth: 1,
        name: 'Solar to home',
      },
      {
        type: 'area',
        color: 'lightblue',
        fillOpacity: 1, // Highcharts 10 drew named colours solid
        lineColor: '#006AFF',
        lineWidth: 1,
        name: 'Battery to home',
      },
      {
        type: 'area',
        color: 'gray',
        fillOpacity: 1, // Highcharts 10 drew named colours solid
        lineColor: 'black',
        lineWidth: 1,
        name: 'Grid to home',
      },
      {
        type: 'area',
        color: 'brown',
        fillOpacity: 1, // Highcharts 10 drew named colours solid
        lineColor: 'black',
        lineWidth: 1,
        name: 'Grid to battery',
      },
    ],
    tooltip: {
      split: true,
      valueSuffix: ' watts',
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
        lineWidth: 2,
        states: {
          hover: {
            lineWidth: 2,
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
    private powerMovementService: PowerMovementService,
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

  private getData(): Observable<PowerMovementDto> {
    return this.powerMovementService.get(this.displayDate);
  }

  private applyData(value: PowerMovementDto) {
    this.solarChartOptions.plotOptions.area.pointStart = Date.UTC(
      2019,
      5,
      19,
      0,
      0,
      0,
    );
    this.solarChartOptions.series[0]['data'] = value.fromSunToGrid.data;
    this.solarChartOptions.series[1]['data'] = value.fromSunToBattery.data;
    this.solarChartOptions.series[2]['data'] = value.fromSunToHome.data;

    this.batteryChartOptions.series[0]['data'] = value.fromSunToBattery.data;
    this.batteryChartOptions.series[1]['data'] = value.fromGridToBattery.data;
    this.batteryChartOptions.series[2]['data'] = value.fromBatteryToHome.data; // get to zero again
    this.batteryChartOptions.series[3]['data'] =
      value.fromBatteryToHomeNeg.data;
    this.batteryChartOptions.series[4]['data'] =
      value.fromBatteryToCommunityNeg.data;

    this.homeChartOptions.series[0]['data'] = value.fromSunToHome.data;
    this.homeChartOptions.series[1]['data'] = value.fromBatteryToHome.data;
    this.homeChartOptions.series[2]['data'] = value.fromGridToHome.data;
    this.homeChartOptions.series[3]['data'] = value.fromGridToBattery.data;

    // A new options object tells highcharts-angular 5 to redraw the chart.
    this.solarChartOptions = { ...this.solarChartOptions };
    this.batteryChartOptions = { ...this.batteryChartOptions };
    this.homeChartOptions = { ...this.homeChartOptions };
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
