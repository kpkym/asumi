export type ContainerEntry = {
  kind: "folder" | "archive";
  name: string;
  slug: string[];
  coverImage: string;
  count: number;
};

export type ContainerImage = {
  url: string;
  name: string;
};

export type Container = {
  slug: string[];
  entries: ContainerEntry[];
  images: ContainerImage[];
};
