// Each title is enabled only after its Stripe link and local delivery files pass validation.
const epub = file => ({epub:[file,'application/epub+zip']});
export const BOOKS = [
 {id:'from-zero-to-live',name:'From Zero to Live',price:999,priceId:'price_1Ugc50QYLFF9CXvfgRTjwO1p',paymentLinkId:'plink_1Ugc8JQYLFF9CXvfVFRFFkMW',paymentLink:'https://buy.stripe.com/fZu4gBgCE83D2MNe2c8k800',formats:{pdf:['from-zero-to-live.pdf','application/pdf'],epub:['from-zero-to-live.epub','application/epub+zip'],starter:['northstar-starter.zip','application/zip']}},
 {id:'prospectors-guide',name:'The Prospector’s Guide to Gold and Diamonds',price:999,formats:epub('prospectors-guide-to-gold-and-diamonds.epub')},
 {id:'build-your-own-linux',name:'Build Your Own Linux',price:999,formats:epub('build-your-own-linux.epub')},
 {id:'ebook-vacant',name:'Abandoned to Sold',price:1499,formats:epub('abandoned-to-sold.epub')},
 {id:'sword-of-ashes',name:'The Sword of Ashes — Book One',price:499,formats:epub('sword-of-ashes.epub')},
 {id:'broken-crown',name:'The Broken Crown — Book Two',price:499,formats:epub('broken-crown.epub')}
];
