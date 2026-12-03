use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::BTreeMap;

pub const MINUTE: i64 = 60_000;
pub const SOON: i64 = 5 * MINUTE;

pub fn text(v: &Value) -> String {
    match v {
        Value::String(s) => s.clone(),
        Value::Number(n) => n.to_string(),
        _ => String::new(),
    }
}

pub fn cut(s: &str, max: usize) -> String {
    let s = s.trim();
    if s.chars().count() <= max {
        return s.to_string();
    }
    let mut out: String = s.chars().take(max.saturating_sub(1)).collect();
    out = out.trim_end().to_string();
    out.push('…');
    out
}

pub fn entities(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    let mut rest = s;
    while let Some(at) = rest.find('&') {
        out.push_str(&rest[..at]);
        rest = &rest[at..];
        let end = rest.find(';').filter(|&e| e <= 10);
        let decoded = end.and_then(|e| {
            let name = &rest[1..e];
            let c = match name {
                "amp" => Some('&'),
                "lt" => Some('<'),
                "gt" => Some('>'),
                "quot" => Some('"'),
                "apos" => Some('\''),
                "nbsp" => Some(' '),
                _ if name.starts_with("#x") || name.starts_with("#X") => {
                    u32::from_str_radix(&name[2..], 16).ok().and_then(char::from_u32)
                }
                _ if name.starts_with('#') => name[1..].parse().ok().and_then(char::from_u32),
                _ => None,
            };
            c.map(|c| (c, e))
        });
        match decoded {
            Some((c, e)) => {
                out.push(c);
                rest = &rest[e + 1..];
            }
            None => {
                out.push('&');
                rest = &rest[1..];
            }
        }
    }
    out.push_str(rest);
    out
}

fn days_from_civil(y: i64, m: i64, d: i64) -> i64 {
    let y = if m <= 2 { y - 1 } else { y };
    let era = y.div_euclid(400);
    let yoe = y - era * 400;
    let doy = (153 * ((m + 9) % 12) + 2) / 5 + d - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    era * 146_097 + doe - 719_468
}

pub fn day(ms: i64) -> String {
    let days = ms.div_euclid(86_400_000) + 719_468;
    let era = days.div_euclid(146_097);
    let doe = days - era * 146_097;
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    let y = yoe + era * 400 + i64::from(m <= 2);
    format!("{y:04}-{m:02}-{d:02}")
}

pub fn clock(ms: i64) -> String {
    let minutes = ms.div_euclid(MINUTE).rem_euclid(1440);
    format!("{:02}:{:02}", minutes / 60, minutes % 60)
}

pub fn iso(ms: i64) -> String {
    let secs = ms.div_euclid(1000).rem_euclid(86_400);
    format!("{}T{}:{:02}Z", day(ms), clock(ms), secs % 60)
}

pub fn parse_time(s: &str) -> Option<(i64, i64)> {
    let num = |a: usize, b: usize| s.get(a..b)?.parse::<i64>().ok();
    let (y, mo, d, h, mi, sec) = (num(0, 4)?, num(5, 7)?, num(8, 10)?, num(11, 13)?, num(14, 16)?, num(17, 19)?);
    let mut rest = s.get(19..)?;
    let mut ms = 0;
    if let Some(frac) = rest.strip_prefix('.') {
        let digits: String = frac.chars().take_while(|c| c.is_ascii_digit()).collect();
        ms = format!("{digits:0<3}")[..3].parse().ok()?;
        rest = &frac[digits.len()..];
    }
    let offset = match rest {
        "Z" | "z" => 0,
        _ => {
            let sign = match rest.get(..1)? {
                "+" => 1,
                "-" => -1,
                _ => return None,
            };
            let oh: i64 = rest.get(1..3)?.parse().ok()?;
            let om: i64 = rest.get(4..6)?.parse().ok()?;
            sign * (oh * 60 + om)
        }
    };
    let local = ((days_from_civil(y, mo, d) * 24 + h) * 60 + mi) * MINUTE + sec * 1000 + ms;
    Some((local - offset * MINUTE, offset))
}

