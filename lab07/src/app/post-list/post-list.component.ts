import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { PostService } from '../services/post/post.service';
import { PostPaginationService } from '../services/post-pagination/post-pagination.service';
import { Post } from '../interfaces/post.interface';
import { DatePipe, UpperCasePipe } from '@angular/common';
// import { SortByDatePipe } from '../pipes/sort-by-date/sort-by-date.pipe';

@Component({
  selector: 'app-post-list',
  imports: [DatePipe, UpperCasePipe, /* SortByDatePipe */],
  templateUrl: './post-list.component.html',
  styleUrl: './post-list.component.scss',
})
export class PostListComponent {
  @Output() editPostEmit = new EventEmitter<Post>();
  protected posts: Post[] = [];
  currentPage: number = 1;
  protected readonly pageSize: number = 3;

  constructor(private postService: PostService, private paginationService: PostPaginationService) {}

  ngOnInit() {
    this.refreshPosts();
  }

  refreshPosts(): void {
    this.posts = this.paginationService.getPaginatedData(this.currentPage, this.pageSize);
  }

  nextPage(): void {
    const nextData = this.paginationService.getPaginatedData(this.currentPage + 1, this.pageSize);
    if (nextData.length > 0) {
      this.posts = nextData;
      this.currentPage++;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.refreshPosts();
    }
  }

  editPost(post: Post): void {
    this.editPostEmit.emit(post);
  }

  deletePost(post: Post): void {
    this.postService.deletePost(post.id);
    this.refreshPosts()
    if (this.posts.length === 0 && this.currentPage > 1) {
      this.previousPage();
    }
  }
}
