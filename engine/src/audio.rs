use serde::{Deserialize, Serialize};
use std::f64::consts::TAU;

fn difference(x: &[f32], lag: usize, n: usize) -> f64 {
    x[..n]
        .iter()
        .zip(&x[lag..lag + n])
        .map(|(a, b)| (*a as f64 - *b as f64).powi(2))
        .sum()
}
/// YIN: encontra a primeira queda da diferença normalizada e então
/// interpola o período na resolução completa do microfone.
pub fn detect(input: &[f32], rate: usize) -> Option<f64> {
    if !(8000..=384000).contains(&rate) || input.len() < 128 {
        return None;
    }
    let stride = (rate / 12000).max(1);
    let sr = rate as f64 / stride as f64;
    let samples: Vec<f32> = input
        .chunks_exact(stride)
        .map(|s| s.iter().sum::<f32>() / stride as f32)
        .collect();
    if samples.iter().map(|x| x * x).sum::<f32>() < 0.000003 * samples.len() as f32 {
        return None;
    }
    let min = (sr / 1000.0) as usize;
    let max = (samples.len() / 2).min((sr / 37.0).ceil() as usize);
    let mut diff = vec![1.0; max + 1];
    let mut total = 0.0;
    let mut best = 0;
    for lag in 1..=max {
        let d = difference(&samples, lag, samples.len() - max);
        total += d;
        if total > 0.0 {
            diff[lag] = d * lag as f64 / total;
        }
        if lag <= min + 1 {
            continue;
        }
        let j = lag - 1;
        if diff[j] <= diff[j - 1] && diff[j] < diff[lag] && diff[j] < diff[best] {
            best = j;
            if diff[best] < 0.13 {
                break;
            }
        }
    }
    if best == 0 || diff[best] > 0.23 {
        return None;
    }
    let n = input.len() - (best + 2) * stride;
    let mut lag = best * stride;
    let mut b = difference(input, lag, n);
    for candidate in (best - 1) * stride..=(best + 1) * stride {
        let d = difference(input, candidate, n);
        if d < b {
            b = d;
            lag = candidate;
        }
    }
    let a = difference(input, lag - 1, n);
    let c = difference(input, lag + 1, n);
    let correction = if a + c > 2.0 * b {
        0.5 * (a - c) / (a - 2.0 * b + c)
    } else {
        0.0
    };
    Some(rate as f64 / (lag as f64 + correction))
}
pub fn reading(hz: f64) -> (i32, i32) {
    let exact = 69.0 + 12.0 * (hz / 440.0).log2();
    let midi = exact.round();
    (midi as i32, ((exact - midi) * 100.0).round() as i32)
}
pub fn measure(bpm: u32, beats: usize, denominator: usize, rate: usize) -> Vec<f32> {
    let rate = rate.clamp(8000, 96000);
    let beats = beats.clamp(1, 16);
    let n = (rate as f64 * 60.0 * beats as f64 / bpm.clamp(20, 300) as f64).round() as usize;
    let mut sound = vec![0.0; n];
    for i in 0..beats {
        let start = (n as f64 * i as f64 / beats as f64).round() as usize;
        let (hz, level) = if i == 0 {
            (1560.0, 0.76)
        } else if denominator == 8 && matches!(beats, 6 | 9 | 12) && i % 3 == 0 {
            (1190.0, 0.52)
        } else {
            (880.0, 0.4)
        };
        for j in 0..(rate as f64 * 0.055).ceil() as usize {
            let t = j as f64 / rate as f64;
            sound[start + j] =
                (level * (t * 1500.0).min(1.0) * (-115.0 * t).exp() * (TAU * hz * t).sin()) as f32;
        }
    }
    sound
}
#[derive(Deserialize)]
pub struct Step {
    pub beats: usize,
    pub voices: usize,
}
#[derive(Serialize)]
pub struct Beat {
    index: usize,
    beat: usize,
    strong: bool,
    length: f64,
    release: f64,
    level: f64,
    notes: Vec<(usize, f64)>,
}
/// O plano é calculado uma vez. O relógio do dispositivo de áudio dispara
/// as notas, sem depender da precisão do relógio de animação da interface.
pub fn arrange(items: &[Step], bpm: f64, meter: usize, rhythm: &str) -> Vec<Beat> {
    let sec = 60.0 / bpm.clamp(20.0, 300.0);
    let mut plan = Vec::new();
    for (index, s) in items.iter().enumerate() {
        let count = s.voices.clamp(1, 6);
        let beats = s.beats.clamp(1, 16);
        for beat in 0..beats {
            let strong = plan.len() % meter.max(1) == 0;
            let length = sec * (beats - beat) as f64;
            let (release, notes) = match rhythm {
                "arp" => (length.min(sec * 1.9), vec![(beat % count, 0.0)]),
                "hold" if beat > 0 => (length, vec![]),
                _ => (
                    if rhythm == "hold" { length } else { sec },
                    (0..count)
                        .map(|i| {
                            let offset = if beat % 2 == 1 { count - 1 - i } else { i };
                            (i, offset as f64 * (sec / 12.0).min(0.018))
                        })
                        .collect(),
                ),
            };
            let level =
                if strong || beat == 0 { 0.63 } else { 0.39 } / (notes.len().max(1) as f64).sqrt();
            plan.push(Beat {
                index,
                beat,
                strong,
                length,
                release: release - 0.05,
                level,
                notes,
            });
        }
    }
    plan
}