fn video_host(host: &str) -> Option<&'static str> {
    match host {
        "meet.google.com" => Some("Google Meet"),
        "teams.microsoft.com" | "teams.live.com" => Some("Microsoft Teams"),
        h if h == "zoom.us" || h.ends_with(".zoom.us") || h == "zoom.com" || h.ends_with(".zoom.com") => Some("Zoom"),
        _ => None,
    }
}

fn host(url: &str) -> String {
    url.trim_start_matches("https://")
        .split(['/', '?', '#', ':'])
        .next()
        .unwrap_or_default()
        .to_lowercase()
}

pub fn provider(url: &str) -> Option<&'static str> {
    video_host(&host(url))
}

pub fn video_urls(s: &str) -> Option<String> {
    let s = entities(s);
    let mut rest = s.as_str();
    while let Some(at) = rest.find("https://") {
        let tail = &rest[at..];
        let end = tail
            .find(|c: char| c.is_whitespace() || "\"'<>()[]{}`".contains(c))
            .unwrap_or(tail.len());
        let url = tail[..end].trim_end_matches(['.', ',', ';', ':', '!', '?']);
        if provider(url).is_some() {
            return Some(url.to_string());
        }
        rest = &tail[8..];
    }
    None
}

pub fn join(event: &Value) -> Option<(String, String)> {
    let named = |url: String| {
        let name = provider(&url)
            .map(str::to_string)
            .or_else(|| Some(text(&event["conferenceData"]["conferenceSolution"]["name"])).filter(|n| !n.is_empty()))
            .unwrap_or_else(|| host(&url));
        (url, name)
    };
    let hangout = text(&event["hangoutLink"]);
    if hangout.starts_with("https://") {
        return Some(named(hangout));
    }
    let video = event["conferenceData"]["entryPoints"]
        .as_array()
        .into_iter()
        .flatten()
        .find(|p| p["entryPointType"] == "video" && text(&p["uri"]).starts_with("https://"))
        .map(|p| text(&p["uri"]));
    if let Some(url) = video {
        return Some(named(url));
    }
    video_urls(&text(&event["location"]))
        .or_else(|| video_urls(&text(&event["description"])))
        .map(named)
}

pub fn plain(description: &str) -> String {
    let html = ["<br", "</", "<p>", "<a ", "<b>", "<i>", "<u>", "<ul>", "<ol>", "<span"]
        .iter()
        .any(|t| description.to_lowercase().contains(t));
    if !html {
        return cut(&entities(description), 4000);
    }
    let mut out = String::new();
    let mut rest = description;
    while let Some(at) = rest.find('<') {
        out.push_str(&rest[..at]);
        let Some(end) = rest[at..].find('>') else {
            out.push_str(&rest[at..]);
            rest = "";
            break;
        };
        let tag = rest[at + 1..at + end].trim_start_matches('/').to_lowercase();
        let name: String = tag.chars().take_while(|c| c.is_ascii_alphanumeric()).collect();
        if matches!(name.as_str(), "br" | "p" | "div" | "li" | "tr" | "h1" | "h2" | "h3") {
            out.push('\n');
        }
        rest = &rest[at + end + 1..];
    }
    out.push_str(rest);
    let text = entities(&out);
    let mut lines: Vec<&str> = Vec::new();
    for line in text.lines().map(str::trim_end) {
        if line.trim().is_empty() && lines.last().is_none_or(|l| l.trim().is_empty()) {
            continue;
        }
        lines.push(line);
    }
    cut(&lines.join("\n"), 4000)
}

#[derive(Serialize, Deserialize, Clone, Debug, Default, PartialEq)]
pub struct Person {
    pub name: String,
    pub email: String,
    pub response: String,
    pub me: bool,
    pub organizer: bool,
}

