# Baccarat 3D — Implemented Features

- Punto Banco Baccarat with 8-deck shoe and full automatic third-card drawing rules
- Player (1:1), Banker (0.95:1), and Tie (8:1, pushes Player/Banker) betting
- 3D felt table with live cards, bankroll tracking, and Shoe History
- Table Felt and Card Back customization (localStorage) and Rules tab
- **Focus mode**: the header's `Focus` button (or `Alt+F`) hides the header and side panel so only the game field fills the screen; the gameplay controls that normally live in the side panel (marked `data-focus-keep`) move into a compact dock under the field, and `Exit focus` / `Esc` restores everything. Works on narrow screens, mirrors the online status and the Sound toggle in the focus bar, and `?focus` (or the remembered preference) opens straight into it.
- **Sound effects**: synthesised gameplay sounds (no audio files) for every meaningful moment — selections, moves, captures, dice, cards, chips, scoring, special events — plus a soft click on every button, the end-game jingles, and a header `Sound` toggle that is remembered across games (`localStorage['gf3d.sound']`).
