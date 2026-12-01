import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HlmSidebarWrapper } from '@spartan-ng/helm/sidebar';
import { AppFooter } from './utils/app-footer/app-footer';
import { SideNavigation } from './utils/side-navigation/side-navigation';
import { TopNavbar } from './utils/top-navbar/top-navbar';

@Component({
  imports: [RouterOutlet, HlmSidebarWrapper, SideNavigation, TopNavbar, AppFooter],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
