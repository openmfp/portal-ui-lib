import { Component, ViewEncapsulation } from '@angular/core';
import { RouterOutlet } from '@angular/router';

document.body.classList.add('ui5-content-density-compact');

@Component({
  selector: 'app-portal',
  imports: [RouterOutlet],
  standalone: true,
  templateUrl: './portal.component.html',
  styleUrl: './portal.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class PortalComponent {}
