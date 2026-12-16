import { BrowserModule } from '@angular/platform-browser';
import { APP_ID, NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { RouterModule } from '@angular/router';

import { AppComponent } from './app.component';
import { NavMenuComponent } from './nav-menu/nav-menu.component';
import { VoltagesComponent } from './voltages/voltages.component';
import { VoltageSummaryService } from './services/voltageSummary.service';
import { HighchartsChartComponent, provideHighcharts } from 'highcharts-angular';
import { highcharts10Look } from './highcharts-v10-look';
import { EnergyComponent } from './energy/energy.component';
import { EnergySummaryService } from './services/energySummary.service';
import { HomeConsumptionComponent } from './home-consumption/home-consumption.component';
import { HomeConsumptionService } from './services/home-consumption.service';
import { PowerMovementComponent } from './power-movement/power-movement.component';
import { PowerMovementService } from './services/power-movement.service';
import { InitialDateService } from './services/initial-date.service';
import { TemperaturesComponent } from './temperature/temperature.component';
import { TemperatureSummaryService } from './services/temperatureSummary.service';
import { EquipmentStateComponent } from './equipment-state/equipment-state.component';
import { EquipmentStateService } from './services/equipment-state.service';

@NgModule({
  declarations: [
    AppComponent,
    NavMenuComponent,
    EnergyComponent,
    HomeConsumptionComponent,
    PowerMovementComponent,
    TemperaturesComponent,
    EquipmentStateComponent,
    VoltagesComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HighchartsChartComponent,
    RouterModule.forRoot([
      { path: 'consumption', component: HomeConsumptionComponent },
      { path: 'power', component: PowerMovementComponent },
      { path: 'battery', component: EnergyComponent },
      { path: 'voltages', component: VoltagesComponent },
      { path: 'temperature', component: TemperaturesComponent },
      { path: 'equipment', component: EquipmentStateComponent },
      { path: '**', component: HomeConsumptionComponent }
], {})
  ],
  providers: [
    // Replaces the deprecated BrowserModule.withServerTransition({ appId }) (Angular 16).
    { provide: APP_ID, useValue: 'ng-cli-universal' },
    // Replaces the deprecated HttpClientModule (Angular 18).
    provideHttpClient(withInterceptorsFromDi()),
    // highcharts-angular 5 loads Highcharts itself and applies these
    // Highcharts 10 style defaults before the first chart is drawn.
    provideHighcharts({ options: highcharts10Look }),
    VoltageSummaryService,
    HomeConsumptionService,
    EquipmentStateService,
    EnergySummaryService,
    TemperatureSummaryService,
    InitialDateService,
    PowerMovementService,
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }