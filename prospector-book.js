export const PROSPECTOR_BOOK = Object.freeze({
 id:'prospectors-guide',name:'The Prospector’s Guide to Gold and Diamonds',price:999,
 priceId:process.env.PROSPECTOR_PRICE_ID||'',
 paymentLinkId:process.env.PROSPECTOR_PAYMENT_LINK_ID||'',
 paymentLink:process.env.PROSPECTOR_PAYMENT_LINK_URL||''
});
export const PROSPECTOR_FORMATS=Object.freeze({epub:['prospectors-guide-to-gold-and-diamonds.epub','application/epub+zip']});
