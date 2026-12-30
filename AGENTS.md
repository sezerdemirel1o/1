<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The phone app (`expo/`) reads and writes only through the operations in `src/routes/api/public/`, called via `expo/lib/api.gen.ts`: installed builds depend on that contract.
- The owner is the single Supabase Auth account with the `admin` role in `user_roles`; the phone turns a typed user name (no `@`) into that account's address (`expo/lib/admin.ts`). Every admin operation calls `requireAdmin` first.
- Customers are members: Supabase Auth e-mail and password accounts with a row in `profiles`, signed up from the phone (`expo/lib/account.tsx` holds the session and membership state for every screen).
- Pictures live in the private `media` bucket; tables store the file path and `loadCatalog` returns signed links, because the workspace blocks public buckets.
- `submitOrder` needs a signed-in member, is rate-limited per member, stores the member on the order and takes names and prices from the database, never from the request; row-level security lets members read only their own orders.
- Browser pages the phone links to (`/privacy`, `/reset-password`) are web routes whose links come from `getLinks`, never built on the phone.
