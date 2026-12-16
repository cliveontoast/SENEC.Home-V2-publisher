import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TemperatureSummaryService } from '../services/temperatureSummary.service';
import type Highcharts from 'highcharts/esm/highcharts';
import {
  ChartConstructorType,
  HighchartsChartComponent,
} from 'highcharts-angular';
import { DailyTemperatureSummaryDto } from '../dto/dailyTemperatureSummaryDto';
import { combineLatest } from 'rxjs';
import { addDaysTo, DailyData, withSeriesData } from '../daily-data';

@Component({
  selector: 'app-temperatures',
  templateUrl: './temperature.component.html',
  imports: [HighchartsChartComponent, DatePipe],
})
export class TemperaturesComponent {
  private readonly temperatureSummaryService = inject(
    TemperatureSummaryService,
  );
  // The shown day and the day before it.
  readonly daily = new DailyData<DailyTemperatureSummaryDto[]>((date) =>
    combineLatest([
      this.temperatureSummaryService.get(date),
      this.temperatureSummaryService.get(addDaysTo(date, -1)),
    ]),
  );
  chartConstructor: ChartConstructorType = 'chart'; // optional string, defaults to 'chart'

  private readonly baseOptions: Highcharts.Options = {
    title: { text: 'Temperatures of each sensor over the day' },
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
        text: 'Temperature',
      },
      plotBands: [
        {
          from: 80,
          to: 500,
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
          from: 60,
          to: 80,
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
          from: 20,
          to: 60,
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
          from: -100,
          to: 20,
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
        name: 'T1',
      },
      {
        type: 'spline',
        name: 'T2',
      },
      {
        type: 'spline',
        name: 'T3',
      },
      {
        type: 'spline',
        name: 'T4',
      },
      {
        type: 'spline',
        name: 'T5',
      },
      {
        type: 'spline',
        name: 'Battery',
      },
      {
        type: 'spline',
        name: 'Case',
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

  private readonly historyBaseOptions: Highcharts.Options = {
    title: { text: 'Temperatures T4 and T5 compared to yesterday' },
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
        text: 'Temperature',
      },
      plotBands: [
        {
          from: 80,
          to: 500,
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
          from: 60,
          to: 80,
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
          from: 20,
          to: 60,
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
          from: -100,
          to: 20,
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
        name: 'T4',
      },
      {
        type: 'spline',
        name: 'T5',
      },
      {
        type: 'spline',
        name: 'T4 yesterday',
      },
      {
        type: 'spline',
        name: 'T5 yesterday',
      },
      {
        type: 'spline',
        name: 'Battery',
      },
      {
        type: 'spline',
        name: 'Case',
      },
      {
        type: 'spline',
        name: 'Battery yesterday',
      },
      {
        type: 'spline',
        name: 'Case yesterday',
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

  // A new options object each time tells highcharts-angular 5 to redraw the chart.
  readonly chartOptions = computed<Highcharts.Options>(() => {
    const loaded = this.daily.loaded();
    const base = this.baseOptions;
    if (!loaded) return base;
    const value = loaded.value[0];
    return {
      ...base,
      plotOptions: {
        ...base.plotOptions,
        spline: {
          ...base.plotOptions.spline,
          pointStart: Date.UTC(2019, 5, 19, 0, 0, 0),
        },
      },
      series: withSeriesData(
        base.series,
        value.temps.slice(0, 7).map((t) => t.data),
      ),
    };
  });

  readonly historyOptions = computed<Highcharts.Options>(() => {
    const loaded = this.daily.loaded();
    const base = this.historyBaseOptions;
    if (!loaded) return base;
    const [value, yesterday] = loaded.value;
    return {
      ...base,
      plotOptions: {
        ...base.plotOptions,
        spline: {
          ...base.plotOptions.spline,
          pointStart: Date.UTC(2019, 5, 19),
        },
      },
      series: withSeriesData(base.series, [
        value.temps[3].data,
        value.temps[4].data,
        yesterday.temps[3].data,
        yesterday.temps[4].data,
        value.temps[5].data,
        value.temps[6].data,
        yesterday.temps[5].data,
        yesterday.temps[6].data,
      ]),
    };
  });
}
