"use client";

import type { ReactNode } from "react";
import type { MotionStyle } from "framer-motion";
import type { Restaurant } from "@/lib/types";
import type { ClientHeroMedia } from "@/lib/clientHeroMedia";
import { cuisineEmoji } from "@/lib/emoji";
import { RestaurantSummary } from "@/components/RestaurantCard";
import RestaurantHero from "@/components/RestaurantHero";
import { firstReviewHref, useRestaurantProfileVideos } from "@/components/RestaurantVideos";
import CreatorReviews from "@/components/CreatorReviews";
import { websiteUrl } from "@/components/GoThere";
import MaterialIcon from "@/components/MaterialIcon";
import { captureFoodSwipeEvent, restaurantAnalyticsContext } from "@/lib/analytics";
import { directionsUrl } from "@/lib/mapLocations";
import { useVisibleOnce } from "@/lib/useVisibleOnce";

/** The cover and its vertically scrollable profile belong to one swipe target. */
export default function RestaurantProfileView({
  restaurant: r, heroStyle, heroMedia, shareButton, onReviews,
}: {
  restaurant: Restaurant;
  heroStyle?: MotionStyle;
  heroMedia: ClientHeroMedia | null;
  shareButton: ReactNode;
  onReviews: () => void;
}) {
  const profileVideos = useRestaurantProfileVideos({ restaurantId: r.id, seedVideos: r.videos });
  const reviewCount = profileVideos.videos.length;
  const reviewHref = firstReviewHref(profileVideos.videos.map((item) => item.video));
  const website = websiteUrl(r.websiteDomain);
  const tags = Array.from(new Set([...r.cuisineTags, ...r.vibeTags, ...r.dietaryTags, ...r.bestFor]));
  const analyticsContext = restaurantAnalyticsContext(r, "feed");
  const profileEngagedRef = useVisibleOnce<HTMLElement>(() => {
    captureFoodSwipeEvent("profile_engaged", analyticsContext);
  });
  const whyLikeRef = useVisibleOnce<HTMLElement>(() => {
    captureFoodSwipeEvent("profile_depth_reached", { ...analyticsContext, milestone: "why_like" });
  });
  const whatToOrderRef = useVisibleOnce<HTMLElement>(() => {
    captureFoodSwipeEvent("profile_depth_reached", { ...analyticsContext, milestone: "what_to_order" });
  });
  const goThereRef = useVisibleOnce<HTMLElement>(() => {
    captureFoodSwipeEvent("profile_depth_reached", { ...analyticsContext, milestone: "go_there" });
  });

  return (
    <>
      <section aria-label={`${r.name} hero`} className="swipe-hero-section">
        <RestaurantHero
          restaurantId={r.id}
          fallbackVideo={r.videos[0]}
          posterEmoji={cuisineEmoji(r.cuisineTags)}
          name={r.name}
          neighborhood={r.neighborhood}
          distanceMiles={r.distanceMiles}
          priceLevel={r.priceLevel}
          market={r.market}
          heroStyle={heroStyle}
          variant="feed"
          heroMedia={heroMedia}
          feedActions={
            <>
              {shareButton}
              {reviewCount > 0 && (
                <button type="button" className="swipe-reviews-link" onClick={onReviews}
                  onPointerDown={(event) => event.stopPropagation()} aria-controls="swipe-reviews">
                  <MaterialIcon name="play_circle" filled />
                  {reviewCount} creator {reviewCount === 1 ? "review" : "reviews"}
                </button>
              )}
            </>
          }
        />
        <RestaurantSummary restaurant={r} />
      </section>

      <div className="swipe-profile-body">
        <header ref={profileEngagedRef}>
          <h2 id="swipe-profile-title" tabIndex={-1} className="editorial-page-title">{r.name}</h2>
          {tags.length > 0 && <p className="swipe-tags">{tags.join(" · ")}</p>}
        </header>
        <div className="swipe-details">
          {reviewCount > 0 && (
            <section id="swipe-reviews" aria-labelledby="swipe-reviews-title">
              <h3 id="swipe-reviews-title" tabIndex={-1} className="editorial-section-title">Creator reviews</h3>
              <CreatorReviews items={profileVideos.videos} analytics={analyticsContext} tone="dark" />
            </section>
          )}
          <div className="swipe-guide">
            {r.reasonText.trim() && (
              <section ref={whyLikeRef}>
                <h3 className="editorial-section-title">Why you’ll like it</h3>
                <p>{r.reasonText}</p>
              </section>
            )}
            {r.dishHighlights.length > 0 && (
              <section ref={whatToOrderRef}>
                <h3 className="editorial-section-title">What to order</h3>
                <ul>{r.dishHighlights.map((dish) => <li key={dish}>{dish}</li>)}</ul>
              </section>
            )}
            {r.bestFor.length > 0 && (
              <section>
                <h3 className="editorial-section-title">Best for</h3>
                <p>{r.bestFor.join(" · ")}</p>
              </section>
            )}
            <section ref={goThereRef}>
              <h3 className="editorial-section-title">Visit</h3>
              {r.address && <p>{r.address}</p>}
              <div className="profile-links" onPointerDown={(event) => event.stopPropagation()}>
                <a href={directionsUrl({ name: r.name, address: r.address || null })} className="profile-text-action"
                  target="_blank" rel="noopener noreferrer"
                  onClick={() => captureFoodSwipeEvent("directions_clicked", analyticsContext)}>
                  Directions <MaterialIcon name="arrow_outward" />
                </a>
                {website && (
                  <a href={website} className="profile-text-action" target="_blank" rel="noopener noreferrer"
                    onClick={() => captureFoodSwipeEvent("website_clicked", analyticsContext)}>
                    Website <MaterialIcon name="arrow_outward" />
                  </a>
                )}
                {reviewHref && (
                  <a href={reviewHref} className="profile-text-action" target="_blank" rel="noopener noreferrer"
                    onClick={() => captureFoodSwipeEvent("reviews_clicked", analyticsContext)}>
                    Original review <MaterialIcon name="arrow_outward" />
                  </a>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
