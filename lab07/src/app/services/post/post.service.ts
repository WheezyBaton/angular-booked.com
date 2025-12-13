import { Injectable } from '@angular/core';
import { Post } from '../../interfaces/post.interface';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private readonly STORAGE_KEY = 'posts';

  savePost(post: Post): void {
    const posts = this.getAllPosts();
    posts.push(post);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(posts));
  }

  getAllPosts(): Post[] {
    const posts = localStorage.getItem(this.STORAGE_KEY);
    return posts ? JSON.parse(posts) : [];
  }

  deletePost(id: string): void {
    const posts = this.getAllPosts();
    const postsToSave = posts.filter(post => post.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(postsToSave));
  }

  editPost(id: string, newTitle: string, newContent: string): void {
    const posts = this.getAllPosts();
    const updatedPosts = posts.map(post => {
      if (post.id === id) {
        return {
          ...post,
          title: newTitle,
          contents: newContent,
          modificationDate: new Date()
        };
      }
      return post;
    });
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedPosts));
  }
}
