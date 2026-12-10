# Vouchy

Vouchy is a mobile app that shows members local business deals: discounts, buy-one-get-one offers and freebies.

This repository holds **Phase 1**. It sets up the design system, platform-adaptive navigation, and the Home and Deal Detail screens on top of a Supabase database (or built-in sample data). There is no sign-in, redemption or payment screen yet.

|           |                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------ |
| Framework | Expo SDK 57 (React Native 0.86, React 19.2, New Architecture, React Compiler)                    |
| Routing   | Expo Router 57: file-based routes, typed routes, native tabs and native stacks                   |
| Language  | TypeScript, `strict` + `noUncheckedIndexedAccess`                                                |
| Animation | React Native Reanimated 4                                                                        |
| Native UI | `expo-symbols` (SF Symbols), `@expo/vector-icons` (Material Icons), `expo-image`, `expo-haptics` |
| Quality   | ESLint (flat config, `eslint-config-expo`) + Prettier, WCAG contrast check                       |

---

## Diagrams

Drawn from the [database migrations](supabase/migrations) and the app code as of December 10, 2026.

**Built:** browsing, filtering and distance sorting on live data, and the whole database, including the redemption rules.
**Not built yet:** sign-in, the redeem screen, saved deals tied to an account, payments and an admin tool.

### Entity relationship diagrams

There are 16 tables. `users` below is Supabase's own `auth.users` table. Tables that appear in both diagrams are the same table, and some plain columns are left out.

#### Businesses, locations and deals

```mermaid
erDiagram
    categories ||--o{ subcategories : "divided into"
    categories ||--o{ businesses : "main category"
    businesses ||--o{ business_subcategories : "tagged with"
    subcategories ||--o{ business_subcategories : "applied as"
    areas ||--o{ locations : contains
    businesses ||--o{ locations : operates
    locations ||--o{ location_hours : "open during"
    businesses ||--o{ deals : offers
    deals ||--o{ deal_locations : "limited to"
    locations ||--o{ deal_locations : honors
    businesses ||--o| business_private : "staff-only details"

    areas {
        text id PK
        text name
        text time_zone
        float latitude
        float longitude
        boolean is_active
    }
    categories {
        text id PK
        text name
        integer sort_order
        boolean is_active
    }
    subcategories {
        text id PK
        text category_id FK
        text name
        boolean is_active
    }
    businesses {
        uuid id PK
        text category_id FK
        text name
        text tagline
        text image_path
        text status "draft, active, paused, ended"
    }
    business_subcategories {
        uuid business_id PK, FK
        text subcategory_id PK, FK
        text category_id FK "must match on both sides"
    }
    locations {
        uuid id PK
        uuid business_id FK
        text area_id FK
        text street
        float latitude
        float longitude
        boolean is_active
    }
    location_hours {
        bigint id PK
        uuid location_id FK
        smallint weekday "0 is Sunday"
        time opens_at
        time closes_at "can be the next day"
    }
    deals {
        uuid id PK
        uuid business_id FK
        text title
        text kind "bogo, free, percent_off, amount_off"
        integer percent_off "percent_off deals only"
        integer amount_off_cents "amount_off deals only"
        integer max_redemptions
        text limit_period "day, week, month, lifetime"
        smallint_array blackout_days
        timestamptz starts_at
        timestamptz expires_at "null means no end date"
        boolean all_locations
        text status "draft, active, paused, ended"
    }
    deal_locations {
        uuid deal_id PK, FK
        uuid location_id PK, FK
        uuid business_id FK "must match on both sides"
    }
    business_private {
        uuid business_id PK, FK
        text contact_name
        text contact_email
        date agreement_signed_on
        date agreement_ends_on
    }
```

Two tables carry an extra column so the database can catch bad links:

- `deal_locations.business_id` means a deal can only be honored at its own business's locations.
- `business_subcategories.category_id` means a business can only be tagged with types from its own category.

#### Members and redemptions

