use base64::Engine;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use serde_json::{Value, json};
use sha2::{Digest, Sha256};
use squadron_extension_api::{Account, Request, Response, host};
use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

pub const SCOPE: &str = "https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/directory.readonly";
const API: &str = "https://www.googleapis.com/calendar/v3";
const TOKEN: &str = "https://oauth2.googleapis.com/token";

pub fn field(account: &Account, name: &str) -> String {
    account
        .fields
        .iter()
        .find(|(k, _)| k == name)
        .map(|(_, v)| v.trim().to_string())
        .unwrap_or_default()
}

pub fn email(account: &Account) -> String {
    field(account, "email").to_lowercase()
}

pub fn signed_in(account: &str) -> bool {
    host::account_secrets(account)
        .map(|s| s.iter().any(|f| f == "refresh-token"))
        .unwrap_or(false)
}

fn has(account: &str, secret: &str) -> bool {
    host::account_secrets(account)
        .map(|s| s.iter().any(|f| f == secret))
        .unwrap_or(false)
}

pub fn enc(s: &str) -> String {
    let mut out = String::new();
    for b in s.bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(b as char)
            }
            _ => out.push_str(&format!("%{b:02X}")),
        }
    }
    out
}

fn random() -> String {
    (0..4)
        .map(|i| {
            format!(
                "{:016x}",
                RandomState::new().hash_one((i, std::time::SystemTime::now()))
            )
        })
        .collect()
}

fn challenge(verifier: &str) -> String {
    URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()))
}

fn form(body: String) -> Request {
    Request {
        method: "POST".into(),
        url: TOKEN.into(),
        headers: vec![(
            "Content-Type".into(),
            "application/x-www-form-urlencoded".into(),
        )],
        body: Some(body),
    }
}

fn oauth_error(body: &str) -> String {
    serde_json::from_str::<Value>(body)
        .ok()
        .map(|v| crate::cal::text(&v["error"]))
        .unwrap_or_default()
}

pub fn sign_in(account: &Account) -> Result<(), String> {
    let verifier = random();
    let url = format!(
        "https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id={}&scope={}&access_type=offline&prompt=consent&login_hint={}&code_challenge={}&code_challenge_method=S256&redirect_uri={{{{redirect}}}}&state={{{{state}}}}",
        enc(&field(account, "client-id")),
        enc(SCOPE),
        enc(&email(account)),
        challenge(&verifier)
    );
    let redirect = host::authorize(&account.id, &url, "code")?;
    host::state_set(&format!("redirect:{}", account.id), Some(&redirect));
    host::state_set(&format!("pkce:{}", account.id), Some(&verifier));
    host::state_set(
        &format!("pending:{}", account.id),
        Some(&crate::now().to_string()),
    );
    host::state_set(&format!("revoked:{}", account.id), None);
    Ok(())
}

pub fn exchange(account: &Account) -> Result<(), String> {
    let id = &account.id;
    let redirect = host::state_get(&format!("redirect:{id}"))
        .ok_or("The sign-in lost its redirect: sign in again.")?;
    let verifier = host::state_get(&format!("pkce:{id}")).unwrap_or_default();
    let body = format!(
        "grant_type=authorization_code&code={{{{{id}.code}}}}&client_id={}&client_secret={{{{{id}.client-secret}}}}&redirect_uri={}&code_verifier={}",
        enc(&field(account, "client-id")),
        enc(&redirect),
        enc(&verifier)
    );
    let answer = host::fetch_capture(
        &form(body),
        id,
        &[
            ("refresh_token".into(), "refresh-token".into()),
            ("access_token".into(), "access-token".into()),
        ],
    );
    let _ = host::forget(id, "code");
    for key in ["redirect", "pkce", "pending"] {
        host::state_set(&format!("{key}:{id}"), None);
    }
    let answer = answer?;
    if answer.status != 200 {
        return Err(format!(
            "Google refused the sign-in: {}.",
            oauth_error(&answer.body).replace('_', " ")
        ));
    }
    if !signed_in(id) {
        return Err("Google gave no refresh token: remove the app's access in your Google account, then sign in again.".into());
    }
    Ok(())
}

