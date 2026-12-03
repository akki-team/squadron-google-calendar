mod cal;
mod google;

use cal::{Event, MINUTE, SOON, text};
use google::{email, enc, get, signed_in};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use squadron_extension_api::{Account, Agent, Extension, host, squadron_extension};
use std::collections::BTreeMap;
use std::time::{SystemTime, UNIX_EPOCH};

const PANEL: &str = "agenda";
const ITEM: &str = "agenda";
const POLL: u32 = 60;
const AHEAD: i64 = 7 * 24 * 60 * MINUTE;

struct Calendar;

pub fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

fn now_ms() -> i64 {
    now() as i64
}

thread_local! {
    static UPCOMING: std::cell::RefCell<Vec<Event>> = const { std::cell::RefCell::new(Vec::new()) };
}

fn state<T: for<'a> Deserialize<'a> + Default>(key: &str) -> T {
    host::state_get(key)
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

fn save<T: Serialize>(key: &str, value: &T) {
    host::state_set(key, serde_json::to_string(value).ok().as_deref());
}

fn post(message: Value) {
    host::panel_post(PANEL, &message.to_string());
}

fn option(id: &str) -> bool {
    serde_json::from_str::<Value>(&host::options())
        .ok()
        .and_then(|o| o[id].as_bool())
        .unwrap_or(true)
}

fn fr() -> bool {
    host::state_get("lang").is_some_and(|l| l == "fr")
}

fn account(id: &str) -> Result<Account, String> {
    host::accounts()
        .into_iter()
        .find(|a| a.id == id)
        .ok_or_else(|| "This Google account is no longer in Settings › Extensions › Google Calendar.".into())
}

fn me(account: &Account) -> String {
    host::state_get(&format!("email:{}", account.id)).unwrap_or_else(|| email(account))
}

fn live() -> Vec<Account> {
    host::accounts()
        .into_iter()
        .filter(|a| signed_in(&a.id))
        .collect()
}

fn status(account: &Account) -> &'static str {
    let id = &account.id;
    if signed_in(id) {
        "ok"
    } else if host::state_get(&format!("pending:{id}"))
        .and_then(|t| t.parse::<u64>().ok())
        .is_some_and(|t| now() - t < 300_000)
    {
        "pending"
    } else if host::state_get(&format!("revoked:{id}")).is_some() {
        "revoked"
    } else {
        "signin"
    }
}

fn post_accounts() {
    let accounts: Vec<Value> = host::accounts()
        .iter()
        .map(|a| json!({ "id": a.id, "email": me(a), "status": status(a) }))
        .collect();
    post(json!({ "type": "accounts", "accounts": accounts }));
}

fn sync_accounts(saved: Option<&str>) {
    let mut known: BTreeMap<String, String> = state("known");
    let accounts = host::accounts();
    for a in &accounts {
        let key = format!("{}|{}", email(a), google::field(a, "client-id"));
        let changed = known.get(&a.id) != Some(&key);
        let wanted = changed || saved == Some(a.id.as_str());
        if !signed_in(&a.id)
            && status(a) != "pending"
            && wanted
            && let Err(e) = google::sign_in(a)
        {
            host::notify("Google Calendar", &e);
        }
        known.insert(a.id.clone(), key);
    }
    known.retain(|id, _| accounts.iter().any(|a| &a.id == id));
    save("known", &known);
    post_accounts();
}

fn fetch(a: &Account, calendar: &str, from: &str, to: &str) -> Result<Vec<Event>, String> {
    let path = format!(
        "/calendars/{}/events?singleEvents=true&orderBy=startTime&maxResults=250&timeMin={}&timeMax={}",
        enc(calendar),
        enc(from),
        enc(to)
    );
    let answer = google::send(&a.id, "GET", &path, None)?;
    if calendar != "primary" && matches!(answer.status, 403 | 404) {
        let body = json!({ "timeMin": from, "timeMax": to, "items": [{ "id": calendar }] });
        let free = google::call(&a.id, "POST", "/freeBusy", Some(body))?;
        return cal::busy(&free, &a.id, calendar).map_err(|_| {
            if fr() { "Cet agenda n'est pas partagé avec vous.".to_string() } else { "This calendar is not shared with you.".to_string() }
        });
    }
    if !(200..300).contains(&answer.status) {
        return Err(google::api_error(answer.status, &answer.body));
    }
    let page: Value = serde_json::from_str(&answer.body).map_err(|e| e.to_string())?;
    let address = me(a);
    Ok(page["items"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|v| cal::parse(v, &a.id, &address))
        .map(|e| Event { calendar: calendar.into(), ..e })
        .collect())
}

