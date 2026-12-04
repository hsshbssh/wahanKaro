import mongoose from "mongoose";

export interface RatingSchema {
  booking: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  driver: mongoose.Types.ObjectId;

  rating: number;
  review: string;
  isRated: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const ratingSchema = new mongoose.Schema<RatingSchema>(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver",
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    review: {
      type: String,
    },
    isRated: {
      type: Boolean,
      default: false,
    }
  },
  { timestamps: true },
);

const Rating = mongoose.models.Rating || mongoose.model("Rating", ratingSchema);

export default Rating;
