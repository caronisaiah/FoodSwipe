import type { Restaurant, ScoredRestaurant } from "@/lib/types";
import type { ClientHeroMedia } from "@/lib/clientHeroMedia";
import { priceLabel } from "@/lib/options";
import { getMarketShortName } from "@/lib/markets";
import HeroMedia from "@/components/HeroMedia";
import MaterialIcon from "@/components/MaterialIcon";

/** The same identity follows a restaurant from the inert preview to the active card. */
export function RestaurantSummary({ restaurant: r, preview = false }: {
  restaurant: Restaurant;
  preview?: boolean;
}) {
  const Title = preview ? "h2" : "h1";
  const area = r.neighborhood.trim() || r.address?.split(",")[0];
  const cuisine = r.cuisineTags[0];
  const dish = r.dishHighlights[0];

  return (
    <header className="swipe-summary">
      <p className="swipe-facts">
        {cuisine && <><span>{cuisine}</span><span aria-hidden>·</span></>}
        <span>{priceLabel(r.priceLevel)}</span>
      </p>
      <Title className="swipe-hero-title" tabIndex={-1}>{r.name}</Title>
      <p className="swipe-location">
        <MaterialIcon name="location_on" />
        {area && <><span>{area}</span><span aria-hidden>·</span></>}
        <span>{r.distanceMiles.toFixed(1)} mi from {getMarketShortName(r.market)} center</span>
      </p>
      {r.reasonText.trim() && <p className="swipe-intro">{r.reasonText}</p>}
      {dish && (
        <p className="swipe-dish">
          <MaterialIcon name="restaurant" />
          <span><span className="sr-only">Suggested dish: </span>{dish}</span>
        </p>
      )}
    </header>
  );
}

/** No Google photo until its credit is interactive, and no video fetch behind the card. */
export default function RestaurantCard({
  scored,
  heroMedia,
}: {
  scored: ScoredRestaurant;
  heroMedia?: ClientHeroMedia | null;
}) {
  const r = scored.restaurant;
  return (
    <article className="swipe-peek">
      <div className="swipe-hero-section">
        <div className="swipe-peek-photo">
          <HeroMedia key={r.id} name={r.name} logoSrc={heroMedia?.restaurantId === r.id ? heroMedia.logoUrl : null} />
        </div>
        <RestaurantSummary restaurant={r} preview />
      </div>
    </article>
  );
}
