import CompleteReservation from "./components/CompleteReservation";
import BookingSummary from "./components/BookingSummmary";


export default function Home() {
  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <BookingSummary/>
      {/* <CompleteReservation /> */}
    </div>
  );
}