fn events(m: &Value) -> Value {
    let (from, to) = (text(&m["from"]), text(&m["to"]));
    let wanted = text(&m["account"]);
    let (mut all, mut errors) = (Vec::new(), Vec::new());
    for a in live().into_iter().filter(|a| wanted.is_empty() || a.id == wanted) {
        let others = m["calendars"].as_array().into_iter().flatten().filter(|c| text(&c["account"]) == a.id).map(|c| text(&c["id"]));
        for calendar in std::iter::once("primary".to_string()).chain(others) {
            match fetch(&a, &calendar, &from, &to) {
                Ok(list) => all.extend(list),
                Err(e) => errors.push(json!({ "account": if calendar == "primary" { me(&a) } else { calendar }, "error": e })),
            }
        }
    }
    json!({ "events": cal::merge(all), "errors": errors })
}

fn people(m: &Value) -> Value {
    let query = text(&m["query"]);
    let wanted = text(&m["account"]);
    let (mut found, mut error, mut signin) = (Vec::<Value>::new(), String::new(), String::new());
    for a in live().into_iter().filter(|a| wanted.is_empty() || a.id == wanted) {
        let path = format!(
            "https://people.googleapis.com/v1/people:searchDirectoryPeople?query={}&readMask=names,emailAddresses&sources=DIRECTORY_SOURCE_TYPE_DOMAIN_PROFILE&pageSize=8",
            enc(&query)
        );
        match google::send(&a.id, "GET", &path, None) {
            Ok(r) if (200..300).contains(&r.status) => {
                let v: Value = serde_json::from_str(&r.body).unwrap_or_default();
                for p in cal::directory(&v) {
                    if !found.iter().any(|f| f["email"] == p["email"]) {
                        found.push(json!({ "account": a.id, "name": p["name"], "email": p["email"] }));
                    }
                }
            }
            Ok(r) if r.status == 403 && r.body.contains("insufficient") => {
                signin = a.id.clone();
                error = if fr() { format!("Reconnectez {} pour chercher dans l'annuaire.", me(&a)) } else { format!("Sign {} in again to search the directory.", me(&a)) };
            }
            Ok(r) => error = google::api_error(r.status, &r.body),
            Err(e) => error = e,
        }
    }
    json!({ "people": found, "error": if found.is_empty() { error } else { String::new() }, "signin": signin })
}

fn calendars() -> Value {
    let mut list = Vec::new();
    for a in live() {
        match get(&a.id, "/users/me/calendarList?minAccessRole=freeBusyReader&maxResults=250") {
            Ok(page) => list.extend(page["items"].as_array().into_iter().flatten().filter(|c| c["primary"] != true).map(|c| {
                let name = text(&c["summaryOverride"]);
                json!({ "account": a.id, "id": c["id"], "name": if name.is_empty() { c["summary"].clone() } else { Value::String(name) }, "color": c["backgroundColor"] })
            })),
            Err(e) => host::log(&format!("google-calendar: {}: {e}", me(&a))),
        }
    }
    json!({ "calendars": list })
}

fn upcoming() -> Vec<Event> {
    UPCOMING.with(|u| u.borrow().clone())
}

fn dismissed(at: i64) -> BTreeMap<String, i64> {
    let mut d: BTreeMap<String, i64> = state("dismissed");
    d.retain(|_, end| *end > at);
    d
}

fn post_upcoming() {
    let (list, at) = (upcoming(), now_ms());
    let alert = cal::alert(&list, at, &dismissed(at)).map(|(e, p)| json!({ "account": e.account, "id": e.id, "start": e.start, "phase": p }));
    post(json!({ "type": "upcoming", "events": list, "now": at, "alert": alert }));
}

fn dismiss(all: bool, only: Option<&Value>) {
    let at = now_ms();
    let mut d = dismissed(at);
    let list: Vec<Event> = upcoming()
        .into_iter()
        .filter(|e| only.is_none_or(|o| o["account"] == e.account && o["id"] == e.id && o["start"] == e.start))
        .collect();
    let hit = cal::alert(&list, at, &d).map(|(e, p)| (cal::key(e), e.end, p));
    if let Some((key, end, p)) = hit {
        for p in if all { vec!["soon", "now"] } else { vec![p] } {
            d.insert(format!("{key}|{p}"), end);
        }
    }
    save("dismissed", &d);
    apply();
    post_upcoming();
}

