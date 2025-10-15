# Zaiqa Bowls - Design Guidelines

## Design Approach

**Selected Approach:** Reference-Based with Dark Theme Excellence

Drawing inspiration from premium food delivery platforms (DoorDash, Uber Eats) combined with modern dark-themed restaurant experiences (high-end sushi bars, contemporary Asian fusion sites). The design emphasizes visual appetite appeal, gamification elements, and sleek interactivity.

**Core Design Principles:**
- Premium dark aesthetic with strategic red accents
- Food-first visual hierarchy with mouthwatering imagery
- Gamified engagement through spin wheel and tokens
- Smooth, delightful micro-interactions
- Trust-building through clear pricing and secure checkout

## Color Palette

**Dark Mode Foundation:**
- Background Primary: `0 0% 8%` (near black)
- Background Secondary: `0 0% 12%` (card backgrounds)
- Background Elevated: `0 0% 16%` (dropdowns, modals)

**Brand Colors:**
- Primary Red: `0 72% 51%` (CTAs, important actions)
- Red Hover: `0 72% 45%` (interactive states)
- Neon Red Glow: Use for subtle glows on hover (`box-shadow: 0 0 20px hsl(0 72% 51% / 0.3)`)

**Accent & UI:**
- Gold Tokens: `45 93% 58%` (token rewards, special offers)
- Success Green: `142 71% 45%` (confirmations)
- Text Primary: `0 0% 95%` (main content)
- Text Secondary: `0 0% 65%` (supporting text)
- Border Subtle: `0 0% 20%` (dividers, card borders)

## Typography

**Font Families:**
- Headings: 'Inter' (bold, clean, modern) - weights 700, 800
- Body: 'Inter' (regular, medium) - weights 400, 500
- Accent/Prices: 'JetBrains Mono' (for numerical displays, tokens)

**Type Scale:**
- Hero: text-6xl to text-7xl (bold)
- Section Headings: text-4xl to text-5xl
- Card Titles: text-xl to text-2xl (medium)
- Body: text-base
- Small/Meta: text-sm

## Layout System

**Spacing Primitives:**
Primary spacing units: `2, 4, 6, 8, 12, 16, 20, 24, 32` (Tailwind units)

**Container Strategy:**
- Full-width sections with inner `max-w-7xl mx-auto px-6`
- Menu grids: 3-column desktop (`lg:grid-cols-3`), 2-column tablet (`md:grid-cols-2`), single mobile
- Cart sidebar: Fixed width `w-96` on desktop, full-screen drawer on mobile

**Vertical Rhythm:**
- Section padding: `py-16 lg:py-24`
- Card internal padding: `p-6`
- Component spacing: `space-y-8` between major sections

## Component Library

### Navigation
- Fixed top navbar: Black background (`bg-black/95 backdrop-blur`), height `h-16`
- Logo left, main links center, cart/profile/tokens right
- Floating cart icon badge showing item count
- Mobile: Hamburger menu with slide-in drawer

### Hero Section
- Full-width hero with background food image (overlay `bg-black/50`)
- Height: `min-h-[600px]` to `min-h-[700px]`
- Centered headline + CTA button
- Subtle floating food illustrations or pattern overlay

### Menu Cards
- Card design: Rounded `rounded-2xl`, border `border border-white/10`
- Image top (aspect-ratio-square), content below
- Hover: Lift effect (`hover:scale-[1.02] transition-transform duration-300`)
- Red glow on hover around card border
- Price badge: Gold background for special offers
- Add to cart button: Red primary, white text

### Spin Wheel Component
- Circular wheel: 8 segments with alternating red/gold sections
- Center spin button: Large, red, pulsing glow effect
- Backdrop: Dark modal with `bg-black/80 backdrop-blur-md`
- Prize display: Animated token icons floating on win
- Daily limit indicator: Clear countdown timer

### Token Display
- Persistent token balance: Top-right navbar, gold coin icon + number
- Token animation: Pulse and scale when earned
- Redemption modal: Show token value in currency conversion

### Shopping Cart
- Sidebar panel: Slide from right, `w-96` fixed width
- Item cards: Image thumbnail left, details right, quantity controls
- Running total: Sticky at bottom with checkout CTA
- Empty state: Illustration + "Your bowl awaits" message

### Forms & Inputs
- Input fields: `bg-white/5 border border-white/10 rounded-lg`
- Focus state: Red border glow (`focus:ring-2 ring-red-500/50`)
- Labels: Text secondary color, small caps
- Error states: Red text with icon

### Buttons
- Primary: Red background, white text, rounded-full
- Secondary: Outline red (`border-2 border-red-500 text-red-500`)
- Ghost: Transparent with white/red text for dark backgrounds
- Sizes: Base `px-8 py-3`, Large `px-12 py-4`

### Order Flow
- Step indicator: Progress bar with 4 steps (Cart → Info → Payment → Confirm)
- Payment: Stripe elements with custom dark styling
- Confirmation: Success animation with confetti + token reward display

## Images

**Hero Image:**
- Large, high-quality food photography showing signature biryani bowl
- Placement: Full-width background with overlay
- Style: Warm lighting, steam/freshness emphasized, shallow depth of field

**Menu Images:**
- Each dish card requires appetizing food photography
- Square format (1:1 aspect ratio)
- Consistent lighting and plating style across all dishes
- Close-up shots highlighting rice texture, garnishes, and colors

**Additional Visual Elements:**
- Token coin icons: 3D rendered gold coins for rewards display
- Spin wheel graphics: Colorful, casino-style wheel with prize segments
- Empty state illustrations: Friendly, minimal line art
- Background patterns: Subtle rice grain or bowl patterns in dark sections

**Image Treatment:**
- Subtle vignette on food photos to draw eye to center
- Consistent color grading: Warm tones to enhance appetite appeal
- Hover state: Slight zoom effect on menu images

## Animations & Interactions

**Use Sparingly:**
- Spin wheel rotation: Smooth deceleration curve (3-4 seconds)
- Token earn: Scale + float animation (1 second)
- Cart add: Subtle shake + item fly-to-cart effect
- Page transitions: Fade with 200ms duration
- Card hovers: Scale 1.02 with glow (300ms ease-out)

**Avoid:** Excessive parallax, auto-playing carousels, distracting background animations

## Key Screens Layout

1. **Homepage:** Hero with spin wheel CTA → Featured dishes (3-col grid) → How it works → Token benefits → Testimonials
2. **Menu Page:** Filter sidebar → Grid of all dishes (3-col) → Sticky cart summary
3. **Dish Detail:** Large image gallery → Description → Customization options → Add to cart
4. **Checkout:** 3-column layout (Cart summary | User info form | Payment)
5. **Profile:** User stats dashboard → Order history → Token balance → Preferences