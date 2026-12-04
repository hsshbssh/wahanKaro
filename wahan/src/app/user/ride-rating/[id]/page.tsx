"use client";

import axios from "axios";
import { ArrowLeft, Star } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type RideRatingBooking = {
  fare: number;
  pickUpAddress: string;
  dropAddress: string;
  isRated: boolean;
  driver: {
    name: string;
    mobile?: string;
  };
};

const RideRating = () => {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<RideRatingBooking | null>(null);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const handleFetchBooking = async () => {
      try {
        setError("");
        const { data } = await axios.post(
          `/api/user/ride-rating/fetchBooking`,
          {
            bookingId: id,
          },
        );
        if (!cancelled) {
          setBooking({ ...data.booking, isRated: data.isRated });
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            axios.isAxiosError(error)
              ? (error.response?.data?.message ??
                  "Could not load ride details.")
              : "Could not load ride details.",
          );
        }
      }
    };
    handleFetchBooking();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleRatingSubmit = async () => {
    setLoading(true);
    setSubmitError("");
    try {
      await axios.post(
        "/api/user/ride-rating/save-booking-rating",
        { bookingId: id, rating, review },
      );
      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        axios.isAxiosError(error)
          ? (error.response?.data?.message ?? "Could not submit your rating.")
          : "Could not submit your rating.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-zinc-950">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
        <div className="grid grid-cols-[2.5rem_minmax(0,1fr)_2.5rem] items-center gap-2">
          <button
            type="button"
            aria-label="Back"
            onClick={() => router.back()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-zinc-950 transition-colors hover:bg-zinc-700 hover:text-white"
          >
            <ArrowLeft size={16} />
          </button>
          <p className="px-1 text-center text-2xl font-bold tracking-wide text-white sm:text-3xl sm:tracking-wider">
            Rate your driver
          </p>
          <div aria-hidden="true" />
        </div>
        <div className="mt-3 h-[1px] border border-white border-dashed" />

        <div className="flex items-center justify-center flex-col py-8">
          {error ? (
            <p className="text-red-400 text-center">{error}</p>
          ) : booking ? (
            <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 text-white flex flex-col items-center justify-center py-6 px-5">
              <p className="text-zinc-400 text-lg">Your driver</p>

              <div className="w-16 h-16 bg-amber-300 rounded-full flex items-center justify-center text-3xl font-semibold text-black mt-2">
                {booking.driver.name.slice(0, 1).toUpperCase()}
              </div>

              <p className="text-xl font-bold text-white tracking-wider mt-2">
                {booking.driver.name}
              </p>

              <div className="w-full mt-5 space-y-3 border-t border-zinc-800 pt-4 text-sm">
                <p>
                  <span className="text-zinc-400">Pickup:</span>{" "}
                  {booking.pickUpAddress}
                </p>
                <p>
                  <span className="text-zinc-400">Drop:</span>{" "}
                  {booking.dropAddress}
                </p>
                <p>
                  <span className="text-zinc-400">Fare:</span> ₹{booking.fare}
                </p>
              </div>

              {submitted || booking.isRated ? (
                <div className="w-full border-t border-zinc-800 mt-6 pt-6 flex flex-col items-center">
                  <p className="text-xl font-bold">Thanks for your feedback!</p>
                  <button
                    onClick={() => router.push(`/user/active-rides/${id}`)}
                    className="w-full mt-5 bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl transition-colors"
                  >
                    Back to ride details
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-full border-t border-zinc-800 mt-6 pt-6 flex flex-col items-center">
                    <p className="text-xl font-bold">How was your experience?</p>

                    <p className="text-zinc-500 text-sm mt-1">
                      Tap a star to rate your driver
                    </p>

                    <div className="flex items-center gap-3 mt-5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={34}
                          onClick={() => setRating(star)}
                          className={`cursor-pointer transition-all duration-200 ${
                            star <= rating
                              ? "fill-yellow-400 text-yellow-400 scale-110"
                              : "text-zinc-600 hover:text-yellow-400"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="text-yellow-400 text-sm font-semibold mt-3">
                      {rating === 0
                        ? "Select your rating"
                        : `${rating} out of 5 stars`}
                    </p>
                  </div>

                  <div className="w-full mt-7">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-white font-semibold">Write a review</p>
                      <p className="text-zinc-500 text-xs">Optional</p>
                    </div>

                    <textarea
                      value={review}
                      onChange={(e) => setReview(e.target.value)}
                      maxLength={300}
                      rows={4}
                      placeholder="Share your experience with the driver..."
                      className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-green-500 transition-colors"
                    />

                    <p className="text-zinc-500 text-xs text-right mt-1">
                      {review.length}/300
                    </p>
                  </div>

                  {submitError && (
                    <p className="text-red-400 text-sm mt-4 text-center">
                      {submitError}
                    </p>
                  )}

                  <button
                    onClick={handleRatingSubmit}
                    disabled={rating === 0 || loading}
                    className="w-full mt-5 bg-green-500 hover:bg-green-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-white font-bold py-3 rounded-xl transition-colors"
                  >
                    {loading ? "Submitting..." : "Submit Rating"}
                  </button>

                  <p className="text-zinc-600 text-xs mt-4 text-center">
                    Your feedback helps make WahanKaro better.
                  </p>
                </>
              )}
            </div>
          ) : (
            <p className="text-zinc-400">Loading ride details...</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default RideRating;