fn poll() {
    let at = now_ms();
    let (from, to) = (cal::iso(at), cal::iso(at + AHEAD));
    let mut all = Vec::new();
    for a in live() {
        match fetch(&a, "primary", &from, &to) {
            Ok(list) => all.extend(list),
            Err(e) => host::log(&format!("google-calendar: {}: {e}", me(&a))),
        }
    }
    UPCOMING.with(|u| *u.borrow_mut() = cal::merge(all));
    apply();
    remind();
    post_upcoming();
}

fn apply() {
    let list = upcoming();
    let at = now_ms();
    let waiting = cal::alert(&list, at, &dismissed(at)).map(|(e, _)| e);
    host::set_badge(ITEM, waiting.map(|_| "1"));
    let detail = waiting.map(|e| cal::waiting_detail(e, at, fr()));
    let _ = host::set_waiting(ITEM, u32::from(waiting.is_some()), detail.as_deref(), None);
}

fn remind() {
    let at = now_ms();
    let mut sent: BTreeMap<String, i64> = state("reminded");
    sent.retain(|_, end| *end > at);
    if option("remind") {
        let mut banner = true;
        let off = dismissed(at);
        for (e, p) in upcoming().iter().filter_map(|e| cal::phase(e, at).map(|p| (e, p))).filter(|(e, p)| *p == "soon" || at - e.start < SOON) {
            let key = format!("{}|{p}", cal::key(e));
            if sent.contains_key(&key) || off.contains_key(&key) {
                continue;
            }
            sent.insert(key, e.end);
            let n = cal::minutes_to(e, at);
            let title = if e.title.trim().is_empty() { if fr() { "Réunion" } else { "Meeting" } } else { e.title.trim() };
            let head = match (p, fr()) {
                ("soon", true) => format!("{title} dans {n} min"),
                ("soon", false) => format!("{title} in {n} min"),
                (_, true) => format!("{title} commence"),
                (_, false) => format!("{title} is starting"),
            };
            let body = format!("{} – {} · {}", cal::local(e, e.start), cal::local(e, e.end), e.provider);
            let data = json!({ "account": e.account, "id": e.id, "start": e.start });
            if banner {
                banner = false;
                match host::set_banner(Some(&banner_of(e, title, &body, &data).to_string())) {
                    Ok(()) => continue,
                    Err(err) if err != "banners are off" => host::log(&format!("google-calendar: {err}")),
                    Err(_) => {}
                }
            }
            if let Err(err) = host::notify_page(&cal::cut(&head, 120), &body, ITEM, Some(&data.to_string())) {
                host::log(&format!("google-calendar: {err}"));
            }
        }
    }
    save("reminded", &sent);
}

fn banner_of(e: &Event, title: &str, detail: &str, data: &Value) -> Value {
    let links = [
        ("join", json!({ "en": "Join", "fr": "Rejoindre" }), &e.join),
        ("open", json!({ "en": "Google Calendar", "fr": "Google Agenda" }), &e.url),
    ];
    let actions: Vec<Value> = links
        .into_iter()
        .filter(|(_, _, url)| url.starts_with("https://"))
        .map(|(id, label, url)| json!({ "id": id, "label": label, "url": url }))
        .collect();
    json!({
        "text": cal::cut(title, 80),
        "detail": cal::cut(detail, 120),
        "tone": "urgent",
        "at": e.start / 1000,
        "expires": (e.start + 10 * MINUTE).min(e.end) / 1000,
        "actions": actions,
        "close": { "en": "Dismiss", "fr": "Ignorer" },
        "data": data,
    })
}

