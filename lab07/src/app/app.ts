import { Component, signal } from '@angular/core';
import { PostFormComponent } from "./post-form/post-form.component";
import { PostListComponent } from './post-list/post-list.component';
import { Post } from './interfaces/post.interface';

@Component({
  selector: 'app-root',
  imports: [PostFormComponent, PostListComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('lab07');
  selectedPost: Post | null = null;
}
