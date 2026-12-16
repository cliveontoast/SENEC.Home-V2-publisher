import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AsyncPipe, DatePipe } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavMenuComponent } from './nav-menu/nav-menu.component';
import { PublishersService } from './services/publishers.service';
import { Observable } from 'rxjs';
import { PublishersDto } from './dto/publishersDto';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NavMenuComponent, RouterOutlet, AsyncPipe, DatePipe],
})
export class AppComponent {
  title = 'app';
  publishers$: Observable<PublishersDto>;

  constructor(private publishersService: PublishersService) {}

  ngOnInit() {
    this.publishers$ = this.publishersService.publishers;
  }
}
