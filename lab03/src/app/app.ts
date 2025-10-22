import { Component } from '@angular/core';
import { Footer } from './footer/footer';
import { Header } from './header/header';
import { MainContent } from './main-content/main-content';
import { Sidebar } from './sidebar/sidebar';

@Component({
  selector: 'sb-root',
  imports: [Footer, Header, MainContent, Sidebar],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
