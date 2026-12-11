# Three-objective quest tracking (R4-12-18)

Existing story and Sơn Hà panels showed objectives but did not let a player retain three selected goals. This component adds pin controls to their existing cards and a compact shared tracker above the story panel.

The tracker stores only up to three canonical quest IDs under the existing account-scoped preference owner and current character ID. It resolves title, completion and progress through the existing story/campaign readers. It never initializes quests, advances time, claims rewards or calls the character writer. Unknown, future, uninitialized and already-completed new selections are refused; a previously pinned quest stays visible after completion until explicitly removed. The fourth pin is refused without evicting an existing objective. Corrupt preferences are ignored without a render-time write. A blocked preference write is detected by readback and reported rather than pretending it persisted.

Existing claim/visit/initialization handlers remain. A story pin refreshes an already-open story dialog; pinning in a page does not open a modal. All550 catalog entries, IDs, prices and rewards remain byte-equivalent at the catalog serialization boundary.

Fresh QA:12focused and52affected tests passed. Independent code review found no scoped blocker. Actual combined browser verification is still pending, including mobile layout and unchanged IndexedDB envelope. The small app initializer addition only exposes whether the story dialog is open; it is disjoint from the concurrently developed lazy-forge initializer.