```mermaid
erDiagram
    users ||--|| profiles : has
    users ||--o{ memberships : "pays for"
    users ||--o{ saved_deals : saves
    deals ||--o{ saved_deals : "saved as"
    users |o--o{ redemptions : redeems
    deals ||--o{ redemptions : "redeemed as"
    locations ||--o{ redemptions : "redeemed at"
    users ||--o| staff : "may be"
    users |o--o{ change_log : "changed by"

    users {
        uuid id PK
        text email
    }
    profiles {
        uuid id PK, FK
        text display_name
    }
    memberships {
        uuid id PK
        uuid user_id FK
        text plan "monthly, yearly, complimentary"
        text status "active, past_due, canceled, expired"
        timestamptz current_period_end
        text provider
        text provider_subscription_id
    }
    saved_deals {
        uuid user_id PK, FK
        uuid deal_id PK, FK
        timestamptz created_at
    }
    redemptions {
        uuid id PK
        uuid user_id FK "cleared if the account is deleted"
        uuid deal_id FK
        uuid location_id FK
        uuid business_id FK
        uuid request_id "unique per user, makes retries safe"
        text confirmation_code
        date local_date "limits count by this"
        text deal_title "copied, so history never changes"
        timestamptz redeemed_at
    }
    staff {
        uuid user_id PK, FK
        text role "admin, editor"
    }
    change_log {
        bigint id PK
        uuid changed_by FK
        text table_name
        uuid row_id
        text action
        timestamptz changed_at
    }
    deals {
        uuid id PK
        uuid business_id FK
    }
    locations {
        uuid id PK
        uuid business_id FK
    }
```

### System architecture

Solid lines and boxes are built. Dashed ones are planned.

```mermaid
flowchart LR
    GPS["Phone location"]

    subgraph APP["Expo app for iOS and Android"]
        SCREENS["Screens<br/>Home, Food, Deal Detail, Saved"]
        ORIGIN["Search origin<br/>position or center of Summerlin"]
        REPO["Deals repository"]
        MOCK["Sample data<br/>works offline"]
        ACCOUNT["Sign-in and<br/>redeem screen"]
    end

    subgraph SUPA["Supabase"]
        RULES["Row level security<br/>and grants"]
        SEARCH["search_deals"]
        REDEEM["redeem_deal"]
        DB[("Postgres and PostGIS")]
        PHOTOS[("Photos bucket")]
        LOGIN["Supabase Auth"]
    end

    TEAM["Vouchy team"]
    DASH["Supabase dashboard"]
    ADMIN["Admin tool"]
    PAY["Payment processor"]

    GPS --> ORIGIN --> SCREENS
    SCREENS --> REPO
    REPO -->|"find deals"| SEARCH --> RULES
    REPO -->|"areas, categories, food types"| RULES
    REPO -->|"when set to mock"| MOCK
    RULES --> DB
    TEAM -->|"enters deals by hand"| DASH --> DB

    ACCOUNT -.-> LOGIN
    ACCOUNT -.-> REDEEM
    REDEEM -->|"does its own checks"| DB
    SCREENS -->|"photos"| PHOTOS
    TEAM -.-> ADMIN -.-> RULES
    PAY -.->|"membership status"| DB

    classDef planned stroke-dasharray: 5 5
    class ACCOUNT,ADMIN,PAY planned
```

The app only holds the publishable key, so the access rules decide what it can reach. The photos bucket is ready, but the sample deals use images from the web.

### Core flows

#### Finding deals (built)

```mermaid
sequenceDiagram
    autonumber
    actor P as Person
    participant APP as Vouchy app
    participant S as search_deals
    participant DB as Postgres

    P->>APP: Open the app
    alt Location shared and within 50 miles of an area
        APP->>APP: Use their position, rounded to about 100 m
    else Not shared, unavailable or too far away
        APP->>APP: Use the center of Summerlin
    end
    P->>APP: Pick a category, food type, offer or Open Now
    APP->>S: Search with position and filters
    S->>DB: Find live deals at active locations that honor them
    opt Open Now is on
        S->>DB: Drop closed locations, using the area's time zone
    end
    S->>S: Keep the closest location for each deal
    S-->>APP: Deals, closest first
    APP-->>P: Show deals with distances
```

The position is sent with each search and never stored.

#### Redeeming a deal (database built, screen planned)

