// Optional static gallery served when the live Instagram feed is unavailable
// (Apify quota exhausted, actor timeout, etc.). Images live in the repo,
// so this payload always renders.
const FALLBACK_PROFILE_NAME = "Mourning Dove Design";
const FALLBACK_PHOTOS = [
  {
    file: "/assets/gallery/arrangement-1.jpg",
    width: 828,
    height: 1080,
    alt: "Arrangement of blush garden roses, deep burgundy ranunculus, and chrysanthemums in a glass vase",
  },
  {
    file: "/assets/gallery/arrangement-5.jpg",
    width: 829,
    height: 1080,
    alt: "Tall arrangement of coral spray roses, lavender snapdragons, banksia, and greenery in a glass vase",
  },
  {
    file: "/assets/gallery/arrangement-6.jpg",
    width: 1080,
    height: 805,
    alt: "Autumn arrangement of pink roses, dahlias, fennel flowers, and oak leaves in a speckled ceramic pitcher",
  },
  {
    file: "/assets/gallery/arrangement-3.jpg",
    width: 1080,
    height: 807,
    alt: "Bouquet of coral roses, peach ranunculus, green carnations, and lavender snapdragons",
  },
  {
    file: "/assets/gallery/arrangement-7.jpg",
    width: 1080,
    height: 782,
    alt: "Arrangement of antique hydrangeas, ruffled lisianthus, and blush spray roses in a white footed vase",
  },
  {
    file: "/assets/gallery/arrangement-2.jpg",
    width: 702,
    height: 566,
    alt: "Close-up of peach ranunculus, coral roses, green carnations, and lavender snapdragons",
  },
];

export function buildFallbackPayload(username) {
  if (!FALLBACK_PHOTOS.length) return null;

  const profileUrl = `https://www.instagram.com/${username}/`;

  return {
    fetchedAt: new Date().toISOString(),
    profile: {
      username,
      url: profileUrl,
      fullName: FALLBACK_PROFILE_NAME || username,
      avatarUrl: "",
      bio: "",
      followerCount: 0,
      postCount: FALLBACK_PHOTOS.length,
    },
    source: "fallback",
    stale: true,
    items: FALLBACK_PHOTOS.map((photo, index) => ({
      alt: photo.alt || "",
      caption: "",
      height: photo.height || 1,
      id: `fallback-${index + 1}`,
      imageUrl: photo.file,
      isVideo: false,
      permalink: profileUrl,
      postedAt: null,
      shortcode: "",
      thumbnailUrl: photo.file,
      videoUrl: "",
      width: photo.width || 1,
    })),
  };
}
