// Ebook checkout and delivery.
// Each book sells through its own Stripe Payment Link. A Buy button appears only after the server confirms
// the live link, exact price, automatic tax, the post-payment redirect (downloadPage) and that every file
// listed in `formats` exists in private/ebooks/.
//
// Books with an empty paymentLinkId stay "coming soon". To open sales for one, create a Stripe Payment Link
// for its price with "After payment → Don't show confirmation page → redirect" set to its downloadPage, then
// paste the price ID, Payment Link ID (plink_...) and URL here.
//
// listed:false keeps delivery working for past buyers of a title that is no longer in the catalog.
export const EBOOKS = [
  {
    "id": "ebook-networking",
    "name": "Networking Made Practical",
    "price": 999,
    "priceId": "price_1UjnjgQYLFF9CXvfvh4KMp3s",
    "paymentLinkId": "plink_1Ujnk1QYLFF9CXvfbWbTyaeI",
    "paymentLink": "https://buy.stripe.com/28E7sN3PSes1cnncY88k80a",
    "formats": {
      "pdf": [
        "networking-made-practical.pdf",
        "application/pdf"
      ],
      "epub": [
        "networking-made-practical.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/ebook-networking",
    "downloadPage": "https://merible.com/download.html?book=ebook-networking&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "prospectors-guide",
    "name": "The Prospector’s Guide to Gold and Diamonds",
    "price": 999,
    "priceId": "price_1Ugep7QYLFF9CXvfQTuc8Nal",
    "paymentLinkId": "plink_1UgezJQYLFF9CXvfkApSvF48",
    "paymentLink": "https://buy.stripe.com/eVq14p3PS3NnevvbU48k807",
    "formats": {
      "pdf": [
        "prospectors-guide-to-gold-and-diamonds.pdf",
        "application/pdf"
      ],
      "epub": [
        "prospectors-guide-to-gold-and-diamonds.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/prospectors",
    "downloadPage": "https://merible.com/download.html?book=prospectors-guide&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "ebook-tax",
    "name": "Tax Sales and Land Banks Explained",
    "price": 499,
    "priceId": "price_1UjnjrQYLFF9CXvf1xWUcM62",
    "paymentLinkId": "plink_1Ujnk4QYLFF9CXvf2f4mdpWg",
    "paymentLink": "https://buy.stripe.com/7sY3cxgCE83D1IJ5vG8k80d",
    "formats": {
      "pdf": [
        "tax-sales-and-land-banks-explained.pdf",
        "application/pdf"
      ],
      "epub": [
        "tax-sales-and-land-banks-explained.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/ebook-tax",
    "downloadPage": "https://merible.com/download.html?book=ebook-tax&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "ebook-vacant",
    "name": "Abandoned to Sold",
    "price": 999,
    "priceId": "price_1Uger3QYLFF9CXvfTGspKrpW",
    "paymentLinkId": "plink_1UgeyrQYLFF9CXvfeA5oYA3K",
    "paymentLink": "https://buy.stripe.com/8x2fZj72497H877cY88k806",
    "formats": {
      "pdf": [
        "abandoned-to-sold.pdf",
        "application/pdf"
      ],
      "epub": [
        "abandoned-to-sold.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/ebook-vacant",
    "downloadPage": "https://merible.com/download.html?book=ebook-vacant&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "build-it-to-learn-it",
    "name": "Build It to Learn It",
    "price": 999,
    "priceId": "price_1UgerWQYLFF9CXvf95Kn3HXl",
    "paymentLinkId": "plink_1UgeyPQYLFF9CXvfEondhbux",
    "paymentLink": "https://buy.stripe.com/dRmeVfbik2Jj0EFf6g8k805",
    "formats": {
      "pdf": [
        "build-it-to-learn-it.pdf",
        "application/pdf"
      ],
      "epub": [
        "build-it-to-learn-it.epub",
        "application/epub+zip"
      ],
      "code": [
        "build-it-to-learn-it-code.zip",
        "application/zip"
      ]
    },
    "apiPrefix": "/api/books/build-it-to-learn-it",
    "downloadPage": "https://merible.com/download.html?book=build-it-to-learn-it&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "build-your-own-linux",
    "name": "Build Your Own Linux",
    "price": 999,
    "priceId": "price_1UgengQYLFF9CXvfStp9MEEL",
    "paymentLinkId": "plink_1UgezsQYLFF9CXvfNSLzsddc",
    "paymentLink": "https://buy.stripe.com/cNi28taeggA9aff4rC8k808",
    "formats": {
      "pdf": [
        "build-your-own-linux.pdf",
        "application/pdf"
      ],
      "epub": [
        "build-your-own-linux.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/build-your-own-linux",
    "downloadPage": "https://merible.com/download.html?book=build-your-own-linux&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "ebook-python",
    "name": "There’s Something About Python",
    "price": 499,
    "priceId": "price_1UjnjpQYLFF9CXvftv4SXyMt",
    "paymentLinkId": "plink_1Ujnk2QYLFF9CXvfwjwb7Vem",
    "paymentLink": "https://buy.stripe.com/dRm7sNaeg83DgDDf6g8k80b",
    "formats": {
      "pdf": [
        "theres-something-about-python.pdf",
        "application/pdf"
      ],
      "epub": [
        "theres-something-about-python.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/ebook-python",
    "downloadPage": "https://merible.com/download.html?book=ebook-python&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "ebook-rehab",
    "name": "From Zero to Valuable",
    "price": 499,
    "priceId": "price_1UjnjqQYLFF9CXvfRvUIE4NK",
    "paymentLinkId": "plink_1Ujnk3QYLFF9CXvfb7DwJUwB",
    "paymentLink": "https://buy.stripe.com/8x2cN7bikes1afff6g8k80c",
    "formats": {
      "pdf": [
        "from-zero-to-valuable.pdf",
        "application/pdf"
      ],
      "epub": [
        "from-zero-to-valuable.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/ebook-rehab",
    "downloadPage": "https://merible.com/download.html?book=ebook-rehab&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "sword-of-ashes",
    "name": "The Sword of Ashes",
    "price": 999,
    "priceId": "price_1UgetcQYLFF9CXvfNdagCIoA",
    "paymentLinkId": "plink_1UgexyQYLFF9CXvfXG7Dg4oh",
    "paymentLink": "https://buy.stripe.com/bJeaEZ868gA99bb9LW8k804",
    "formats": {
      "pdf": [
        "sword-of-ashes.pdf",
        "application/pdf"
      ],
      "epub": [
        "sword-of-ashes.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/sword-of-ashes",
    "downloadPage": "https://merible.com/download.html?book=sword-of-ashes&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "broken-crown",
    "name": "The Broken Crown",
    "price": 999,
    "priceId": "price_1UgeuCQYLFF9CXvfXPrrEfzI",
    "paymentLinkId": "plink_1UgexQQYLFF9CXvfrAgxLwRE",
    "paymentLink": "https://buy.stripe.com/7sYdRbeuw83D1IJbU48k803",
    "formats": {
      "pdf": [
        "broken-crown.pdf",
        "application/pdf"
      ],
      "epub": [
        "broken-crown.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/broken-crown",
    "downloadPage": "https://merible.com/download.html?book=broken-crown&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "from-zero-to-live",
    "name": "From Zero to Live",
    "price": 999,
    "priceId": "price_1Ugc50QYLFF9CXvfgRTjwO1p",
    "paymentLinkId": "plink_1Ugf0GQYLFF9CXvfbwBMhKLb",
    "paymentLink": "https://buy.stripe.com/00w14p9ac4Rr5YZf6g8k809",
    "formats": {
      "pdf": [
        "from-zero-to-live.pdf",
        "application/pdf"
      ],
      "epub": [
        "from-zero-to-live.epub",
        "application/epub+zip"
      ],
      "starter": [
        "northstar-starter.zip",
        "application/zip"
      ]
    },
    "apiPrefix": "/api",
    "downloadPage": "https://merible.com/download.html?session_id={CHECKOUT_SESSION_ID}",
    "listed": false
  },
  {
    "id": "cybersecurity-for-normal-people",
    "name": "Cybersecurity for Normal People",
    "price": 999,
    "priceId": "price_1UnmLyQYLFF9CXvfSOXiIfK3",
    "paymentLinkId": "plink_1UnmMEQYLFF9CXvfVNxAd6Rv",
    "paymentLink": "https://buy.stripe.com/00wcN7gCE97H2MNf6g8k80e",
    "formats": {
      "pdf": [
        "cybersecurity-for-normal-people.pdf",
        "application/pdf"
      ],
      "epub": [
        "cybersecurity-for-normal-people.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/cybersecurity-for-normal-people",
    "downloadPage": "https://merible.com/download.html?book=cybersecurity-for-normal-people&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "side-business-autopilot",
    "name": "The Side Business Autopilot",
    "price": 999,
    "priceId": "price_1UnmMLQYLFF9CXvfvvweMoas",
    "paymentLinkId": "plink_1UnmMNQYLFF9CXvfKwINwFnh",
    "paymentLink": "https://buy.stripe.com/9B6bJ3cmocjT877gak8k80f",
    "formats": {
      "pdf": [
        "the-side-business-autopilot.pdf",
        "application/pdf"
      ],
      "epub": [
        "the-side-business-autopilot.epub",
        "application/epub+zip"
      ],
      "code": [
        "autopilot.zip",
        "application/zip"
      ]
    },
    "apiPrefix": "/api/books/side-business-autopilot",
    "downloadPage": "https://merible.com/download.html?book=side-business-autopilot&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "transient-time-tree",
    "name": "The Transient Time Tree",
    "price": 999,
    "priceId": "price_1UnmMRQYLFF9CXvf7SCo3rie",
    "paymentLinkId": "plink_1UnmMTQYLFF9CXvf88vgasQF",
    "paymentLink": "https://buy.stripe.com/28EeVf1HKgA91IJ5vG8k80g",
    "formats": {
      "pdf": [
        "the-transient-time-tree.pdf",
        "application/pdf"
      ],
      "epub": [
        "the-transient-time-tree.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/transient-time-tree",
    "downloadPage": "https://merible.com/download.html?book=transient-time-tree&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "ai-side-hustle-playbook",
    "name": "The AI Side Hustle Playbook – Expanded Edition",
    "price": 999,
    "priceId": "price_1UnmMYQYLFF9CXvfUNReUcbn",
    "paymentLinkId": "plink_1UnmMaQYLFF9CXvffslvONKe",
    "paymentLink": "https://buy.stripe.com/00w3cx5Y083DbjjcY88k80h",
    "formats": {
      "pdf": [
        "the-ai-side-hustle-playbook-expanded.pdf",
        "application/pdf"
      ],
      "epub": [
        "the-ai-side-hustle-playbook-expanded.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/ai-side-hustle-playbook",
    "downloadPage": "https://merible.com/download.html?book=ai-side-hustle-playbook&session_id={CHECKOUT_SESSION_ID}"
  },
  {
    "id": "beginners-guide-to-building-wealth",
    "name": "The Beginner's Guide to Building Wealth",
    "price": 999,
    "priceId": "price_1UnmMfQYLFF9CXvfJb7gHPGU",
    "paymentLinkId": "plink_1UnmMgQYLFF9CXvfr3yiJlBc",
    "paymentLink": "https://buy.stripe.com/7sY3cx3PSgA92MN4rC8k80i",
    "formats": {
      "pdf": [
        "the-beginners-guide-to-building-wealth.pdf",
        "application/pdf"
      ],
      "epub": [
        "the-beginners-guide-to-building-wealth.epub",
        "application/epub+zip"
      ]
    },
    "apiPrefix": "/api/books/beginners-guide-to-building-wealth",
    "downloadPage": "https://merible.com/download.html?book=beginners-guide-to-building-wealth&session_id={CHECKOUT_SESSION_ID}"
  }
];
