# Product entry contracts

- Performance entry parsing preserves a selected unit on the overview; other views require an explicit whole-business entry, preventing silently broadened totals.
- Pipeline entry parsing starts sale preparation only with an explicit intent and valid exact contact; navigation never creates a sale.
- Recovery-link failures send users to the explicit forgotten-password entry; password updates use the shared bounded wait and never auto-replay, so uncertain completion remains recoverable without claiming success.