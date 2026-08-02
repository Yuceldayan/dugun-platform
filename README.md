# Düğün Platformu

Wedding-vendor marketplace for Eastern Anatolia — Van, Hakkâri and Şırnak.
Couples browse venues, photographers, orchestras and other wedding services by
city and category, check a vendor's real availability calendar before enquiring,
and contact them directly over WhatsApp. No commission sits between the two
sides, which is the point: the platform is discovery, not brokerage.

---

## Repository layout

```
dugun-platform/
├── frontend/     React + Vite SPA          (feature-complete)
└── backend/      Spring Boot REST API      (scaffolding)
```

## Frontend

Mobile-first React SPA. Three distinct surfaces share one codebase, separated by
route guards:

**Public** — city and category browsing, search, featured vendors, business
detail pages with media galleries, price tables and a busy-dates calendar, plus a
"list your business" call to action.

**Vendor panel** — a vendor manages their own profile, service list, price
information, media and availability calendar.

**Admin panel** — dashboard with analytics, business and vendor management, city
administration, and a queue of incomplete listings that still need attention.

### Structure

```
frontend/src/
├── services/       one module per API resource
│                   auth, business, vendor, admin, analytics, availability,
│                   category, city, media, priceInfo, serviceType
├── pages/          public pages + admin/ + vendor/
├── components/
│   ├── business/   BusinessCard, FilterPanel, MediaGallery, PriceTable,
│   │               AvailabilityBadge, BusyDatesDisplay, WhatsAppButton
│   ├── ui/         HeroSection, CategoryGrid, CityExplore, FeaturedSection,
│   │               PopularSearches, VideoSection, AddBusinessCTA
│   ├── common/     Navbar, Footer, SearchBar, ProtectedRoute, Logo,
│   │               ScrollToTop, LoadingSpinner
│   ├── admin/      AdminLayout
│   └── vendor/     VendorLayout
├── store/          CityContext — the selected city drives most of the UI
└── utils/          constants, formatters, whatsappHelper
```

`whatsappHelper` builds pre-filled WhatsApp deep links, so an enquiry arrives
with the vendor, date and service already written into the message.

### Stack

React 18 · Vite · React Router · Axios · Tailwind CSS · lucide-react

### Running

```bash
cd frontend
npm install
cp .env.example .env      # point VITE_API_URL at the backend
npm run dev
```

## Backend

Spring Boot service, currently at the scaffolding stage — health endpoint and
project structure in place, domain modules still to come. The frontend talks to
it through the `services/` layer, so the API contract is already described by
those modules.

```bash
cd backend
./mvnw spring-boot:run
```

## Status

The frontend is feature-complete against the intended API; implementing the
backend is the remaining work.

## My role

**Team project** — three people contributed to this repository, and the commit
history shows who did what. Most of the commits here are mine.

The frontend went through a rewrite: the first version rendered from a
`mockData.js` fixture, and it was replaced with the API-backed version you see
now — eleven resource modules under `services/`, plus the vendor and admin
panels. The Spring Boot backend is still at the scaffolding stage.
