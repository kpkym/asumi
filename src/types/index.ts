export interface ImageInfo {
  path: string;
  width: number;
  height: number;
  name: string;
}

export interface ImagesResponse {
  images: ImageInfo[];
  total: number;
  hasMore: boolean;
}
