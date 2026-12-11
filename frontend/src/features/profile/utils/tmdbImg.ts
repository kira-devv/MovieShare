export default function tmdbImg(path?: string | null) {
    return path ? `https://image.tmdb.org/t/p/w500${path}` : "/No_image_poster.png";
}