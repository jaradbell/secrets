import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AltitudeHome } from '../components/home/AltitudeHome'
import { ChatFeedbackEcho } from '../components/chatfeedback/ChatFeedbackEcho'
import { ChatFeedbackStage } from '../components/chatfeedback/ChatFeedbackStage'
import { ChatSuggestionStage } from '../components/chatfeedback/ChatSuggestionStage'
import { MobileAppShell } from '../components/shell/MobileAppShell'
import { RECEIPT_DOCK_SUGGESTIONS } from '../components/receipt/dockSuggestions'
import { ReservationReceipt as ReceiptReservationReceipt } from '../components/receipt/ReservationReceipt'
import { TransactionView as ReceiptTransactionView } from '../components/receipt/TransactionView'
import { ReceiptGallery } from '../components/transaction/ReceiptGallery'
import { ReceiptGalleryConversation } from '../components/transaction/ReceiptGalleryConversation'
import { ReceiptGalleryExpressive } from '../components/transaction/ReceiptGalleryExpressive'
import { ReceiptGalleryTicket } from '../components/transaction/ReceiptGalleryTicket'
import { ReceiptGalleryWallet } from '../components/transaction/ReceiptGalleryWallet'
import { FlightBookingReceipt } from '../components/transaction/FlightBookingReceipt'
import { PlaceBookingReceipt } from '../components/transaction/PlaceBookingReceipt'
import { FlightBookingView } from '../components/transaction/FlightBookingView'
import { FlightsView } from '../components/transaction/FlightsView'
import { GameTicketReceipt } from '../components/transaction/GameTicketReceipt'
import { StayBookingReceipt } from '../components/transaction/StayBookingReceipt'
import { CelebrationReplay } from '../components/transaction/CelebrationReplay'
import { RestaurantCelebrationLab } from '../components/transaction/RestaurantCelebrationLab'
import { StayKeycard } from '../components/transaction/StayKeycard'
import { MatchStyleProvider } from '../components/transaction/MatchRing'
import { ReservationProvider } from '../components/transaction/reservationFlow'
import { SportsView } from '../components/transaction/SportsView'
import { StaysView } from '../components/transaction/StaysView'
import { TransactionView } from '../components/transaction/TransactionView'
import { AtomSplash } from '../components/voice/AtomSplash'
import { AtomCharacterSplash } from '../components/atom/AtomCharacterSplash'
import { AtomGooSplash } from '../components/atom/AtomGooSplash'
import { AtomHero } from '../components/atom/AtomHero'
import { AtomLogoReveal } from '../components/atom/AtomLogoReveal'
import { AtomPlayground } from '../components/atom/AtomPlayground'
import { AtomCharacterPicker } from '../components/atom/atomCharacters'
import { AtomBotMaker } from '../components/atom/AtomBotMaker'
import { EmptyState } from '../components/voice/EmptyState'
import { GooLoader } from '../components/voice/GooLoader'
import { GooLoaderGooey } from '../components/voice/GooLoaderGooey'
import { GooLoaderRelay } from '../components/voice/GooLoaderRelay'
import { HomeStates } from '../components/voice/HomeStates'
import { ProjectGrid5B } from '../components/home/ProjectGrid5B'
import { ProjectGridHome } from '../components/home/ProjectGridHome'
import { SecretsDemoHome } from '../components/demo/SecretsDemoHome'
import { SecretsDemoMenuHome } from '../components/demo/SecretsDemoMenuHome'
import { MoodboardHome } from '../components/projects/MoodboardHome'
import { VoiceControl } from '../components/voice/VoiceControl'
import { StudioApp } from '../studio/StudioApp'

/**
 * Prototype registry. Each entry renders the full screen content inside the
 * device frame — shared components (shell, background, voice control) stay
 * common, and each prototype fills the slots it cares about.
 */
