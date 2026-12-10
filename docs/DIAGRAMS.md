# Vouchy diagrams

Drawn from the [database migrations](../supabase/migrations) and the app code as of December 10, 2026.

**Built:** browsing, filtering and distance sorting on live data, and the whole database, including the redemption rules.
**Not built yet:** sign-in, the redeem screen, saved deals tied to an account, payments and an admin tool.

## Entity relationship diagrams

There are 16 tables. `users` below is Supabase's own `auth.users` table. Tables that appear in both diagrams are the same table, and some plain columns are left out.

### Businesses, locations and deals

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

### Members and redemptions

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

## System architecture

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

## Core flows

### Finding deals (built)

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

### Redeeming a deal (database built, screen planned)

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
