"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { getMarketDisplayName, type Market } from "@/lib/markets";
import { useDiscoveryCatalogue } from "@/lib/useDiscoveryCatalogue";
import { rankRestaurants } from "@/lib/recommendations";
import { usePreferences, useFavorites, useDiscoveryHistory } from "@/lib/storage";
import { describeStorageFailure, type StorageNotice } from "@/lib/storageErrors";
import SwipeDeck from "@/components/SwipeDeck";
import {
  captureFoodSwipeEvent,
  restaurantAnalyticsContext,
} from "@/lib/analytics";

/**
 * Rank the catalogue once per preference change. Wait for discovery history
 * before mounting the deck so returning users never see previously swiped cards.
 */
export default function FeedClient({ market }: { market: Market | null }) {
  const { preferences } = usePreferences();
  const { favorites } = useFavorites();
  const {
    status: storageStatus, error: storageError, seenIds, recordSwipe, restart, retry: retryStorage,
  } = useDiscoveryHistory(market);
  const { catalogue, retry } = useDiscoveryCatalogue(market);
  const [deckCycle, setDeckCycle] = useState(0);
  const [actionError, setActionError] = useState<StorageNotice | null>(null);
  const entryTrackedRef = useRef(false);

  const deck = useMemo(
    () => catalogue.status === "ready" ? rankRestaurants(catalogue.restaurants, preferences) : [],
    [catalogue, preferences],
  );

  const captureFeedStarted = useCallback(
    (startReason: "entry" | "restart") => {
      captureFoodSwipeEvent("foodswipe_feed_started", {
        market: market ?? "unknown",
        restaurantCount: deck.length,
        startReason,
      });
    },
    [deck, market],
  );

  useEffect(() => {
    if (storageStatus !== "ready" || catalogue.status !== "ready" || entryTrackedRef.current) return;
    entryTrackedRef.current = true;
    captureFeedStarted("entry");
  }, [captureFeedStarted, catalogue.status, storageStatus]);

  const handleSwipe = useCallback(
    async (restaurantId: string, direction: "left" | "right") => {
      const feedIndex = deck.findIndex((item) => item.restaurant.id === restaurantId);
      const scored = feedIndex >= 0 ? deck[feedIndex] : undefined;

      if (!scored) return false;

      let addedFavorite;
      try {
        addedFavorite = await recordSwipe(restaurantId, direction);
      } catch (error) {
        setActionError(describeStorageFailure(error, direction === "right" ? "save" : "skip", scored.restaurant.name));
        return false;
      }

      const context = restaurantAnalyticsContext(
        scored.restaurant,
        "feed",
        feedIndex + 1,
      );
      captureFoodSwipeEvent("restaurant_swiped", { ...context, direction });
      if (addedFavorite) {
        captureFoodSwipeEvent("restaurant_saved", {
          ...context,
          saveSource: "swipe",
        });
      }
      return true;
    },
    [deck, recordSwipe],
  );

  const handleReset = useCallback(async () => {
    try {
      await restart();
      setDeckCycle((cycle) => cycle + 1);
      captureFeedStarted("restart");
    } catch (error) {
      setActionError(describeStorageFailure(error, "restart"));
    }
  }, [captureFeedStarted, restart]);

  const handleStorageRetry = async () => {
    await retryStorage();
    setActionError(null);
  };

  const storageNotice = actionError ?? (storageStatus === "error"
    ? describeStorageFailure(storageError ?? { reason: "read-failed", operation: "read" }, "load")
    : null);

  return (
    <div className="swipe-screen">
      {!market || catalogue.status === "error" || (catalogue.status === "ready" && deck.length === 0) ? (
        <div className="swipe-state">
          <p role="status" className="editorial-section-title">
            {!market ? "Choose a discovery market in Tune." : catalogue.status === "error"
              ? `Restaurants couldn’t load for ${getMarketDisplayName(market)}.`
              : `No curated restaurants in ${getMarketDisplayName(market)} yet.`}
          </p>
          {market && catalogue.status === "error" && (
            <button type="button" onClick={retry} className="editorial-action">
              Retry
            </button>
          )}
          {!market && <Link className="editorial-action" href="/">Open Tune</Link>}
        </div>
      ) : storageNotice ? (
        <div className="swipe-state">
          <p role="alert" className="editorial-section-title">
            {storageNotice.message}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {storageNotice.retry && (
              <button type="button" onClick={() => void handleStorageRetry()} className="editorial-action">
                Retry
              </button>
            )}
            {storageNotice.reload && (
              <button type="button" onClick={() => window.location.reload()} className="editorial-action">
                Reload
              </button>
            )}
          </div>
        </div>
      ) : storageStatus === "ready" && catalogue.status === "ready" ? (
        <SwipeDeck
          deck={deck}
          deckCycle={deckCycle}
          swipedIds={seenIds}
          onSwipe={handleSwipe}
          savedCount={favorites.length}
          onReset={handleReset}
        />
      ) : (
        <div role="status" className="swipe-loading">
          <span className="sr-only">Loading restaurants for {getMarketDisplayName(market)}…</span>
        </div>
      )}
    </div>
  );
}
