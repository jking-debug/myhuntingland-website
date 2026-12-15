/* The whole email system on one page: every email we send, when, to whom, and whether it is live at launch or ready to activate.
   Also the email preference center that every marketing email links to. Prototype only: nothing is actually sent. */
(function () {
  const G = {
    acct: ['Account and security', 'Sent the moment something happens on an account. Always on.'],
    money: ['Money', 'Receipts, failed payments, dues and payouts. Always on.'],
    act: ['Activity', 'What happened on your property or lease. You choose which ones under Notifications.'],
    sum: ['Summaries', 'One tidy email instead of many small ones.'],
    life: ['Lifecycle', 'Helps new accounts get to their first win. Switches on at launch.'],
    news: ['Newsletters', 'Monthly and seasonal. People opt in. Switches on once we have an audience.'],
    out: ['Outreach', 'One-to-one outreach to landowners and partners who are not on MyHuntingLand yet.']
  };
  const FOOT_T = 'You are getting this because you have a MyHuntingLand account. Notification settings';
  const E = [
    /* account and security */
    ['e01', 'acct', 'Welcome and confirm your email', 'Right after sign-up', 'Everyone', 'live', 'Confirm your email to open your MyHuntingLand account', 'One tap and you are in.', ['Welcome, {name}. Tap the button to confirm your email and finish setting up.', 'The link works for 24 hours.'], 'Confirm my email'],
    ['e02', 'acct', 'Reset your password', 'On request', 'Everyone', 'live', 'Reset your MyHuntingLand password', 'This link expires in 1 hour.', ['Someone asked to reset the password for {email}. If it was you, choose a new one below.', 'If it was not you, ignore this email. Your password has not changed.'], 'Choose a new password'],
    ['e03', 'acct', 'New sign-in alert', 'Sign-in from a new device', 'Everyone', 'live', 'New sign-in to your account', 'Was this you?', ['We saw a sign-in from a new iPhone near Kerrville, TX.', 'If it was you, nothing to do. If not, secure your account now.'], 'Secure my account'],
    ['e04', 'acct', 'You were asked to manage a property', 'Owner sends a manager invite', 'Invited manager', 'live', 'Rene Vargas asked you to manage JK Ranch', 'Create your login to finish the rest.', ['Rene entered the property basics. Create your own login to finish the game, amenities, lease program and listing. It takes about 3 minutes.', 'The plan stays on Rene’s account.'], 'Create my login'],
    ['e05', 'acct', 'Invitation from a friend', 'Someone uses Invite in Refer and earn', 'Person invited', 'live', 'Rene Vargas invited you to MyHuntingLand', 'An online marketplace for hunting leases and day hunts, with integrated hunter and lease management tools.', ['Rene thinks MyHuntingLand could help you. Create a free account in a minute.', '“{note}”'], 'See what Rene sent'],
    /* money */
    ['e06', 'money', 'Plan receipt', 'Each monthly plan payment', 'Owners, managers', 'live', 'Receipt: $25 for your Lease manager plan', 'Thank you.', ['We charged $25 to your Visa ending 4242 for JK Ranch.', 'Next payment: Jan 2, 2027.'], 'View receipt'],
    ['e07', 'money', 'Payment failed, step 1 (day 0)', 'Card declined', 'Owners, managers', 'live', 'We could not charge your card', 'Update it to keep your listing live.', ['Your card ending 4242 was declined for JK Ranch. We will try again in 3 days.'], 'Update my card'],
    ['e08', 'money', 'Payment failed, step 2 (day 3)', 'Retry failed', 'Owners, managers', 'live', 'Second try failed. Your listing pauses in 4 days', 'Please update your card.', ['We tried again and the card was declined. Your listing will pause on Dec 9 unless the card is updated. Your hunters and data stay safe.'], 'Update my card'],
    ['e09', 'money', 'Payment failed, step 3 (day 7)', 'Final notice', 'Owners, managers', 'live', 'Your listing is paused', 'One step to turn it back on.', ['Your listing is paused because we could not charge your card. Update your card and it goes live again right away.'], 'Update my card'],
    ['e10', 'money', 'Dues reminder to hunters (5 steps)', '45, 14 and 3 days before, on the day, 7 days after', 'Hunters', 'live', 'Your 2027 dues are due Jan 15', 'Pay online in a minute.', ['Your 2027 membership at JK Ranch is {amount}, due Jan 15. Pay by Dec 31 to keep the early-bird rate.', 'Pay by card or bank transfer. No checks.'], 'Pay my dues'],
    ['e11', 'money', 'Dues receipt', 'After a hunter pays', 'Hunters and their manager', 'live', 'Payment received: $5,200', 'Your receipt is inside.', ['Thank you, {name}. Your 2027 dues are paid. Your receipt is saved in your account.'], 'View receipt'],
    ['e12', 'money', 'Referral fee earned and paid', 'Fee earned; payout sent', 'Referrers', 'live', 'You earned $100 for referring Hollis Ranch', 'It is on its way to your bank.', ['Hollis Ranch registered and paid its first month. Your fee is paid on Dec 18 to Chase ••6021.'], 'See my referrals'],
    /* activity */
    ['e13', 'act', 'New application', 'A hunter applies', 'Managers', 'live', 'Jordan Pike applied for a position at JK Ranch', 'Reply within 24 hours to keep the spot.', ['Party of 2, referred by Wes Calloway.', 'Hunters who hear back within a day are far more likely to accept.'], 'Review application'],
    ['e14', 'act', 'Application approved or declined', 'Manager decides', 'Hunters', 'live', 'Good news: JK Ranch approved your application', 'Sign your agreement to lock it in.', ['Rene approved your application. Review and sign the agreement online. It takes about a minute.'], 'Review and sign'],
    ['e15', 'act', 'Agreement ready to sign', 'Manager sends an agreement', 'Hunters', 'live', 'Your 2027 membership agreement is ready', 'It takes about a minute.', ['Review the terms and sign online. Your signed copy is saved in Documents.'], 'Review and sign'],
    ['e16', 'act', 'Signed copy', 'After signing', 'Both parties', 'live', 'Signed: your 2027 membership agreement', 'A copy is attached.', ['Both sides have signed. A copy is attached and saved in Documents.'], 'Open Documents'],
    ['e17', 'act', 'Day hunt booking confirmed', 'Booking confirmed', 'Hunters and hosts', 'live', 'Confirmed: Axis Day Hunt on Sat, Dec 12', 'Everything you need for the day.', ['Arrive by 5:30 AM. Meet at the lodge. Bring your license and a valid ID.', 'Directions and a gate code arrive 48 hours before.'], 'See my hunt'],
    ['e18', 'act', 'Day hunt reminders', '48 hours and morning of', 'Hunters', 'live', 'Your hunt is in 2 days', 'Weather, directions and gate code.', ['Forecast: 41° and clear. Gate code 4471. Park by the feeder barn.'], 'Get directions'],
    ['e19', 'act', 'Message received', 'Someone messages you', 'Managers, hunters', 'live', 'Rene sent you a message', 'Reply from your phone.', ['“The gate code changes Dec 1. I will send the new one the day before.”'], 'Reply'],
    ['e20', 'act', 'Work day reminder', '3 days and the evening before', 'Hunters', 'live', 'Work day Saturday: feeder refill', 'Meet at the lodge at 7 AM.', ['Bring gloves and a water jug. Your crew: Tom, Sam and Lee.'], 'See the plan'],
    ['e21', 'act', 'Announcement', 'Manager posts one', 'Hunters', 'live', 'Feeder refill weekend, Dec 5 and 6', 'From Rene at JK Ranch.', ['Meet at the lodge at 7 AM. Lunch is on the ranch.'], 'Read it'],
    /* summaries */
    ['e22', 'sum', 'Manager daily summary', 'Every morning at 7 AM (changeable)', 'Managers', 'live', 'Your day at JK Ranch: 1 thing needs you', 'Overdue dues, new applications and who is on the property.', ['1 payment is overdue. 2 applications are waiting. 3 hunters checked in yesterday.'], 'Open my dashboard'],
    ['e23', 'sum', 'Hunter weekly summary', 'Sunday evening', 'Hunters', 'live', 'This week at JK Ranch', 'Harvests, trail cameras and what is coming up.', ['3 harvests logged. New trail camera photos from the North Feeder. Work day next Saturday.'], 'Open the property'],
    /* lifecycle */
    ['e24', 'life', 'Finish registering (3 steps)', '1 hour, 1 day and 3 days after leaving registration', 'Unfinished sign-ups', 'ready', 'Your property is almost registered', 'Pick up where you left off.', ['You are on step 2 of 4. It takes about 3 more minutes, and everything is saved.'], 'Finish registering'],
    ['e25', 'life', 'Your listing is live', 'Listing published', 'Owners, managers', 'ready', 'JK Ranch is live. Here is what happens next', 'Share it and watch applications come in.', ['Hunters can now find you. Share your link, and we will notify you the minute someone applies.', 'Tip: listings with 8 or more photos get more applications.'], 'See my listing'],
    ['e26', 'life', 'First week tips (3 emails)', 'Days 2, 4 and 7 after registering', 'New owners, managers', 'ready', 'Three things that fill your leases faster', 'Short, practical, from real ranches.', ['Add your best photos. Answer applications within a day. Turn on text alerts so you never miss one.'], 'Open my dashboard'],
    ['e27', 'life', 'No applications after 14 days', 'Live 14 days, no applications', 'Owners, managers', 'ready', 'Let us take a look at your listing', 'Small changes that help.', ['Your listing has been live for 2 weeks. Hunters in your area respond to clearer pricing and more photos. Want a free review?'], 'Improve my listing'],
    ['e28', 'life', 'Renewal season', 'Nov 1 and Dec 1', 'Managers', 'ready', 'Renewal season: confirm who is coming back', 'Send renewal notices in one tap.', ['Most leases renew between Nov and Jan. Send renewal notices to your hunters and see who has confirmed.'], 'Start renewals'],
    ['e29', 'life', 'Win-back (hunters)', '60 days without a visit', 'Hunters', 'ready', 'New leases near you', 'Five properties added since you last looked.', ['Three new leases within 90 minutes of Houston, and two day hunts open this month.'], 'See new listings'],
    /* newsletters */
    ['e30', 'news', 'Texas Land Report (monthly)', '1st Tuesday, 10 AM Central', 'Owners, managers', 'ready', 'The Texas Land Report: December', 'Lease prices, what hunters want, and one thing to do this month.', ['Average annual lease by region from real listings. What hunters searched for most. One checklist for the month.'], 'Read the report'],
    ['e31', 'news', 'Field Notes (monthly)', '2nd Thursday, 6 PM Central', 'Hunters', 'ready', 'Field Notes: December', 'New leases, a county spotlight and a hunt-ready checklist.', ['Three new leases. A county spotlight. What to pack for a late-season sit.'], 'Read Field Notes'],
    ['e32', 'news', 'Season opener (seasonal)', 'A week before each season', 'Everyone who opted in', 'ready', 'General season opens Saturday', 'A one-minute checklist.', ['License, land permission, game plan and feeder check. Plus open day hunts this weekend.'], 'See open day hunts'],
    ['e33', 'news', 'Saved search alert', 'New listing matches', 'Hunters', 'ready', '2 new leases match your search', 'Kerr and Bandera counties, under $6,000.', ['A 320-acre low-fence lease in Kerr County, $4,800 a year. A 150-acre day hunt ranch in Bandera County.'], 'View matches'],
    ['e34', 'news', 'Product updates (quarterly)', 'Four times a year', 'Account holders', 'ready', 'What is new at MyHuntingLand', 'Three things we added this season.', ['Phone alerts that only buzz for what matters. Text and email preferences in one place. A referral program that pays.'], 'See what is new'],
    /* outreach */
    ['e35', 'out', 'Landowner outreach, email 1', 'Day 0', 'Landowners not on the platform', 'ready', 'A simple way to lease your land to hunters', 'Built for Texas landowners.', ['Hi {first}, I noticed {property} in {county} County. We help Texas landowners find vetted hunters and handle agreements and dues online.', 'Would a short call this week make sense?'], 'Book 15 minutes'],
    ['e36', 'out', 'Landowner outreach, email 2', 'Day 3', 'No reply', 'ready', 'Re: leasing {property}', 'A quick example.', ['A 600-acre ranch near {county} filled all 8 positions in 3 weeks. Here is what the listing looked like.'], 'See the example'],
    ['e37', 'out', 'Landowner outreach, email 3', 'Day 8', 'No reply', 'ready', 'What it costs, in one line', 'No surprises.', ['$25 a month per property, and hunters pay their own way. Nothing to pay until you list.'], 'See how it works'],
    ['e38', 'out', 'Landowner outreach, email 4 (last)', 'Day 14', 'No reply', 'ready', 'Should I close the loop?', 'Last note from me.', ['I will stop here. If leasing is ever on your list, you can start free at any time.'], 'Start free'],
    ['e39', 'out', 'Outfitter and guide outreach', 'Day 0, 4, 10', 'Guides, outfitters', 'ready', 'Sell day hunts without a monthly fee', '10% of each hunt, nothing else.', ['Cards charged for you, deposits handled, payouts to your bank. You keep control of who you take.'], 'List my day hunts'],
    ['e40', 'out', 'Referral partner outreach', 'Day 0, 7', 'Ag lenders, county agents, feed stores, realtors', 'ready', 'Refer landowners and earn a fee', 'A simple partnership.', ['Your clients with hunting land can earn from it, and you earn a fee for each one who lists.'], 'Become a partner']
  ];
  const find = function (id) { return E.filter(function (e) { return e[0] === id; })[0]; };
  const LIVE = function (e) { return e[5] === 'live'; };
  const KINDS = { acct: 'transactional', money: 'transactional', act: 'transactional', sum: 'transactional', life: 'lifecycle', news: 'marketing', out: 'outreach' };
  const CAL = [['January', 'Lease renewals and new leases for next season', 'Land Report: renewals checklist', 'Field Notes: how to pick a lease'], ['February', 'Off-season land work', 'Land Report: feeders, food plots, water', 'Field Notes: scouting before spring'], ['March', 'Spring turkey and the new year of leases', 'Land Report: what spring inquiries tell you', 'Field Notes: turkey season prep'], ['April', 'Wildlife and spring planting', 'Land Report: food plots that work', 'Field Notes: shed hunting and trail cameras'], ['May', 'Summer lease sales begin', 'Land Report: price your lease', 'Field Notes: summer scouting'], ['June', 'Open positions before fall', 'Land Report: fill your open spots', 'Field Notes: gear check'], ['July', 'Pre-season prep', 'Land Report: pre-season work day plan', 'Field Notes: dove season prep'], ['August', 'Dove and archery prep', 'Land Report: safety and guest rules', 'Field Notes: dove opener checklist'], ['September', 'Season opens', 'Land Report: opening weekend for managers', 'Field Notes: first-week sits'], ['October', 'Archery and rut', 'Land Report: hunter communication that works', 'Field Notes: rut tactics'], ['November', 'General season and renewals', 'Land Report: renewal season', 'Field Notes: general opener'], ['December', 'Late season and year-end', 'Land Report: year-end review and next-year pricing', 'Field Notes: late-season, plus gift ideas']];
  const SETUP = [
    ['Mail domains', 'Send from subdomains so one mistake never hurts the others: notifications from mail.myhuntingland.com, newsletters from news.myhuntingland.com, outreach from a separate look-alike domain.', 'Josh buys the extra domain; we add DNS'],
    ['Authentication', 'SPF, DKIM and DMARC on every sending domain. Start DMARC at monitor, then enforce.', 'CTO sets up with the email provider'],
    ['Email providers', 'Transactional (receipts, alerts, invites) through a developer email service built into the app. Newsletters, lifecycle and outreach through the marketing platform that holds our contacts. We recommend HubSpot, since Hummingbird already uses it.', 'Josh approves the accounts'],
    ['One-click unsubscribe', 'Every marketing email has a visible unsubscribe link and the one-click unsubscribe header. Opt-outs apply within 24 hours (the law allows 10 business days).', 'Built into every template'],
    ['Preference center', 'One page where people choose newsletters, offers and product updates. Receipts, security and billing cannot be turned off.', 'Built (see the page linked above)'],
    ['Physical address', 'Marketing emails must include a real mailing address. Use the business address once the LLC is formed.', 'Josh supplies it'],
    ['Consent', 'Account holders get account emails. Newsletters need opt-in (a checkbox at sign-up that is off by default for Texas hunters and on for owners, who can turn it off). Text messages need written consent and Twilio registration.', 'Built into sign-up'],
    ['Cold outreach rules', 'Only business contacts with a real reason to hear from us. Honest subject lines, clear sender, easy opt-out, a record of who asked to stop. Ask the attorney to review the sequence and the list source.', 'Attorney review'],
    ['Warm-up', 'New domains start small: 20 emails a day, then double every few days to the goal. Watch bounces under 2% and spam complaints under 0.1%.', 'CTO runs the schedule'],
    ['Seed tests', 'Send every new template to test inboxes (Gmail, Outlook, Apple Mail, phone) before it goes live. Check images, links and dark mode.', 'CTO'],
    ['Tracking', 'Delivery, opens, clicks, replies, unsubscribes and complaints into one dashboard. Opens are only a rough signal now, so we judge by clicks and replies.', 'CTO']
  ];

  function frame(e) {
    const mk = KINDS[e[1]] !== 'transactional';
    const body = e[8].map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    return '<div class="em-frame"><div class="em-hd"><div><b>From</b> MyHuntingLand &lt;' + (e[1] === 'out' ? 'rene@get.myhuntingland.com' : mk ? 'hello@news.myhuntingland.com' : 'notify@mail.myhuntingland.com') + '&gt;</div><div><b>Subject</b> ' + esc(e[6]) + '</div><div class="muted small">' + esc(e[7]) + '</div></div>' +
      '<div class="em-body"><div class="em-logo">myhuntingland.com</div><h2>' + esc(e[6]) + '</h2>' + body + '<p><span class="em-cta">' + esc(e[9]) + '</span></p></div>' +
      '<div class="em-tag">' + esc('MyHuntingLand: An online marketplace for hunting leases and day hunts, with integrated hunter and lease management tools.') + '</div><div class="em-ft">' + (mk ? 'MyHuntingLand · [Business mailing address] · <u>Unsubscribe</u> · <u>Email preferences</u>' : esc(FOOT_T)) + '</div></div>';
  }
  A.modals.emailprev = function (d) {
    const e = find(d.id); if (!e) return { html: '' };
    return { html: '<h3 id="mtitle">' + esc(e[2]) + '</h3><div class="row row-wrap mb8"><span class="badge ' + (LIVE(e) ? 'b-ok' : 'b-info') + '">' + (LIVE(e) ? 'Live at launch' : 'Ready to activate') + '</span><span class="badge b-mute">' + KINDS[e[1]] + '</span><span class="small muted">Sends: ' + esc(e[3]) + ' · To: ' + esc(e[4]) + '</span></div>' + frame(e) +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Close</button><button type="button" class="btn btn-primary" data-act="em-test" data-id="' + e[0] + '">Send me a test</button></div>' };
  };
  A.ACT['em-prev'] = function (t) { A.openModal('emailprev', { id: t.dataset.id }); };
  A.ACT['em-test'] = function (t) { const e = find(t.dataset.id); A.toast('Test sent to you: "' + (e ? e[6] : '') + '" (prototype).'); };
  A.ACT['em-tab'] = function (t) { A.S.emTab = t.dataset.id; A.render(false); window.scrollTo(0, 0); };

  function sysPage() {
    const tab = A.S.emTab || 'overview', live = E.filter(LIVE).length, tabs = [['overview', 'Overview'], ['catalog', 'Every email (' + E.length + ')'], ['calendar', 'Newsletter calendar'], ['setup', 'Setup checklist']];
    let body = '';
    if (tab === 'overview') {
      body = '<div class="kpis"><div class="kpi"><div class="k">Emails designed</div><div class="v">' + E.length + '</div><div class="s">Every one has a trigger and an audience</div></div><div class="kpi"><div class="k">Live at launch</div><div class="v">' + live + '</div><div class="s">Account, money, activity, summaries</div></div><div class="kpi"><div class="k">Ready to activate</div><div class="v">' + (E.length - live) + '</div><div class="s">Lifecycle, newsletters, outreach</div></div><div class="kpi"><div class="k">Phone, text, email</div><div class="v">3</div><div class="s">One preference for each type</div></div></div>' +
        '<div class="grid2 mt16">' + Object.keys(G).map(function (k) { const n = E.filter(function (e) { return e[1] === k; }); return '<div class="card"><div class="row between"><h3>' + G[k][0] + '</h3><span class="badge ' + (LIVE(n[0]) ? 'b-ok' : 'b-info') + '">' + (LIVE(n[0]) ? 'Live at launch' : 'Ready to activate') + '</span></div><p class="muted small">' + G[k][1] + '</p><p class="mb0">' + n.length + ' emails, such as <em>' + esc(n[0][2]) + '</em>' + (n[1] ? ' and <em>' + esc(n[1][2]) + '</em>' : '') + '.</p><button type="button" class="btn btn-sm mt8" data-act="em-tab" data-id="catalog">See them</button></div>'; }).join('') + '</div>' +
        '<div class="card mt16"><h3>How we decide where something goes</h3><div class="tblwrap"><table class="tbl"><thead><tr><th>If it is...</th><th>It goes by</th><th>Why</th></tr></thead><tbody><tr><td>Urgent (money overdue, request expiring)</td><td>Phone alert now, text if unread in 2 hours, and email</td><td>It costs the person something if they miss it.</td></tr><tr><td>Important (new application, booking, payment, message)</td><td>Phone alert and email. Held until morning during quiet hours.</td><td>They want to act quickly, not at 2 AM.</td></tr><tr><td>Helpful (check-ins, harvests, announcements)</td><td>In the app and the daily or weekly summary</td><td>Never ten emails when one will do.</td></tr><tr><td>A record (receipt, signed agreement)</td><td>Email, always</td><td>People need it later.</td></tr><tr><td>Marketing (newsletters, offers)</td><td>Email, only if they opted in</td><td>Keeps us out of the spam folder.</td></tr></tbody></table></div>' +
        '<p class="small muted mt8">Rules: no more than 1 marketing email a week to anyone. A person never gets a notification and an email about the same thing within an hour unless it is urgent. Every email has one job and one button.</p></div>' +
        '<div class="note note-blue mt16">' + ic('mail', 18) + '<span><strong>What is live on day one.</strong> Everything marked Live at launch works for accounts that already exist: sign-up and security, receipts and failed-payment notices, dues, applications, bookings and summaries. Lifecycle, newsletters and outreach switch on in order once the audience, the domain and the attorney review are in place. <button type="button" class="linkbtn" data-act="go" data-id="market-emailprefs">See the email preference page</button></span></div>';
    } else if (tab === 'catalog') {
      body = Object.keys(G).map(function (k) {
        return '<div class="card mt16"><div class="row between row-wrap"><h3>' + G[k][0] + '</h3><span class="small muted">' + G[k][1] + '</span></div><div class="tblwrap"><table class="tbl"><thead><tr><th>Email</th><th>When it sends</th><th>Who gets it</th><th>Status</th><th></th></tr></thead><tbody>' +
          E.filter(function (e) { return e[1] === k; }).map(function (e) { return '<tr><td><strong>' + esc(e[2]) + '</strong></td><td class="small">' + esc(e[3]) + '</td><td class="small">' + esc(e[4]) + '</td><td><span class="badge ' + (LIVE(e) ? 'b-ok' : 'b-info') + '">' + (LIVE(e) ? 'Live' : 'Ready') + '</span></td><td><button type="button" class="btn btn-sm" data-act="em-prev" data-id="' + e[0] + '">Preview</button></td></tr>'; }).join('') + '</tbody></table></div></div>';
      }).join('');
    } else if (tab === 'calendar') {
      body = '<div class="card mt16"><h3>Newsletter calendar</h3><p class="muted small">Two monthly newsletters: the Texas Land Report for owners and managers, and Field Notes for hunters. Themes follow the Texas hunting year. Confirm season dates with Texas Parks and Wildlife each year.</p><div class="tblwrap"><table class="tbl"><thead><tr><th>Month</th><th>Theme</th><th>Texas Land Report</th><th>Field Notes</th></tr></thead><tbody>' + CAL.map(function (r) { return '<tr><td><strong>' + r[0] + '</strong></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<p class="small muted mt8">Each issue: one story, one number from real MyHuntingLand data (for example the average lease price in a region), one thing to do, one button. Under 400 words.</p></div>';
    } else {
      body = '<div class="card mt16"><h3>Setup checklist</h3><p class="muted small">Everything needed so each email lands in the inbox, follows the law and can switch on in minutes.</p><div class="tblwrap"><table class="tbl"><thead><tr><th>Step</th><th>What it means</th><th>Who</th></tr></thead><tbody>' + SETUP.map(function (r) { return '<tr><td><strong>' + r[0] + '</strong></td><td class="small">' + r[1] + '</td><td class="small">' + r[2] + '</td></tr>'; }).join('') + '</tbody></table></div><p class="small muted mt8">I am not a lawyer. Have the Texas attorney review the consent, unsubscribe and outreach language before launch.</p></div>';
    }
    return '<main id="main" class="wrap"><div class="pagehead" style="margin-top:28px"><div><h1>Email system</h1><p>Every email MyHuntingLand sends, when it sends, who gets it, and what is live on day one. Team view, prototype.</p></div></div>' +
      '<div class="tabs" role="group" aria-label="Email system sections">' + tabs.map(function (t) { return '<button type="button" data-act="em-tab" data-id="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' + body + '</main>';
  }

  /* ---- email preference center (linked from every marketing email) ---- */
  const MP = [['newsOwner', 'Texas Land Report', 'Monthly: lease prices, what hunters want, one thing to do.'], ['newsHunter', 'Field Notes', 'Monthly: new leases, a county spotlight, hunt-ready checklists.'], ['season', 'Season openers and reminders', 'A short note a week before each season.'], ['product', 'Product updates', 'Four times a year.'], ['offers', 'Offers and featured listings', 'Occasional. Never more than one a week in total.']];
  const mp = function () { if (!A.S.mailPrefs) A.S.mailPrefs = { newsOwner: true, newsHunter: true, season: true, product: true, offers: false }; return A.S.mailPrefs; };
  function prefsPage() {
    const p = mp(), all = MP.every(function (m) { return !p[m[0]]; });
    return '<main id="main" class="wrap"><div class="card" style="max-width:680px;margin:24px auto"><h1 class="h2">Email preferences</h1><p class="muted">Choose what you hear from us. Receipts, security and billing emails always arrive, because you need them. You can also manage phone and text alerts in your <button type="button" class="linkbtn" data-act="go" data-id="market-home">notification settings</button>.</p>' +
      MP.map(function (m) { return '<label class="check ps-chk"><input type="checkbox" data-chg="mp-set" data-k="' + m[0] + '"' + (p[m[0]] ? ' checked' : '') + '><span><strong>' + m[1] + '</strong><br><span class="small muted">' + m[2] + '</span></span></label>'; }).join('') +
      '<div class="row row-wrap mt16"><button type="button" class="btn" data-act="mp-unsub">Unsubscribe from all marketing</button></div>' +
      (all ? '<div class="note note-blue mt16">' + ic('check', 18) + '<span>You are unsubscribed from all marketing email. You will still get receipts and account emails.</span></div>' : '') + '<p class="xs muted mt16">We act on this immediately. Prototype only.</p></div></main>';
  }
  A.CHG['mp-set'] = function (t) { mp()[t.dataset.k] = t.checked; A.render(false); A.toast('Saved.'); };
  A.ACT['mp-unsub'] = function () { const p = mp(); MP.forEach(function (m) { p[m[0]] = false; }); A.render(false); A.toast('Unsubscribed from all marketing email.'); };

  const _m = A.shell.market;
  A.shell.market = function () {
    const p = A.route.split('-')[1];
    if (p === 'emailsys') return marketHeader() + sysPage();
    if (p === 'emailprefs') return marketHeader() + prefsPage();
    return _m.apply(this, arguments);
  };
  const _f = A.footer;
  A.footer = function () { return _f.apply(this, arguments).replace('<button type="button" data-act="go" data-id="market-help">Help center</button>', '<button type="button" data-act="go" data-id="market-emailprefs">Email preferences</button><button type="button" data-act="go" data-id="market-emailsys">Email system</button><button type="button" data-act="go" data-id="market-help">Help center</button>'); };
  /* a pointer from the notification settings */
  const _np = notifPage;
  notifPage = function (who) { return _np.call(this, who).replace('<p class="xs muted mt8">Prototype: no real push, text or email is sent.</p></div>', '<div class="note note-blue mt16">' + ic('mail', 18) + '<span>Newsletters and offers are separate. <button type="button" class="linkbtn" data-act="go" data-id="market-emailprefs">Email preferences</button> · <button type="button" class="linkbtn" data-act="go" data-id="market-emailsys">See every email we send</button></span></div><p class="xs muted mt8">Prototype: no real push, text or email is sent.</p></div>'); };
})();
