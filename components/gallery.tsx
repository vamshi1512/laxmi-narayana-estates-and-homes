"use client";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Images } from "lucide-react";
export function Gallery({
  images,
  name,
  impressions = true,
}: {
  images: string[];
  name: string;
  impressions?: boolean;
}) {
  const [index, setIndex] = useState(0),
    ref = useRef<HTMLDialogElement>(null),
    last = useRef<HTMLElement | null>(null);
  function open(i: number) {
    last.current = document.activeElement as HTMLElement;
    setIndex(i);
    ref.current?.showModal();
  }
  function close() {
    ref.current?.close();
    last.current?.focus();
  }
  useEffect(() => {
    const el = ref.current;
    const f = () => last.current?.focus();
    el?.addEventListener("close", f);
    return () => el?.removeEventListener("close", f);
  }, []);
  if (!images.length) return null;
  return (
    <>
      <div className="detail-gallery">
        {images.slice(0, 3).map((im, i) => (
          <button
            key={im}
            onClick={() => open(i)}
            className={"gallery-tile tile-" + i}
            aria-label={`View image ${i + 1} of ${name}`}
          >
            <Image
              src={im}
              alt={`${name}, ${impressions ? "brochure architectural impression" : "property image"} ${i + 1}`}
              fill
              loading={i === 0 ? "eager" : "lazy"}
              sizes={i === 0 ? "(max-width: 768px) 100vw, 66vw" : "33vw"}
            />
            {i === 0 && (
              <span className="gallery-count">
                <Images size={16} />
                {images.length} project images
              </span>
            )}
          </button>
        ))}
      </div>
      <dialog ref={ref} className="lightbox" aria-label={`${name} gallery`}>
        <div className="lightbox-head">
          <span>
            {name} · {index + 1}/{images.length}
          </span>
          <button aria-label="Close gallery" onClick={close}>
            <X />
          </button>
        </div>
        <div className="lightbox-image">
          <Image
            src={images[index]}
            alt={`${name} ${impressions ? "architectural impression" : "property image"} ${index + 1}`}
            fill
            sizes="95vw"
          />
        </div>
        <div className="lightbox-controls">
          <button
            aria-label="Previous image"
            onClick={() =>
              setIndex((index + images.length - 1) % images.length)
            }
          >
            <ChevronLeft />
          </button>
          <span>
            {impressions
              ? "Architectural impressions from the supplied brochure"
              : "Owner-supplied property images"}
          </span>
          <button
            aria-label="Next image"
            onClick={() => setIndex((index + 1) % images.length)}
          >
            <ChevronRight />
          </button>
        </div>
      </dialog>
    </>
  );
}