#[derive(Serialize, Deserialize, Clone, Debug, Default, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Event {
    pub account: String,
    pub calendar: String,
    pub email: String,
    pub id: String,
    pub uid: String,
    pub title: String,
    pub all_day: bool,
    pub start: i64,
    pub end: i64,
    pub offset: i64,
    pub day: String,
    pub end_day: String,
    pub join: String,
    pub provider: String,
    pub location: String,
    pub description: String,
    pub people: Vec<Person>,
    pub response: String,
    pub url: String,
}

fn answer(status: &Value) -> String {
    match status.as_str() {
        Some("accepted") => "yes",
        Some("tentative") => "maybe",
        Some("declined") => "no",
        _ => "none",
    }
    .into()
}

pub fn parse(v: &Value, account: &str, email: &str) -> Option<Event> {
    if v["status"] == "cancelled" || v["eventType"] == "workingLocation" {
        return None;
    }
    let people: Vec<Person> = v["attendees"]
        .as_array()
        .into_iter()
        .flatten()
        .filter(|a| a["resource"] != true)
        .map(|a| Person {
            name: text(&a["displayName"]),
            email: text(&a["email"]),
            response: answer(&a["responseStatus"]),
            me: a["self"] == true,
            organizer: a["organizer"] == true,
        })
        .collect();
    let response = people.iter().find(|p| p.me).map(|p| p.response.clone()).unwrap_or_default();
    if response == "no" {
        return None;
    }
    let mut event = Event {
        account: account.into(),
        email: email.into(),
        id: text(&v["id"]),
        uid: text(&v["iCalUID"]),
        title: text(&v["summary"]),
        location: entities(&text(&v["location"])),
        description: plain(&text(&v["description"])),
        url: text(&v["htmlLink"]),
        people,
        response,
        ..Event::default()
    };
    if let Some((url, name)) = join(v) {
        event.join = url;
        event.provider = name;
    }
    let date = text(&v["start"]["date"]);
    if !date.is_empty() {
        event.all_day = true;
        event.day = date;
        event.end_day = text(&v["end"]["date"]);
        return Some(event);
    }
    let (start, offset) = parse_time(&text(&v["start"]["dateTime"]))?;
    let (end, _) = parse_time(&text(&v["end"]["dateTime"])).unwrap_or((start, offset));
    event.start = start;
    event.end = end.max(start);
    event.offset = offset;
    event.day = day(start + offset * MINUTE);
    Some(event)
}

pub fn busy(v: &Value, account: &str, calendar: &str) -> Result<Vec<Event>, String> {
    let c = &v["calendars"][calendar];
    if let Some(reason) = c["errors"].as_array().and_then(|e| e.first()) {
        return Err(text(&reason["reason"]));
    }
    Ok(c["busy"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|b| {
            let (start, offset) = parse_time(&text(&b["start"]))?;
            let (end, _) = parse_time(&text(&b["end"]))?;
            Some(Event {
                account: account.into(),
                calendar: calendar.into(),
                id: format!("busy-{start}"),
                start,
                end: end.max(start),
                offset,
                day: day(start + offset * MINUTE),
                ..Event::default()
            })
        })
        .collect())
}

pub fn directory(v: &Value) -> Vec<Value> {
    v["people"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|p| {
            let email = text(&p["emailAddresses"][0]["value"]).to_lowercase();
            (!email.is_empty()).then(|| serde_json::json!({ "name": text(&p["names"][0]["displayName"]), "email": email }))
        })
        .collect()
}

pub fn merge(mut events: Vec<Event>) -> Vec<Event> {
    events.sort_by(|a, b| (!a.all_day, &a.day, a.start).cmp(&(!b.all_day, &b.day, b.start)));
    let mut seen = std::collections::HashSet::new();
    events.retain(|e| e.uid.is_empty() || seen.insert((e.calendar.clone(), e.uid.clone(), e.start, e.day.clone())));
    events
}

pub fn key(e: &Event) -> String {
    format!("{}|{}", if e.uid.is_empty() { &e.id } else { &e.uid }, e.start)
}

