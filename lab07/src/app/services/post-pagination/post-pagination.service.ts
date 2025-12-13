import { Injectable } from '@angular/core';
import { PostService } from './../post/post.service';
import { Post } from './../../interfaces/post.interface';

@Injectable({
  providedIn: 'root',
})
export class PostPaginationService {

  constructor(private postService: PostService) {}

  getPaginatedData(pageNumber: number, pageSize: number): Post[] {
    const allPosts = this.postService.getAllPosts();

    allPosts.sort((a, b) => {
      const dateA = new Date(a.creationDate).getTime();
      const dateB = new Date(b.creationDate).getTime();
      return dateB - dateA;
    });

    const startIndex = (pageNumber - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    if (startIndex >= allPosts.length) {
      return [];
    }
    return allPosts.slice(startIndex, endIndex);
  }

  getTotalPages(pageSize: number): number {
    const totalPosts = this.postService.getAllPosts().length;
    if (totalPosts === 0) return 0;
    return Math.ceil(totalPosts / pageSize);
  }
}
