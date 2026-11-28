// Registers the plugin's commands and points the Tauri build at the Swift
// package in `ios/`, which is compiled and linked into the iOS binary.
const COMMANDS: &[&str] = &["update", "hide"];

fn main() {
    tauri_plugin::Builder::new(COMMANDS).ios_path("ios").build();
}
