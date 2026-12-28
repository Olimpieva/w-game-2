const images = new Map<string, Promise<HTMLImageElement>>();

const decodeImage = async (url: string) => {
  const image = new Image();
  image.src = url;
  await image.decode();

  return image;
};

export const loadImage = (url: string) => {
  const cached = images.get(url);
  if (cached) return cached;

  const image = decodeImage(url).catch(error => {
    images.delete(url);
    throw error;
  });
  images.set(url, image);

  return image;
};
