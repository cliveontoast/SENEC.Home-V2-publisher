import { inject, linkedSignal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import type Highcharts from 'highcharts/esm/highcharts';
import { InitialDateService } from './services/initial-date.service';

/** One day's data, with the day it was loaded for. */
export interface DailyValue<T> {
  date: Date;
  value: T;
}

/**
 * The day a chart page shows, and that day's data, as signals.
 *
 * Starts on the server's "today", reloads every hour, and moves with
 * previousDay() and nextDay(). Create it in a component field initialiser,
 * because it needs an injection context.
 */
export class DailyData<T> {
  private readonly initialDateService = inject(InitialDateService);

  /** The server's today (Perth), once it is known. */
  private readonly today = toSignal(this.initialDateService.today.pipe(take(1)));

  /** Changes every hour, so the shown day is fetched again. */
  private readonly hourly = toSignal(this.initialDateService.refresh$, {
    initialValue: -1,
  });

  /** The day the page shows. It is reset to today when the server's today arrives. */
  readonly displayDate = linkedSignal<Date>(() => this.today() ?? new Date());

  private readonly resource = rxResource({
    params: () =>
      this.today() === undefined
        ? undefined
        : { date: this.displayDate(), hour: this.hourly() },
    stream: ({ params }) =>
      this.load(params.date).pipe(
        map((value) => ({ date: params.date, value })),
      ),
  });

  /**
   * The last day that loaded. It stays while the next day loads (or if that
   * fails), so the charts keep showing data instead of going blank.
   */
  readonly loaded = linkedSignal<
    DailyValue<T> | undefined,
    DailyValue<T> | undefined
  >({
    source: () =>
      this.resource.hasValue() ? this.resource.value() : undefined,
    computation: (latest, previous) => latest ?? previous?.value,
  });

  constructor(private readonly load: (date: Date) => Observable<T>) {}

  /** The shown day moved by addDays. */
  getDay(addDays: number): Date {
    return addDaysTo(this.displayDate(), addDays);
  }

  previousDay() {
    this.displayDate.set(this.getDay(-1));
  }

  nextDay() {
    this.displayDate.set(this.getDay(+1));
  }

  refresh() {
    this.resource.reload();
  }
}

export function addDaysTo(date: Date, addDays: number): Date {
  const dte = new Date(date.toUTCString());
  dte.setDate(dte.getDate() + addDays);
  return dte;
}

/** A copy of the series with the first data.length series' data filled in, in order. */
export function withSeriesData<S>(series: S[], data: unknown[]): S[] {
  return series.map((s, i) =>
    i < data.length ? ({ ...s, data: data[i] } as S) : s,
  );
}
