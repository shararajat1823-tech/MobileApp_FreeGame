// Use the installed Chrome build when no channel is specified.
const {chromium}=require('playwright')
const launch=chromium.launch.bind(chromium)
chromium.launch=(opts={})=>launch({...opts,channel:opts.channel??process.env.PLAYWRIGHT_CHANNEL})