pub fn refresh(account: &str) -> Result<(), String> {
    let client = host::accounts()
        .into_iter()
        .find(|a| a.id == account)
        .map(|a| field(&a, "client-id"))
        .unwrap_or_default();
    let body = format!(
        "grant_type=refresh_token&refresh_token={{{{{account}.refresh-token}}}}&client_id={}&client_secret={{{{{account}.client-secret}}}}",
        enc(&client)
    );
    let answer = host::fetch_capture(
        &form(body),
        account,
        &[
            ("access_token".into(), "access-token".into()),
            ("refresh_token".into(), "refresh-token".into()),
        ],
    )?;
    match answer.status {
        200 => Ok(()),
        400 | 401 if oauth_error(&answer.body) == "invalid_grant" => {
            let _ = host::forget(account, "refresh-token");
            let _ = host::forget(account, "access-token");
            host::state_set(&format!("revoked:{account}"), Some("1"));
            Err("Google revoked the access to this account: sign in again.".into())
        }
        _ => Err(format!(
            "Google refused to renew the session: {}.",
            oauth_error(&answer.body).replace('_', " ")
        )),
    }
}

fn api_request(account: &str, method: &str, path: &str, body: Option<String>) -> Request {
    let mut headers = vec![(
        "Authorization".into(),
        format!("Bearer {{{{{account}.access-token}}}}"),
    )];
    if body.is_some() {
        headers.push(("Content-Type".into(), "application/json".into()));
    }
    Request {
        method: method.into(),
        url: if path.starts_with("https://") { path.into() } else { format!("{API}{path}") },
        headers,
        body,
    }
}

pub fn api_error(status: u16, body: &str) -> String {
    let message = serde_json::from_str::<Value>(body)
        .ok()
        .map(|v| crate::cal::text(&v["error"]["message"]))
        .unwrap_or_default();
    match status {
        403 if message.contains("has not been used") || message.contains("disabled") => {
            let api = if message.starts_with("People API") { "People API" } else { "Google Calendar API" };
            match message.split_whitespace().find(|w| w.starts_with("https://")) {
                Some(url) => format!("The {api} is off in your Google Cloud project. Turn it on: {url}"),
                None => format!("The {api} is off in your Google Cloud project: turn it on (setup guide in the Google Calendar page)."),
            }
        }
        403 if message.contains("insufficient") || message.contains("scope") => {
            "Google did not give access to your calendar: add the calendar.readonly scope to the OAuth client, then sign in again.".into()
        }
        404 => "Google Calendar has no such event.".into(),
        429 => "Google Calendar asks to slow down: try again in a minute.".into(),
        _ if message.is_empty() => format!("Google Calendar answered {status}."),
        _ => format!("Google Calendar answered {status}: {message}"),
    }
}

fn ready(account: &str) -> Result<(), String> {
    if !signed_in(account) {
        return Err(
            "This Google account is not signed in: open the Google Calendar page and sign in.".into(),
        );
    }
    if !has(account, "access-token") {
        refresh(account)?;
    }
    Ok(())
}

pub fn send(
    account: &str,
    method: &str,
    path: &str,
    body: Option<Value>,
) -> Result<Response, String> {
    ready(account)?;
    let body = body.map(|b| b.to_string());
    let mut answer = host::fetch(&api_request(account, method, path, body.clone()))?;
    if answer.status == 401 {
        refresh(account)?;
        answer = host::fetch(&api_request(account, method, path, body))?;
    }
    Ok(answer)
}

pub fn call(account: &str, method: &str, path: &str, body: Option<Value>) -> Result<Value, String> {
    let answer = send(account, method, path, body)?;
    if !(200..300).contains(&answer.status) {
        return Err(api_error(answer.status, &answer.body));
    }
    if answer.body.trim().is_empty() {
        return Ok(Value::Null);
    }
    serde_json::from_str(&answer.body).map_err(|e| e.to_string())
}