```mermaid
sequenceDiagram
    autonumber
    actor M as Member
    participant APP as Redeem screen, planned
    participant R as redeem_deal
    participant DB as Postgres
    actor C as Cashier

    M->>APP: Tap Redeem at the counter
    APP->>R: Deal, location and a new request ID
    R->>R: Stop if not signed in
    R->>DB: Lock this member and deal
    R->>DB: Look for this request ID
    alt Request already recorded
        R-->>APP: Same confirmation as before
    else New request
        R->>DB: Check membership, live deal, location, excluded days and limit
        alt A check fails
            R-->>APP: The reason, and nothing is recorded
        else All checks pass
            R->>DB: Record the redemption with a copy of the deal
            R-->>APP: Confirmation code and server time
        end
    end
    APP-->>M: Show the result
    M->>C: Show the confirmation screen
```

The lock means two phones on one account can't beat the limit, and the request ID means a retry on a bad signal never counts twice.

---

## Getting started

### Prerequisites

- Node.js 20 LTS or newer, plus npm
- **iOS:** Xcode and at least one iOS Simulator runtime (Xcode → Settings → Components). The Xcode version depends on how you run the app:
  - **Expo Go on the simulator** (`npm run ios`): nothing is compiled locally, so an older Xcode such as 26.3 (macOS 15.6+) can be used
  - **Development build** (`npx expo run:ios`): Xcode 26.4+, which needs macOS 26.2+
- **Android:** Android Studio with an emulator (AVD) running a recent Android image. Set `ANDROID_HOME`, and put `platform-tools` and `emulator` on your `PATH`.
- **Expo Go** (SDK 57), for the fastest start. `npm run ios` and `npm run android` install it on the simulator or emulator. On a physical iPhone, it requires an Apple Developer Program membership.

### Install

```sh
npm install
```

### Choose where deals come from

Copy `.env.example` to `.env.local`, then restart the dev server.

- **Live data:** fill in the Supabase project URL and publishable key.
- **Sample data, works offline:** set `EXPO_PUBLIC_DATA_SOURCE=mock`.

### Run on the iOS Simulator

```sh
npm run ios          # starts Metro and opens the app in Expo Go on the booted simulator
```

To use a development build instead of Expo Go (for example, after adding a library with native code):

```sh
npx expo run:ios     # generates /ios, builds, and installs on the simulator
```

### Run on the Android Emulator

Start an emulator from Android Studio (Device Manager → ▶). Then run:

```sh
npm run android      # or: npx expo run:android for a development build
```

### Useful scripts

| Script                      | What it does                                                       |
| --------------------------- | ------------------------------------------------------------------ |
| `npm start`                 | Start the Metro dev server                                         |
| `npm run typecheck`         | `tsc --noEmit`                                                     |
| `npm run lint` / `lint:fix` | ESLint (Prettier is enforced through ESLint)                       |
| `npm run format`            | Prettier write                                                     |
| `npm run check:contrast`    | Checks every theme text/background pairing against WCAG AA         |
| `npm run check:database`    | Tests access rules and redemption limits. Development project only |
| `npm run validate`          | Typecheck + lint + contrast. Run it before committing.             |

> `/ios` and `/android` are generated (Continuous Native Generation) and git-ignored. Configure native behavior in `app.json`, never by editing those folders.

---

## Folder structure

```
src/
├── app/                        Routes only (Expo Router). Each file is a screen.
│   ├── _layout.tsx             Root: providers, status bar, root native stack
│   ├── (tabs)/
│   │   ├── _layout.tsx         Native tab bar (Home, Explore, Saved, Account)
│   │   ├── (home)/             Home tab: own stack, Home and Food screens
│   │   ├── explore/            Placeholder tab
│   │   ├── saved/              Saved deals (in-memory for now)
│   │   └── account/            Placeholder tab
│   ├── deal/[id].tsx           Deal Detail, pushed above the tabs
│   └── redeem.tsx              "Coming soon" redemption form sheet
├── components/
│   ├── primitives/             Lowest-level building blocks: Text, Icon, PressableFeedback,
│   │                           Screen, ScrollScreen. Platform files live here (.ios.tsx).
│   ├── ui/                     Generic design-system components: Button, Card, Badge,
│   │                           CategoryChip, EmptyState, SearchBar, Skeleton, InfoRow, SectionHeader
│   ├── deals/                  Deal-specific components: DealCard (+ skeleton), DealImage,
│   │                           DealFeed, filter chip rows, FeaturedCarousel, terms/business sections
│   ├── home/                   Home-only composition (header)
│   └── detail/                 Deal Detail composition (hero, collapsing header, action bar)
├── data/
│   ├── models/                 Business, Deal, Category types
│   ├── mock/                   Fictional businesses, deals, categories, image catalog
│   └── repositories/           DealsRepository interface + mock implementation
├── hooks/                      useAsync and data hooks (useDeals, useDeal, useOfferFilters, …)
├── navigation/                 Shared, platform-aware stack header options
├── state/                      App state providers (SavedDealsProvider, SearchOriginProvider)
├── theme/                      Design tokens + ThemeProvider/useTheme
├── lib/                        Supabase client
└── utils/                      Formatters, opening hours, areas, haptics (iOS/no-op), contrast math, delay
scripts/
├── check-contrast.ts           WCAG AA verification for the palette
└── check-database.ts           Access rule and redemption checks against the development project
supabase/
├── migrations/                 The database design, applied in order
└── seed.sql                    Sample businesses for development only
```

