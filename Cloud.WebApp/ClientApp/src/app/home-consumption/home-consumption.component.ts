import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe, DatePipe, PercentPipe } from '@angular/common';
import type Highcharts from 'highcharts/esm/highcharts';
import {
  ChartConstructorType,
  HighchartsChartComponent,
} from 'highcharts-angular';
import { HomeConsumptionService } from '../services/home-consumption.service';
import {
  DailyHomeConsumptionDto,
  MoneyPlanDto,
} from '../dto/dailyHomeConsumptionDto';
import { DailyData, withSeriesData } from '../daily-data';

@Component({
  selector: 'app-home-consumption',
  templateUrl: './home-consumption.component.html',
  imports: [HighchartsChartComponent, DatePipe, CurrencyPipe, PercentPipe],
})
export class HomeConsumptionComponent {
  private readonly homeConsumptionService = inject(HomeConsumptionService);
  readonly daily = new DailyData<DailyHomeConsumptionDto>((date) =>
    this.homeConsumptionService.get(date),
  );
  chartConstructor: ChartConstructorType = 'chart'; // optional string, defaults to 'chart'
  private readonly baseOptions: Highcharts.Options = {
    title: { text: 'Energy use by source' },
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
        text: 'Total watts',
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
        color: '#DCE072',
        lineColor: 'black',
        lineWidth: 1,
        name: 'Grid to battery',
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
        color: '#C2E0A1',
        lineColor: '#47A530',
        lineWidth: 1,
        name: 'Sun to community',
      },
      {
        type: 'area',
        color: 'lightblue',
        fillOpacity: 1, // Highcharts 10 drew named colours solid
        lineColor: '#60DAFF',
        lineWidth: 1,
        name: 'Battery to home',
      },
      {
        type: 'area',
        color: '#5DDD40',
        lineColor: '#47B72C',
        lineWidth: 1,
        name: 'Sun to home',
      },
      {
        type: 'area',
        color: 'gray',
        fillOpacity: 1, // Highcharts 10 drew named colours solid
        lineColor: 'black',
        lineWidth: 1,
        name: 'From grid (fossil fuels)',
      },
      {
        type: 'spline',
        color: 'red',
        name: 'Consumption',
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
      },
    },
  }; // required
  oneToOneFlag: boolean = true; // optional boolean, defaults to false

  readonly moneyPlans = computed<MoneyPlanDto[] | undefined>(
    () => this.daily.loaded()?.value.moneyPlans,
  );

  // A new options object each time tells highcharts-angular 5 to redraw the chart.
  readonly chartOptions = computed<Highcharts.Options>(() => {
    const loaded = this.daily.loaded();
    if (!loaded) return this.baseOptions;
    const value = loaded.value;
    const base = this.baseOptions;
    const date = Date.UTC(
      loaded.date.getFullYear(),
      loaded.date.getMonth(),
      loaded.date.getDate(),
    );
    return {
      ...base,
      plotOptions: {
        ...base.plotOptions,
        area: { ...base.plotOptions.area, pointStart: date },
        spline: { ...base.plotOptions.spline, pointStart: date },
      },
      series: withSeriesData(base.series, [
        value.fromGridToBattery.data,
        value.toBattery.data,
        value.toCommunity.data,
        value.fromBattery.data,
        value.fromSolar.data,
        value.fromGrid.data,
        value.toHome.data,
      ]),
    };
  });
}
