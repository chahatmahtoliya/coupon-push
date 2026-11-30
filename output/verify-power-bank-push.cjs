(async()=>{
const status=await fetch('https://api.github.com/repos/chahatmahtoliya/coupon-push/commits/fef51b746/status').then(r=>r.json());console.log(JSON.stringify({state:status.state,statuses:status.statuses?.map(s=>({context:s.context,state:s.state,description:s.description}))}));
const response=await fetch('https://couponpush.com/Power-Bank-Deals/?release=fef51b746',{headers:{'Cache-Control':'no-cache'}});const html=await response.text();console.log(JSON.stringify({http:response.status,liveRedesign:html.includes('pb-shopping'),livePicks:html.includes('Less searching. More charging.'),photoTags:html.split('class="coupon-card-v2-image"').length-1}));
})();
