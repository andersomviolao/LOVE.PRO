pub mod audio;
pub mod fretboard;
pub mod harmony;
mod tables;
pub mod theory;
use fretboard::{fingers, pitches, positions, transpose};
use harmony::{analyze, full, hypothesis, note};
use serde_json::{from_value, json, Value};
use theory::{compatible, key, next, parse, scale_info, shape, substitutes};
pub fn dispatch(op: &str, args: Value) -> Result<Value, serde_json::Error> {
    macro_rules! arg {
        ($n:expr) => {
            from_value(args[$n].clone())?
        };
    }
    macro_rules! vecarg {
        ($n:expr) => {
            &from_value::<Vec<_>>(args[$n].clone())?
        };
    }
    let s = |i: usize| args[i].as_str().unwrap_or_default();
    Ok(match op {
        "names" => json!((0..12).map(|n| note(n, s(0))).collect::<Vec<_>>()),
        "full" => json!(full(s(0))),
        "scales" => json!(tables::SCALES),
        "analyze" => json!(analyze(vecarg!(0), s(1))),
        "hypothesis" => json!(hypothesis(vecarg!(0), arg!(1), arg!(2), s(3))),
        "scale" => scale_info(arg!(0), s(1), s(2)),
        "positions" => {
            let all: bool = arg!(4);
            let list = positions(vecarg!(0), arg!(1), arg!(2), arg!(3), all);
            if all {
                json!(list)
            } else {
                json!(list.first().map(|p| p.frets))
            }
        }
        "pitches" => json!(pitches(arg!(0), arg!(1))),
        "fingers" => json!(fingers(arg!(0))),
        "transpose" => json!(transpose(arg!(0), arg!(1), arg!(2))),
        "parse" => json!(parse(s(0))),
        "shape" => shape(arg!(0), arg!(1)),
        "scales_for" => json!(compatible(vecarg!(0))),
        "next" => json!(next(vecarg!(0))),
        "key" => json!(key(vecarg!(0))),
        "subs" => json!(substitutes(&arg!(0), vecarg!(1), arg!(2))),
        "reading" => {
            let (midi, cents) = audio::reading(arg!(0));
            json!({"midi":midi,"cents":cents})
        }
        "arrange" => json!(audio::arrange(vecarg!(0), arg!(1), arg!(2), s(3))),
        _ => Value::Null,
    })
}
#[cfg(target_arch = "wasm32")]
mod bridge {
    use super::*;
    use std::cell::RefCell;
    thread_local! {
    static MSG:RefCell<Vec<u8>>=const{RefCell::new(Vec::new())};
    static PCM:RefCell<Vec<f32>>=const{RefCell::new(Vec::new())};
    }
    // Chamadas síncronas. O endereço só vale até a próxima chamada no mesmo buffer.
    #[no_mangle]
    pub extern "C" fn reserve(n: usize) -> *mut u8 {
        MSG.with_borrow_mut(|b| {
            b.resize(n, 0);
            b.as_mut_ptr()
        })
    }
    #[no_mangle]
    pub extern "C" fn execute() -> *const u8 {
        MSG.with_borrow_mut(|b| {
            let value = serde_json::from_slice::<(String, Value)>(b)
                .and_then(|(op, a)| dispatch(&op, a))
                .unwrap_or_default();
            b.clear();
            serde_json::to_writer(&mut *b, &value).unwrap();
            b.as_ptr()
        })
    }
    #[no_mangle]
    pub extern "C" fn length() -> usize {
        MSG.with_borrow(Vec::len)
    }
    #[no_mangle]
    pub extern "C" fn samples(n: usize) -> *mut f32 {
        PCM.with_borrow_mut(|b| {
            b.resize(n, 0.0);
            b.as_mut_ptr()
        })
    }
    #[no_mangle]
    pub extern "C" fn pitch(rate: usize) -> f64 {
        PCM.with_borrow(|b| audio::detect(b, rate).unwrap_or(0.0))
    }
    #[no_mangle]
    pub extern "C" fn measure(bpm: u32, beats: usize, den: usize, rate: usize) -> *const f32 {
        PCM.with_borrow_mut(|b| {
            *b = audio::measure(bpm, beats, den, rate);
            b.as_ptr()
        })
    }
    #[no_mangle]
    pub extern "C" fn audio_length() -> usize {
        PCM.with_borrow(Vec::len)
    }
}
