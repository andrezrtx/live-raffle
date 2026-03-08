## Packages
framer-motion | For smooth participant entrance animations and the rolling winner reveal
canvas-confetti | For the winner reveal visual effect
@types/canvas-confetti | TypeScript definitions for canvas-confetti
uuid | For generating unique client identifiers for auto-registration
@types/uuid | TypeScript definitions for uuid

## Notes
- WebSockets connect to the native `/ws` path for real-time updates on participants and giveaway state.
- Auto-registration generates a random UUID and a fun random name in localStorage on first visit.
- Uses a dark-mode-first streaming aesthetic.
