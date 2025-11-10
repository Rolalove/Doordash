
import { FaCarSide, FaClock, FaMapMarkerAlt } from "react-icons/fa";

export default function WhyChooseAutoMate() {
  const features = [
    {
      icon: <FaCarSide className="w-6 h-6 text-white" />,
      title: "Premium Fleet",
      description:
        "Choose from a wide selection of verified, well-maintained vehicles for any occasion.",
    },
    {
      icon: <FaClock className="w-6 h-6 text-white" />,
      title: "Instant Booking",
      description:
        "Book your car in minutes with our streamlined verification process.",
    },
    {
      icon: <FaMapMarkerAlt className="w-6 h-6 text-white" />,
      title: "Flexible Pickup",
      description:
        "Choose from multiple locations or get free delivery to your doorstep.",
    },
    
  ];

  return (
    <section className="bg-[#0b0b16]  text-white py-16 px=6 md:px-12">
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="text-2xl md:text-3xl font-semibold mb-3">
          Why <span className="text-white/90">Choose AutoMate?</span>
        </h2>
        <p className="text-gray-400 mb-12">
          Experience hassle-free car rental with verified vehicles, instant
          booking, and 24/7 support
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((e, index) => (
            <div
              key={index}
              className="bg-[#141421] p-8 rounded-xl text-left hover:bg-[#1b1b2a] transition duration-300"
            >
              <div className="mb-4">{e.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{e.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {e.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )}