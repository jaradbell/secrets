/**
 * 9H's art. Each building is a photoreal scale model, lit like
 * daylight, on a round base, seen front on from slightly above
 * (public/home-hotel). They are made to look nothing alike: the house
 * is a low, wide modern home in black and white on a green lawn, with
 * a car in the carport; the hotel is a tall white block with red
 * awnings.
 *
 *   <name>.webp       the resting hero, cut off its black backdrop
 *   <name>-turn.webp  a sprite sheet of the model turning on the spot,
 *                     from the same camera: poses from a turntable clip
 *                     that starts on the resting hero
 *
 * Both are built by scripts/_tmp-9h-art-build.mjs. The numbers below
 * describe what it wrote; change them together.
 */
import { useEffect, useState } from 'react'

/** The turn runs in steps, 0 (the resting hero) to 72 (the far end:
    the house has turned its back, the hotel is side on). Steps are
    even along the turn. The sheet keeps every step through the first
    16 (the slow end, where jumps would show), then every other one. */
const DENSE = 16
export const TURN_LAST = 72
const CELLS = 45
const COLS = 9

/** A position in the turn (steps, fractional) → the two sheet cells
    either side of it, and how far between them it sits. */
export function turnCells(v: number): [number, number, number] {
  if (v < DENSE) {
    const i = Math.floor(v)
    return [i, i + 1, v - i]
  }
  const k = Math.min((v - DENSE) / 2, CELLS - 1 - DENSE - 0.001)
  const i = DENSE + Math.floor(k)
  return [i, i + 1, k - Math.floor(k)]
}

export type BuildingSpec = {
  name: 'house' | 'hotel'
  /** One sheet cell, sheet px. */
  cell: [number, number]
  /** The model's box on screen, CSS px. */
  size: [number, number]
  /** The underside of the round base, in that box: the ellipse the
      model stands on, and the hole it passes through. */
  base: { cx: number; cy: number; rx: number; ry: number }
  /** The top of the model at rest, in that box. */
  top: number
}

/** Clip px (960) → CSS px, per building. The house is low and wide on
    a broad lawn; the hotel is tall on a narrower base. */
const HOUSE_K = 0.29
const HOTEL_K = 0.29

export const HOUSE: BuildingSpec = {
  name: 'house',
  cell: [421, 186],
  // Crop 936×414 at (24, 320); base ellipse center (480, 665), 444×59.
  size: [936 * HOUSE_K, 414 * HOUSE_K],
  base: { cx: 456 * HOUSE_K, cy: 345 * HOUSE_K, rx: 444 * HOUSE_K, ry: 59 * HOUSE_K },
  top: 18 * HOUSE_K,
}

export const HOTEL: BuildingSpec = {
  name: 'hotel',
  cell: [333, 398],
  // Crop 740×884 at (112, 30); base ellipse center (482, 842), 353×57.
  size: [740 * HOTEL_K, 884 * HOTEL_K],
  base: { cx: 370 * HOTEL_K, cy: 812 * HOTEL_K, rx: 353 * HOTEL_K, ry: 57 * HOTEL_K },
  top: 32 * HOTEL_K,
}

/** Where a sheet cell sits in its sheet, sheet px. */
export function cellRect(spec: BuildingSpec, index: number): [number, number, number, number] {
  const [w, h] = spec.cell
  return [(index % COLS) * w, Math.floor(index / COLS) * h, w, h]
}

export type BuildingArt = { rest: ImageBitmap; turn: ImageBitmap }
export type HomeHotelArt = { house: BuildingArt; hotel: BuildingArt }

async function bitmap(src: string) {
  const res = await fetch(src)
  if (!res.ok) throw new Error(`9H art missing: ${src}`)
  return createImageBitmap(await res.blob())
}

let art: Promise<HomeHotelArt> | null = null

/** Everything decoded up front, so no frame hitches mid-run. */
export function loadHomeHotelArt(): Promise<HomeHotelArt> {
  art ??= (async () => {
    const [houseRest, houseTurn, hotelRest, hotelTurn] = await Promise.all(
      ['house', 'house-turn', 'hotel', 'hotel-turn'].map((n) => bitmap(`/home-hotel/${n}.webp`)),
    )
    return {
      house: { rest: houseRest, turn: houseTurn },
      hotel: { rest: hotelRest, turn: hotelTurn },
    }
  })()
  art.catch(() => {
    art = null
  })
  return art
}

/** The art, or null while it loads. */
export function useHomeHotelArt(): HomeHotelArt | null {
  const [ready, setReady] = useState<HomeHotelArt | null>(null)
  useEffect(() => {
    let live = true
    loadHomeHotelArt().then(
      (a) => live && setReady(a),
      (e) => console.error(e),
    )
    return () => {
      live = false
    }
  }, [])
  return ready
}
