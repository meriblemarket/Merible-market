// Store catalog. eBooks are generated from the Merible book build (books.py); everything else is a preview listing.
// Price and availability for eBooks come from ebook-config.js and live Stripe verification (see server.js).
export const products = [
 {
  "id": "sword-of-ashes",
  "name": "The Sword of Ashes — Book One",
  "subtitle": "Book One of The Sword of Ashes",
  "series": "Fiction",
  "author": "D. R. Ashborne",
  "coverTitle": "The Sword of Ashes",
  "coverImage": "/media/covers/the-sword-of-ashes.webp",
  "description": "A dying ship. A stolen crown. A boy with no past who can read a language dead for eleven thousand years.",
  "blurb": [
   "The Federation cruiser Nessus is running for her life with the royal heirs of Corvane aboard — and one passenger who appears on no list at all: Ashen, a boy found in the snow above a mountain village who does not know where he came from. When a collapsing wormhole throws the ship into Imperial space and her crew is taken, Ashen is found by Aeryn, a machine prince who has hidden in the cruiser’s systems for six years. Together they free the prisoners and steal an Imperial warship out from under its commander.",
   "Now the Empire wants its ship back, and the Red Communion — a cult that calls Ashen the Sleeper — will burn worlds to reach him. A voice sings in his bones. A seven-pointed crest appears wherever he goes. And eleven thousand years earlier, as the imperial capital of Vael Taris burns, an empress names a strange pale child in a cradle Ashen. The Sword of Ashes is a sweeping science fiction epic of memory, loyalty and the price of a crown."
  ],
  "highlights": [],
  "audience": "Readers of epic science fiction and space opera with mystery, found family and ancient secrets.",
  "pages": 399,
  "formats": [
   "pdf",
   "epub"
  ],
  "price": 999,
  "category": "eBooks",
  "kind": "digital",
  "status": "coming-soon",
  "icon": "▤"
 },
 {
  "id": "broken-crown",
  "name": "The Broken Crown — Book Two",
  "subtitle": "Book Two of The Sword of Ashes",
  "series": "Fiction",
  "author": "D. R. Ashborne",
  "coverTitle": "The Broken Crown",
  "coverImage": "/media/covers/the-broken-crown.webp",
  "description": "If the child survives, do not return him to the throne. Teach him to refuse it.",
  "blurb": [
   "The trail of the seven ancient houses led Ashen, Aeryn and the crew of the stolen cruiser Vigilant to Black Meridian — where their enemy left a message waiting: the Red Communion has already been there.",
   "As the Communion spreads its gospel and a second sovereign rises, the search for the truth about Ashen leads to a frozen world, a prison beneath the ice and the Continuity Throne, where an empire that fell eleven thousand years ago is still waiting for its heir. Told across the present war and the empire’s final days, Book Two of The Sword of Ashes reveals the betrayal that broke the crown — and forces Ashen to decide whether to claim it."
  ],
  "highlights": [],
  "audience": "Readers who finished The Sword of Ashes, and fans of epic science fiction series.",
  "pages": 295,
  "formats": [
   "pdf",
   "epub"
  ],
  "price": 999,
  "category": "eBooks",
  "kind": "digital",
  "status": "coming-soon",
  "icon": "▤"
 },
 {
  "id": "build-it-to-learn-it",
  "name": "Build It to Learn It",
  "subtitle": "Bash and Python Through 16 Real Projects",
  "series": "Technology",
  "author": "D. R. Ashborne",
  "coverTitle": "Build It to Learn It",
  "coverImage": "/media/covers/build-it-to-learn-it.webp",
  "description": "Stop doing tutorials. Start building tools you will actually use.",
  "blurb": [
   "The fastest way to learn programming is to build something you need. Build It to Learn It teaches Bash and Python through 16 complete, genuinely useful projects — each one explained line by line, tested, and ready to adapt.",
   "Start in the terminal with a system report card, a folder cleaner, rotating backups, disk-space alerts, a safe bulk renamer, a log analyzer and a one-command new-computer setup. Move to Python for a password generator, expense tracker, duplicate-file finder, terminal weather forecast, website monitor, Excel report builder, PDF toolkit and a habit-tracker web app. Finish by combining both into homebase, your own monitoring dashboard. All source code is included as a download."
  ],
  "highlights": [
   "16 real projects, from a system report to a full web dashboard",
   "Bash fundamentals: variables, loops, functions, cron, safe file handling",
   "Python fundamentals: files, APIs, CSV and Excel, PDFs, web apps with Flask",
   "Every program explained line by line, with “make it yours” challenges",
   "Bash and Python cheat sheets",
   "Complete source code for every project (ZIP download)"
  ],
  "audience": "Beginners who know a little about computers and want practical skills, and self-taught coders who learn best by doing.",
  "pages": 170,
  "formats": [
   "pdf",
   "epub",
   "code"
  ],
  "price": 999,
  "category": "eBooks",
  "kind": "digital",
  "status": "coming-soon",
  "icon": "▤"
 },
 {
  "id": "build-your-own-linux",
  "name": "Build Your Own Linux",
  "subtitle": "Learn How an Operating System Really Works — a Hands-On Gentoo Build That Teaches the Command Line, Bash and Python",
  "series": "Technology",
  "author": "D. R. Ashborne",
  "coverTitle": "Build Your Own Linux",
  "coverImage": "/media/covers/build-your-own-linux.webp",
  "description": "Build an operating system by hand and finally understand how computers work.",
  "blurb": [
   "Most people use Linux for years without knowing what happens between pressing the power button and seeing a prompt. In Build Your Own Linux you find out by building a working Gentoo system yourself, safely inside a virtual machine.",
   "Layer by layer, you will set up your lab, watch the machine boot, partition and format disks, unpack a userland, configure compilers and USE flags, step inside with chroot, learn Portage, configure and compile your own kernel, set up users, networking, services and a bootloader — and boot into a system you understand completely. Along the way, Bash and Python tips turn every step into lasting command-line skill."
  ],
  "highlights": [
   "A complete Gentoo build inside a free virtual machine",
   "Firmware, bootloaders, kernels, init systems and the shell explained",
   "Disks, partitions, filesystems, chroot and Portage, hands-on",
   "Configure and compile your own Linux kernel",
   "Bash and Python tips woven through every chapter",
   "Command cheat sheet, recovery guide and kernel options checklist"
  ],
  "audience": "Curious Linux users, IT and computer-science students, and anyone who wants to understand an operating system from the inside.",
  "pages": 111,
  "formats": [
   "pdf",
   "epub"
  ],
  "price": 999,
  "category": "eBooks",
  "kind": "digital",
  "status": "coming-soon",
  "icon": "▤"
 },
 {
  "id": "ebook-networking",
  "name": "Networking Made Practical",
  "subtitle": "A Hands-On Guide to Understanding, Building, and Troubleshooting Networks",
  "series": "Technology",
  "author": "D. R. Ashborne",
  "coverTitle": "Networking Made Practical",
  "coverImage": "/media/covers/networking-made-practical.webp",
  "description": "Finally understand the network you use every day — and fix it when it breaks.",
  "blurb": [
   "Wi-Fi that says “connected” but nothing loads. A printer nobody can find. A router full of settings with no explanations. Networking Made Practical turns the invisible plumbing of the internet into something you can see, reason about, and repair.",
   "Using plain-English analogies and real scenarios, D. R. Ashborne walks you from what a network actually is through IP addresses, ports, routers and NAT, DNS, DHCP, Wi-Fi channels, cabling, firewalls and VPNs. Then you put it to work: a step-by-step troubleshooting toolkit, a plan for building a home or small-office network from scratch, pointing a domain at a website, and keeping everything healthy over time."
  ],
  "highlights": [
   "How IP addresses, subnets, ports and protocols really work",
   "What your router, DNS and DHCP are doing behind the scenes",
   "Why Wi-Fi misbehaves — and how to pick channels and placement that work",
   "A repeatable troubleshooting method with the right command-line tools",
   "Building a home or small-office network, plus domains and hosting",
   "Real-world scenarios walked through, a glossary and an FAQ"
  ],
  "audience": "Home users, small-business owners, students and new IT staff who want practical networking knowledge without a textbook.",
  "pages": 70,
  "formats": [
   "pdf",
   "epub"
  ],
  "price": 999,
  "category": "eBooks",
  "kind": "digital",
  "status": "coming-soon",
  "icon": "▤"
 },
 {
  "id": "ebook-python",
  "name": "There’s Something About Python",
  "subtitle": "The Beginner’s Guide to Get the Snake",
  "series": "Technology",
  "author": "D. R. Ashborne",
  "coverTitle": "There’s Something About Python",
  "coverImage": "/media/covers/theres-something-about-python.webp",
  "description": "Your first program in ten minutes. Your first real project by the last page.",
  "blurb": [
   "Never programmed before? Think you are “not a math person”? Opened a tutorial and got lost immediately? There’s Something About Python was written for you.",
   "In friendly, plain-English chapters you will install Python, write your first program, and learn the building blocks every programmer uses: variables and types, decisions, loops, lists and dictionaries, functions, modules and files. You will learn to read error messages without panic, then put it all together by building a complete Guess the Number game — with upgrades like difficulty levels, attempt limits and replay. Sample solutions, a quick-reference chapter and a map of what to learn next keep you going."
  ],
  "highlights": [
   "Install Python and run your first program",
   "Variables, types, if/elif/else, loops, lists, dictionaries and functions",
   "Reading and writing files, using modules, and installing packages",
   "A calm, step-by-step approach to debugging",
   "Build a complete Guess the Number game, then upgrade it",
   "Practice challenges in every chapter, with worked sample solutions",
   "A one-page quick reference for everything you learned"
  ],
  "audience": "Complete beginners of any age who want to learn to code, automate a task or understand what programmers do.",
  "pages": 44,
  "formats": [
   "pdf",
   "epub"
  ],
  "price": 499,
  "category": "eBooks",
  "kind": "digital",
  "status": "coming-soon",
  "icon": "▤"
 },
 {
  "id": "ebook-vacant",
  "name": "Abandoned to Sold",
  "subtitle": "The Legal Guide to Finding, Acquiring, Rehabbing, and Selling Distressed Houses",
  "series": "Property & Rehabilitation",
  "author": "D. R. Ashborne",
  "coverTitle": "Abandoned to Sold",
  "coverImage": "/media/covers/abandoned-to-sold.webp",
  "description": "Turn the house nobody wants into the house everybody wants — legally.",
  "blurb": [
   "Every town has them: boarded windows, overgrown yards, a stack of notices on the door. Abandoned to Sold is the legal, step-by-step guide to turning those houses into finished homes and real profit — without the myths about “free houses” and adverse possession.",
   "You will learn what abandoned really means, how to find empty houses and track down their owners and heirs, and every lawful way to acquire them: direct purchase, estates, tax lien and tax deed sales, land banks, conservatorship and receivership, foreclosure auctions and bank-owned homes. Then the book takes you through due diligence, running the numbers, financing, insuring and securing the property, managing the rehab, selling for top dollar, and handling taxes and liability."
  ],
  "highlights": [
   "Why the “free house” myth fails — and the lawful paths that work",
   "Finding vacant houses and locating owners and heirs",
   "Tax sales, land banks, conservatorship, receivership and foreclosures",
   "Title, liens and inspection: due diligence that protects you",
   "Deal analysis, financing, insurance, rehab management and resale",
   "A 90-day action plan, worksheets, checklist and sample owner letter"
  ],
  "audience": "Beginning investors, house flippers and anyone who has driven past an empty house and wondered how to buy it.",
  "pages": 110,
  "formats": [
   "pdf",
   "epub"
  ],
  "price": 999,
  "category": "eBooks",
  "kind": "digital",
  "status": "coming-soon",
  "icon": "▤"
 },
 {
  "id": "ebook-rehab",
  "name": "From Zero to Valuable",
  "subtitle": "Property and Rehabilitation: A Practical Guide to Finding Distressed Properties, Executing Smart Rehabs, and Building Real Equity",
  "series": "Property & Rehabilitation",
  "author": "D. R. Ashborne",
  "coverTitle": "From Zero to Valuable",
  "coverImage": "/media/covers/from-zero-to-valuable.webp",
  "description": "Start with knowledge, discipline and a process — not a big bank account.",
  "blurb": [
   "The investors who win in real estate do not guess. They buy problems they know how to solve and create the value themselves. From Zero to Valuable gives beginners that process, from the first lesson to the first finished project.",
   "Learn to choose a market and write a buy box, find distressed and undervalued properties, estimate after-repair value, apply the 70% rule and a full cost stack, and finance a deal when you are starting near zero. Then plan and manage the rehab, spend where buyers actually pay, choose between selling, renting and refinancing (BRRRR), avoid the classic mistakes, and turn one project into a sustainable operation. A complete worked deal, BRRRR math, a sample scope of work, a glossary and four printable checklists keep every deal on track."
  ],
  "highlights": [
   "The value-creation mindset and the small team you need",
   "Markets, buy boxes and finding distressed properties",
   "ARV, the 70% rule, MAO and the full cost stack, with a worked example",
   "Hard money, private money, partnerships and other financing paths",
   "Scope, budget, contractors, change orders and quality control",
   "A complete deal worked start to finish, and BRRRR by the numbers",
   "Sample scope of work, glossary and four quick-reference checklists"
  ],
  "audience": "New and aspiring investors who want a clear, conservative process for their first fix-and-flip or BRRRR project.",
  "pages": 34,
  "formats": [
   "pdf",
   "epub"
  ],
  "price": 499,
  "category": "eBooks",
  "kind": "digital",
  "status": "coming-soon",
  "icon": "▤"
 },
 {
  "id": "ebook-tax",
  "name": "Tax Sales and Land Banks Explained",
  "subtitle": "A Practical Guide to Tax Liens, Tax Deeds, and Vacant-Property Purchases",
  "series": "Property & Rehabilitation",
  "author": "D. R. Ashborne",
  "coverTitle": "Tax Sales and Land Banks Explained",
  "coverImage": "/media/covers/tax-sales-and-land-banks-explained.webp",
  "description": "Know exactly what you are buying before you bid.",
  "blurb": [
   "A tax sale listing can look like a house for a few thousand dollars. It might be a lien that is redeemed in three months, a deed no title company will insure, or a lot with no legal access. Tax Sales and Land Banks Explained shows you how to tell the difference before you spend a dollar.",
   "This compact guide explains tax lien certificates, tax deeds and hybrid systems; how land banks transfer vacant property; and how to read a bidder packet, research a parcel, build a maximum bid and get from winning bid to usable property. Pennsylvania and Maryland serve as worked examples, and a full chapter helps property owners who have received a tax sale notice."
  ],
  "highlights": [
   "Lien states, deed states and hybrids — and why the label is not enough",
   "Pennsylvania upset, judicial and repository sales; Maryland certificates",
   "How land bank and side-yard programs work, and how to apply",
   "Parcel research, red flags and building a maximum bid",
   "A chapter for owners facing a tax sale",
   "Deal worksheet, checklists, glossary, FAQ and official sources"
  ],
  "audience": "First-time buyers, small investors, neighbors interested in a vacant lot, and owners who have received a tax sale notice.",
  "pages": 29,
  "formats": [
   "pdf",
   "epub"
  ],
  "price": 499,
  "category": "eBooks",
  "kind": "digital",
  "status": "coming-soon",
  "icon": "▤"
 },
 {
  "id": "prospectors-guide",
  "name": "The Prospector’s Guide to Gold and Diamonds",
  "subtitle": "How Mineral Deposits Form, Where to Find Them, How to Identify What You Find, and How to Get It Verified and Sold",
  "series": "Prospecting & Outdoors",
  "author": "D. R. Ashborne",
  "coverTitle": "The Prospector’s Guide to Gold and Diamonds",
  "coverImage": "/media/covers/prospectors-guide-to-gold-and-diamonds.webp",
  "description": "From the first pan of gravel to a verified, sold find.",
  "blurb": [
   "Gold and diamonds are still waiting in American streams, deserts and craters — and you are allowed to look for them, if you know where and how. The Prospector’s Guide to Gold and Diamonds is a complete, practical field guide for the curious beginner.",
   "Learn how deposits form and how to read geologic maps before you dig. Understand who owns the ground, how claims and public land rules work, and how to stay safe. Master panning, sluicing, metal detecting, dry washing and sieving for diamonds. Then learn to tell real finds from look-alikes, get gold assayed and stones verified by gemologists, and sell what you find for a fair price."
  ],
  "highlights": [
   "How gold and diamond deposits form, and how to read the map before you dig",
   "Land ownership, claims and access rules explained in plain English",
   "Field safety, gear lists and step-by-step panning, sluicing and detecting",
   "Where to search for gold and diamonds in the United States",
   "Tests that separate real finds from fool’s gold and glass",
   "Getting finds verified — and selling gold and gemstones safely"
  ],
  "audience": "Weekend prospectors, rockhounds, campers and anyone who has ever wondered whether there is gold in the creek.",
  "pages": 95,
  "formats": [
   "pdf",
   "epub"
  ],
  "price": 999,
  "category": "eBooks",
  "kind": "digital",
  "status": "coming-soon",
  "icon": "▤"
 },
 {
  "id": "hub",
  "photo": {
   "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/USB-C_Hubb_5_portar.jpg/960px-USB-C_Hubb_5_portar.jpg",
   "source": "https://commons.wikimedia.org/wiki/File:USB-C_Hubb_5_portar.jpg",
   "author": "Khalid Bencherifa",
   "license": "https://creativecommons.org/licenses/by-sa/4.0/",
   "licenseLabel": "CC BY-SA 4.0",
   "caption": "Example: 5-port USB-C hub"
  },
  "name": "USB-C 7-in-1 Hub",
  "price": 3999,
  "category": "Accessories",
  "icon": "⌘",
  "description": "Expand your workspace with a compact multiport adapter."
 },
 {
  "id": "keyboard",
  "photo": {
   "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/RK68.jpg/960px-RK68.jpg",
   "source": "https://commons.wikimedia.org/wiki/File:RK68.jpg",
   "author": "EpicShadowz",
   "license": "https://creativecommons.org/licenses/by-sa/4.0/",
   "licenseLabel": "CC BY-SA 4.0",
   "caption": "Example: RK68 mechanical keyboard"
  },
  "name": "Compact Mechanical Keyboard",
  "price": 5999,
  "category": "Computing",
  "icon": "⌨",
  "description": "A compact layout for a clean desktop setup."
 },
 {
  "id": "charger",
  "photo": {
   "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/TUNEMAXGaNCharger.png/500px-TUNEMAXGaNCharger.png",
   "source": "https://commons.wikimedia.org/wiki/File:TUNEMAXGaNCharger.png",
   "author": "しろうるり",
   "license": "https://creativecommons.org/licenses/by-sa/4.0/",
   "licenseLabel": "CC BY-SA 4.0",
   "caption": "Example: GaN wall charger"
  },
  "name": "65W USB-C Charger",
  "price": 3499,
  "category": "Accessories",
  "icon": "⚡",
  "description": "Portable power for compatible USB-C devices."
 },
 {
  "id": "headset",
  "photo": {
   "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.jpg/500px-Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.jpg",
   "source": "https://commons.wikimedia.org/wiki/File:Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.jpg",
   "author": "www.digitalpush.net",
   "license": "https://creativecommons.org/licenses/by/4.0/",
   "licenseLabel": "CC BY 4.0",
   "caption": "Example: Sony wireless headphones"
  },
  "name": "Wireless Headphones",
  "price": 4999,
  "category": "Audio",
  "icon": "♫",
  "description": "Everyday wireless listening for work and travel."
 },
 {
  "id": "power-bank",
  "name": "USB-C Power Bank",
  "price": 2999,
  "category": "Accessories",
  "icon": "⚡",
  "description": "Portable backup power for compatible phones and other USB-C devices.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/power-bank.webp",
   "caption": "Illustrative power bank photo"
  }
 },
 {
  "id": "phone-stand",
  "name": "Adjustable Phone & Tablet Stand",
  "price": 1499,
  "category": "Accessories",
  "icon": "▣",
  "description": "A foldable desktop stand for hands-free viewing.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/phone-stand.webp",
   "caption": "Illustrative phone stand photo"
  }
 },
 {
  "id": "cable-organizer",
  "name": "Desk Cable Organizer Kit",
  "price": 1299,
  "category": "Accessories",
  "icon": "⌘",
  "description": "A compact kit for organizing charging and desk cables.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/cable-organizer.webp",
   "caption": "Illustrative cable organizer photo"
  }
 },
 {
  "id": "wireless-mouse",
  "name": "Wireless Ergonomic Mouse",
  "price": 2499,
  "category": "Computing",
  "icon": "◈",
  "description": "A cordless mouse concept for everyday work and study.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/wireless-mouse.webp",
   "caption": "Illustrative wireless mouse photo"
  }
 },
 {
  "id": "laptop-stand",
  "name": "Adjustable Laptop Stand",
  "price": 3499,
  "category": "Computing",
  "icon": "▱",
  "description": "An elevated desktop stand for a comfortable workspace.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/laptop-stand.webp",
   "caption": "Illustrative laptop stand photo"
  }
 },
 {
  "id": "ssd-enclosure",
  "name": "USB-C M.2 SSD Enclosure",
  "price": 2999,
  "category": "Computing",
  "icon": "▤",
  "description": "A portable enclosure concept for compatible M.2 solid-state drives.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/ssd-enclosure.webp",
   "caption": "Illustrative ssd enclosure photo"
  }
 },
 {
  "id": "earbuds",
  "name": "Wireless Earbuds",
  "price": 3999,
  "category": "Audio",
  "icon": "♫",
  "description": "Compact wireless listening for everyday use.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/earbuds.webp",
   "caption": "Illustrative earbuds photo"
  }
 },
 {
  "id": "desktop-mic",
  "name": "USB Desktop Microphone",
  "price": 4999,
  "category": "Audio",
  "icon": "♩",
  "description": "A desktop microphone concept for calls, recording and streaming.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/desktop-mic.webp",
   "caption": "Illustrative desktop mic photo"
  }
 },
 {
  "id": "gaming-mousepad",
  "name": "Extended Gaming Desk Mat",
  "price": 1999,
  "category": "Gaming",
  "icon": "▰",
  "description": "A large desktop mat for keyboard and mouse setups.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/gaming-mousepad.webp",
   "caption": "Illustrative gaming mousepad photo"
  }
 },
 {
  "id": "controller-stand",
  "name": "Gaming Controller Display Stand",
  "price": 1699,
  "category": "Gaming",
  "icon": "◇",
  "description": "A display stand concept for compatible game controllers.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/controller-stand.webp",
   "caption": "Illustrative controller stand photo"
  }
 },
 {
  "id": "precision-toolkit",
  "name": "Precision Electronics Toolkit",
  "price": 2499,
  "category": "Maker & DIY",
  "icon": "⚙",
  "description": "A small hand-tool kit concept for electronics maintenance and maker projects.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/precision-toolkit.webp",
   "caption": "Illustrative precision toolkit photo"
  }
 },
 {
  "id": "electronics-parts-box",
  "name": "Electronics Component Organizer",
  "price": 1999,
  "category": "Maker & DIY",
  "icon": "▦",
  "description": "A compartment storage box for small components and accessories.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/electronics-parts-box.webp",
   "caption": "Illustrative electronics parts box photo"
  }
 },
 {
  "id": "printed-cable-clips",
  "name": "Merible Cable Clip Set",
  "price": 999,
  "category": "Merible Originals",
  "icon": "⌘",
  "description": "A planned original 3D-printed desk cable management accessory.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/printed-cable-clips.webp",
   "caption": "Illustrative printed cable clips photo"
  }
 },
 {
  "id": "printed-desk-dock",
  "name": "Merible Modular Desk Dock",
  "price": 2499,
  "category": "Merible Originals",
  "icon": "▣",
  "description": "A planned original 3D-printed organizer for everyday desk essentials.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/printed-desk-dock.webp",
   "caption": "Illustrative printed desk dock photo"
  }
 },
 {
  "id": "ashes-bookmark",
  "name": "The Sword of Ashes Collector Bookmark",
  "price": 699,
  "category": "Merible Originals",
  "icon": "✦",
  "description": "A planned collectible bookmark inspired by the Merible Studios science fiction series.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/ashes-bookmark.webp",
   "caption": "Illustrative ashes bookmark photo"
  }
 },
 {
  "id": "ashes-art-print",
  "name": "The Sword of Ashes Art Print",
  "price": 1999,
  "category": "Merible Originals",
  "icon": "✦",
  "description": "A planned original illustrated print inspired by the world of Ashen.",
  "status": "coming-soon",
  "photo": {
   "src": "/media/products/ashes-art-print.webp",
   "caption": "Illustrative ashes art print photo"
  }
 }
];
