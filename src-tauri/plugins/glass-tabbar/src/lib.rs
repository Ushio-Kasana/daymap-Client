//! A native iOS tab bar drawn in Swift, above the webview.
//!
//! The web layer sends the items, the selected tab and the badges; the Swift
//! side draws them with the system's glass material and calls back into the
//! page through `window.__daymapGlassTab(id)` when a tab is tapped. On every
//! other platform the commands refuse, and the app keeps its CSS tab bar.

use serde_json::Value;
use tauri::{
    plugin::{Builder, PluginHandle, TauriPlugin},
    AppHandle, Runtime,
};
#[cfg(target_os = "ios")]
use tauri::Manager;

pub struct GlassTabbar<R: Runtime>(PluginHandle<R>);

#[tauri::command]
async fn update<R: Runtime>(app: AppHandle<R>, state: Value) -> Result<Value, String> {
    #[cfg(target_os = "ios")]
    {
        let handle = app.state::<GlassTabbar<R>>();
        handle
            .0
            .run_mobile_plugin::<Value>("update", state)
            .map_err(|error| error.to_string())
    }
    #[cfg(not(target_os = "ios"))]
    {
        let _ = (app, state);
        Err("The native tab bar is only available on iOS".to_string())
    }
}

#[tauri::command]
async fn hide<R: Runtime>(app: AppHandle<R>) -> Result<Value, String> {
    #[cfg(target_os = "ios")]
    {
        let handle = app.state::<GlassTabbar<R>>();
        handle
            .0
            .run_mobile_plugin::<Value>("hide", ())
            .map_err(|error| error.to_string())
    }
    #[cfg(not(target_os = "ios"))]
    {
        let _ = app;
        Err("The native tab bar is only available on iOS".to_string())
    }
}

pub fn init<R: Runtime>() -> TauriPlugin<R> {
    Builder::new("glass-tabbar")
        .invoke_handler(tauri::generate_handler![update, hide])
        .setup(|app, api| {
            #[cfg(target_os = "ios")]
            {
                let handle = api.register_ios_plugin(init_plugin_glass_tabbar)?;
                app.manage(GlassTabbar(handle));
            }
            #[cfg(not(target_os = "ios"))]
            {
                let _ = (app, api);
            }
            Ok(())
        })
        .build()
}

#[cfg(target_os = "ios")]
tauri::ios_plugin_binding!(init_plugin_glass_tabbar);
