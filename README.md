# Google Calendar

A [Squadron](https://github.com/akki-team/squadron) extension that puts your Google Calendar next to your agents: your week, the next meeting, a reminder 5 minutes before, and Join in one click.

## Set up

Each company uses its own Google OAuth client, made once in its Google Cloud; everyone then adds their account with the client's ID and secret. The client of the Gmail extension works: turn on the Calendar and People APIs in its project and add the scopes below.

1. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), Get started with Audience **Internal** (a personal Gmail address has no organization: **External**, then Audience › **Publish app**). In Data Access, add the scopes `https://www.googleapis.com/auth/calendar.readonly` and `https://www.googleapis.com/auth/directory.readonly`.
2. Turn on the [Google Calendar API](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com) and the [People API](https://console.cloud.google.com/apis/library/people.googleapis.com), then Clients › Create client › **Desktop app**, and keep its ID and secret.
3. Settings › Extensions › Google Calendar › **Add an account**: your address, the client ID and the client secret. **Test the connection** checks that Google knows the client.
4. Save: Google opens in your browser, then Allow.

The Google Calendar page walks you through these steps. Both scopes only read: `calendar.readonly` your events, `directory.readonly` your company directory, to find a colleague by name. The extension never changes anything.

## Use

- **Google Calendar** in the Extensions menu of the header opens the page: the week from Monday to Friday, or one day, with Today and ‹ ›. Pick one of your Google accounts, or all of them.
- **Calendars** shows a colleague's calendar next to yours, each in its own colour: the calendars you follow in Google Calendar, or anyone you find by name in your company directory, or add by email address. People you add stay until you leave the page, and × removes them sooner. When their calendar shares only free/busy, their meetings show as **Busy**. Reminders and the Next strip stay on your own calendar.
- The **Next** strip shows the next meeting that has a video link (Google Meet, Zoom, Microsoft Teams), its countdown and **Join**, which opens the link in your browser.
- Click a meeting: its time, Join, the link with a copy button, who comes and their answer, the description, and a link to Google Calendar.
- A meeting that starts within 5 minutes, or is in progress, turns copper: in the strip, on its Join button and on its block, and as a row in the Overview.
- The Extensions button shows the time of your next meeting today.
- 5 minutes before a meeting with a video link, then when it starts, a copper banner under Squadron's header: its title, the time to its start, **Join** and **Google Calendar**. It goes 10 minutes after the start. With the extension's banners off (the banner's ⋯ menu), a system notification instead; a click opens the page on that meeting. The Google Calendar button shows **1** meanwhile. In the Next strip, **Ignore** removes the **1** until the meeting starts, **Ignore completely** for the whole meeting, from its ▾, and Join does too. On the banner, **Dismiss** works like **Ignore**, and **Join** like **Ignore completely**. **Remind me before a meeting** in Settings › Extensions › Google Calendar turns the banner and the notification off.

Meetings you declined are left out.

## What it asks Squadron for

- HTTPS requests to `accounts.google.com` (the sign-in page), `oauth2.googleapis.com` (the tokens), `www.googleapis.com` (the Calendar API) and `people.googleapis.com` (the directory search).

Nothing else: no program, no access to agents or projects. The Google tokens stay in the system keyring. Squadron adds them to the requests, and the extension never reads them.

## Build

```sh
rustup target add wasm32-wasip2
cargo build --release --target wasm32-wasip2
cargo test
```

Then add this folder in Settings › Extensions › Add an extension › A folder on this computer.
