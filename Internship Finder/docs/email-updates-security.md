# Email Updates: Design and Security

*Draft 1 · December 26, 2026 · Designed, not built*

Students can sign up for a free weekly email about scholarships and paid opportunities. They pick what to receive and which majors. There are still no accounts, and browsing never needs an email address.

## How it works

1. The student picks topics and enters an email address.
2. The page always says "Check your email," whether or not the address is already signed up.
3. The email has a link that works once, for 48 hours. It opens a page with a Confirm button.
4. After they confirm, they get one email a week, only when something matches.
5. Every email has a one-click unsubscribe. Unsubscribing deletes the address and choices from our database.

## What we store

| Kept | Why | Deleted |
|---|---|---|
| Email address | To send updates | On unsubscribe |
| Topics and majors | To choose what to send | On unsubscribe |
| Sign-up, confirmation and last-sent dates | To show they agreed, and avoid sending twice | On unsubscribe |
| Scrambled record of recent attempts | To stop abuse | After 24 hours, at the next daily cleanup |

Never collected: names, schools, birth dates, citizenship or income. No open or click tracking. Unconfirmed sign-ups are deleted within three days.

The email service also handles addresses and may keep its own delivery records. Check how long before launch, and say so in the privacy note.

## Threats and protections

| What could go wrong | Protection |
|---|---|
| Someone signs up another person | Nothing is sent after the confirmation email unless they confirm |
| Bots flood the form or a person's inbox | Limits in shared storage: 5 tries an hour per visitor, one email per address every 10 minutes and 3 a day, and a daily cap for the whole site. A hidden field catches simple bots |
| Someone checks whether a person is signed up | The same reply every time, sent before the email work starts so timing gives nothing away |
| Email scanners open links and confirm by accident | Opening the link changes nothing. Only the button confirms |
| Confirmation codes leak from the database | Codes are 32 random bytes. Only a SHA-256 hash is stored, and each works once |
| Someone unsubscribes other people | Unsubscribe links carry a signature made with a server-only secret |
| The email list is stolen | Only the server can reach the tables. Browser roles have no access, and row level security blocks them if access is opened by mistake |
| The server's database key leaks | Keep the list in its own Supabase project, apart from Career Pathways. Store the key as a sensitive server-only setting, never `NEXT_PUBLIC_`. Replace it if it leaks |
| Someone adds hidden recipients or code to an email | Strict address check, one recipient per email, and all listing text escaped |
| Other websites submit our form | Same-site check, JSON only, 2 KB limit |
| Someone triggers the weekly send | The job needs a secret and records each send, so running it twice doesn't send twice |
| Scammers imitate our emails | SPF, DKIM and DMARC on our own domain |
| An account is taken over | Two-step sign-in on the email, Supabase, Vercel, GitHub and domain accounts |
| Personal details end up in logs | Logs hold counts and error codes only, never addresses or links with codes |

The site also needs the headers and request checks in the Week 6 `web-app-security` skill. Confirm and unsubscribe pages use `Referrer-Policy: no-referrer` and load nothing from other sites, so codes can't leak.

**A deliberate exception:** that skill keeps the Supabase secret key out of Vercel, because Career Pathways only reads public data. This feature must write private data from the server, so it needs a key there. A separate project limits the damage if the key leaks.

## Rules for sending

- **US email law (CAN-SPAM):** honest subject lines, a working unsubscribe and a postal address in each email. The FTC gives 10 business days to stop. Ours is immediate. Use a P.O. box, not a home address.
- **One-click unsubscribe:** send the `List-Unsubscribe` and `List-Unsubscribe-Post` headers so Gmail and Yahoo show their own button.
- **Age:** 13 or older. Get advice before inviting anyone younger.
- **Bounces and spam complaints:** remove those addresses automatically, after checking that the notice really came from the email service.

This is a design summary, not legal advice.

## Tested so far

The [database draft](../database/email-updates.sql) passed 23 checks in a throwaway test database on December 26, 2026. They cover bad addresses, unknown topics, wrong, expired and reused codes, unsubscribing, cleanup, and blocking browser roles. It hasn't been run on a live Supabase project.

## Test before launch

- [ ] Each row in the threats table, tried as an attacker would
- [ ] The reply is the same for new, pending and confirmed addresses
- [ ] The unsubscribe button works in Gmail, Outlook and Apple Mail
- [ ] The form works with a keyboard and a screen reader, and explains errors in words next to the field
- [ ] No address appears in Vercel or Supabase logs
- [ ] `npm audit` has no unfixed high or critical problems
- [ ] Supabase's security advisor shows no problems

## If something goes wrong

1. Turn off sign-ups and sending with one setting.
2. Replace the database, email and signing keys.
3. Work out what was exposed.
4. Tell the people affected, and check California's breach notice rules.

## What only you can set up

- [ ] A domain name, which proves the emails are ours
- [ ] An email service account. Resend's free plan sends up to 100 emails a day, so sending to more than 100 people needs several days or a paid plan
- [ ] A P.O. box or other mailing address
- [ ] A separate Supabase project. Check that your plan allows another one

**Simpler option:** if time runs short, use a hosted newsletter service that handles confirmation, unsubscribing and storage. We'd lose some control but have less to secure.

## Sources

- [FTC, CAN-SPAM compliance guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business)
- [RFC 8058, one-click unsubscribe](https://www.rfc-editor.org/rfc/rfc8058)
- [Resend, account quotas](https://resend.com/docs/knowledge-base/resend-email-quota)
- [Supabase, securing your data API](https://supabase.com/docs/guides/api/securing-your-api)
- [OWASP, Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html), for one-time links and identical replies