fn panel(m: Value) {
    let rid = m["rid"].clone();
    let kind = text(&m["type"]);
    let answer: Result<Value, String> = match kind.as_str() {
        "ready" => {
            let lang = text(&m["lang"]);
            if !lang.is_empty() && host::state_get("lang").as_deref() != Some(lang.as_str()) {
                host::state_set("lang", Some(&lang));
                apply();
            }
            post_accounts();
            post_upcoming();
            if let Some(focus) = host::state_get("focus") {
                post(json!({ "type": "focus", "event": serde_json::from_str::<Value>(&focus).unwrap_or_default() }));
            }
            Ok(json!({}))
        }
        "dismiss" => {
            dismiss(m["all"].as_bool() == Some(true), None);
            Ok(json!({}))
        }
        "focused" => {
            host::state_set("focus", None);
            Ok(json!({}))
        }
        "view" => {
            if !m["save"].is_null() {
                save("view", &m["save"]);
            }
            Ok(state::<Value>("view"))
        }
        "guide" => {
            if !m["save"].is_null() {
                save("guide", &m["save"]);
            }
            Ok(state::<Value>("guide"))
        }
        "events" => Ok(events(&m)),
        "calendars" => Ok(calendars()),
        "people" => Ok(people(&m)),
        "signin" => {
            let id = text(&m["account"]);
            let result = if id.is_empty() { host::open_account(None, "{}").map(|_| ()) } else { account(&id).and_then(|a| google::sign_in(&a)) };
            post_accounts();
            result.map(|_| json!({}))
        }
        "checks" => Ok(json!({ "checks": host::accounts().iter().map(|a| {
            let (ok, v) = match google::check(a) { Ok(v) => (true, v), Err(v) => (false, v) };
            json!({ "id": a.id, "email": email(a), "signed": signed_in(&a.id), "ok": ok, "result": serde_json::from_str::<Value>(&v).unwrap_or(Value::String(v)) })
        }).collect::<Vec<_>>() })),
        "settings" => host::open_account((!text(&m["account"]).is_empty()).then(|| text(&m["account"])).as_deref(), "{}").map(|_| json!({})),
        _ => Err(format!("Unknown request {kind}.")),
    };
    if !rid.is_null() {
        post(match answer {
            Ok(data) => json!({ "type": "answer", "rid": rid, "data": data }),
            Err(e) => json!({ "type": "answer", "rid": rid, "error": e }),
        });
    }
}

fn signed(id: &str) -> Result<(), String> {
    let a = account(id)?;
    google::exchange(&a)?;
    let calendar = get(id, "/calendars/primary")?;
    let actual = text(&calendar["id"]).to_lowercase();
    if actual.contains('@') {
        host::state_set(&format!("email:{id}"), Some(&actual));
        if actual != email(&a) {
            host::notify("Google Calendar", &format!("Signed in as {actual}, not {}: the page shows {actual}.", email(&a)));
        }
    }
    Ok(())
}

impl Extension for Calendar {
    fn on_event(name: String, _agent: Option<Agent>, data: String) {
        let data: Value = serde_json::from_str(&data).unwrap_or_default();
        match name.as_str() {
            "started" => host::set_timer(10),
            "timer" => {
                host::set_timer(POLL);
                poll();
            }
            "accounts.changed" => {
                sync_accounts(None);
                poll();
            }
            "account.form" => {
                sync_accounts(data["account"].as_str());
                poll();
            }
            "account.authorized" => {
                let id = text(&data["account"]);
                let result = match data["error"].as_str() {
                    Some(e) => {
                        host::state_set(&format!("pending:{id}"), None);
                        Err(format!("The Google sign-in did not finish: {e}"))
                    }
                    None => signed(&id),
                };
                if let Err(e) = result {
                    host::notify("Google Calendar", &e);
                }
                post_accounts();
                poll();
                post(json!({ "type": "changed" }));
            }
            "notification.clicked" => {
                let focus = data["data"].clone();
                save("focus", &focus);
                post(json!({ "type": "focus", "event": focus }));
            }
            "banner.closed" => dismiss(false, Some(&data["data"])),
            "banner.action" if data["action"] == "join" => dismiss(true, Some(&data["data"])),
            "panel.message" => panel(data["message"].clone()),
            _ => {}
        }
    }

    fn check_account(account: Account) -> Result<String, String> {
        google::check(&account)
    }
}

squadron_extension!(Calendar);

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn banner_keeps_https_links_and_expires_by_the_end() {
        let e = Event {
            start: 600_000,
            end: 900_000,
            join: "https://meet.google.com/abc".into(),
            url: "http://calendar".into(),
            ..Event::default()
        };
        let b = banner_of(&e, "Review", "10:00", &json!({}));
        assert_eq!(b["at"], 600);
        assert_eq!(b["expires"], 900);
        assert_eq!(b["actions"].as_array().unwrap().len(), 1);
        assert_eq!(b["actions"][0]["id"], "join");
    }
}
