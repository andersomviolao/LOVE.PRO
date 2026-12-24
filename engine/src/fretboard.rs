use crate::harmony::pc;
use serde::Serialize;
pub type Shape = [i32; 6];
pub fn pitches(frets: Shape, tuning: Shape) -> Vec<i32> {
    frets
        .iter()
        .zip(tuning)
        .filter_map(|(f, n)| (*f >= 0).then_some(n + f))
        .collect()
}
pub fn fingers(frets: Shape) -> usize {
    let mut held = vec![];
    let mut n = 0;
    for f in frets {
        held.retain(|v| *v <= f);
        if f > 0 && !held.contains(&f) {
            held.push(f);
            n += 1;
        }
    }
    n
}
#[derive(Serialize, Clone, Copy)]
pub struct Position {
    pub frets: Shape,
    score: f64,
    start: i32,
    barre: bool,
}
struct Search {
    mask: u16,
    bass: i32,
    tuning: Shape,
    window: i32,
    options: [Vec<i32>; 6],
    frets: Shape,
    all: bool,
    positions: Vec<Position>,
    cost: f64,
}
impl Search {
    fn visit(&mut self, i: usize, seen: u16, low: i32) {
        if (self.mask & !seen).count_ones() as usize > 6 - i {
            return;
        }
        if i == 6 {
            let f = self.frets;
            let first_fret = f.iter().copied().filter(|n| *n > 0).min().unwrap_or(1);
            if first_fret != self.window || pc(low) != self.bass {
                return;
            }
            let n = fingers(f);
            if n > 4 {
                return;
            }
            let first = f.iter().position(|x| *x >= 0).unwrap();
            let last = f.iter().rposition(|x| *x >= 0).unwrap();
            let count = f.iter().filter(|x| **x >= 0).count();
            let high = *f.iter().max().unwrap();
            let sum: i32 = f.iter().filter(|x| **x > 0).sum();
            let score = self.window as f64 * 0.46
                + n as f64 * 0.8
                + (last - first + 1 - count) as f64 * 3.5
                + (high - self.window).max(0).pow(2) as f64 * 0.33
                + sum as f64 * 0.04
                + (6 - count) as f64 * 0.61
                + (5 - last) as f64 * 0.32;
            if self.all || score < self.cost {
                if !self.all {
                    self.positions.clear();
                    self.cost = score;
                }
                self.positions.push(Position {
                    frets: f,
                    score,
                    start: self.window,
                    barre: n < f.iter().filter(|x| **x > 0).count(),
                });
            }
            return;
        }
        for k in 0..self.options[i].len() {
            let fret = self.options[i][k];
            self.frets[i] = fret;
            if fret < 0 {
                self.visit(i + 1, seen, low);
                continue;
            }
            let p = self.tuning[i] + fret;
            if p < low
                && pc(p) != self.bass
                && !self.tuning[i + 1..]
                    .iter()
                    .any(|n| n + pc(self.bass - n) < p)
            {
                continue;
            }
            self.visit(i + 1, seen | (1 << pc(p)), low.min(p));
        }
    }
}
/// Cada posição pertence à janela iniciada na primeira casa pressionada.
/// A nota mais grave é calculada em MIDI, inclusive em afinações reentrantes.
pub fn positions(
    notes: &[i32],
    bass: i32,
    tuning: Shape,
    max_fret: i32,
    all: bool,
) -> Vec<Position> {
    if notes.is_empty() {
        return vec![];
    }
    let mask = notes.iter().fold(0u16, |m, p| m | (1 << pc(*p)));
    let mut search = Search {
        mask,
        bass,
        tuning,
        all,
        window: 0,
        options: Default::default(),
        frets: [-1; 6],
        positions: vec![],
        cost: f64::INFINITY,
    };
    for start in 1..=max_fret.min(24) {
        if !all && start as f64 * 0.46 >= search.cost {
            break;
        }
        search.window = start;
        for (i, open) in tuning.iter().enumerate() {
            let list = &mut search.options[i];
            list.clear();
            list.push(-1);
            for f in std::iter::once(0).chain(start..=(start + 4).min(max_fret)) {
                if mask & (1 << pc(open + f)) != 0 {
                    list.push(f);
                }
            }
        }
        search.visit(0, 0, i32::MAX);
    }
    search.positions.sort_by(|a, b| a.score.total_cmp(&b.score));
    search.positions
}
fn distribute(
    notes: &[(usize, i32)],
    tuning: &Shape,
    shape: &mut Shape,
    movement: i32,
    best: &mut Option<(i32, Shape)>,
) {
    if let Some((&(i, pitch), rest)) = notes.split_first() {
        for (j, open) in tuning.iter().enumerate() {
            let f = pitch - open;
            if shape[j] == -1 && (0..=24).contains(&f) {
                shape[j] = f;
                distribute(rest, tuning, shape, movement + i.abs_diff(j) as i32, best);
                shape[j] = -1;
            }
        }
    } else {
        let pressed = shape.iter().copied().filter(|f| *f > 0);
        let span = pressed.clone().max().unwrap_or(0) - pressed.min().unwrap_or(0);
        let cost = movement + span * span * 2 + fingers(*shape).saturating_sub(4) as i32 * 50;
        if best.is_none_or(|(prev, _)| cost < prev) {
            *best = Some((cost, *shape));
        }
    }
}
pub fn transpose(frets: Shape, tuning: Shape, delta: i32) -> Option<Shape> {
    let notes: Vec<_> = frets
        .iter()
        .enumerate()
        .filter(|(_, f)| **f >= 0)
        .map(|(i, f)| (i, tuning[i] + f + delta))
        .collect();
    if notes.is_empty() {
        return None;
    }
    if notes
        .iter()
        .all(|(i, p)| (0..=24).contains(&(p - tuning[*i])))
    {
        return Some(frets.map(|f| if f < 0 { -1 } else { f + delta }));
    }
    let mut best = None;
    distribute(&notes, &tuning, &mut [-1; 6], 0, &mut best);
    best.map(|(_, f)| f)
}
