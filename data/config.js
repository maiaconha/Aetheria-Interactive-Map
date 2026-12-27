// Site settings. The map uses the first image in `images` that loads.
window.AETHERIA_CONFIG = {
  title: "Aetheria Map",
  islandCode: "1314-6986-8879",
  islandUrl: "https://www.fortnite.com/@coolisushi/1314-6986-8879",
  // Marker positions are pixels in an image of this size, counted from the top left.
  // A larger version of the same picture works without moving any marker.
  width: 1706,
  height: 922,
  images: [
    { src: "assets/map-local.png", local: true } /* not in the repository, see README.md */,
    { src: "assets/map-placeholder.svg", placeholder: true }
  ]
};
