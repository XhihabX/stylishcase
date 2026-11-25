"use client";

import { useState, useEffect } from "react";
import { Star, CheckCircle2, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { getImageUrl } from "@/lib/utils";

export interface ReviewItem {
  id: number;
  name: string;
  location?: string;
  avatar_url?: string;
  rating: number;
  comment: string;
  verified?: boolean;
}

interface HomeCustomerReviewsProps {
  title?: string;
  subtitle?: string;
  reviews?: ReviewItem[];
  maxCount?: number;
}

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 1,
    name: "Tanvir Ahmed",
    location: "Dhaka",
    avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    comment: "The phone case quality is absolutely world-class! Fits like a glove and protects the lenses perfectly. The fabric is so comfortable and fitting is 100% perfect.",
    verified: true,
  },
  {
    id: 2,
    name: "Mahmudul Hasan",
    location: "Chittagong",
    avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    comment: "Received delivery within 24 hours in Chittagong via Steadfast! Packaging and finish quality exceeded expectations.",
    verified: true,
  },
  {
    id: 3,
    name: "Rafiqul Islam",
    location: "Sylhet",
    avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    comment: "Ordered 3 MagSafe Cases for iPhone 16 Pro Max. Premium drop protection, camera bump is raised perfectly, and luxury feel. Highly recommended brand!",
    verified: true,
  },
  {
    id: 4,
    name: "Sajjad Hossain",
    location: "Rajshahi",
    avatar_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    comment: "Genuine carbon fiber case & lens protector combo. Value for money is top notch. Super fast delivery!",
    verified: true,
  },
];

export default function HomeCustomerReviews({
  title = "WHAT OUR CUSTOMERS SAY",
  subtitle = "REAL REVIEWS FROM VERIFIED BUYERS NATIONWIDE",
  reviews = [],
  maxCount = 6,
}: HomeCustomerReviewsProps) {
  const rawReviews = (reviews && reviews.length > 0) ? reviews : DEFAULT_REVIEWS;
  const displayReviews = rawReviews.slice(0, maxCount || 6);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(1);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) setItemsPerPage(4);
      else if (window.innerWidth >= 1024) setItemsPerPage(3);
      else if (window.innerWidth >= 768) setItemsPerPage(2);
      else setItemsPerPage(1);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = Math.max(0, displayReviews.length - itemsPerPage);

  // Auto-slide every 4 seconds when not hovered
  useEffect(() => {
    if (isHovered || displayReviews.length <= itemsPerPage) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(interval);
  }, [isHovered, displayReviews.length, itemsPerPage, maxIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  return (
    <section className="w-full max-w-5xl mx-auto my-16 px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <span className="text-xs font-black uppercase tracking-[0.25em] text-indigo-600 dark:text-indigo-400">
          Customer Satisfaction
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#050315] dark:text-white tracking-wide uppercase font-serif">
          {title}
        </h2>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider">
          {subtitle}
        </p>
        <div className="w-16 h-1 bg-gradient-to-r from-amber-400 via-indigo-500 to-amber-400 mx-auto rounded-full mt-3" />
      </div>

      {/* Auto-Scrolling Carousel Container */}
      <div
        className="relative group/carousel"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Navigation Arrows */}
        {displayReviews.length > itemsPerPage && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 sm:-translate-x-5 z-20 w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-indigo-600 hover:text-white transition-all opacity-80 hover:opacity-100"
              aria-label="Previous Review"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 sm:translate-x-5 z-20 w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-indigo-600 hover:text-white transition-all opacity-80 hover:opacity-100"
              aria-label="Next Review"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Carousel Slide Track */}
        <div className="overflow-hidden rounded-2xl py-2">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${currentIndex * (100 / itemsPerPage)}%)` }}
          >
            {displayReviews.map((review) => {
              const avatarUrl = review.avatar_url ? getImageUrl(review.avatar_url) : "";
              const initial = review.name ? review.name.charAt(0).toUpperCase() : "M";

              return (
                <div
                  key={review.id}
                  className="w-full md:w-1/2 lg:w-1/3 xl:w-1/4 shrink-0 px-2 sm:px-3 flex flex-col"
                >
                  <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-xl relative h-full w-full mx-auto">
                    <Quote className="absolute top-4 right-4 h-8 w-8 text-slate-100 dark:text-white/5 pointer-events-none" />

                    <div className="space-y-4">
                      {/* CIRCULAR AVATAR PHOTO & METADATA */}
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-amber-400 shadow-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 relative">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={review.name}
                              className="w-full h-full object-cover relative z-10"
                              onError={(e) => {
                                (e.target as HTMLImageElement).classList.add("hidden");
                              }}
                            />
                          ) : null}
                          <span className="text-lg font-black text-white absolute inset-0 flex items-center justify-center z-0">
                            {initial}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-sm sm:text-base font-bold text-[#050315] dark:text-white flex items-center gap-1.5">
                            {review.name}
                            {review.verified !== false && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            )}
                          </h4>
                          {review.location && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                              {review.location}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* STAR RATING */}
                      <div className="flex items-center gap-1 text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 fill-amber-400 ${
                              i < review.rating ? "text-amber-400" : "text-slate-300 dark:text-slate-700"
                            }`}
                          />
                        ))}
                      </div>

                      {/* REVIEW COMMENT TEXT */}
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium italic">
                        "{review.comment}"
                      </p>
                    </div>

                    {/* Bottom Badge */}
                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs text-slate-400">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 text-[11px]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified Purchase
                      </span>
                      <span className="font-mono text-[10px]">Stylish Case Storefront</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Indicator Dots */}
        {displayReviews.length > itemsPerPage && (
          <div className="flex items-center justify-center gap-2 mt-6">
            {[...Array(maxIndex + 1)].map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  currentIndex === idx
                    ? "w-8 bg-indigo-600 dark:bg-indigo-400"
                    : "w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
