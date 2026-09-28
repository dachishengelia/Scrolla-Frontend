import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PostImageCarousel({
  images,
  alt = "Post image",
  initialIndex = 0,
  className = "",
  imageClassName = "",
  onImageClick
}) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  if (!images?.length) return null;

  const currentIndex = Math.min(activeIndex, images.length - 1);
  const showImage = (index) => {
    setActiveIndex((index + images.length) % images.length);
  };
  const stopPropagation = (event) => event.stopPropagation();

  return (
    <div className={`relative ${className}`} onClick={stopPropagation}>
      {onImageClick ? (
        <button
          type="button"
          className="block w-full cursor-zoom-in"
          onClick={() => onImageClick(currentIndex)}
          aria-label={`View image ${currentIndex + 1} of ${images.length}`}
        >
          <img src={images[currentIndex]} alt={`${alt} ${currentIndex + 1}`} className={imageClassName} />
        </button>
      ) : (
        <img src={images[currentIndex]} alt={`${alt} ${currentIndex + 1}`} className={imageClassName} />
      )}

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(event) => { stopPropagation(event); showImage(currentIndex - 1); }}
            aria-label="Previous image"
            title="Previous image"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/65 p-2 text-white shadow hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(event) => { stopPropagation(event); showImage(currentIndex + 1); }}
            aria-label="Next image"
            title="Next image"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/65 p-2 text-white shadow hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <span aria-live="polite" className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/65 px-2.5 py-1 text-xs text-white">
            {currentIndex + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  );
}