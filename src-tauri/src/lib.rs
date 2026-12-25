mod android_net;
mod api;
mod assignments;
mod auth;
mod cache;
mod canvas;
mod canvas_api;
mod canvas_cache;
mod classes;
mod messages;
mod models;
mod overdue;
mod pair;
mod paths;
mod photo;
mod prefetch;
mod prefs;
mod retry;
mod share;
mod touch_id;
mod updates;

use assignments::{
    cached_assignment, download_assignment_file, file_extension_hint, load_assignment,
    open_downloaded_file, open_downloaded_folder, upload_assignment_file,
};
use canvas::{
    canvas_accounts, canvas_connect, canvas_courses, canvas_guest, canvas_remove_account,
    canvas_restore, canvas_set_biometric, canvas_sign_out, canvas_switch_account,
};
use cache::cache_storage_usage;
use canvas_api::{
    canvas_cached_dashboard, canvas_course_files, canvas_dashboard, canvas_download_file,
    canvas_my_files, canvas_reply, canvas_submit_entry, canvas_submit_file, canvas_thread,
    canvas_upload_my_file,
};
use classes::{load_class_note, load_class_overview, load_lesson_files};
use auth::{
    begin_sign_in, biometry_kind, cached_timetable_week, cancel_sign_in, daymap_accounts,
    daymap_guest, daymap_remove_account, daymap_set_biometric, daymap_switch_account,
    load_cached_dashboard, load_dashboard, load_folder_messages, load_message_folders,
    load_message_recipients, load_timetable, open_auth_window, open_external, reset_cache,
    restore_session, search_contacts, send_new_message, send_reply, set_touch_id_enabled, sign_out,
    sync_mailbox, take_auth_error, touch_id_enabled, upload_message_attachment, AppState,
};
use overdue::{load_overdue_settings, save_overdue_settings};
use photo::{forget_profile_photo, load_profile_photo};
use pair::{
    pair_begin, pair_cancel, pair_forget, pair_join, pair_status, sync_accounts_now,
    sync_held_document, sync_nudge, sync_set_document,
};
use prefetch::{prefetch_timetable, refresh_all};
use prefs::{host_arch, load_cache_settings, save_cache_settings};
use share::{export_config_file, share_cancel, share_receive_config, share_send_config};
use updates::{download_update, open_update_installer, quit_app};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_glass_tabbar::init())
        .manage(AppState::new())
        // Pairing and the configuration sync keep running in the background
        // for as long as the app does; nothing is announced until a device is
        // paired, and stopping when the app closes is the point.
        .setup(|app| {
            // A phone keeps its session in the app's data folder rather than a
            // keychain, so it has to know where that is before anything reads
            // or writes one.
            #[cfg(target_os = "android")]
            auth::init_session_storage(app.handle());
            pair::start(app.handle().clone());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            begin_sign_in,
            canvas_connect,
            canvas_restore,
            canvas_courses,
            canvas_sign_out,
            canvas_accounts,
            canvas_guest,
            canvas_switch_account,
            canvas_remove_account,
            canvas_set_biometric,
            daymap_accounts,
            daymap_guest,
            daymap_switch_account,
            daymap_remove_account,
            daymap_set_biometric,
            canvas_cached_dashboard,
            canvas_dashboard,
            canvas_thread,
            canvas_reply,
            canvas_course_files,
            canvas_my_files,
            canvas_submit_file,
            canvas_submit_entry,
            canvas_upload_my_file,
            canvas_download_file,
            open_auth_window,
            cancel_sign_in,
            take_auth_error,
            restore_session,
            touch_id_enabled,
            set_touch_id_enabled,
            biometry_kind,
            load_overdue_settings,
            save_overdue_settings,
            load_cache_settings,
            save_cache_settings,
            load_dashboard,
            load_cached_dashboard,
            load_timetable,
            cached_timetable_week,
            reset_cache,
            cache_storage_usage,
            cached_assignment,
            load_message_folders,
            load_folder_messages,
            load_message_recipients,
            search_contacts,
            sync_mailbox,
            send_new_message,
            send_reply,
            sign_out,
            open_external,
            load_assignment,
            load_class_overview,
            load_class_note,
            load_lesson_files,
            load_profile_photo,
            forget_profile_photo,
            download_assignment_file,
            file_extension_hint,
            open_downloaded_file,
            open_downloaded_folder,
            upload_assignment_file,
            upload_message_attachment,
            download_update,
            open_update_installer,
            host_arch,
            share_send_config,
            share_receive_config,
            share_cancel,
            export_config_file,
            pair_status,
            pair_begin,
            pair_join,
            pair_cancel,
            pair_forget,
            sync_set_document,
            sync_held_document,
            sync_nudge,
            sync_accounts_now,
            prefetch_timetable,
            refresh_all,
            quit_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running Daymap");
}
