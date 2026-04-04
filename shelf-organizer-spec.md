# Shelf Organizer — Product Spec

> A portfolio-grade interactive shelf simulation app where users build custom shelves, add shaped items, and organize them with realistic physics and drag-and-drop mechanics.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [App Layout](#app-layout)
4. [Feature Specs](#feature-specs)
   - [F1: Shelf Builder](#f1-shelf-builder)
   - [F2: Multi-Row Shelf](#f2-multi-row-shelf)
   - [F3: Item Creator](#f3-item-creator)
   - [F4: Placement Physics](#f4-placement-physics)
   - [F5: Drag, Drop & Swap](#f5-drag-drop--swap)
   - [F6: Item Labels](#f6-item-labels)
   - [F7: Save & Load Layouts](#f7-save--load-layouts)
   - [F8: Undo / Redo](#f8-undo--redo)
   - [F9: 3D Perspective View](#f9-3d-perspective-view)
   - [F10: Sound Effects](#f10-sound-effects)
5. [Data Models](#data-models)
6. [State Management](#state-management)
7. [UI & Visual Design](#ui--visual-design)
8. [Constraints & Edge Cases](#constraints--edge-cases)
9. [Acceptance Criteria](#acceptance-criteria)

---

## Overview

Shelf Organizer is a browser-based interactive toy/tool that simulates organizing physical objects on a wooden shelf. Users configure the shelf dimensions, create items of different shapes and sizes, and place them on the shelf using drag-and-drop. The app enforces real-life physical constraints — items cannot overlap, cannot exceed shelf capacity, and must rest on a surface (floor or another item).

**Primary goal:** Serve as a portfolio piece demonstrating advanced DOM interaction, physics simulation, state management, and polished UI/UX.

---

## Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | React 18 | Hooks-based, no class components |
| Language | TypeScript | Strict mode enabled |
| Styling | Tailwind CSS + CSS Modules | Tailwind for layout, CSS Modules for shelf/item visuals |
| State | Zustand | Lightweight global store |
| Drag & Drop | Custom (pointer events API) | No external DnD library — keep full control for physics |
| Persistence | localStorage | JSON serialized shelf layouts |
| Sound | Web Audio API | Procedural tones, no audio files needed |
| Build | Vite | Fast dev server + HMR |

---

## App Layout

```
┌──────────────────────────────────────────────────────────┐
│  Header: App title + View toggle (Flat / 3D) + Undo/Redo │
├─────────────────┬────────────────────────────────────────┤
│                 │                                        │
│  Left Panel     │   Shelf Canvas (main area)             │
│  ─────────────  │   ──────────────────────────────────── │
│  Shelf Config   │   [ Shelf rows rendered here ]         │
│  ─────────────  │                                        │
│  Item Creator   │                                        │
│  ─────────────  │                                        │
│  Saved Layouts  │                                        │
│  ─────────────  │                                        │
│  Item Tray      │                                        │
│  (unplaced)     │                                        │
│                 │                                        │
└─────────────────┴────────────────────────────────────────┘
```

- **Left panel** is fixed-width (220px), scrollable if content overflows.
- **Shelf canvas** takes remaining width, is scrollable vertically if shelf is tall.
- **Header** is sticky at top.

---

## Feature Specs

### F1: Shelf Builder

Configure the overall shelf dimensions before placing items.

**Controls:**
- `Shelf Width` — slider, range: 200–900px, step: 10px, default: 500px
- `Shelf Height` — slider, range: 100–600px (total canvas), step: 10px, default: 300px
- `Number of Rows` — stepper (+ / − buttons), range: 1–5, default: 1

**Behavior:**
- Changing width/height immediately resizes the shelf canvas and re-clamps all item positions.
- If an item would fall outside the new bounds, it is moved to the nearest valid position.
- Dimensions are displayed as `W × H` labels next to the sliders.
- The shelf renders with a wood-textured aesthetic: side walls (12px), floor plank (14px), top board (10px). Use CSS linear gradients to simulate wood grain — no image files required.

---

### F2: Multi-Row Shelf

The shelf is divided into horizontal rows (like a real bookcase). Each row is an independent placement zone.

**Behavior:**
- Each row has the same width as the shelf.
- Row height is calculated as: `(total shelf height - header/footer boards) / numberOfRows`.
- Each row has its own floor (bottom plank) and a divider plank between rows (8px tall, same wood style).
- Items are placed within a specific row. They cannot cross row boundaries.
- When adding an item, it is auto-assigned to the first row with available horizontal space, starting from the bottom row (most natural for a real shelf).
- The user can also manually drag an item from one row to another.
- Row dividers are visual only — they are not interactive/resizable.

---

### F3: Item Creator

Create new items to place on the shelf.

**Shape options** (rendered as small SVG previews):

| Shape | Description |
|---|---|
| Square | Equal width and height rectangle with rounded corners |
| Circle | Ellipse, width and height can differ (becomes oval) |
| Triangle | Isoceles triangle pointing upward |
| Rectangle | Width and height are independent |
| Diamond | Rotated square (rhombus) |
| Star | 5-pointed star |
| Pentagon | Regular 5-sided polygon |
| Hexagon | Regular 6-sided polygon |

**Item size controls:**
- `Width` — slider, range: 16–150px, step: 2px, default: 48px
- `Height` — slider, range: 16–150px, step: 2px, default: 48px
- For circle: label both sliders as `Diameter X` / `Diameter Y`.
- Display a live SVG preview of the item as the user configures it.

**Color picker:**
- 12 preset swatches (no free input needed).
- Selected swatch highlighted with a ring border.
- Default: first swatch (warm amber).

**Label field (optional):**
- Text input, max 20 characters.
- Label appears centered below the item on the shelf.
- If empty, no label is shown.

**Add button:**
- Label: `+ Add to shelf`
- On click: attempt to place item on the shelf (see F4). If no space, show inline error.
- On success: play a soft "place" sound (see F10).

---

### F4: Placement Physics

Items must obey real-life gravity and collision rules.

**Rules:**
1. **Gravity**: When an item is placed or dropped, it falls to the lowest available Y position within its row. It rests on either the row floor or the top surface of another item directly below it.
2. **No overlap**: Items cannot occupy the same horizontal span at the same vertical level. Collision detection checks bounding boxes (rectangles), not shape outlines — use the item's declared width × height as its bounding box.
3. **No overflow**: Items cannot be placed if their width exceeds the available horizontal space in the row. Show a status message: `"Not enough space on this row."` The item is NOT placed.
4. **Auto-placement X**: When adding a new item, scan the row's floor-level from left to right and find the first X position where the item fits without overlapping existing items.
5. **Stacking**: Items can stack on top of each other. The item rests on the highest occupied point within its horizontal span.
6. **Row boundary**: An item's top edge cannot exceed the row's top boundary. If stacking would push the item above the row ceiling, placement is blocked.

**Status bar** (shown below the shelf canvas):
- `X items placed` — live count
- `Y% full` — based on total bounding box area used vs shelf inner area
- Pill turns amber warning color at 80% full, red at 100%.

---

### F5: Drag, Drop & Swap

Users can reposition items freely after placing them.

**Drag behavior:**
- Trigger: `pointerdown` on any placed item.
- While dragging: item follows the cursor, rendered at 85% opacity, elevated with a subtle box-shadow.
- Drag is constrained to within the shelf canvas (all rows combined). Items can be dragged across rows.
- Show a ghost/placeholder at the item's original position while dragging.

**Drop behavior:**
- On `pointerup`: apply gravity snap — drop the item to the lowest valid Y in the row it was dropped in.
- If the drop position is invalid (no space, out of bounds), return the item to its original position with a "bounce back" CSS animation.
- If the drop position is valid, confirm placement and play a "thud" sound.

**Swap behavior:**
- If the dragged item overlaps another item on drop, swap their positions.
- Swapped items animate to their new positions with a `150ms ease-out` CSS transition.
- Swap only triggers if the centers of both items are within 60% overlap of each other (not just any overlap).

**Right-click context menu on items:**
- `Rename label`
- `Change color` (shows 12 swatches inline)
- `Remove item`
- Dismiss on click outside or `Escape`.

---

### F6: Item Labels

Each item can have an optional text label.

**Rendering:**
- Label is rendered in a `<div>` positioned `4px` below the item's bottom edge, horizontally centered on the item.
- Font: `12px`, `font-weight: 500`, color matches the item's fill color (darkened 30% for legibility).
- Labels truncate with `…` if wider than the item's width.
- Labels do not affect collision detection or placement physics (they are cosmetic only).

**Editing:**
- Double-click an item to open an inline text input for its label.
- Confirm with `Enter` or click outside. Cancel with `Escape`.

---

### F7: Save & Load Layouts

Users can save and restore named shelf configurations.

**Save:**
- Button: `Save layout` (in left panel, under a "Saved Layouts" section).
- Prompts for a layout name (inline text input, default: `Layout 1`, auto-increments).
- Serializes the full shelf state (dimensions, rows, all items with positions) to `localStorage` under the key `shelf_layouts`.
- Maximum 10 saved layouts. If at limit, show: `"Max 10 layouts reached. Delete one to save."`.

**Load:**
- Saved layouts listed as cards in the left panel.
- Each card shows: layout name, item count, date saved.
- Click to load. If the shelf currently has unsaved items, show a confirm dialog: `"Load this layout? Current items will be lost."`.

**Delete:**
- Each saved layout card has a `×` delete button (visible on hover).
- Confirm before deleting: `"Delete this layout?"` inline prompt.

**Auto-save:**
- The current working state is auto-saved to `localStorage` under `shelf_current` every time the state changes (debounced 500ms).
- On page load, restore from `shelf_current` automatically.

---

### F8: Undo / Redo

Support for reversing and replaying actions.

**Supported actions (undoable):**
- Adding an item
- Removing an item
- Moving/dropping an item
- Swapping items
- Renaming a label
- Changing item color
- Changing shelf dimensions
- Changing number of rows

**Implementation:**
- Maintain a history stack (max depth: 50 states) in the Zustand store.
- Each undoable action pushes a complete snapshot of the `items` array and `shelfConfig` to the stack.
- `undo()`: pop from history stack, restore previous snapshot.
- `redo()`: pop from redo stack, restore next snapshot.

**UI:**
- Undo button: `←` icon in header, disabled when history is empty.
- Redo button: `→` icon in header, disabled when redo stack is empty.
- Keyboard shortcuts: `Ctrl+Z` / `Cmd+Z` for undo, `Ctrl+Shift+Z` / `Cmd+Shift+Z` for redo.

---

### F9: 3D Perspective View

Toggle a CSS 3D perspective transform on the shelf canvas.

**Toggle:**
- Button in the header: `Flat` / `3D` toggle pill.
- Default: Flat view.

**3D Transform (CSS only, no Three.js needed):**
- Apply to the shelf canvas wrapper:
  ```css
  perspective: 800px;
  transform: rotateX(12deg) rotateY(-4deg);
  transform-style: preserve-3d;
  ```
- Items get a subtle `translateZ` based on their stacking height to simulate depth:
  - Floor-level items: `translateZ(0px)`
  - Stacked 1 level up: `translateZ(8px)`
  - Stacked 2 levels up: `translateZ(16px)`
- Shelf walls get `translateZ(-4px)` to appear recessed.
- Smooth transition: `transition: transform 400ms ease-in-out` when toggling.

**Interaction in 3D mode:**
- Drag and drop still works in 3D mode (pointer events are unaffected by CSS transforms, but convert mouse coordinates using `getBoundingClientRect()`).
- Labels face the camera (no transform on labels, they stay flat).

---

### F10: Sound Effects

Procedural audio using the Web Audio API — no audio files.

**Sound events:**

| Event | Sound Description | Implementation |
|---|---|---|
| Item placed successfully | Soft wooden "thud" | Short noise burst, 80–120Hz, 80ms, fast decay |
| Item rejected (no space) | Gentle "boing" | Sine wave, 440→220Hz glide, 120ms |
| Item removed | Soft "pop" | Sine wave, 300Hz, 60ms, instant decay |
| Swap complete | Double "click" | Two short noise bursts, 10ms apart |
| Undo | Reverse "whoosh" | Filtered noise, high-pass, 100ms |
| Redo | Forward "whoosh" | Filtered noise, low-pass, 100ms |
| Layout saved | Pleasant chime | Sine wave chord (C+E+G), 200ms |

**Volume control:**
- Small speaker icon in the header toggles sound on/off.
- Default: on.
- Persist preference in `localStorage`.

**Implementation note:**
- Create a single `AudioContext` on first user interaction (browser autoplay policy).
- All sounds are generated programmatically using `OscillatorNode`, `GainNode`, and `BiquadFilterNode`.
- Keep a `SoundManager` utility class/module separate from React components.

---

## Data Models

### `ShelfConfig`

```typescript
interface ShelfConfig {
  width: number;          // px, 200–900
  height: number;         // px, 100–600 (total canvas)
  rows: number;           // 1–5
}
```

### `ShelfItem`

```typescript
interface ShelfItem {
  id: string;             // UUID
  shape: ShapeType;       // 'square' | 'circle' | 'triangle' | 'rect' | 'diamond' | 'star' | 'pentagon' | 'hexagon'
  width: number;          // px, 16–150
  height: number;         // px, 16–150
  color: string;          // hex color string
  label: string;          // display name, max 20 chars, can be empty
  row: number;            // 0-indexed row number
  x: number;              // px offset from left of row's inner area
  y: number;              // px offset from top of row's inner area (gravity applies)
}
```

### `SavedLayout`

```typescript
interface SavedLayout {
  id: string;
  name: string;
  savedAt: string;        // ISO date string
  config: ShelfConfig;
  items: ShelfItem[];
}
```

### `AppState` (Zustand store)

```typescript
interface AppState {
  config: ShelfConfig;
  items: ShelfItem[];
  history: { config: ShelfConfig; items: ShelfItem[] }[];
  future: { config: ShelfConfig; items: ShelfItem[] }[];
  savedLayouts: SavedLayout[];
  viewMode: 'flat' | '3d';
  soundEnabled: boolean;

  // Actions
  setConfig: (config: Partial<ShelfConfig>) => void;
  addItem: (item: Omit<ShelfItem, 'id' | 'x' | 'y' | 'row'>) => boolean;
  moveItem: (id: string, row: number, x: number) => void;
  swapItems: (idA: string, idB: string) => void;
  removeItem: (id: string) => void;
  renameItem: (id: string, label: string) => void;
  recolorItem: (id: string, color: string) => void;
  undo: () => void;
  redo: () => void;
  saveLayout: (name: string) => void;
  loadLayout: (id: string) => void;
  deleteLayout: (id: string) => void;
  setViewMode: (mode: 'flat' | '3d') => void;
  toggleSound: () => void;
}
```

---

## State Management

- All app state lives in a single Zustand store (`useShelfStore`).
- **No local component state** for shelf data — components only read from the store and dispatch actions.
- Physics calculations (gravity snap, collision detection, auto-placement) are pure utility functions in `src/utils/physics.ts`. They take state as input and return new item positions — they do not mutate state directly.
- The store's actions call physics utilities, then update state.
- `history` is managed inside actions: before any mutation, push `{ config, items }` snapshot to `history`, clear `future`.
- Auto-save: subscribe to store changes and debounce-write `shelf_current` to localStorage.

---

## UI & Visual Design

### Color Palette

| Token | Value | Usage |
|---|---|---|
| `--wood-dark` | `#7A5C2A` | Shelf borders, plank edges |
| `--wood-mid` | `#A07840` | Shelf wall fill |
| `--wood-light` | `#C8A870` | Shelf surface highlight |
| `--shelf-bg` | `#F7F3ED` | Inner shelf background |
| `--panel-bg` | `#FAFAF8` | Left panel background |
| `--text-primary` | `#1A1714` | Main text |
| `--text-secondary` | `#6B6560` | Labels, hints |
| `--accent` | `#BA7517` | Buttons, active states |
| `--accent-hover` | `#854F0B` | Button hover |
| `--warn` | `#EF9F27` | Warning states |
| `--danger` | `#D85A30` | Error/rejection states |

### Item Color Swatches (12 presets)

```
#EF9F27  #D85A30  #378ADD  #3B6D11
#7F77DD  #D4537E  #1D9E75  #BA7517
#888780  #C84B4B  #4B8BC8  #8B4BC8
```

### Typography

- Font family: `'Lora', Georgia, serif` for the app title (warm, editorial).
- Font family: `'DM Sans', system-ui, sans-serif` for all UI controls and labels.
- Load both from Google Fonts.

### Shelf Visual

- Rendered entirely with HTML `<div>` elements and CSS — no canvas, no SVG for the shelf structure itself.
- Wood grain effect: `background: linear-gradient(180deg, #C8A870 0%, #A07840 60%, #C8A870 100%)` with thin `1px` horizontal lines via `repeating-linear-gradient` overlay to suggest grain.
- Items are absolutely positioned SVGs inside each row's drop zone `<div>`.

### Animations

| Trigger | Animation |
|---|---|
| Item added | Scale from `0.6` to `1.0`, `200ms ease-out` |
| Item removed | Scale to `0`, fade out, `150ms ease-in` |
| Item rejected | Horizontal shake `±6px`, `300ms`, 3 oscillations |
| Swap | Both items translate to new positions, `150ms ease-out` |
| View mode toggle | Shelf canvas `transform` with `400ms ease-in-out` |
| Undo/redo | Items flash briefly (opacity 0.5 → 1), `200ms` |

---

## Constraints & Edge Cases

| Scenario | Behavior |
|---|---|
| Item wider than shelf row | Blocked. Show rejection message. Play rejection sound. |
| Stacking pushes item above row ceiling | Blocked. Show: `"Stack too high for this row."` |
| Shelf shrunk with items outside new bounds | Items are clamped to nearest valid position. |
| Dragging item outside shelf canvas | Item snaps back to shelf edge during drag (constrained pointer tracking). |
| Number of rows reduced, items in deleted rows | Items from removed rows are moved to the nearest existing row (first row with space, else overflow tray). |
| localStorage unavailable (private mode) | Fall back to in-memory only. Show a subtle banner: `"Saving unavailable in private mode."` |
| Empty shelf | Show a dashed-border drop hint inside each row: `"Drag items here"` |
| Undo past empty state | Undo button disabled. History does not go below initial state. |

---

## Acceptance Criteria

### Must Have (MVP)
- [ ] Shelf resizes in real-time via sliders
- [ ] 1–5 row support with correct proportional heights
- [ ] All 8 shapes render correctly as SVGs
- [ ] Items are placed with gravity snap (floor or top of item below)
- [ ] Collision detection prevents overlap
- [ ] Overflow detection blocks placement with feedback
- [ ] Drag and drop repositions items with gravity snap on drop
- [ ] Swap mechanic works when items overlap on drop
- [ ] Item labels shown and editable by double-click
- [ ] Right-click context menu (rename, recolor, remove)
- [ ] Save up to 10 named layouts to localStorage
- [ ] Load and delete saved layouts
- [ ] Auto-restore on page refresh
- [ ] Undo/redo (50 levels) with keyboard shortcuts
- [ ] 3D CSS perspective toggle
- [ ] Sound effects for all major events
- [ ] Sound on/off toggle
- [ ] Status bar showing item count and fill %

### Nice to Have (post-MVP)
- [ ] Export shelf as PNG (using `html2canvas`)
- [ ] Shareable URL with compressed state in query string
- [ ] Mobile touch support (pointer events should already cover this)
- [ ] Accessibility: keyboard navigation to move items between rows
- [ ] Dark mode (CSS variable swap)
- [ ] Item resize handles (drag corner to resize placed item)
