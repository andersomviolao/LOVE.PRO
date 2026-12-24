use crate::fretboard::{positions, Shape};
use crate::harmony::{full, hypothesis, note, pc, scale, Tone};
use crate::tables::{ALIASES, SCALES};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{collections::HashMap, sync::OnceLock};

fn normalize(s: &str) -> String {
    let s = s
        .replace([' ', 'ª'], "")
        .replace('♯', "#")
        .replace('♭', "b")
        .replace("sem", "omit")
        .replace("no3", "omit3")
        .replace("no5", "omit5")
        .replace("maj", "M")
        .replace("Maj", "M")
        .replace("MAJ", "M")
        .replace("min", "m")
        .replace("Min", "m")
        .replace("MIN", "m")
        .replace('Δ', "M");
    if s == "(9)" || s == "m(9)" {
        return s.replace("(9)", "add9");
    }
    let mut key = String::new();
    for ch in s.chars() {
        if ch == 'M' && key.ends_with(|c: char| c.is_ascii_digit()) {
            let d = key.pop().unwrap();
            key.push('M');
            key.push(d);
        } else if !"(),/".contains(ch) {
            key.push(ch);
        }
    }
    key
}
fn catalog() -> &'static HashMap<String, Vec<i32>> {
    static DATA: OnceLock<HashMap<String, Vec<i32>>> = OnceLock::new();
    DATA.get_or_init(|| {
        let mut entries = HashMap::<String, (f64, Vec<i32>)>::new();
        for bits in 1_u32..2048 {
            if bits.count_ones() > 5 {
                continue;
            }
            let notes = std::iter::once(0)
                .chain((1..12).filter(|i| bits & (1 << (i - 1)) != 0))
                .collect::<Vec<i32>>();
            let h = hypothesis(&notes, 0, 0, "sharp");
            let score = h.cost + if notes.contains(&7) { 0.0 } else { 1.0 };
            for name in [h.symbol, h.symbol_br] {
                let key = normalize(&name[1..]);
                if entries.get(&key).is_none_or(|(s, _)| score < *s) {
                    entries.insert(key, (score, notes.clone()));
                }
            }
        }
        let mut out = entries
            .into_iter()
            .map(|(key, (_, notes))| (key, notes))
            .collect::<HashMap<_, _>>();
        for (name, notes) in ALIASES {
            out.insert(normalize(name), notes.to_vec());
        }
        out
    })
}
#[derive(Serialize, Deserialize)]
pub struct Formula {
    pub root: i32,
    pub bass: i32,
    pub pcs: Vec<i32>,
    pub style: String,
}
fn read_name(s: &str) -> Option<(i32, &str, &str)> {
    let c = s.chars().next()?.to_ascii_uppercase();
    if !('A'..='G').contains(&c) {
        return None;
    }
    let n = "C D EF G A B".find(c)? as i32;
    Some(match s.as_bytes().get(1) {
        Some(b'#') => (pc(n + 1), "sharp", &s[2..]),
        Some(b'b') => (pc(n - 1), "flat", &s[2..]),
        _ => (n, "auto", &s[1..]),
    })
}
pub fn parse(raw: &str) -> Option<Formula> {
    let text = raw
        .split_whitespace()
        .collect::<String>()
        .replace('♯', "#")
        .replace('♭', "b")
        .replace('º', "°");
    if text.ends_with(['/', ',']) || text.contains("()") || text.contains("//") {
        return None;
    }
    let (root, style, mut suffix) = read_name(&text)?;
    let mut bass = root;
    if let Some((head, tail)) = suffix.rsplit_once('/') {
        if let Some((n, _, "")) = read_name(tail) {
            bass = n;
            suffix = head;
        }
    }
    if suffix.matches('(').count() != suffix.matches(')').count() {
        return None;
    }
    let mut pcs = catalog()
        .get(&normalize(suffix))?
        .iter()
        .map(|n| pc(n + root))
        .collect::<Vec<_>>();
    if !pcs.contains(&bass) {
        pcs.push(bass);
    }
    (pcs.len() <= 6).then(|| Formula {
        root,
        bass,
        pcs,
        style: style.into(),
    })
}
pub fn shape(f: Formula, tuning: Shape) -> Value {
    let Formula {
        root,
        bass,
        mut pcs,
        style,
    } = f;
    let mut found = positions(&pcs, bass, tuning, 24, false);
    if found.is_empty() && pcs.len() >= 5 && bass != pc(root + 7) {
        pcs.retain(|p| *p != pc(root + 7));
        found = positions(&pcs, bass, tuning, 24, false);
    }
    found
        .first()
        .map(|p| json!({"frets":p.frets,"tuning":tuning,"root":root,"style":style}))
        .unwrap_or(Value::Null)
}
#[derive(Serialize)]
pub struct Scale {
    #[serde(rename = "type")]
    pub kind: &'static str,
    pub root: i32,
    pub name: String,
    pub mask: u16,
    pub rank: i32,
    pub tones: Vec<Tone>,
}
fn mask(pcs: impl Iterator<Item = i32>) -> u16 {
    pcs.fold(0, |m, n| m | (1 << pc(n)))
}
fn universe() -> &'static [Scale] {
    static ALL: OnceLock<Vec<Scale>> = OnceLock::new();
    ALL.get_or_init(|| {
        let mut all = vec![];
        for (i, &(kind, _)) in SCALES.iter().enumerate() {
            if kind == "Cromática" {
                continue;
            }
            for root in 0..12 {
                let tones = scale(root, kind, "auto");
                let name = format!("{} · {kind}", tones[0].name);
                all.push(Scale {
                    kind,
                    root,
                    name,
                    mask: mask(tones.iter().map(|t| t.pc)),
                    rank: i as i32,
                    tones,
                });
            }
        }
        all
    })
}
pub fn scale_info(root: i32, kind: &str, style: &str) -> Value {
    let tones = scale(root, kind, style);
    let symbol = &tones[0].name;
    json!({"root":root,"tones":tones,"symbol":symbol,"title":format!("{} · {kind}",full(symbol))})
}
#[derive(Deserialize)]
pub struct Summary {
    pub root: i32,
    pub mask: u16,
    pub seventh: bool,
    pub dominant: bool,
}
impl Summary {
    fn has(&self, d: i32) -> bool {
        self.mask & (1 << pc(self.root + d)) != 0
    }
}
pub fn key(chords: &[Summary]) -> &'static Scale {
    let mut best = i32::MIN;
    let mut choice = &universe()[0];
    for s in &universe()[..24] {
        let mut score = 0;
        for (i, c) in chords.iter().enumerate() {
            let missing = (c.mask & !s.mask).count_ones() as i32;
            score += if missing == 0 { 5 } else { -missing * 2 };
            if c.root == s.root {
                score += if i + 1 == chords.len() {
                    3
                } else if i == 0 {
                    2
                } else {
                    1
                };
            }
            if pc(c.root - s.root) == 7 && c.dominant {
                score += 4;
            }
            if i > 0 && pc(chords[i - 1].root - s.root) == 7 && c.root == s.root {
                score += 5;
            }
        }
        if score > best {
            best = score;
            choice = s;
        }
    }
    choice
}
pub fn compatible(chords: &[Summary]) -> Vec<&'static Scale> {
    let Some(first) = chords.first() else {
        return vec![];
    };
    let union = chords.iter().fold(0, |m, c| m | c.mask);
    let tonic = key(chords).root;
    let mut matches: Vec<_> = universe()
        .iter()
        .filter(|s| s.mask & union == union)
        .collect();
    matches.sort_by_key(|s| {
        s.rank
            - if s.root == tonic { 6 } else { 0 }
            - if s.root != first.root {
                0
            } else if chords.len() == 1 {
                15
            } else {
                4
            }
    });
    matches
}
pub fn next(chords: &[Summary]) -> Vec<Value> {
    let Some(last) = chords.last() else {
        return vec![];
    };
    let k = key(chords);
    let quality = if k.kind == "Menor natural" {
        ["m", "m7(b5)", "", "m", "7", "", ""]
    } else {
        ["", "m", "m", "", "7", "m", "dim"]
    };
    let steps: &[usize] = match k.tones.iter().position(|t| t.pc == last.root) {
        Some(0) => &[3, 5, 1, 4],
        Some(1) => &[4, 6, 3],
        Some(2) => &[5, 3, 1],
        Some(3) => &[4, 1, 0],
        Some(4) => &[0, 5, 3],
        Some(5) => &[1, 3, 4],
        Some(6) => &[0, 2, 5],
        _ => &[0, 4, 3],
    };
    let mut out: Vec<Value> = vec![];
    let mut offer = |root: i32, suffix: &str, why: &str| {
        if root == last.root || out.iter().any(|r| r["root"] == root) || out.len() == 3 {
            return;
        }
        let name = k
            .tones
            .iter()
            .find(|t| t.pc == root && t.name.len() <= 2)
            .map(|t| t.name.as_str())
            .unwrap_or(note(root, "auto"));
        out.push(json!({"root":root,"symbol":format!("{name}{suffix}"),"why":why}));
    };
    let dest = pc(last.root + 5);
    if chords.len() == 1 && last.has(3) && last.has(10) {
        offer(dest, "7", "Movimento ii – V");
    }
    if last.has(4) && last.has(10) {
        let suffix = k
            .tones
            .iter()
            .position(|t| t.pc == dest)
            .map(|i| quality[i])
            .unwrap_or("");
        offer(dest, suffix, "Resolução da dominante");
    }
    for &i in steps {
        let suffix = match (last.seventh, quality[i]) {
            (true, "") => "7M",
            (true, "m") => "m7",
            (_, s) => s,
        };
        offer(
            k.tones[i].pc,
            suffix,
            [
                "Retorno à tônica",
                "Prepara a dominante",
                "Terceiro grau",
                "Subdominante",
                "Dominante",
                "Sexto grau",
                "Sétimo grau",
            ][i],
        );
    }
    out
}
pub fn substitutes(c: &Summary, context: &[Summary], index: usize) -> Vec<Value> {
    let k = key(context);
    let mut out: Vec<(f64, Value)> = vec![];
    let mut offer = |delta: i32, suffix: &str, why: &str, priority: i32| {
        let symbol = format!("{}{suffix}", note(c.root + delta, "auto"));
        let Some(parsed) = parse(&symbol) else { return };
        let n = mask(parsed.pcs.into_iter());
        if n == c.mask || out.iter().any(|(_, r)| r["symbol"] == symbol) {
            return;
        }
        let common = (n & c.mask).count_ones();
        if common < 2 && priority >= 0 {
            return;
        }
        let outside = if context.len() > 1 {
            (n & !k.mask).count_ones()
        } else {
            0
        };
        let score = priority as f64 + outside as f64 * 2.0 - common as f64 * 0.4;
        out.push((
            score,
            json!({"symbol":symbol,"why":why,"common":common,"score":score}),
        ));
    };
    let after = context
        .get(index + 1)
        .or_else(|| context.first())
        .unwrap_or(c);
    if c.has(4) && c.has(10) {
        let why = if pc(after.root - c.root) == 5 {
            format!("Trítono, resolve em {}", note(after.root, "auto"))
        } else {
            "Substituição por trítono".into()
        };
        offer(6, "7", &why, -6);
        offer(4, "m7(b5)", "Dominante com nona sem a fundamental", 0);
        if c.has(2) {
            offer(0, "7", "Simplifica a dominante", 1);
        } else {
            offer(0, "9", "Adiciona a nona", 1);
        }
    } else if c.has(3) && c.has(6) {
        offer(8, "7", "Dominante com notas em comum", 0);
        offer(
            3,
            if c.has(9) { "dim7" } else { "m" },
            "Terça menor acima",
            1,
        );
    } else if c.has(3) {
        offer(3, "", "Relativo maior", 0);
        if c.has(10) {
            offer(0, "m6", "Cor de sexta", 1);
        } else {
            offer(0, "m7", "Adiciona a sétima", 1);
        }
        offer(3, "7M", "Relativo com sétima maior", 1);
        offer(8, "7M", "Notas em comum", 2);
    } else if c.has(4) {
        offer(9, "m7", "Relativo menor com sétima", 0);
        offer(4, "m", "Mediante", 1);
        if c.has(11) {
            offer(0, "6", "Troca a sétima pela sexta", 2);
        } else {
            offer(0, "7M", "Adiciona a sétima maior", 2);
        }
        offer(9, "m", "Relativo menor", 2);
    }
    for suffix in ["", "m", "sus4", "sus2", "7", "m7"] {
        offer(0, suffix, "Variação sobre a mesma tônica", 6);
    }
    out.sort_by(|a, b| a.0.total_cmp(&b.0));
    out.into_iter().take(5).map(|(_, v)| v).collect()
}
