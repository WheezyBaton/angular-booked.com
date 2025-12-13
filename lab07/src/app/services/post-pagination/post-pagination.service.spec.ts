import { TestBed } from '@angular/core/testing';

import { PostPaginationService } from './post-pagination.service';

describe('PostPaginationService', () => {
  let service: PostPaginationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PostPaginationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
