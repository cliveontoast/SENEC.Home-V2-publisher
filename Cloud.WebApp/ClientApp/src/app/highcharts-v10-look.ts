import * as Highcharts from 'highcharts';

// Highcharts 11 and later changed many default styles (colour palette, fonts,
// legend symbols, tooltip, axis colours, date formats). These are the
// Highcharts 10 defaults, set once for every chart so the site keeps its look.
// Each chart's own options still override them. Plot band label font sizes
// are set in each chart, because plot bands have no shared defaults.

const axisLook: Highcharts.XAxisOptions & Highcharts.YAxisOptions = {
  lineColor: '#ccd6eb',
  tickColor: '#ccd6eb',
  gridLineColor: '#e6e6e6',
  labels: {
    style: { color: '#666666', fontSize: '11px' }
  },
  title: {
    style: { color: '#666666', fontSize: '12px' }
  },
  dateTimeLabelFormats: {
    millisecond: { main: '%H:%M:%S.%L' },
    second: { main: '%H:%M:%S' },
    minute: { main: '%H:%M' },
    hour: { main: '%H:%M' },
    day: { main: '%e. %b', boundary: '%e. %b' },
    week: { main: '%e. %b' },
    month: { main: '%b \'%y' },
    year: { main: '%Y' }
  }
};

export const highcharts10Look: Highcharts.Options = {
  colors: [
    '#7cb5ec', '#434348', '#90ed7d', '#f7a35c', '#8085e9',
    '#f15c80', '#e4d354', '#2b908f', '#f45b5b', '#91e8e1'
  ],
  lang: {
    locale: 'en-US',
    decimalPoint: '.',
    thousandsSep: ' ',
    months: ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'],
    shortMonths: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday',
      'Thursday', 'Friday', 'Saturday']
  },
  chart: {
    backgroundColor: '#ffffff',
    borderColor: '#335cad',
    plotBorderColor: '#cccccc',
    style: {
      fontFamily: '"Lucida Grande", "Lucida Sans Unicode", Verdana, Arial, Helvetica, sans-serif',
      fontSize: '12px'
    }
  },
  title: {
    style: { color: '#333333', fontSize: '18px', fontWeight: 'normal' }
  },
  subtitle: {
    style: { color: '#666666', fontSize: '12px' }
  },
  legend: {
    borderColor: '#999999',
    itemMarginTop: 0,
    itemMarginBottom: 0,
    itemStyle: { color: '#333333', fontSize: '12px', fontWeight: 'bold' },
    itemHoverStyle: { color: '#000000' },
    itemHiddenStyle: { color: '#cccccc', textDecoration: 'none' }
  },
  tooltip: {
    backgroundColor: 'rgba(247,247,247,0.85)',
    // Empty means the border takes the series colour, as in Highcharts 10.
    borderColor: '',
    borderWidth: 1,
    borderRadius: 3,
    shadow: true,
    style: { color: '#333333', fontSize: '12px' },
    headerFormat: '<span style="font-size: 10px">{point.key}</span><br/>',
    dateTimeLabelFormats: {
      millisecond: '%A, %b %e, %H:%M:%S.%L',
      second: '%A, %b %e, %H:%M:%S',
      minute: '%A, %b %e, %H:%M',
      hour: '%A, %b %e, %H:%M',
      day: '%A, %b %e, %Y',
      week: 'Week from %A, %b %e, %Y',
      month: '%B %Y',
      year: '%Y'
    }
  },
  xAxis: {
    ...axisLook,
    // Keeps the plot area the same height as in Highcharts 10.
    labels: { ...axisLook.labels, distance: 8 }
  },
  yAxis: axisLook,
  credits: {
    style: { color: '#999999', fontSize: '9px' }
  },
  plotOptions: {
    series: {
      marker: { lineColor: '#ffffff' }
    },
    area: {
      // Highcharts 10 drew a 12px circle for area series in the legend.
      legendSymbol: 'rectangle'
    }
  }
};

export function useHighcharts10Look(): void {
  Highcharts.setOptions(highcharts10Look);
}
