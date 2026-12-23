# Ancestral: the next seasons

## 0.5.0 — local-only

Character design now has separate hair layers, fitted eyewear, simpler shading, independent face, eye, nose and eyebrow shapes, additional beard lengths and hats. A custom relationship is presented as a single saved value for that profile only.

Birthday and age are optional private profile fields, and birthdays dynamically determine age. Sex and automatic age appearance guide the initial pixel character without limiting manual customization. Unknown sex defaults to female; legacy relationship labels and data are kept.

The character creator provides individual appearance customization with face, hair, hats, glasses, shirts, bottoms, shoes, colors and visual presets. Full-body and portrait renders derive from the same locally stored appearance; legacy presets remain compatible.

The first row is live. Keep a private notebook about interests, knowledge, capabilities, and what you might enjoy building together. Each relationship is ordinary data; any number of contacts may have the same relationship type, including Spouse. The discovery hearts count notebook activity and associated ideas, not affection or personal worth.

One point each for a populated interests, knowledge, skills, or general-notes field; each categorized private note; and each venture associated with that person. One more point per 30 words. Eight hearts is the display ceiling; the notebook can keep growing. Editing or deleting notes recalculates hearts.

GitHub references and harvest-goal settings are real local data. All other connectivity is explicitly a stub, not a fake sign-in, revenue event, or invitation.

## Second row — working together

- Add optional invitations and accounts, not necessary for solo local use.
- An accepted invite should reconcile the two people’s identities: if Jason has a profile for Cindy, and Cindy accepts, her device should gain a corresponding Jason profile. Preserve each person's own notes, profile choices, and existing local data.
- Add local-first synchronization (YHWH Cloud / ownCloud / Nextcloud / WebDAV-style approach to be investigated when needed). Keep shared venture spaces and local-private notes distinct. No automatic publication of private notes; users intentionally share chosen ideas, events, tasks, links and updates.
- Show row 2 only after an actual accepted invitation. Fill it by a simple count of shared communication and contributions (with a ceiling; avoid scoring private SMS or duplicated events). Store sync events with stable identifiers to avoid double-counting and handle offline reconciliation.

## Third row — earning together

- Show row 3 only after a verified first dollar of actual shared venture revenue, not from proposed funding, test payments, promises, or manual notes.
- Start from a configurable shared-revenue goal, default $1,000; allow $100, $1,000, $10,000 and custom values. The setting exists locally now.
- Provide a workshop of shared resources: GitHub repositories/code, Cloudflare deployments, project files, apps, payment providers such as Stripe, and other collaboration tools. Start with links rather than holding secrets. Later use explicitly authorized scoped connections and respect each service's account/access controls, never store or transmit API credentials in notes.
- When an integration eventually exists, transform verified settled revenue events into milestone progress and account for refunds, duplicates, currency, and test mode. Use per-venture attribution, not unrelated personal revenue.

No server, login, invite delivery, connected third-party accounts, or transaction polling is implemented in this version. The release is deliberately useful to Jason on one Android phone first.
