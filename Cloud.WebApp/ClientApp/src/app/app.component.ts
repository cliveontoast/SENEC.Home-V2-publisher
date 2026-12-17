import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavMenuComponent } from './nav-menu/nav-menu.component';
import { PublishersService } from './services/publishers.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  imports: [NavMenuComponent, RouterOutlet, DatePipe],
})
export class AppComponent {
  title = 'app';
  readonly publishers = toSignal(inject(PublishersService).publishers);
}
