export function getPostImageUrls(post) {
  const mediaUrls = Array.isArray(post?.media)
    ? post.media.map(media => {
      if (typeof media === "string") return media;
      return media?.url || media?.imageUrl;
    })
    : [];
  const candidates = [
    ...(Array.isArray(post?.imageUrls) ? post.imageUrls : []),
    ...mediaUrls,
    post?.imageUrl
  ];

  return [...new Set(candidates
    .filter(url => typeof url === "string" && url.trim())
    .map(url => url.trim()))].slice(0, 16);
}