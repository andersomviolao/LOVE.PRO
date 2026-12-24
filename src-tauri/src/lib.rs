use acordes_engine::audio::{self, Beat, Step};
use serde_json::{Map, Value};
use std::{fs, io, path::PathBuf, sync::Mutex};
use tauri::{Manager, State, WebviewWindowBuilder};

struct Library {
    file: PathBuf,
    values: Mutex<Map<String, Value>>,
}
impl Library {
    fn open(folder: PathBuf) -> io::Result<Self> {
        fs::create_dir_all(&folder)?;
        let file = folder.join("biblioteca.json");
        let values = match fs::read(&file) {
            Ok(data) => serde_json::from_slice(&data)?,
            Err(err) if err.kind() == io::ErrorKind::NotFound => Map::new(),
            Err(err) => return Err(err),
        };
        Ok(Self {
            file,
            values: Mutex::new(values),
        })
    }
    fn persist(&self, key: String, value: Value) -> Result<(), String> {
        if !matches!(
            key.as_str(),
            "current"
                | "prefs"
                | "favorites"
                | "recent"
                | "sequence"
                | "transport"
                | "scaleRoot"
                | "scaleType"
        ) {
            return Err("Chave de armazenamento inválida".into());
        }
        let mut data = self.values.lock().map_err(|_| "Biblioteca indisponível")?;
        if data.get(&key) == Some(&value) {
            return Ok(());
        }
        let mut next = data.clone();
        next.insert(key, value);
        let tmp = self.file.with_extension("tmp");
        let bytes = serde_json::to_vec(&next).map_err(|err| err.to_string())?;
        fs::write(&tmp, bytes)
            .and_then(|_| fs::rename(tmp, &self.file))
            .map_err(|err| err.to_string())?;
        *data = next;
        Ok(())
    }
}
#[tauri::command]
fn load_library(library: State<'_, Library>) -> Result<Map<String, Value>, String> {
    library
        .values
        .lock()
        .map(|data| data.clone())
        .map_err(|_| "Biblioteca indisponível".into())
}

#[tauri::command]
fn save_value(library: State<'_, Library>, key: String, value: Value) -> Result<(), String> {
    library.persist(key, value)
}

#[tauri::command]
fn plan_sequence(items: Vec<Step>, bpm: f64, meter: usize, rhythm: String) -> Vec<Beat> {
    audio::arrange(&items, bpm, meter, &rhythm)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            load_library,
            save_value,
            plan_sequence
        ])
        .setup(|app| {
            let library = Library::open(app.path().app_data_dir()?)?;
            app.manage(library);
            let config = &app.config().app.windows[0];
            let mut window = WebviewWindowBuilder::from_config(app, config)?;
            #[cfg(desktop)]
            if let Some(monitor) = app.primary_monitor()? {
                let area = monitor
                    .work_area()
                    .size
                    .to_logical::<f64>(monitor.scale_factor());
                window = window.inner_size(
                    config.width.min(area.width - 24.0),
                    config.height.min(area.height - 54.0),
                );
            }
            window.build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Erro ao iniciar Love");
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn library_survives_restart() {
        let folder = std::env::temp_dir().join(format!("acordes-store-{}", std::process::id()));
        let l = Library::open(folder.clone()).unwrap();
        l.persist("prefs".into(), Value::from(70)).unwrap();
        l.persist("prefs".into(), Value::from(90)).unwrap();
        assert!(l.persist("../other".into(), Value::from(0)).is_err());
        let loaded = Library::open(folder.clone()).unwrap();
        assert_eq!(loaded.values.lock().unwrap()["prefs"], 90);
        fs::remove_file(loaded.file).unwrap();
        fs::remove_dir(folder).unwrap();
    }
}
