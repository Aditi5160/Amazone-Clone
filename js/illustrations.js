/**
 * Authentic Photorealistic Product & Hero Asset Registry
 * Uses extracted high-craft product photography and studio shots.
 */

const PHOTO_MAP = {
  // Hero Banners (Reference Screenshots + Studio High-Res)
  hero1: "assets/tiles/hero-1.png",
  hero2: "assets/tiles/hero-2.png",
  hero3: "assets/tiles/hero-3.png",
  hero4: "assets/tiles/hero-4.png",
  hero5: "assets/tiles/hero-5.png",

  // Hero / Blockbuster Full-Res Studio Photos
  mop: "assets/mop.jpg",
  lunchbox: "assets/lunchbox.jpg",
  wheel: "assets/funwheel.jpg",
  makeup: "assets/makeup.jpg",
  speaker: "assets/speaker.jpg",

  // Bestselling Devices (Cyan tiles)
  kindle: "assets/kindle.jpg",
  echoShow: "assets/echo-show.jpg",
  echoSpot: "assets/echo-spot.jpg",
  fireCube: "assets/fire-cube.jpg",

  // Mobile Accessories (Sunset pedestal tiles)
  earbuds: "assets/earbuds.jpg",
  phoneCase: "assets/phone-case.jpg",
  powerbank: "assets/tiles/powerbank.png",
  screenGuard: "assets/tiles/screenguard.png",

  // Row 1 Tiles
  pullup: "assets/tiles/pullup.png",
  pillow: "assets/tiles/pillow.png",
  under99: "assets/tiles/under99.png",
  under199: "assets/tiles/under199.png",
  teesOffer: "assets/tiles/tees-offer.png",
  headphonesOffer: "assets/tiles/headphones-offer.png",
  topKurti: "assets/tiles/top-kurti.png",
  topSaree: "assets/tiles/top-saree.png",

  // Row 2 Toys & RC Cars
  dolls: "assets/tiles/dolls.png",
  toddler: "assets/tiles/toddler.png",
  plushie: "assets/tiles/plushie.png",
  blocks: "assets/tiles/blocks.png",
  rcCar: "assets/tiles/rc-car.png",
  toyPlane: "assets/tiles/toy-plane.png",
  toyBus: "assets/tiles/toy-bus.png",
  motorPlayset: "assets/tiles/motor-playset.png",

  // Row 3 Fashion, Storage & Sports
  whiteTee: "assets/tiles/white-tee.png",
  sneakers: "assets/tiles/sneakers.png",
  kurti: "assets/tiles/kurtis-badge.png",
  saree: "assets/tiles/sarees-badge.png",
  hdd: "assets/tiles/hdd.png",
  ssd: "assets/tiles/ssd.png",
  cycle: "assets/tiles/cycle.png",
  cricket: "assets/tiles/cricket.png",

  // Extra Catalog Items
  smartphone: "assets/earbuds.jpg",
  laptop: "assets/tiles/ssd.png",
  books: "assets/kindle.jpg",
  petFood: "assets/lunchbox.jpg"
};

export function getPhotoPath(key) {
  return PHOTO_MAP[key] || "assets/kindle.jpg";
}

export function getArtwork(key, alt = "Product image") {
  const src = getPhotoPath(key);
  return `<img src="${src}" alt="${alt}" loading="lazy" />`;
}