pub fn get(account: &str, path: &str) -> Result<Value, String> {
    call(account, "GET", path, None)
}

pub fn check(account: &Account) -> Result<String, String> {
    let address = email(account);
    if !address.contains('@') {
        return Err(json!({ "title": { "en": "This is not an email address", "fr": "Ce n'est pas une adresse e-mail" }, "field": "email" }).to_string());
    }
    let client = field(account, "client-id");
    if !client.ends_with(".apps.googleusercontent.com") {
        return Err(json!({
            "title": { "en": "This is not an OAuth client ID", "fr": "Ce n'est pas un ID de client OAuth" },
            "detail": { "en": "It ends with .apps.googleusercontent.com.", "fr": "Il se termine par .apps.googleusercontent.com." },
            "field": "client-id"
        })
        .to_string());
    }
    if signed_in(&account.id) {
        return match get(&account.id, "/calendars/primary") {
            Ok(calendar) => {
                let zone = crate::cal::text(&calendar["timeZone"]);
                Ok(json!({
                    "text": { "en": format!("Connected as {address}"), "fr": format!("Connecté en tant que {address}") },
                    "detail": { "en": format!("Calendar in {zone}"), "fr": format!("Agenda en {zone}") }
                })
                .to_string())
            }
            Err(e) => Err(json!({ "title": e, "detail": { "en": "Open the Google Calendar page and click Sign in again.", "fr": "Ouvrez la page Google Agenda et cliquez sur Se reconnecter." } }).to_string()),
        };
    }
    let body = format!(
        "grant_type=authorization_code&code=squadron-check&client_id={}&client_secret={{{{{}.client-secret}}}}&redirect_uri={}",
        enc(&client),
        account.id,
        enc("http://127.0.0.1")
    );
    let answer = host::fetch(&form(body)).map_err(|e| {
        json!({
            "title": { "en": "Paste the OAuth client secret", "fr": "Collez le secret du client OAuth" },
            "detail": e,
            "field": "client-secret"
        })
        .to_string()
    })?;
    match oauth_error(&answer.body).as_str() {
        "invalid_client" | "unauthorized_client" => Err(json!({
            "title": { "en": "Google does not know this OAuth client", "fr": "Google ne connaît pas ce client OAuth" },
            "detail": { "en": "Check the client ID and the client secret: both come from the same Desktop client.", "fr": "Vérifiez l'ID et le secret du client : les deux viennent du même client Desktop." },
            "field": "client-id"
        })
        .to_string()),
        _ => Ok(json!({
            "text": { "en": "Google knows this OAuth client", "fr": "Google connaît ce client OAuth" },
            "detail": { "en": "Save: Google opens in your browser, then Allow.", "fr": "Enregistrez : Google s'ouvre dans votre navigateur, puis Autoriser." }
        })
        .to_string()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn api_off_gives_googles_enable_link() {
        let body = r#"{"error":{"message":"Google Calendar API has not been used in project 42 before or it is disabled. Enable it by visiting https://console.developers.google.com/apis/api/calendar-json.googleapis.com/overview?project=42 then retry."}}"#;
        assert_eq!(
            api_error(403, body),
            "The Google Calendar API is off in your Google Cloud project. Turn it on: https://console.developers.google.com/apis/api/calendar-json.googleapis.com/overview?project=42"
        );
    }

    #[test]
    fn enc_escapes_reserved_characters() {
        assert_eq!(enc("https://x/a b?c=d"), "https%3A%2F%2Fx%2Fa%20b%3Fc%3Dd");
        assert_eq!(enc("a-b_c.d~e"), "a-b_c.d~e");
    }

    #[test]
    fn pkce_challenge_matches_rfc7636_example() {
        assert_eq!(
            challenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"),
            "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"
        );
    }

    #[test]
    fn verifier_is_long_enough_and_url_safe() {
        let v = random();
        assert_eq!(v.len(), 64);
        assert!(v.chars().all(|c| c.is_ascii_hexdigit()));
    }
}
