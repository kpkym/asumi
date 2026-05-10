# Local Image Masonry Gallery

Pinterest-style masonry image browser, organized by folder.

## Docker Usage

### Build Image

```bash
docker build -t gallery .
```

### Run Container

```bash
docker run -p 3000:3000 \
  -e IMAGE_DIR=/images \
  -v /path/to/your/images:/images \
  gallery
```

- `-p 3000:3000` — Map host port 3000 to container
- `-e IMAGE_DIR=/images` — Set image directory environment variable
- `-v /path/to/your/images:/images` — Mount host image directory to container `/images`

### Example

```bash
docker run -p 3000:3000 \
  -e IMAGE_DIR=/images \
  -v /Volumes/disk1/doujin/doujinshi/ke-ta:/images \
  gallery
```

Then open http://localhost:3000

## Local Development

```bash
bun install
bun run dev
```

Requires `.env` file:

```
IMAGE_DIR=/path/to/your/images
```
