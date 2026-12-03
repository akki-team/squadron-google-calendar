# Changelog

## 0.4.0 · 2026-12-03

- 5 minutes before a meeting with a video link, a banner under Squadron's header shows it with **Join** and **Google Calendar**, until 10 minutes after its start. The system notification stays for those who turn the banners off. Needs Squadron 0.77.
- **Dismiss** on the banner works like **Ignore** in the Next strip, and **Join** like **Ignore completely**.

## 0.3.1 · 2026-12-03

- The header button shows **1** instead of the time of your next meeting, which Squadron read as a count of 9: 5 minutes before a meeting, then when it starts, with a notification each time.
- **Ignore** in the Next strip removes it until the start, **Ignore completely** for the whole meeting, from its ▾, and Join does too.

## 0.3.0 · 2026-12-02

- **Calendars** finds a colleague by name in your company directory as you type. It needs the People API and the `directory.readonly` scope on your Google client, then a new sign-in.
- People you add to **Calendars** are no longer kept: they go when you leave the page, and × removes them sooner.

## 0.2.0 · 2026-12-02

- **Calendars** in the toolbar shows other people's calendars next to yours, each in its own colour: the calendars you follow in Google Calendar, or anyone you add by email address. A calendar shared as free/busy only shows **Busy** blocks.
- When the Google Calendar API is off, the page and the account check give Google's link to turn it on, and the page opens the setup guide from the error.

## 0.1.0 · 2026-12-01

- First version: the Google Calendar page in the Extensions menu, your week from Monday to Friday or one day, for one Google account or all of them.
- The Next strip shows the next meeting with a Google Meet, Zoom or Microsoft Teams link, its countdown and Join, which opens it in your browser.
- Click a meeting to see its time, its link, who comes and their answer, and its description.
- A meeting that starts within 5 minutes or is in progress shows in the Overview, and the Extensions button shows the time of the next one.
- An optional notification 5 minutes before a meeting opens the page on it. Needs Squadron 0.72.
