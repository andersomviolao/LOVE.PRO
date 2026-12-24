use acordes_engine::{audio, dispatch};
use serde_json::json;

#[test]
fn chord_and_inversion() {
    let notes = dispatch(
        "pitches",
        json!([[-1, 2, 2, 2, 2, -1], [40, 45, 50, 55, 59, 64]]),
    )
    .unwrap();
    let chords = dispatch("analyze", json!([notes, "auto"])).unwrap();
    assert_eq!(chords[0]["symbol"], "B9sus4");
    let inverted = dispatch("analyze", json!([[52, 55, 60], "auto"])).unwrap();
    assert_eq!(inverted[0]["symbol"], "C/E");
}

#[test]
fn reverse_lookup_round_trip() {
    let formula = dispatch("parse", json!(["C7M(9)"])).unwrap();
    let tuning = json!([40, 45, 50, 55, 59, 64]);
    let shape = dispatch("shape", json!([formula, tuning])).unwrap();
    let pitches = dispatch("pitches", json!([shape["frets"], tuning])).unwrap();
    let results = dispatch("analyze", json!([pitches, "auto"])).unwrap();
    assert_eq!(results[0]["symbolBR"], "C7M(9)");
}

#[test]
fn tuner_detects_a_and_ignores_silence() {
    assert!(audio::detect(&[0.0; 4096], 48000).is_none());
    let samples: Vec<_> = (0..4096)
        .map(|i| (std::f32::consts::TAU * 110.0 * i as f32 / 48000.0).sin())
        .collect();
    let hz = audio::detect(&samples, 48000).unwrap();
    assert!((hz - 110.0).abs() < 0.1);
    assert_eq!(audio::reading(hz), (45, 0));
}

#[test]
fn click_and_sequence_agree() {
    assert_eq!(audio::measure(120, 4, 4, 22050).len(), 44100);
    let plan = dispatch(
        "arrange",
        json!([[{"beats":4,"voices":4},{"beats":2,"voices":5}],120,4,"arp"]),
    )
    .unwrap();
    assert_eq!(plan.as_array().unwrap().len(), 6);
    assert_eq!(plan[4]["index"], 1);
    // length mede o tempo restante do acorde, incluindo a batida atual.
    assert_eq!(plan[0]["length"], 2.0);
    assert_eq!(plan[4]["length"], 1.0);
    assert_eq!(plan[5]["length"], 0.5);
}
