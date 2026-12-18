# Ebook checkout and delivery

`ebook-config.js` lists every ebook: its price, its Stripe Payment Link, the private files a buyer receives and the download page Stripe returns them to. `catalog.js` holds the store copy for each book (title, subtitle, author, description, full blurb, highlights, audience, page count and cover).

## The catalog (December 2026)

| Site id | Title | Files | Price | Stripe link |
|---|---|---|---|---|
| `sword-of-ashes` | The Sword of Ashes (Book One) | PDF, EPUB | $9.99 | configured |
| `broken-crown` | The Broken Crown (Book Two) | PDF, EPUB | $9.99 | configured |
| `build-it-to-learn-it` | Build It to Learn It | PDF, EPUB, source-code ZIP | $9.99 | configured |
| `build-your-own-linux` | Build Your Own Linux | PDF, EPUB | $9.99 | configured |
| `ebook-vacant` | Abandoned to Sold | PDF, EPUB | $9.99 | configured |
| `prospectors-guide` | The Prospector’s Guide to Gold and Diamonds | PDF, EPUB | $9.99 | configured |
| `ebook-networking` | Networking Made Practical | PDF, EPUB | $9.99 | configured |
| `ebook-python` | There’s Something About Python | PDF, EPUB | $4.99 | configured |
| `ebook-rehab` | From Zero to Valuable | PDF, EPUB | $4.99 | configured |
| `ebook-tax` | Tax Sales and Land Banks Explained | PDF, EPUB | $4.99 | configured |
| `cybersecurity-for-normal-people` | Cybersecurity for Normal People | PDF, EPUB | $9.99 | configured |
| `side-business-autopilot` | The Side Business Autopilot | PDF, EPUB, scripts ZIP | $9.99 | configured |
| `transient-time-tree` | The Transient Time Tree | PDF, EPUB | $9.99 | configured |
| `ai-side-hustle-playbook` | The AI Side Hustle Playbook – Expanded Edition | PDF, EPUB | $9.99 | configured |
| `beginners-guide-to-building-wealth` | The Beginner's Guide to Building Wealth | PDF, EPUB | $9.99 | configured |

`from-zero-to-live` is no longer listed in the catalog. Its entry stays in `ebook-config.js` with `listed: false` so anyone who bought it in the last 30 days can still download it. Its Payment Links are deactivated in Stripe, so it can no longer be bought.

## How a title becomes purchasable

The catalog shows a Buy button only after the live server verifies, every minute, that the title's Payment Link is active and live, has exactly one line item at the configured price and quantity 1, has automatic tax on, redirects after payment to exactly the title's `downloadPage`, and that every file in its `formats` exists in `private/ebooks/`. A configured link alone does not make a title available.

Files for the existing Payment Links now include a PDF. No Stripe change is needed for that: buyers simply get an extra download button.

### Opening sales for the four new titles

For each title marked **needed** above:

1. In Stripe, create a product and a one-time USD price at the amount shown.
2. Create a Payment Link for that price with quantity 1 and automatic tax on.
3. Under *After payment*, choose *Don't show confirmation page* and redirect to the title's `downloadPage`, for example `https://merible.com/download.html?book=ebook-networking&session_id={CHECKOUT_SESSION_ID}`.
4. Paste the price ID (`price_…`), Payment Link ID (`plink_…`) and the link URL into the title's entry in `ebook-config.js`, and redeploy. If you use a different price, change `price` there too (in cents).

## Updating a book

Replace the file in `private/ebooks/` with the same name and redeploy. Keep paid files out of `public/`.

## Validation

`npm test` checks every configuration: distinct routes and links, every listed title in the catalog with a cover, every promised file present, titles without a link staying "coming soon", and each configured link's purchase, redirect and cross-book rejection rules with mocked Stripe records. Mocked payment tests do not constitute a real customer payment test.
