import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PowerMovementService } from '../services/power-movement.service';
import type Highcharts from 'highcharts/esm/highcharts';
import {
  ChartConstructorType,
  HighchartsChartComponent,
} from 'highcharts-angular';
import { PowerMovementDto } from '../dto/dailyPowerMovementDto';
import { DailyData, withSeriesData } from '../daily-data';

@Component({
  selector: 'app-power-movement',
  templateUrl: './power-movement.component.html',
  styleUrls: ['./power-movement.component.css'],
  imports: [HighchartsChartComponent, DatePipe],
})
export class PowerMovementComponent {
  private readonly powerMovementService = inject(PowerMovementService);
  readonly daily = new DailyData<PowerMovementDto>((date) =>
    this.powerMovementService.get(date),
  );
  chartConstructor: ChartConstructorType = 'chart'; // optional string, defaults to 'chart'

  private readonly solarBaseOptions: Highcharts.Options = {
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

  private readonly batteryBaseOptions: Highcharts.Options = {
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

  private readonly homeBaseOptions: Highcharts.Options = {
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

  // A new options object each time tells highcharts-angular 5 to redraw the chart.
  readonly solarChartOptions = computed<Highcharts.Options>(() => {
    const loaded = this.daily.loaded();
    const base = this.solarBaseOptions;
    if (!loaded) return base;
    const value = loaded.value;
    return {
      ...base,
      plotOptions: {
        ...base.plotOptions,
        area: {
          ...base.plotOptions.area,
          pointStart: Date.UTC(2019, 5, 19, 0, 0, 0),
        },
      },
      series: withSeriesData(base.series, [
        value.fromSunToGrid.data,
        value.fromSunToBattery.data,
        value.fromSunToHome.data,
      ]),
    };
  });

  readonly batteryChartOptions = computed<Highcharts.Options>(() => {
    const loaded = this.daily.loaded();
    const base = this.batteryBaseOptions;
    if (!loaded) return base;
    const value = loaded.value;
    return {
      ...base,
      series: withSeriesData(base.series, [
        value.fromSunToBattery.data,
        value.fromGridToBattery.data,
        value.fromBatteryToHome.data, // get to zero again
        value.fromBatteryToHomeNeg.data,
        value.fromBatteryToCommunityNeg.data,
      ]),
    };
  });

  readonly homeChartOptions = computed<Highcharts.Options>(() => {
    const loaded = this.daily.loaded();
    const base = this.homeBaseOptions;
    if (!loaded) return base;
    const value = loaded.value;
    return {
      ...base,
      series: withSeriesData(base.series, [
        value.fromSunToHome.data,
        value.fromBatteryToHome.data,
        value.fromGridToHome.data,
        value.fromGridToBattery.data,
      ]),
    };
  });
}