**Dependency direction:** `app → components → (theme, data, hooks, utils)`. Screens never import from `data/mock`. All data goes through `dealsRepository` via hooks.

**Conventions**

- Screens (`src/app`) only compose components. They contain no hex colors or raw sizes.
- Components read every color, size and spacing value from `useTheme()`.
- Files stay small (all under 250 lines). Platform differences use `.ios.tsx` / `.tsx` file pairs or `Platform.select`, and shared logic and types sit in a `*.types.ts` next to them.
- Import with the `@/` alias (maps to `src/`).

---

## Design token system

All tokens live in [`src/theme`](src/theme). Components get them through `useTheme()`, which follows the system light/dark setting and re-renders when it changes. The same palette also feeds React Navigation's theme, so native headers and tab bars match.

### Colors ([`colors.ts`](src/theme/colors.ts))

Colors are semantic roles, not raw hues. Each role has a light value and a dark value.

| Role                        | Light                 | Dark                  | Used for                                          |
| --------------------------- | --------------------- | --------------------- | ------------------------------------------------- |
| `background`                | `#FFFFFF`             | `#0B0F0D`             | Screen background                                 |
| `surface`                   | `#F7F8F7`             | `#151A17`             | Search field, unselected chips, tab bar (Android) |
| `surfaceElevated`           | `#FFFFFF`             | `#1C2320`             | Cards                                             |
| `text` / `textSecondary`    | `#111827` / `#6B7280` | `#F3F4F6` / `#9CA3AF` | Body and supporting text                          |
| `primary`                   | `#3DBE7A`             | `#4ED38B`             | Brand **fill**: buttons, selected chips           |
| `primaryPressed`            | `#2A9A5E`             | `#3DBE7A`             | Pressed brand fill                                |
| `primaryTint`               | `#E8F7EF`             | `#173323`             | Badges, secondary buttons, tab indicator          |
| `primaryText`               | `#1E7A48`             | `#6EE7A8`             | Green text and icons on light/dark surfaces       |
| `onPrimary`                 | `#04220F`             | `#04220F`             | Text and icons on `primary` fills                 |
| `accentTint` / `accentText` | `#FEF3C7` / `#92400E` | `#3A2E12` / `#FCD34D` | "Free" badges                                     |

**Why `primaryText` and `onPrimary` exist:** the brand green `#3DBE7A` has only about 2.4:1 contrast against white, which fails WCAG AA for text. It is used only as a fill, with deep-green `onPrimary` text on top (7.1:1). Green text uses the darker `primaryText` (5.3:1 on white). `contrastPairs` in `colors.ts` lists every foreground/background pairing the UI uses, and `npm run check:contrast` fails if any pair drops below 4.5:1.

### Spacing, radius and sizes ([`metrics.ts`](src/theme/metrics.ts))

- `spacing`: `xxs 2 · xs 4 · sm 8 · md 12 · lg 16 · xl 20 · xxl 24 · xxxl 32 · huge 48`
- `radius`: `sm 8 · md 12 · lg 16 · xl 24 · pill`
- `sizes`: fixed component dimensions: `touchTarget` (44), icon sizes, control heights (36/48/56), card and hero sizes, and the hairline width
- `opacity`, `motion` (press scale, durations, parallax) and `maxFontScale` (the Dynamic Type cap for dense UI)

### Typography ([`typography.ts`](src/theme/typography.ts))

