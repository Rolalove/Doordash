"use client";
import { useState } from "react";
import Image from "next/image";

const CarGallery = ({ images }) => {
  const [activeImage, setActiveImage] = useState(images[0]);

  return (
    <div>
      <div className="relative h-96 rounded-lg overflow-hidden">
        <Image
          src={activeImage || "/car.camry.png"}
          alt="car image"
          fill
          className="object-cover rounded-lg w-full "
        />
      </div>

      <div className="grid grid-cols-4 gap-2 mt-4">
        {images.map((image, index) => (
          <button
            key={index}
            onClick={() => setActiveImage(image)}
            className={` rounded-lg overflow-hidden ${
              activeImage === image ? "ring-2 ring-[#030213]" : ""
            }`}
          >
            <Image
              src={image}
              alt={`car image ${index}`}
              width={500}
              height={123}
              className="object-cover w-full h-20"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default CarGallery;
