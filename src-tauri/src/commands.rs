use std::fs;
use std::path::Path;

#[tauri::command]
pub async fn send_file_from_path(url: String, path: String) -> Result<String, String> {
    let bytes = match fs::read(&path) {
        Ok(b) => b,
        Err(e) => return Err(format!("Failed to read file at {}: {}", path, e)),
    };

    let filename = Path::new(&path)
        .file_name()
        .and_then(|name| name.to_str())
        .ok_or_else(|| format!("Invalid filename for path: {}", path))?;

    let client = reqwest::Client::new();
    let response = client.post(&url)
        .header("X-Filename", filename)
        .body(bytes)
        .send()
        .await;

    match response {
        Ok(resp) => {
            let status = resp.status();
            let body = resp
                .text()
                .await
                .unwrap_or_else(|e| format!("Failed to read response body: {}", e));
            Ok(format!("Response Status: {}, Body: {}", status, body))
        }
        Err(e) => Err(format!("HTTP request failed: {}", e)),
    }
}