Variants: `largeTitle`, `title`, `headline`, `body`, `callout`, `caption`, `label`, `badge`. Both platforms use the system font. iOS sizes follow Apple's text styles (SF Pro, e.g. body 17/22). Android follows the Material 3 type scale (Roboto, e.g. body 16/24). Text scales with the user's font-size setting. Chips, badges and the search field cap scaling at 1.3× so they stay usable, and everything else allows up to 2×.

### Elevation ([`shadows.ts`](src/theme/shadows.ts))

The levels are `none`, `sm`, `md` and `lg`. iOS uses soft layered shadows and Android uses Material `elevation`. Dark mode drops shadows and uses a hairline border instead, because shadows don't read on dark backgrounds.

---

## Platform-adaptive behavior

|                | iOS                                                         | Android                                                           |
| -------------- | ----------------------------------------------------------- | ----------------------------------------------------------------- |
| Tab bar        | System `UITabBar` (Liquid Glass on iOS 26+), SF Symbols     | Material 3 navigation bar with active indicator, Material Symbols |
| Headers        | Collapsing large titles, translucent bar (blur on iOS < 26) | Left-aligned Material top app bar                                 |
| Icons          | SF Symbols via `expo-symbols`                               | Material Icons via `@expo/vector-icons`                           |
| Press feedback | Subtle scale + dim (Reanimated), haptics on key actions     | Material ripple, no extra haptics                                 |
| Redeem         | Native form sheet with grabber and detent                   | Material bottom sheet                                             |
| Back           | Swipe-back gesture, minimal back button                     | Hardware/gesture back pops the native stack                       |

Both platforms run edge-to-edge with safe-area-aware layouts, light and dark mode, Dynamic Type / font scaling, and Reduce Motion (parallax and press-scale turn off; skeletons stop pulsing).

---

## Data layer

- **Models** ([`src/data/models`](src/data/models)): `Business`, `BusinessLocation`, `Deal` (discriminated `DealType`: BOGO, percent off, amount off, free) and `Category`. Screens render `DealWithBusiness`, a deal joined with its business, category and closest location.
- **Repository** ([`src/data/repositories`](src/data/repositories)): `DealsRepository` is the only way screens get deals. The Supabase version calls the database; the mock version returns sample data with simulated latency.
- **Location** ([`SearchOriginProvider`](src/state/SearchOriginProvider.tsx)): distances are measured from the person when they share their location and are within 50 miles of an area, otherwise from the center of Summerlin. The position is sent with searches and never stored.
- **Database** ([`supabase/migrations`](supabase/migrations)): Postgres on Supabase. `search_deals` finds live deals, nearest first. `redeem_deal` checks the membership, deal, location, excluded days and limit in one step. Every table has row level security, so the publishable key in the app can only reach what is public. Redeeming and sign-in have no screens yet.
- **Hooks** ([`src/hooks`](src/hooks)): `useAsync` tracks loading, success and error states with `reload()`, and it drops results from requests that have been superseded. Thin hooks such as `useDeals` wrap the repository.
- **Filters:** `getDeals` takes a category, food type, offer (free or buy one get one) and "open now". Filters combine, and results are always nearest first. Only Food has sub-types: its chip opens the Food screen, and the other categories filter Home in place. "Open now" compares business hours with the area's local time (the phone's clock for sample data) and doesn't consider a deal's blackout days.
- **Mock content:** 21 **fictional** businesses with 25 deals, used when `EXPO_PUBLIC_DATA_SOURCE=mock`. Photos are from Unsplash and load through `expo-image` with precomputed blurhash placeholders.

---

## Accessibility

- Every interactive element has an `accessibilityRole` and a label, plus state (`selected`, `disabled`, `busy`) where it applies.
- Deal cards read as one descriptive sentence, e.g. _"BOGO, Buy one latte, get one free, at Daybreak Ritual Coffee, Coffee & Treats, 0.2 mi away"_.
- Touch targets are at least 44pt. Chips use `hitSlop` to reach that size without growing visually.
- Section titles are marked as headers for screen-reader rotor navigation.
- Every color pairing meets WCAG AA, and `npm run check:contrast` enforces it.

---

## Known Phase 1 limitations

- Search is UI only.
- Saved deals live in memory and reset when the app restarts.
- Redemption, accounts and Explore are placeholders.
- `NativeTabs` imports from `expo-router/unstable-native-tabs`, its SDK 57 location. The API becomes stable at `expo-router/native-tabs` in SDK 58.
