/** Flat map of Morocco (public/media/morocco.svg): degrees to drawing units, true to shape at 29° north. */
export const MAP_SIZE = [330, 352];
export const mapX = (lon: number) => (lon + 17.3) * 20;
export const mapY = (lat: number) => (36.1 - lat) * 22.87;
