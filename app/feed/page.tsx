import type { Viewport } from "next";
import Link from "next/link";
import EditorialHeader from "@/components/editorial/EditorialHeader";
import FeedClient from "@/components/FeedClient";
import MaterialIcon from "@/components/MaterialIcon";
import { getDiscoveryMarket } from "@/lib/discoveryMarket";
import { getMarketDisplayName, getMarketShortName } from "@/lib/markets";

export const metadata = { title: "Discover restaurants · FoodSwipe" };
export const viewport: Viewport = { themeColor: "#f8f1e5", viewportFit: "cover" };

export default async function FeedPage() {
  const { market } = await getDiscoveryMarket();

  return (
    <div className="editorial-canvas swipe-page">
      <EditorialHeader
        skipTo="swipe-feed"
        skipLabel="Skip to restaurants"
        trailing={
          <div className="swipe-market">
            {market && <>
              <span className="swipe-city">{getMarketDisplayName(market)}</span>
              <span className="swipe-city-short">{getMarketShortName(market)}</span>
            </>}
            <Link href="/map" prefetch={false} aria-label="Discover restaurants on the map">
              <MaterialIcon name="map" /> Map
            </Link>
          </div>
        }
      />
      <main id="swipe-feed" tabIndex={-1}>
        <FeedClient key={market} market={market} />
      </main>
    </div>
  );
}