const PROTOTYPES: {
  id: string
  /** Outline marker in the switcher ("1", "2A", …). */
  tag: string
  label: string
  ambient: 'full' | 'composer'
  render: () => ReactNode
}[] = [
  {
    // 1:1 fork of 5A's Moodboard (components copied to src/components/demo/)
    // — the working surface for the Secrets demo, kept apart so it can
    // drift from 5A freely.
    id: 'secrets-demo',
    tag: 'xx',
    label: 'Secrets Demo',
    ambient: 'composer',
    render: () => <SecretsDemoHome />,
  },
  {
    // xx duplicated with 5E's header: the segmented Home/Board pill gives
    // way to bare corner glyphs — the drawer handle top-left, and the
    // four dots into the Board top-right (the X back out).
    id: 'secrets-demo-menu',
    tag: 'xy',
    label: 'Secrets Demo (5E Menu)',
    ambient: 'composer',
    render: () => <SecretsDemoMenuHome />,
  },
  {
    id: 'empty-state',
    tag: '1A',
    label: 'Empty State',
    ambient: 'full',
    render: () => <VoiceControl idleContent={<EmptyState />} />,
  },
  {
    // The home once the user has history — upcoming receipts, active
    // projects, and connect-apps stacked on a vertical axis behind the
    // trip file's notch rail.
    id: 'home-states',
    tag: '1B',
    label: 'Returning User',
    ambient: 'full',
    render: () => <VoiceControl idleContent={<HomeStates />} />,
  },
  {
    // The altitude model end to end: 1B's home with its Files state wired
    // as doorways — a project's trip file pulls up in place, a thread row
    // drops into the 2D booking conversation. AltitudeHome overrides the
    // shell's ambient per altitude via the ambientBus.
    id: 'file-room',
    tag: '1C',
    label: 'Files',
    ambient: 'composer',
    render: () => <AltitudeHome />,
  },
  // Transaction directions — one codebase, four presentations of the
  // follow-up/confirmation moment (the flow state machine is shared).
  {
    id: 'transaction-2a',
    tag: '2A',
    label: 'Composer Transform',
    ambient: 'composer',
    render: () => (
      <ReservationProvider>
        <VoiceControl
          followUp="pill"
          receipt={null}
          idleContent={<TransactionView variant="2a" />}
        />
      </ReservationProvider>
    ),
  },
  {
    id: 'transaction-2c',
    tag: '2C',
    label: 'Return to Conversation',
    ambient: 'composer',
    render: () => (
      // requireConfirm: even a full-context ask lands on the draft object —
      // the summary card carries the explicit go. Carries 7E's match
      // language: rank circles + percentages instead of bare 0–100 scores.
      <MatchStyleProvider style="number-chip">
        <ReservationProvider requireConfirm>
          {/* Default receipt: booking blooms into the full-screen
              confirmation, and Done lands back on the thread where the
              resolved turn holds the final ticket. */}
          <VoiceControl
            followUp="none"
            idleContent={<TransactionView variant="2c" />}
            // The voice-edit demo: once the draft is complete, each hold on
            // the orb speaks the next line — an edit first, then the line
            // carrying the booking verb commits the reservation.
            simulatedFollowUps={['Make it 8:00 PM instead', 'Party of 4 \u2014 book it']}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    id: 'transaction-2d',
    tag: '2D',
    label: 'Checkout',
    ambient: 'composer',
    render: () => (
      <ReservationProvider>
        <VoiceControl
          followUp="none"
          receipt={null}
          idleContent={<TransactionView variant="2d" />}
        />
      </ReservationProvider>
    ),
  },
  {
    // 2C's return-to-conversation grammar pointed at flights (8A's ticket
    // objects), end to end through payment: tap a ticket, the draft appends
    // in-thread, its payment face collects the money (Apple Pay / Link /
    // card form), and the confirmation blooms out and lands back on the
    // thread as a kept ticket.
    id: 'transaction-2e',
    tag: '2E',
    label: 'Flight Booking',
    ambient: 'composer',
    render: () => (
      <ReservationProvider>
        <VoiceControl
          followUp="none"
          receipt={FlightBookingReceipt}
          idleContent={<FlightBookingView />}
        />
      </ReservationProvider>
    ),
  },
  {
    // 2E with the wallet's default payment method and nothing missing —
    // so no speed bump at all: "Book & pay" in the details view charges
    // the default (Apple Pay seeded; a default saved through 2E's switch
    // carries over) and blooms straight into the receipt. The draft stage
    // never appears — it has no question left to ask.
    id: 'transaction-2f',
    tag: '2F',
    label: 'Default Payment',
    ambient: 'composer',
    render: () => (
      <ReservationProvider>
        <VoiceControl
          followUp="none"
          receipt={FlightBookingReceipt}
          idleContent={<FlightBookingView variant="2f" />}
        />
      </ReservationProvider>
    ),
  },
  {
    // The draft card earns its stop: the ask arrives missing a required
    // fact (passenger count), so the flow lands on the draft with the gap
    // flagged — amber "Select passengers" row, the CTA asking for it.
    // Once answered, the wallet's default payment books in one tap; the
    // default itself reads below the CTA with a "Change" stop.
    id: 'transaction-2h',
    tag: '2H',
    label: 'Missing Detail',
    ambient: 'composer',
    render: () => (
      <ReservationProvider>
        <VoiceControl
          followUp="none"
          receipt={FlightBookingReceipt}
          idleContent={<FlightBookingView variant="2h" />}
        />
      </ReservationProvider>
    ),
  },
  {
    // The stay-booking payment moment as a physical 3D scene, after
    // Airbnb's card-into-terminal payment animation (60fps shot
    // airbnb-3d-card-payment-animation) translated to the hotel domain:
    // the terminal is a door-lock keycard reader, and the green light is
    // both "paid" and "you're in". Plays on mount; Done replays.
    id: 'transaction-2i',
    tag: '2I',
    label: 'Stay Keycard',
    ambient: 'composer',
    render: () => <StayKeycard />,
  },
  {
    // 1:1 fork of Transaction (components copied to src/components/receipt/)
    // — a sandbox to build on without touching the transaction prototype.
    id: 'receipt',
    tag: '3',
    label: 'Receipt',
    ambient: 'composer',
    render: () => (
      <ReservationProvider>
        <VoiceControl
          receipt={ReceiptReservationReceipt}
          idleContent={<ReceiptTransactionView />}
          hideHintWhenFocused
          suggestions={RECEIPT_DOCK_SUGGESTIONS}
        />
      </ReservationProvider>
    ),
  },
  // Receipt object directions — the in-thread receipt card generalized
  // across domains (dining / ride / hotel / tickets), two treatments.
  {
    id: 'receipt-objects',
    tag: '4A',
    label: 'Object Class',
    ambient: 'composer',
    render: () => <ReceiptGallery />,
  },
  {
    id: 'receipt-objects-4b',
    tag: '4B',
    label: 'Expressive',
    ambient: 'composer',
    render: () => <ReceiptGalleryExpressive />,
  },
  {
    id: 'receipt-objects-4c',
    tag: '4C',
    label: 'In Conversation',
    ambient: 'composer',
    render: () => <ReceiptGalleryConversation />,
  },
  {
    id: 'receipt-objects-4d',
    tag: '4D',
    label: 'Wallet',
    ambient: 'composer',
    render: () => <ReceiptGalleryWallet />,
  },
  {
    id: 'receipt-objects-4e',
    tag: '4E',
    label: 'Ticket',
    ambient: 'composer',
    render: () => <ReceiptGalleryTicket />,
  },
  {
    // 4E's tickets at wallet scale — the Secrets demo with its wallet
    // swapped for the shelf: one bundle per project or thread, a lens row
    // that flattens them into a peek stack, and the trip-file fan behind
    // each bundle. Opens on the wallet; the dock's X drops to the home,
    // and the drawer's Wallet / Receipts row brings it back.
    id: 'receipt-objects-4f',
    tag: '4F',
    label: 'Wallet Shelf',
    ambient: 'composer',
    render: () => <SecretsDemoHome wallet="shelf" />,
  },
  {
    // Projects as a moodboard — each active project is a collage cluster
    // (photos, title bubble, provider stickers) anchored by a sticky note
    // that keeps the tasks legible: open-count badge, top 2–3 inline,
    // "+N more" for the long tail. Artifacts drag and snap home. A
    // segmented control up top switches between the Assistant home and
    // the board — the board unpins and drops off on the way out.
    id: 'projects-moodboard',
    tag: '5A',
    label: 'Moodboard',
    // Both faces sit on white canvas with the mesh pooled at the base,
    // behind the dock — the collage and the ticket stack carry the color.
    ambient: 'composer',
    // MoodboardHome hosts its own VoiceControl — the board's tool notch
    // summons search into the dock's hint slot.
    render: () => <MoodboardHome />,
  },
  {
    // 1:1 fork of 5C (Todo · Do · Decide) — copied to ProjectGrid5B.tsx
    // so this slot can drift from 5C. Same three rooms under one pill,
    // same ask-anything draft, same pill-to-chip morph.
    id: 'project-grid-5b',
    tag: '5B',
    label: 'Todo · Do · Decide',
    ambient: 'composer',
    render: () => <ProjectGrid5B chrome="trio" draftVariant="ask" />,
  },
  {
    // Three rooms under one segmented pill — Todo (the board), Do (the
    // Assistant conversation, seated center as the implicit home) and
    // Decide (where open calls gather). Starting a conversation doesn't
    // page away: the pill itself morphs into the context chip carrying
    // the new conversation's name, and the floor develops in place. The
    // draft empty state keeps 5C's ask-anything grammar.
    id: 'project-grid-ask',
    tag: '5C',
    label: 'Todo · Do · Decide',
    ambient: 'composer',
    render: () => <ProjectGridHome chrome="trio" draftVariant="ask" />,
  },
  {
    // A two-place root (Assistant + Projects) where navigation lives
    // behind a drawer: the Assistant is home, and a bare handle in the top-left
    // slides out the menu — Projects, Conversations, and Archive open the
    // board to a shelf; New project is the same door as the grid's dashed
    // tile. The mesh stays poured at the base of the frame throughout —
    // no full-mesh flood at any altitude.
    id: 'project-grid-menu',
    tag: '5E',
    label: 'Menu',
    ambient: 'composer',
    render: () => <ProjectGridHome chrome="menu" />,
  },
  {
    // LogoGoo's liquid grammar as a loading indicator — bare ink blobs
    // budding in all directions on a fast beat. The loader is born on
    // mount; tap the stage to play its death and rebirth (the full arc it
    // runs as the pause between screens — see 1C's Files → thread jump).
    id: 'goo-loader',
    tag: '6A',
    label: 'Loader',
    ambient: 'composer',
    render: () => <LoaderArcDemo />,
  },
  {
    // The storyboard variant: a peanut rotates to aim at its partner, the
    // middle lobe hands off across the gap, the new pair rotates in turn,
    // and the lobe glides home. Same ink, same goo.
    id: 'goo-loader-relay',
    tag: '6B',
    label: 'Relay',
    ambient: 'composer',
    render: () => (
      <div className="relative flex h-full flex-1 items-center justify-center">
        <GooLoaderRelay size={110} />
      </div>
    ),
  },
  {
    // Faithful take on Alexis Doreau's "Loader Gooey effect" (dribbble
    // shot 2150230) in our ink: half-turn spins over the top, the lobe
    // hops its old host on the way out, jelly squash-and-stretch all over.
    id: 'goo-loader-gooey',
    tag: '6C',
    label: 'Gooey',
    ambient: 'composer',
    render: () => (
      <div className="relative flex h-full flex-1 items-center justify-center">
        <GooLoaderGooey size={110} />
      </div>
    ),
  },
  {
    // Launch splash after GetYourGuide's logo splash (60fps shot
    // getyourguide-logo-splash-animation), in our ink: the crisp atom
    // mark on black births, melts, buds into the ATOM wordmark, gathers
    // into the 6A loader beat, dies to a dot, and the dot opens as a
    // circular window onto the Secrets demo home.
    id: 'atom-splash',
    tag: '6D',
    label: 'Splash',
    ambient: 'composer',
    render: () => <AtomSplashDemo />,
  },
  // Match score explorations — the 2D checkout flow duplicated three ways.
  // The flow, data, and components are shared; MatchStyleProvider swaps how
  // the assistant's match number reads on the map POIs, the compare list,
  // and the details view's ring.
  {
    // The score language as it ships in 2D: 0–100 chips and the white ring.
    id: 'match-scores-7a',
    tag: '7A',
    label: 'Current',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="score">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={null}
            idleContent={<TransactionView variant="2d" />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    // Standing instead of score: POIs and rows carry 1, 2, 3… and the
    // details ring's label picks up the rank ("#1 Match Score").
    id: 'match-scores-7b',
    tag: '7B',
    label: 'Rankings',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="rank">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={null}
            idleContent={<TransactionView variant="2d" />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    // Builds on 7B: circles take a solid hue sampled off the score
    // spectrum — blue → teal → green as the match climbs (weak matches go
    // colorless) — and the details ring strokes the full spectrum along
    // its arc.
    id: 'match-scores-7c',
    tag: '7C',
    label: 'Spectrum',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="gradient">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={null}
            idleContent={<TransactionView variant="2d" />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    // The standing rides the row's photo as a corner badge (the
    // roommate-list motif) — the right rail stands down; map pins keep
    // the 7B rank circles.
    id: 'match-scores-7d',
    tag: '7D',
    label: 'Photo Rank',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="photo-rank">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={null}
            idleContent={<TransactionView variant="2d" />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    // A bare rank numeral with the match percentage chipped beneath it in
    // the list; map POIs go simple white pills carrying both numbers.
    id: 'match-scores-7e',
    tag: '7E',
    label: 'Number + %',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="number-chip">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={null}
            idleContent={<TransactionView variant="2d" />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    // 7D's photo badge paired with a compact progress meter on the right:
    // the rank rides the thumbnail while an ink ring carries the
    // percentage. Map pins keep the rank circles.
    id: 'match-scores-7f',
    tag: '7F',
    label: 'Photo + Meter',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="photo-ring">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={null}
            idleContent={<TransactionView variant="2d" />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    // Badge and meter fused: the photo's rank circle wears its match arc
    // as an outline (no rail at all), with 7E's white pill POIs on the map.
    id: 'match-scores-7g',
    tag: '7G',
    label: 'Meter Badge',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="photo-meter">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={null}
            idleContent={<TransactionView variant="2d" />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    // The combo capsule (rank dot + "% match") flies as a flag above each
    // row — the flight-results grammar ("Best", "Cheapest") — with 7E's
    // white pill POIs on the map.
    id: 'match-scores-7h',
    tag: '7H',
    label: 'Flag Chip',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="chip-above">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={null}
            idleContent={<TransactionView variant="2d" />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    // 7E's compact column (rank circle + quiet percentage) leads the row
    // from the LEFT of the photo — the standing reads before the identity,
    // like a numbered leaderboard — with 7E's white pill POIs on the map.
    id: 'match-scores-7i',
    tag: '7I',
    label: 'Rank Left',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="rank-left">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={null}
            idleContent={<TransactionView variant="2d" />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    // 7H's capsule tucked BELOW the row's content — the deal-tag grammar
    // (grocery apps' "$25 off" chips under each store): the result reads
    // first, the standing captions it. 7E's white pill POIs on the map.
    id: 'match-scores-7j',
    tag: '7J',
    label: 'Tag Below',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="chip-below">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={null}
            idleContent={<TransactionView variant="2d" />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  // List result variants — the suggested-object moment (stacked result in
  // conversation) and its full results surface, per domain.
  {
    // Flights: the Figma ticket (node 2331:82360) as the object class —
    // airline chips source the deck, View More morphs the full list open.
    id: 'list-results-8a',
    tag: '8A',
    label: 'Flights',
    ambient: 'composer',
    render: () => (
      <ReservationProvider>
        <VoiceControl followUp="none" receipt={null} idleContent={<FlightsView />} />
      </ReservationProvider>
    ),
  },
  {
    // Places: the current restaurant treatment for the same two surfaces —
    // the thread's frosted card stack and the Compare map + list sheet.
    // Booking runs 2F's flow shape (no payment — reservations are free):
    // the ask carried full context, so the details view's "Get reservation"
    // completes the booking in one tap and blooms straight into the
    // full-screen receipt — no checkout speed bump. The celebration is
    // branded by the provider that sourced the place (the brand ball morph).
    id: 'list-results-8b',
    tag: '8B',
    label: 'Places',
    ambient: 'composer',
    render: () => (
      <MatchStyleProvider style="score">
        <ReservationProvider>
          <VoiceControl
            followUp="none"
            receipt={PlaceBookingReceipt}
            idleContent={<TransactionView variant="2d" instantBook />}
          />
        </ReservationProvider>
      </MatchStyleProvider>
    ),
  },
  {
    // Sports: one thread, five inquiries — the object changes with the
    // question, and each drills into the detail its intent implies.
    // Schedule → fixture card (2279:78979) → game preview (tickets as a
    // punch-out); tickets → seat-listing deck (Ticketmaster / SeatGeek) →
    // the seat-and-pay sheet, whose purchase blooms the ticket celebration;
    // live game → scoreboard (2377:73529) → game center; final → the same
    // card gone Final → the recap state; rankings → standings rows
    // (2371:73391) dealt as a deck → the team page.
    id: 'list-results-8c',
    tag: '8C',
    label: 'Sports',
    ambient: 'composer',
    render: () => (
      <ReservationProvider>
        <VoiceControl
          followUp="none"
          receipt={GameTicketReceipt}
          idleContent={<SportsView />}
        />
      </ReservationProvider>
    ),
  },
  {
    // Stays: the Figma stay card (node 2377:73083) as the object class —
    // marketplace chips (Airbnb, Vrbo, Expedia) source the deck, View More
    // morphs the full rental / hotel list open. Cards drill into the stay
    // details view; Reserve blooms the front-door celebration.
    id: 'list-results-8d',
    tag: '8D',
    label: 'Stays',
    ambient: 'composer',
    render: () => (
      <ReservationProvider>
        <VoiceControl
          followUp="none"
          receipt={StayBookingReceipt}
          idleContent={<StaysView />}
        />
      </ReservationProvider>
    ),
  },
  // End-of-transaction celebrations, stripped of the booking flow —
  // each direction plays the moment on mount, and Done remounts it.
  {
    id: 'celebrations-9a',
    tag: '9A',
    label: 'Dining',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="dining" />,
  },
  {
    id: 'celebrations-9b',
    tag: '9B',
    label: 'Flight',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="flight" />,
  },
  {
    id: 'celebrations-9c',
    tag: '9C',
    label: 'Places',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="places" />,
  },
  {
    id: 'celebrations-9d',
    tag: '9D',
    label: 'Sports',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="sports" />,
  },
  {
    id: 'celebrations-9f',
    tag: '9F',
    label: 'Keycard',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="keycard" />,
  },
  {
    // The restaurant celebration lab: one home (9H's receipt), nine
    // acts behind a dropdown beside the frame — the shipped Plate Drop
    // and Cork Pop plus seven new directions (service bell, candle,
    // cheers, wax seal, reserved card, match strike, napkin pull), each
    // a simple domain object grounded in the space, with play resolving
    // into the check-badge reveal.
    id: 'celebrations-9g',
    tag: '9G',
    label: 'Restaurant Lab',
    ambient: 'composer',
    render: () => <RestaurantCelebrationLab />,
  },
  {
    // A hotel booking, told as leaving home: a modern house on a round
    // lawn turns and sinks through a hole in the floor, and a hotel
    // turns and rises out of the same hole, seats facing front and a
    // glow blooms behind it. The check draws above the roof, and "Booking
    // confirmed" develops beneath. Both miniatures are photoreal
    // renders seen front on, and the turn is a real turntable. Motion
    // after Airbnb's mode-switching splash.
    id: 'celebrations-9h',
    tag: '9H',
    label: 'Home to Hotel',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="home-hotel" />,
  },
  {
    // 9B with the destination behind the glass: the shade lifts on a
    // photoreal aerial of the city the flight lands in (San Francisco for
    // the demo route), slowly growing in the window — the approach — while
    // the route flies and the check lands as in 9B.
    id: 'celebrations-9i',
    tag: '9I',
    label: 'City Arrival',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="flight-city" />,
  },
  {
    // A booking, packed: a photoreal hard-shell carry-on in the
    // provider's color (Expedia yellow, Hotels.com red…) rolls in from
    // the right on its wheels and stands mid-screen; it comes ajar
    // (real footage of the bag, recolored; its inside never shows),
    // and a trip's worth of stuff streams in over it and drops into
    // the slot; it closes, then draws down onto a coin that rises and
    // flips into the check badge — shockwave, confetti — as "Booking confirmed" and the
    // booking's rows develop beneath. Motion after Whatnot's splash;
    // the provider dropdown sits beside the frame.
    id: 'celebrations-9j',
    tag: '9J',
    label: 'Suitcase',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="suitcase" />,
  },
  {
    // 9J with one continuous ending, and the bag never leaves. The
    // packing is the trip's (a beach week's sandals, a ski trip's
    // goggles, a city break's umbrella) and as much as its length
    // calls for. From the moment the bag comes ajar the camera creeps
    // in; as the bag shuts the creep becomes a rush, in on the shell
    // until the provider's color is the whole screen. The check draws
    // on the color, big; then the color draws in to a disc and seats
    // itself as the badge while the receipt develops around it.
    // Provider, Trip and Nights are in the harness chrome.
    id: 'celebrations-9m',
    tag: '9M',
    label: 'Suitcase · Flood',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="suitcase-flood" />,
  },
  {
    // The Whatnot splash, with the suitcase where the logo is. The
    // screen is the provider's color, flat, and the bag stands in the
    // middle of it in the same color. The trip's things whirl in
    // around it along one spiral (under the bag, up its side, over its
    // top) and drop in. The bag shuts and is the one thing that
    // carries over: it draws in and rises to the top of the receipt as
    // the color lifts off the screen, and stays there with a check on
    // its corner. Provider, Trip and Nights are in the harness chrome.
    id: 'celebrations-9n',
    tag: '9N',
    label: 'Suitcase · Splash',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="suitcase-splash" />,
  },
  {
    // 9N, duplicated, with two changes. The trip's things come at the
    // bag from beyond every edge of the screen at once (top, sides,
    // corners, below), each on its own way round to the slot, timed to
    // land one after another. And there is no badge or drawn tick: the
    // shut bag melts and folds into a check mark made of its own ribbed
    // shell (footage, like the bag) in a bloom of light and a scatter
    // of glints, rising to the top of the receipt as it changes while
    // the color lifts off the screen. Light runs across it at rest.
    id: 'celebrations-9o',
    tag: '9O',
    label: 'Suitcase · Morph',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="suitcase-morph" />,
  },
  {
    // 9I's three beats, for a hotel. Establish context: a hotel room
    // door develops in, shut — room number, keycard reader showing red,
    // light under the door. Delight: the reader goes green, the lever
    // dips, and the door swings in on the room you just booked (the
    // listing's own photo). Confirm: the doorway dims, the check lands,
    // the provider's colors leak from behind the frame, and "Hotel
    // booked" develops beneath. The hotel dropdown sits beside the frame.
    id: 'celebrations-9k',
    tag: '9K',
    label: 'Room Arrival',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="room-arrival" />,
  },
  {
    // 9I's three beats, for a hotel — the hotel morning. Establish
    // context: the whole surface is the room's glass, sheer linen drawn
    // edge to edge, daylight glowing through it and a ghost of the view
    // behind. Delight: a breeze stirs the folds and the sheers part from
    // the top down as you go through them — the gap pure light, the
    // view resolving out of it into the city you're going to (9I's
    // aerials), its name set large over it. Confirm: the day dims, the
    // name lifts to the top, the check lands where it was, and "Hotel
    // booked" develops beneath. Provider and destination dropdowns sit beside the frame.
    id: 'celebrations-9l',
    tag: '9L',
    label: 'Curtains',
    ambient: 'composer',
    render: () => <CelebrationReplay kind="curtains" />,
  },
  // Chat interactions — the agent's working moment isolated: the status chip
  // that rides above the dock ("Understanding your request…" → "Creating a
  // plan…" → "Working on it…") and the reply surface it resolves into.
  // One scripted arc (tap the orb to ask; runs cycle through exchanges),
  // four presentations of the chip → card handoff.
  {
    // The baseline: white frosted chip, dark card fades in on its own —
    // the material jump this group exists to fix.
    id: 'chat-feedback-10a',
    tag: '10A',
    label: 'Frost Swap',
    ambient: 'composer',
    render: () => <ChatFeedbackStage variant="frost" />,
  },
  {
    // The chip wears the card's own ink; the card blooms out of it
    // (scale 0.3 → 1 from a bottom-biased origin) so the pair reads as
    // one object growing.
    id: 'chat-feedback-10b',
    tag: '10B',
    label: 'Dark Bloom',
    ambient: 'composer',
    render: () => <ChatFeedbackStage variant="bloom" />,
  },
  {
    // A true shared element: the ink chip IS the card — it stretches into
    // the reply surface, radius and all.
    id: 'chat-feedback-10c',
    tag: '10C',
    label: 'Chip Morph',
    ambient: 'composer',
    render: () => <ChatFeedbackStage variant="morph" />,
  },
  {
    // The status never leaves the dock: the orb capsule stretches into a
    // stadium carrying the copy, becomes the card for the reply, and folds
    // back into the orb when the turn lands.
    id: 'chat-feedback-10d',
    tag: '10D',
    label: 'In-Dock Status',
    ambient: 'composer',
    render: () => <ChatFeedbackStage variant="dock" />,
  },
  {
    // Speech-recognition feedback on the decide view, where replies are
    // ephemeral and there's no thread to echo the user's words: the heard
    // utterance transcribes live into an ink pill above the dock, the pill
    // morphs into the reply card, and the words stay pinned at its top
    // ("Heard — …") while the answer streams beneath. The card melts and
    // nothing lands — but you saw exactly what was understood.
    id: 'chat-feedback-10e',
    tag: '10E',
    label: 'Utterance Echo',
    ambient: 'composer',
    render: () => <ChatFeedbackEcho />,
  },
  {
    // The suggested-utterance experience isolated: the dock's resting hint
    // cycles speakable prompts ("What's on this weekend?"); tap commits the
    // showing one as if spoken, press-and-hold expands the full hand as the
    // UtteranceDial (thumb stretches toward the drag, snaps row to row).
    // The committed words run the 10-series arc — working chip, reply card,
    // the turn landing in the thread.
    id: 'chat-interactions-10f',
    tag: '10F',
    label: 'Suggested Utterances',
    ambient: 'composer',
    render: () => <ChatSuggestionStage variant="dial" />,
  },
  {
    // 10F's utterances pattern mapped onto the trip file's notch control:
    // a molded tab in the frame's right edge carries a suggestion spark and
    // one dash per prompt. Press and hold — the prompts fan out of the
    // notch as an ink picker panel (the ChatGPT intelligence picker's
    // grammar): a white thumb stretches elastically toward the drag and
    // snaps row to row; release commits. A bare tap opens the hand sticky;
    // tap away folds it.
    id: 'chat-interactions-10g',
    tag: '10G',
    label: 'Suggestion Notch',
    ambient: 'composer',
    render: () => <ChatSuggestionStage variant="edge" />,
  },
  // The Atom character — the assistant as a soft 3D being: one ivory
  // body with a peach and a periwinkle satellite, rendered as a
  // raymarched implicit surface (smooth unions — the masses truly
  // merge and separate), driven by a spring-based motion rig
  // (src/components/atom/atomRig.ts) shared across all four stages.
  {
    // The launch moment as the character's birth: Atom swells up from
    // a dot on the dark field, satellites bud out on gooey necks, the
    // eyes blink awake — then the field opens as a circular window
    // onto the daylight hero.
    id: 'atom-character-splash',
    tag: '11A',
    label: 'Splash',
    ambient: 'composer',
    render: () => <AtomCharacterSplash />,
  },
  {
    // The identity stage: the character alone in its connected idle,
    // wordmark beneath, light/dark toggle, drag-to-orbit camera.
    id: 'atom-character-hero',
    tag: '11B',
    label: 'Hero',
    ambient: 'composer',
    render: () => <AtomHero />,
  },
  {
    // The motion-design control room: every functional state and
    // expression overlay, Connected/Separated/Dynamic shape modes, and
    // the tuning sliders (connection, orbit speed, elasticity, speed).
    id: 'atom-character-playground',
    tag: '11C',
    label: 'Playground',
    ambient: 'composer',
    render: () => <AtomPlayground />,
  },
  {
    // The 2D atom mark births (6D's grammar), melts into goo circles,
    // and the circles inflate into the 3D character — the logo and the
    // being established as the same object.
    id: 'atom-character-logo',
    tag: '11D',
    label: 'Logo Reveal',
    ambient: 'composer',
    render: () => <AtomLogoReveal />,
  },
  {
    // 6D's splash arc spoken in the character's organic goo: the
    // cluster births, melts to a ball, buds the A·T·O·M wordmark out
    // and back, runs the 6A loader beat, dies to a dot, and the dot
    // opens as the window onto the daylight hero.
    id: 'atom-character-goo-splash',
    tag: '11E',
    label: 'Goo Splash',
    ambient: 'composer',
    render: () => <AtomGooSplash />,
  },
  {
    // The designer-toy direction: a chunky vinyl robot assembled from
    // swappable traits (body, finish, colors, face, mouth, topper) via
    // the parts panel — every Shuffle a new adoptable.
    id: 'atom-bot-maker',
    tag: '11F',
    label: 'Bot Maker',
    ambient: 'composer',
    render: () => <AtomBotMaker />,
  },
]

const GROUP_TITLES: Record<string, string> = {
  xx: 'Secrets Demo',
  xy: 'Secrets Demo (5E Menu)',
  '1': 'Home',
  '2': 'Transaction',
  '3': 'Receipt',
  '4': 'Receipt Objects',
  '5': 'Projects',
  '6': 'Goo Loader',
  '7': 'Match Scores',
  '8': 'List Result Variants',
  '9': 'Celebrations',
  '10': 'Chat Interactions',
  '11': 'Atom Character',
}

/** Prototypes bucketed by the number in their tag, in registry order. */
const PROTOTYPE_GROUPS = PROTOTYPES.reduce<
  { number: string; items: typeof PROTOTYPES }[]
>((groups, prototype) => {
  const number = prototype.tag.match(/^\d+/)?.[0] ?? prototype.tag
  const current = groups.at(-1)
  if (current?.number === number) current.items.push(prototype)
  else groups.push({ number, items: [prototype] })
  return groups
}, [])

const groupOf = (tag: string) => tag.match(/^\d+/)?.[0] ?? tag

/** Tag-6 stage: tap anywhere to kill the loader and watch it be reborn. */
function LoaderArcDemo() {
  const [generation, setGeneration] = useState(0)
  const [exiting, setExiting] = useState(false)
  return (
    <button
      type="button"
      aria-label="Replay the loader's death and rebirth"
      className="relative flex h-full flex-1 cursor-pointer items-center justify-center"
      onClick={() => setExiting(true)}
    >
      <GooLoader
        key={generation}
        size={96}
        exiting={exiting}
        onExited={() => {
          setExiting(false)
          setGeneration((g) => g + 1)
        }}
      />
    </button>
  )
}

/** Tag-6D stage: the ATOM splash over the Secrets demo home, with a replay
    chip once the reveal lands. */
function AtomSplashDemo() {
  const [generation, setGeneration] = useState(0)
  const [done, setDone] = useState(false)
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <SecretsDemoHome />
      <AtomSplash key={generation} onDone={() => setDone(true)} />
      {done &&
        // Harness chrome, not app chrome — the chip lives outside the
        // device frame, beside the prototype switcher.
        createPortal(
          <button
            type="button"
            onClick={() => {
              setDone(false)
              setGeneration((g) => g + 1)
            }}
            className="fixed bottom-10 right-10 z-20 rounded-full bg-ink px-4 py-2 text-[12px] font-medium text-white outline-none transition-transform duration-200 ease-out active:scale-[0.97]"
          >
            Replay
          </button>,
          document.body,
        )}
    </div>
  )
}

/** Active prototype id, synced with the URL hash so refresh/share keeps place. */
function useActivePrototype() {
  const read = () => window.location.hash.slice(1) || PROTOTYPES[0].id
  const [id, setId] = useState(read)
  useEffect(() => {
    const onHash = () => setId(read())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return id
}

export function App() {
  const activeId = useActivePrototype()
  const active = PROTOTYPES.find((p) => p.id === activeId) ?? PROTOTYPES[0]
  const activeGroup = groupOf(active.tag)

  // Only the section you're in starts open; jumping by hash opens its section.
  const [openGroups, setOpenGroups] = useState<string[]>([activeGroup])
  useEffect(() => {
    setOpenGroups((open) => (open.includes(activeGroup) ? open : [...open, activeGroup]))
  }, [activeGroup])

  // The Provider Experience Studio is a desktop app — it renders full-bleed
  // outside the phone shell and the prototype switcher.
  if (activeId === 'studio') return <StudioApp />

  return (
    <>
      <MobileAppShell key={active.id} ambient={active.ambient}>
        {active.render()}
      </MobileAppShell>

      {/* Character switcher — harness chrome for the rig-driven Atom
          prototypes (the Bot Maker has its own parts panel). */}
      {activeGroup === '11' && active.tag !== '11F' && <AtomCharacterPicker />}

      {/* Table of contents — prototype switcher beside the frame. */}
      <nav
        aria-label="Prototypes"
        className="fixed right-10 top-1/2 z-20 hidden -translate-y-1/2 lg:block"
      >
        <p className="mb-3 text-[11px] font-medium tracking-[0.08em] uppercase text-ink-tertiary">
          Prototypes
        </p>
        <ol className="flex max-h-[80vh] flex-col gap-1.5 overflow-y-auto">
          <li>
            <a
              href="#studio"
              className="text-[13px] text-ink-tertiary transition-colors duration-150 hover:text-ink-secondary"
            >
              ★ Provider Experience Studio
            </a>
          </li>
          {PROTOTYPE_GROUPS.map(({ number, items }) => {
            const title = GROUP_TITLES[number] ?? number
            const isOpen = openGroups.includes(number)

            // A section with no lettered directions (3. Receipt) is its own
            // link — nothing to disclose.
            if (items.length === 1 && items[0].tag === number) {
              const only = items[0]
              return (
                <li key={number}>
                  <a
                    href={`#${only.id}`}
                    className={`text-[13px] transition-colors duration-150 ${
                      only.id === active.id
                        ? 'font-medium text-ink'
                        : 'text-ink-tertiary hover:text-ink-secondary'
                    }`}
                  >
                    {number}. {title}
                  </a>
                </li>
              )
            }

            return (
              <li key={number}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenGroups((open) =>
                      open.includes(number)
                        ? open.filter((n) => n !== number)
                        : [...open, number],
                    )
                  }
                  className={`flex w-full items-center gap-1 text-left text-[13px] transition-colors duration-150 ${
                    number === activeGroup
                      ? 'text-ink-secondary'
                      : 'text-ink-tertiary hover:text-ink-secondary'
                  }`}
                >
                  <svg
                    viewBox="0 0 8 8"
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-90' : ''
                    }`}
                  >
                    <path d="M2.5 1 6 4 2.5 7" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                  {number}. {title}
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <ol className="overflow-hidden">
                    {items.map((p, i) => (
                      <li key={p.id} className={`pl-6 ${i === 0 ? 'pt-1' : 'pt-1.5'}`}>
                        <a
                          href={`#${p.id}`}
                          tabIndex={isOpen ? undefined : -1}
                          className={`text-[13px] transition-colors duration-150 ${
                            p.id === active.id
                              ? 'font-medium text-ink'
                              : 'text-ink-tertiary hover:text-ink-secondary'
                          }`}
                        >
                          {p.tag}. {p.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}
