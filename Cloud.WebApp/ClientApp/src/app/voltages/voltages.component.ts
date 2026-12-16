import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { VoltageSummaryService } from '../services/voltageSummary.service';
import type Highcharts from 'highcharts/esm/highcharts';
import {
  ChartConstructorType,
  HighchartsChartComponent,
} from 'highcharts-angular';
import { DailyVoltageSummaryDto } from '../dto/dailyVoltageSummaryDto';
import { DailyData, withSeriesData } from '../daily-data';

@Component({
  selector: 'app-voltages',
  templateUrl: './voltages.component.html',
  imports: [HighchartsChartComponent, DatePipe],
})
export class VoltagesComponent {
  private readonly voltageSummaryService = inject(VoltageSummaryService);
  readonly daily = new DailyData<DailyVoltageSummaryDto>((date) =>
    this.voltageSummaryService.get(date),
  );
  chartConstructor: ChartConstructorType = 'chart'; // optional string, defaults to 'chart'
  private readonly baseOptions: Highcharts.Options = {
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

  // A new options object each time tells highcharts-angular 5 to redraw the chart.
  readonly chartOptions = computed<Highcharts.Options>(() => {
    const loaded = this.daily.loaded();
    if (!loaded) return this.baseOptions;
    const value = loaded.value;
    const base = this.baseOptions;
    return {
      ...base,
      plotOptions: {
        ...base.plotOptions,
        spline: {
          ...base.plotOptions.spline,
          pointStart: Date.UTC(2019, 5, 19, 0, 0, 0),
        },
      },
      series: withSeriesData(base.series, [
        value.phases[0].data,
        value.phases[1].data,
        value.phases[2].data,
      ]),
    };
  });
}
