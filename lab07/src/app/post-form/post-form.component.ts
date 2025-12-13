import { Component, Input, OnInit, OnChanges, SimpleChanges, EventEmitter, Output } from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { Post } from '../interfaces/post.interface';
import { v4 as uuidv4 } from 'uuid';
import { PostService } from '../services/post/post.service';

@Component({
  selector: 'app-post-form',
  imports: [FormsModule],
  templateUrl: './post-form.component.html',
  styleUrls: ['./post-form.component.scss'],
})

export class PostFormComponent implements OnInit, OnChanges{
  @Output() postListChange = new EventEmitter<void>();
  @Input() postToEdit?: Post | null;

  newPost: Post = {
    id: uuidv4(),
    title: '',
    contents: '',
    creationDate: new Date(),
    modificationDate: new Date(),
  };

  constructor(private postService: PostService) {}

  ngOnInit(): void {
    if (this.postToEdit) {
      this.newPost = { ...this.postToEdit };
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['postToEdit'] && this.postToEdit) {
      this.newPost = { ...this.postToEdit };
    }
  }

  onSubmit(form: NgForm): void {
    if (form.valid) {
      if (this.postToEdit) {
        this.postService.editPost(this.postToEdit.id, this.newPost.title, this.newPost.contents);
        this.postToEdit = null;
      } else {
        this.postService.savePost(this.newPost);
      }

      form.resetForm();
      this.newPost = {
        id: uuidv4(),
        title: '',
        contents: '',
        creationDate: new Date(),
        modificationDate: new Date(),
      };
      this.postToEdit = null;
      this.postListChange.emit()
    }
  }
}
