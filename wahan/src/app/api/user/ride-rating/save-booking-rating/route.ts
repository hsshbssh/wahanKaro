import authOptions from "@/lib/auth";
import connectDb from "@/lib/db";
import Booking from "@/model/booking.model";
import Rating from "@/model/rating.model";
import User from "@/model/user.model";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorised access denied." },
        { status: 401 },
      );
    }

    const { bookingId, rating, review } = await req.json();
    if (
      typeof bookingId !== "string" ||
      !mongoose.isValidObjectId(bookingId) ||
      typeof rating !== "number" ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      (review !== undefined && typeof review !== "string") ||
      (typeof review === "string" && review.length > 300)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid booking ID, rating, or review." },
        { status: 400 },
      );
    }

    await connectDb();

    const booking = await Booking.findOne({
      _id: bookingId,
      user: session.user.id,
      bookingStatus: "completed",
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Completed booking not found." },
        { status: 404 },
      );
    }

    let ratingRecord = await Rating.findOne({
      booking: booking._id,
      user: session.user.id,
    });

    if (ratingRecord?.isRated) {
      return NextResponse.json(
        { success: false, message: "This ride has already been rated." },
        { status: 409 },
      );
    }

    if (ratingRecord) {
      ratingRecord.rating = rating;
      ratingRecord.review = review ?? "";
      ratingRecord.isRated = true;
      await ratingRecord.save();
    } else {
      ratingRecord = await Rating.create({
        booking: booking._id,
        user: session.user.id,
        driver: booking.driver,
        rating,
        review: review ?? "",
        isRated: true,
      });
    }

    //driver find kr aur uske andr ratings update kr
    const driver = await User.findById(booking.driver);
    if (!driver) {
      return NextResponse.json(
        { success: false, message: "Driver not found." },
        { status: 400 },
      );
    }

    const currentAverage = driver.averageRatings;
    const currentTotal = driver.totalRatings;

    const newAverage =
      (currentAverage * currentTotal + rating) / (currentTotal + 1);

    driver.averageRatings = Number(newAverage.toFixed(1));
    driver.totalRatings = currentTotal + 1;

    await driver.save();
    return NextResponse.json(
      { success: true, rating: ratingRecord },
      { status: 200 },
    );
  } catch (error) {
    console.error("Rating booking error:", error);
    return NextResponse.json(
      { success: false, message: "Rating booking error." },
      { status: 500 },
    );
  }
};