pub fn phase(e: &Event, now: i64) -> Option<&'static str> {
    if e.all_day || e.join.is_empty() || now >= e.end {
        None
    } else if now >= e.start {
        Some("now")
    } else if e.start - now <= SOON {
        Some("soon")
    } else {
        None
    }
}

pub fn alert<'a>(events: &'a [Event], now: i64, dismissed: &BTreeMap<String, i64>) -> Option<(&'a Event, &'static str)> {
    events
        .iter()
        .filter_map(|e| phase(e, now).map(|p| (e, p)))
        .filter(|(e, p)| !dismissed.contains_key(&format!("{}|{p}", key(e))))
        .min_by_key(|(e, _)| e.start)
}

pub fn local(e: &Event, ms: i64) -> String {
    clock(ms + e.offset * MINUTE)
}

pub fn minutes_to(e: &Event, now: i64) -> i64 {
    (e.start - now + MINUTE - 1).div_euclid(MINUTE)
}

pub fn waiting_detail(e: &Event, now: i64, fr: bool) -> String {
    let suffix = if e.start <= now {
        let at = local(e, e.start);
        if fr { format!(" · a commencé à {at}") } else { format!(" · started at {at}") }
    } else {
        let n = minutes_to(e, now);
        if fr { format!(" dans {n} min") } else { format!(" in {n} min") }
    };
    let title = if e.title.trim().is_empty() { if fr { "Réunion" } else { "Meeting" } } else { e.title.trim() };
    format!("{}{suffix}", cut(title, 60 - suffix.chars().count()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn link(v: Value) -> Option<String> {
        join(&v).map(|(url, _)| url)
    }

    #[test]
    fn hangout_link_comes_first() {
        let v = json!({
            "hangoutLink": "https://meet.google.com/abc-defg-hij",
            "conferenceData": { "entryPoints": [{ "entryPointType": "video", "uri": "https://zoom.us/j/1" }] },
            "location": "https://teams.microsoft.com/l/meetup-join/x"
        });
        assert_eq!(join(&v), Some(("https://meet.google.com/abc-defg-hij".into(), "Google Meet".into())));
    }

    #[test]
    fn conference_video_entry_skips_phone_and_sip() {
        let v = json!({ "conferenceData": {
            "conferenceSolution": { "name": "Zoom Meeting" },
            "entryPoints": [
                { "entryPointType": "phone", "uri": "tel:+33-1-23-45-67-89" },
                { "entryPointType": "sip", "uri": "sip:123@zoomcrc.com" },
                { "entryPointType": "video", "uri": "https://acme.zoom.us/j/84213377120?pwd=abc" }
            ]
        }});
        assert_eq!(join(&v), Some(("https://acme.zoom.us/j/84213377120?pwd=abc".into(), "Zoom".into())));
    }

    #[test]
    fn unknown_conference_keeps_its_name() {
        let v = json!({ "conferenceData": {
            "conferenceSolution": { "name": "Whereby" },
            "entryPoints": [{ "entryPointType": "video", "uri": "https://whereby.com/acme" }]
        }});
        assert_eq!(join(&v), Some(("https://whereby.com/acme".into(), "Whereby".into())));
    }

    #[test]
    fn location_then_description() {
        let v = json!({ "location": "Room 4, https://acme.zoom.us/j/123?pwd=x.", "description": "https://meet.google.com/zzz-zzzz-zzz" });
        assert_eq!(link(v).as_deref(), Some("https://acme.zoom.us/j/123?pwd=x"));
        let v = json!({ "location": "Le Comptoir", "description": "Join: https://meet.google.com/zzz-zzzz-zzz" });
        assert_eq!(link(v).as_deref(), Some("https://meet.google.com/zzz-zzzz-zzz"));
    }

    #[test]
    fn teams_link_in_html_description() {
        let v = json!({ "description": "<p>Microsoft Teams meeting</p><a href=\"https://teams.microsoft.com/l/meetup-join/19%3ameeting_NjE%40thread.v2/0?context=%7b%22Tid%22%7d&amp;btype=a\">Click here to join</a>" });
        assert_eq!(
            link(v).as_deref(),
            Some("https://teams.microsoft.com/l/meetup-join/19%3ameeting_NjE%40thread.v2/0?context=%7b%22Tid%22%7d&btype=a")
        );
        let v = json!({ "description": "Teams (https://teams.live.com/meet/9876543210)." });
        assert_eq!(link(v).as_deref(), Some("https://teams.live.com/meet/9876543210"));
        let v = json!({ "description": "Join <https://teams.microsoft.com/l/meetup-join/abc>" });
        assert_eq!(link(v).as_deref(), Some("https://teams.microsoft.com/l/meetup-join/abc"));
    }

    #[test]
    fn other_links_and_plain_http_are_ignored() {
        let v = json!({ "description": "Agenda https://docs.google.com/x then http://meet.google.com/abc and https://evil.com/zoom.us/j/1" });
        assert_eq!(link(v), None);
        let v = json!({ "hangoutLink": "http://meet.google.com/abc" });
        assert_eq!(link(v), None);
        let v = json!({ "location": "https://notzoom.us/j/1" });
        assert_eq!(link(v), None);
    }

    #[test]
    fn rfc3339_with_offset_z_and_fraction() {
        assert_eq!(parse_time("1970-01-01T00:00:00Z"), Some((0, 0)));
        assert_eq!(parse_time("2026-12-01T11:00:00+01:00"), Some((1_796_119_200_000, 60)));
        assert_eq!(parse_time("2026-12-01T10:00:00.250Z"), Some((1_796_119_200_250, 0)));
        assert_eq!(parse_time("2026-11-30T21:00:00-08:00"), Some((1_796_101_200_000, -480)));
        assert_eq!(parse_time("2026-12-01"), None);
    }

    #[test]
    fn dates_and_clock() {
        assert_eq!(day(1_796_119_200_000), "2026-12-01");
        assert_eq!(iso(1_796_119_200_000), "2026-12-01T10:00:00Z");
        assert_eq!(day(951_782_400_000), "2000-02-29");
        assert_eq!(clock(1_796_119_200_000 + 60 * MINUTE), "11:00");
    }

    #[test]
    fn html_description_becomes_text() {
        assert_eq!(plain("Demo<br>Agenda: <b>what shipped</b> &amp; next<br/><br/><br/>End"), "Demo\nAgenda: what shipped & next\n\nEnd");
        assert_eq!(plain("See <https://x.com> & co"), "See <https://x.com> & co");
    }

    fn timed(title: &str, start: &str, end: &str, extra: Value) -> Value {
        let mut v = json!({ "id": title, "iCalUID": title, "summary": title, "start": { "dateTime": start }, "end": { "dateTime": end } });
        for (k, x) in extra.as_object().unwrap() {
            v[k] = x.clone();
        }
        v
    }

    #[test]
    fn directory_people_with_an_address() {
        let v = json!({ "people": [
            { "names": [{ "displayName": "Marie Dupont" }], "emailAddresses": [{ "value": "Marie@X.com" }] },
            { "names": [{ "displayName": "Meeting room" }] }
        ] });
        assert_eq!(directory(&v), vec![json!({ "name": "Marie Dupont", "email": "marie@x.com" })]);
        assert!(directory(&json!({})).is_empty());
    }

    #[test]
    fn busy_blocks_and_unshared_calendar() {
        let v = json!({ "calendars": { "marie@x.com": { "busy": [{ "start": "2026-12-01T10:00:00Z", "end": "2026-12-01T11:00:00Z" }] } } });
        let list = busy(&v, "acc", "marie@x.com").unwrap();
        assert_eq!((list.len(), list[0].start, list[0].calendar.as_str(), list[0].title.as_str()), (1, 1_796_119_200_000, "marie@x.com", ""));
        let off = json!({ "calendars": { "bob@y.com": { "errors": [{ "domain": "global", "reason": "notFound" }], "busy": [] } } });
        assert_eq!(busy(&off, "acc", "bob@y.com"), Err("notFound".into()));
    }

    #[test]
    fn same_meeting_on_two_calendars_stays_twice() {
        let mine = parse(&timed("Sync", "2026-12-01T11:00:00+01:00", "2026-12-01T11:30:00+01:00", json!({})), "acc", "me@x.com").unwrap();
        let hers = Event { calendar: "marie@x.com".into(), ..mine.clone() };
        assert_eq!(merge(vec![mine.clone(), hers, mine]).len(), 2);
    }

    #[test]
    fn parse_keeps_people_and_skips_declined() {
        let v = timed("Review", "2026-12-01T11:00:00+01:00", "2026-12-01T11:30:00+01:00", json!({
            "hangoutLink": "https://meet.google.com/abc",
            "attendees": [
                { "email": "me@x.com", "self": true, "responseStatus": "tentative" },
                { "email": "room@resource.calendar.google.com", "resource": true, "responseStatus": "accepted" },
                { "email": "marie@x.com", "displayName": "Marie", "organizer": true, "responseStatus": "accepted" }
            ]
        }));
        let e = parse(&v, "a", "me@x.com").unwrap();
        assert_eq!((e.day.as_str(), e.offset, e.response.as_str(), e.people.len()), ("2026-12-01", 60, "maybe", 2));
        assert_eq!(e.provider, "Google Meet");
        let mut declined = v.clone();
        declined["attendees"][0]["responseStatus"] = json!("declined");
        assert_eq!(parse(&declined, "a", "me@x.com"), None);
        assert_eq!(parse(&json!({ "status": "cancelled" }), "a", ""), None);
        let all = parse(&json!({ "id": "h", "start": { "date": "2026-12-25" }, "end": { "date": "2026-12-26" } }), "a", "").unwrap();
        assert!(all.all_day);
    }

    #[test]
    fn alert_soon_then_now() {
        let now = parse_time("2026-12-01T10:57:00+01:00").unwrap().0;
        let events = merge(vec![
            parse(&timed("Standup", "2026-12-01T09:30:00+01:00", "2026-12-01T09:45:00+01:00", json!({ "hangoutLink": "https://meet.google.com/a" })), "a", "").unwrap(),
            parse(&timed("Lunch", "2026-12-01T10:58:00+01:00", "2026-12-01T12:00:00+01:00", json!({})), "a", "").unwrap(),
            parse(&timed("Sprint review — Squadron", "2026-12-01T11:00:00+01:00", "2026-12-01T11:30:00+01:00", json!({ "hangoutLink": "https://meet.google.com/b" })), "a", "").unwrap(),
            parse(&timed("Sprint review — Squadron", "2026-12-01T11:00:00+01:00", "2026-12-01T11:30:00+01:00", json!({ "hangoutLink": "https://meet.google.com/b" })), "b", "").unwrap(),
        ]);
        assert_eq!(events.len(), 3);
        let none = BTreeMap::new();
        let (n, p) = alert(&events, now, &none).unwrap();
        assert_eq!((n.title.as_str(), p), ("Sprint review — Squadron", "soon"));
        assert_eq!(alert(&events, now + 4 * MINUTE, &none).map(|(_, p)| p), Some("now"));
        let mut dismissed = BTreeMap::from([(format!("{}|soon", key(n)), n.end)]);
        assert!(alert(&events, now, &dismissed).is_none());
        assert_eq!(alert(&events, now + 4 * MINUTE, &dismissed).map(|(_, p)| p), Some("now"));
        dismissed.insert(format!("{}|now", key(n)), n.end);
        assert!(alert(&events, now + 4 * MINUTE, &dismissed).is_none());
        assert!(alert(&events, now - 10 * MINUTE, &none).is_none());
        assert_eq!(waiting_detail(n, now, false), "Sprint review — Squadron in 3 min");
        assert_eq!(waiting_detail(n, now + 8 * MINUTE, true), "Sprint review — Squadron · a commencé à 11:00");
        let long = Event { title: "x".repeat(80), ..n.clone() };
        assert!(waiting_detail(&long, now, true).chars().count() <= 60);
    }
}
