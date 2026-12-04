"use client";

import type { paymentStatus } from "@/model/booking.model";
import { motion } from "framer-motion";
import { CheckCircle2, IndianRupee, User, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type CompletedBooking = {
  _id: string;
  fare: number;
  paymentStatus: paymentStatus;
  isRated?: boolean;
  user?: unknown;
};

const getCustomerName = (user: unknown) => {
  if (
    typeof user === "object" &&
    user !== null &&
    "name" in user &&
    typeof user.name === "string"
  ) {
    return user.name;
  }
  return "user";
};

const CompletedScreen = ({
  booking,
  role,
}: {
  booking: CompletedBooking;
  role: "user" | "driver";
}) => {
  const router = useRouter();
  const PAYMENT_BADGE: Record<paymentStatus, { label: string; cls: string }> = {
    pending: {
      label: "Pending",
      cls: "bg-amber-100 text-amber-700",
    },
    paid: {
      label: "Paid",
      cls: "bg-emerald-100 text-emerald-700",
    },
    cash: {
      label: "Cash",
      cls: "bg-zinc-100 text-zinc-700",
    },
    failed: {
      label: "Failed",
      cls: "bg-red-100 text-red-700",
    },
  };

  const [showRatingCard,setShowRatingCard]=useState(true)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-screen w-full bg-zinc-950 flex flex-col overflow-y-auto"
    >
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {role === "user" && !booking.isRated && showRatingCard && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute flex flex-col items-center justify-center z-50 h-[300px] lg:h-[300px] w-[400px] lg:w-[500px] bg-white rounded-2xl px-10 py-5"
          >
            <p className="font-bold text-2xl">
              How was your journey?
            </p>

            <p className="text-zinc-500 text-sm mt-2.5">
              Satisfied with your journey? Rate your rider now.
            </p>

            <button className="bg-green-400 px-3 py-1.5 rounded-2xl mt-6 text-lg font-semibold cursor-pointer hover:bg-green-500 tracking-wide"
            onClick={()=>router.push(`/user/ride-rating/${booking._id}`)}>
              Rate the Driver
            </button>

            <button className="absolute top-3 right-3 z-50 bg-red-500 hover:bg-red-600 p-2 rounded-full cursor-pointer"
            onClick={()=>setShowRatingCard(false)}>
              <X size={18} className="text-white" />
            </button>
          </motion.div>
        )}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <div className="w-28 h-28 rounded-full bg-green-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-16 h-16 text-green-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="w-full max-w-sm"
        >
          <p className="text-zinc-400 text-xs uppercase tracking-[0.25em] font-semibold text-center mb-2">
            Trip Complete
          </p>

          <h1 className="text-white text-3xl font-black text-center mb-1">
            Ride Completed !
          </h1>

          <p className="text-zinc-500 text-sm text-center mb-8">
            {role === "driver"
              ? "You have successfully dropped the customer."
              : "You have successfully dropped by driver"}
          </p>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 mb-3">
            <p className="text-zinc-500 text-[10px] uppercase tracking-widest font-semibold mb-1 text-center">
              Fare Collected
            </p>

            <p className="text-white text-5xl font-black flex items-center justify-center gap-1 mb-4">
              <IndianRupee size={30} strokeWidth={2.5} />
              {booking.fare}
            </p>

            <div className="flex items-center justify-between text-xs border-t border-zinc-800 pt-3">
              <span className="text-zinc-500">Payment Status</span>
              <span
                className={`px-2.5 py-1 rounded-full font-semibold text-[11px] ${PAYMENT_BADGE[booking.paymentStatus]?.cls ? "bg-zinc-700" : "bg-zinc-300"}`}
              >
                {PAYMENT_BADGE[booking.paymentStatus]?.label ??
                  booking.paymentStatus}
              </span>
            </div>
          </div>
        </motion.div>

        {booking.user != null && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center flex-shrink-0">
              <User size={20} className="text-zinc-400" />
            </div>

            <div>
              <p className="text-zinc-500 text-[10px] uppercase tracking-wider font-semibold">
                Customer
              </p>

              <p className="text-white font-semibold text-sm">
                {getCustomerName(booking.user)}
              </p>
            </div>
          </div>
        )}

        <button
          onClick={() => router.push("/")}
          className="w-full border border-zinc-700 text-zinc-400 py-2 rounded-2xl text-sm font-semibold hover:bg-zinc-900 transition-colors"
        >
          Back to home
        </button>
      </div>
    </motion.div>
  );
};

export default CompletedScreen;
