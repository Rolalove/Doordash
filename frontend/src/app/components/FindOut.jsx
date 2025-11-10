import Link from "next/link";

export default function ReadyToFind() {
  return (
    <section className="relative py-20 px-6 grid h-150  justify-around text-center text-white bg-[#0b0b16] ">
   

      <div>
        {" "}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,_rgba(255,255,255,0.08)_0%,_transparent_10%)]"></div>
      </div>
      <div>
        {" "}
        <div className="relative max-w-2xl z-10">
          <h2 className="text-2xl md:text-3xl font-semibold mb-4">
            Ready to find your <span className="text-white/90">AutoMate?</span>
          </h2>
          <p className="text-gray-400 mb-8">
            Join thousands of users already enjoying seamless car rentals. Sign
            up now and get verified in minutes!
          </p>

          <button href='/signup' className="bg-white text-black  font-medium py-3 px-8 rounded-md hover:bg-gray-200 transition duration-300">
            Let&apos;s Go!
            <Link href="/signup" />
          </button>
        </div>
      </div>
      <div>
        {" "}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,_rgba(255,255,255,0.08)_0%,_transparent_10%)]"></div>
      </div>
    </section>
  );
}
