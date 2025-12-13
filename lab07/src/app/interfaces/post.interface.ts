export interface Post {
  readonly id: string;
  title: string;
  contents: string;
  readonly creationDate: Date;
  modificationDate: Date
}
