import authOptions from "@/lib/auth"
import connectDb from "@/lib/db"
import Booking from "@/model/booking.model"
import Rating from "@/model/rating.model"
import mongoose from "mongoose"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

export const POST=async(req:NextRequest)=>{
    try {
        await connectDb()
        const { bookingId } = await req.json()

        const session=await getServerSession(authOptions)
        if(!session || !session.user){
            return NextResponse.json(
                {success:false,message:"unauthorised access denied."},
                {status:401}
            )
        }

        if (typeof bookingId !== "string" || !mongoose.isValidObjectId(bookingId)) {
            return NextResponse.json(
                {success:false,message:"Invalid booking ID."},
                {status:400}
            )
        }

        const booking=await Booking.findOne({
            _id: bookingId,
            user: session.user.id,
        }).populate("driver")

        if(!booking || !booking.driver){
            return NextResponse.json(
                {success:false,message:"Booking not found."},
                {status:404}
            )
        }

        const rating = await Rating.findOne({
            booking: booking._id,
            user: session.user.id,
        }).select("isRated")

        return NextResponse.json(
            {success:true,booking,isRated:rating?.isRated ?? false},
            {status:200}
        )

    } catch (error) {
        return NextResponse.json(
            {success:false,message:`ride-rating error ${error}`},
            {status:500}
        )
    }
}