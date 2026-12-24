use crate::tables::{info, SCALES};
use serde::Serialize;
use std::collections::BTreeMap;
pub fn pc(n: i32) -> i32 {
    n.rem_euclid(12)
}
pub fn note(n: i32, style: &str) -> &'static str {
    let names = match style {
        "sharp" => [
            "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B",
        ],
        "flat" => [
            "C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B",
        ],
        _ => [
            "C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B",
        ],
    };
    names[pc(n) as usize]
}
const NATURAL: [i32; 7] = [0, 2, 4, 5, 7, 9, 11];
fn index(s: &str) -> usize {
    "CDEFGAB".find(s.chars().next().unwrap_or('C')).unwrap_or(0)
}
pub fn full(s: &str) -> String {
    let name = ["Dó", "Ré", "Mi", "Fá", "Sol", "Lá", "Si"][index(s)];
    format!(
        "{}{}",
        name,
        match s.get(1..) {
            Some("#") => " sustenido",
            Some("b") => " bemol",
            Some("##") => " dobrado sustenido",
            Some("bb") => " dobrado bemol",
            _ => "",
        }
    )
}
pub fn spell(root: &str, n: i32, degree: i32) -> String {
    let i = (index(root) + degree as usize - 1) % 7;
    let diff = pc(n - NATURAL[i] + 6) - 6;
    if diff.abs() > 2 {
        return note(n, "auto").into();
    }
    format!(
        "{}{}",
        "CDEFGAB".as_bytes()[i] as char,
        if diff < 0 { "b" } else { "#" }.repeat(diff.unsigned_abs() as usize)
    )
}
#[derive(Serialize, Clone)]
pub struct Tone {
    pub pc: i32,
    pub degree: i32,
    pub label: &'static str,
    pub description: &'static str,
    pub name: String,
}
impl Tone {
    fn new(n: i32, label: &'static str, tonic: &str) -> Self {
        let (degree, description) = info(label);
        Self {
            pc: pc(n),
            degree,
            label,
            description,
            name: spell(tonic, n, degree),
        }
    }
}
#[derive(Serialize, Default)]
pub struct Chord {
    pub root: i32,
    pub bass: i32,
    pub cost: f64,
    pub tones: Vec<Tone>,
    pub title: String,
    pub base: String,
    #[serde(rename = "baseBR")]
    pub base_br: String,
    #[serde(rename = "symbolBR")]
    pub symbol_br: String,
    pub symbol: String,
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub interval: bool,
}
fn join(words: &[&str]) -> String {
    if words.len() < 2 {
        words.join("")
    } else {
        format!(
            "{} e {}",
            words[..words.len() - 1].join(", "),
            words.last().unwrap()
        )
    }
}
fn brazil(s: &str) -> String {
    match s {
        "9sus4" => "7(4/9)".into(),
        "7sus4" => "7(4)".into(),
        "sus4" => "4".into(),
        "dim7" => "°".into(),
        "9" => "7(9)".into(),
        "m9" => "m7(9)".into(),
        "add9" => "(9)".into(),
        "madd9" => "m(9)".into(),
        _ => s
            .replace("(maj7)", "7M")
            .replace("maj7", "7M")
            .replace("maj9", "7M(9)")
            .replace(',', "/"),
    }
}
/// Atribui um grau a cada altura e calcula o custo de uma possível fundamental.
pub fn hypothesis(pcs: &[i32], bass: i32, root: i32, style: &str) -> Chord {
    let mut ints = pcs.iter().map(|p| pc(p - root)).collect::<Vec<_>>();
    ints.sort_unstable();
    ints.dedup();
    let has = |n| ints.contains(&n);
    let mut roles = BTreeMap::from([(0, "T")]);
    let major = has(4);
    let minor = has(3) && !major;
    let dim = minor && has(6) && !has(7);
    let dim7 = dim && has(9) && !has(10) && !has(11);
    let seventh = if has(11) {
        11
    } else if has(10) {
        10
    } else if dim7 {
        9
    } else {
        0
    };
    let sus4 = !major && !minor && has(5);
    let sus2 = !major && !minor && !sus4 && has(2);
    let fifth = if has(7) {
        7
    } else if has(6) {
        6
    } else if has(8) {
        8
    } else {
        0
    };
    let mut cost = if root == bass { 0.0 } else { 1.65 };
    let mut suffix = String::new();
    let mut quality = "";
    let mut omit = Vec::new();
    let mut adds = Vec::new();
    let mut descriptions = Vec::new();
    if major {
        roles.insert(4, "3M");
        quality = "maior";
    } else if minor {
        roles.insert(3, "3m");
        suffix.push('m');
        quality = "menor";
    } else if sus4 || sus2 {
        if sus4 {
            roles.insert(5, "4J");
            quality = "com quarta suspensa";
        } else {
            roles.insert(2, "2M");
            quality = "com segunda suspensa";
        }
        cost += 1.25;
    } else if ints.len() == 2 && has(7) {
        suffix.push('5');
        quality = "com quinta justa";
    } else if ints.len() > 1 {
        cost += 6.0;
        omit.push("terça");
    }
    if fifth != 0 {
        let role = match fifth {
            6 => "5d",
            7 => "5J",
            _ => "5A",
        };
        roles.insert(fifth, role);
        if dim && (seventh == 0 || dim7) {
            suffix = if dim7 { "dim7" } else { "dim" }.into();
            quality = "diminuto";
        } else if major && fifth == 8 && seventh == 0 {
            suffix = "aug".into();
            quality = "aumentado";
        } else if fifth != 7 {
            adds.push(if fifth == 6 { "b5" } else { "#5" });
            descriptions.push(info(role).1);
            cost += if dim && seventh == 10 { 0.35 } else { 2.3 };
        }
    } else if ints.len() > 1 {
        cost += if seventh == 0 {
            3.5
        } else if sus4 && has(2) {
            0.6
        } else if major && seventh == 10 {
            1.0
        } else {
            1.85
        };
        omit.push("quinta");
    }
    if seventh != 0 {
        let role = match seventh {
            9 => "7d",
            10 => "7m",
            _ => "7M",
        };
        roles.insert(seventh, role);
        descriptions.insert(0, info(role).1);
        if !dim7 {
            let mut number = 7;
            if has(2) && !sus2 {
                number = 9;
                roles.insert(2, "9M");
                descriptions.push("nona");
                cost += 0.65;
                if has(5) && !sus4 {
                    number = 11;
                    roles.insert(5, "11J");
                    descriptions.push("décima primeira");
                    cost += 0.85;
                }
            }
            if has(9) && (number > 7 || major) {
                number = 13;
                roles.insert(9, "13M");
                descriptions.push("décima terceira");
                cost += 1.0;
            }
            if seventh == 11 && minor {
                suffix += &format!("(maj{number})");
            } else {
                if seventh == 11 {
                    suffix += "maj";
                }
                suffix += &number.to_string();
            }
        }
    } else if has(9) && (major || minor) {
        roles.insert(9, "6M");
        suffix.push('6');
        cost += 0.8;
        descriptions.push("sexta");
        if has(2) {
            roles.insert(2, "9M");
            suffix += "/9";
            cost += 0.5;
            descriptions.push("nona");
        }
    }
    if sus2 || sus4 {
        suffix += if sus4 { "sus4" } else { "sus2" };
    }
    for &n in &ints {
        if roles.contains_key(&n) {
            continue;
        }
        let (label, mark, weight) = match n {
            1 => ("9m", "b9", 2.5),
            2 => ("9M", "add9", 1.1),
            3 => ("9A", "#9", 2.6),
            5 => ("11J", if seventh != 0 { "11" } else { "add11" }, 1.7),
            6 => ("11A", "#11", 2.0),
            8 => ("13m", "b13", 2.5),
            9 => ("13M", "13", 1.6),
            10 => ("7m", "add7", 5.0),
            _ => continue,
        };
        roles.insert(n, label);
        cost += weight;
        adds.push(mark);
        descriptions.push(info(label).1);
    }
    if adds.len() == 1 && adds[0].starts_with("add") && seventh == 0 {
        suffix += adds[0];
    } else if !adds.is_empty() {
        suffix += &format!("({})", adds.join(","));
    }
    if omit.contains(&"terça") {
        suffix += "(no3)";
    }
    if omit.contains(&"quinta") && seventh == 0 {
        suffix += "(no5)";
    }
    if ints.len() == 1 {
        quality = "· nota isolada";
    }
    let mut name = note(root, style);
    if style == "auto" {
        let penalty = |base: &str| {
            roles
                .iter()
                .map(|(&n, &label)| {
                    let s = spell(base, root + n, info(label).0);
                    if s.len() > 2 {
                        6
                    } else if matches!(&s[..], "Cb" | "Fb" | "B#" | "E#") {
                        2
                    } else {
                        0
                    }
                })
                .sum::<i32>()
        };
        for other in [note(root, "sharp"), note(root, "flat")] {
            if penalty(other) < penalty(name) {
                name = other;
            }
        }
    }
    let mut tones: Vec<_> = roles
        .iter()
        .map(|(n, label)| Tone::new(root + n, label, name))
        .collect();
    tones.sort_by_key(|t| (t.degree, pc(t.pc - root)));
    let low = tones.iter().find(|t| t.pc == bass).unwrap_or(&tones[0]);
    if low.degree > 7 {
        cost += 0.95;
    }
    if minor && !dim && fifth == 8 {
        cost += 1.2;
    }
    if (sus2 || sus4) && !descriptions.is_empty() {
        descriptions.insert(0, &quality[4..]);
        quality = "";
    }
    if suffix == "m7(b5)" {
        quality = "meio-diminuto";
        descriptions.clear();
    }
    let mut title = full(name);
    if !quality.is_empty() {
        title.push(' ');
        title += quality;
    }
    if !descriptions.is_empty() {
        title += " com ";
        title += &join(&descriptions);
    }
    if !omit.is_empty() {
        title += ", sem ";
        title += &join(&omit);
    }
    let slash = if root != bass {
        title += ", baixo em ";
        title += &full(&low.name);
        format!("/{}", low.name)
    } else {
        String::new()
    };
    let base = format!("{name}{suffix}");
    let base_br = format!("{name}{}", brazil(&suffix));
    Chord {
        root,
        bass,
        cost,
        tones,
        title,
        symbol: format!("{base}{slash}"),
        symbol_br: format!("{base_br}{slash}"),
        base,
        base_br,
        interval: false,
    }
}
const BASIC: [&str; 12] = [
    "T", "2m", "2M", "3m", "3M", "4J", "5d", "5J", "6m", "6M", "7m", "7M",
];
pub fn analyze(pitches: &[i32], style: &str) -> Vec<Chord> {
    let Some(low) = pitches.iter().min() else {
        return vec![];
    };
    let bass = pc(*low);
    let mut pcs = pitches.iter().copied().map(pc).collect::<Vec<_>>();
    pcs.sort_unstable();
    pcs.dedup();
    if pcs.len() == 2 {
        let n = if pcs[0] == bass { pcs[1] } else { pcs[0] };
        let diff = pc(n - bass);
        if diff != 7 {
            let base = note(bass, style);
            let other = Tone::new(n, BASIC[diff as usize], base);
            let title = format!(
                "{} e {} · {}",
                full(base),
                full(&other.name),
                other.description
            );
            let symbol = format!("{} + {}", base, other.name);
            return vec![Chord {
                root: bass,
                bass,
                tones: vec![Tone::new(bass, "T", base), other],
                title,
                base: symbol.clone(),
                symbol,
                interval: true,
                ..Chord::default()
            }];
        }
    }
    let mut candidates = pcs
        .iter()
        .map(|r| hypothesis(&pcs, bass, *r, style))
        .collect::<Vec<_>>();
    candidates.sort_by(|a, b| {
        a.cost
            .total_cmp(&b.cost)
            .then(pc(a.root - bass).cmp(&pc(b.root - bass)))
    });
    candidates
}
pub fn scale(root: i32, kind: &str, style: &str) -> Vec<Tone> {
    let pattern = SCALES
        .iter()
        .find(|(n, _)| *n == kind)
        .unwrap_or(&SCALES[0])
        .1;
    let build = |name: &str| {
        pattern
            .split_whitespace()
            .map(|step| {
                let degree = step.as_bytes().last().unwrap() - b'1';
                let n = NATURAL[degree as usize]
                    + match step.as_bytes()[0] {
                        b'b' => -1,
                        b'#' => 1,
                        _ => 0,
                    };
                let label = match step {
                    "#4" => "4A",
                    "#5" => "5A",
                    _ => BASIC[n as usize],
                };
                Tone::new(root + n, label, name)
            })
            .collect::<Vec<_>>()
    };
    let mut tones = build(note(root, style));
    if style == "auto" {
        let weight = |v: &[Tone]| v.iter().map(|t| (t.name.len() - 1).pow(2)).sum::<usize>();
        for alt in ["sharp", "flat"] {
            let other = build(note(root, alt));
            if weight(&other) < weight(&tones) {
                tones = other;
            }
        }
    }
    tones
}
