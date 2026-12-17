import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import type Highcharts from 'highcharts/esm/highcharts';
import {
  ChartConstructorType,
  HighchartsChartComponent,
} from 'highcharts-angular';
import { DailyEquipmentStatesSummaryDto } from '../dto/dailyEquipmentStatesSummaryDto';
import { EquipmentStateService } from '../services/equipment-state.service';
import { DailyData } from '../daily-data';

@Component({
  selector: 'app-equipment-state',
  templateUrl: './equipment-state.component.html',
  styleUrls: ['./equipment-state.component.css'],
  imports: [HighchartsChartComponent, DatePipe],
})
export class EquipmentStateComponent {
  private readonly equipmentStateService = inject(EquipmentStateService);
  readonly daily = new DailyData<DailyEquipmentStatesSummaryDto>((date) =>
    this.equipmentStateService.get(date),
  );
  chartConstructor: ChartConstructorType = 'chart'; // optional string, defaults to 'chart'
  private readonly baseOptions: Highcharts.Options = {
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

  // A new options object each time tells highcharts-angular 5 to redraw the chart.
  readonly chartOptions = computed<Highcharts.Options>(() => {
    const loaded = this.daily.loaded();
    if (!loaded) return this.baseOptions;
    return {
      ...this.baseOptions,
      series: loaded.value.states as Highcharts.SeriesAreaOptions[],
    };
  });
}
