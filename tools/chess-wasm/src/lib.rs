//! Máy cờ vua Game9K viết lại bằng Rust, chạy dưới dạng WebAssembly.
//!
//! Đây là bản dịch sát từng dòng của `public/g/chess-core.js` (phần máy: sinh nước,
//! đánh giá, negamax alpha-beta, tìm yên tĩnh, killers, tính cách, sách khai cuộc),
//! để cùng thế cờ, cùng độ sâu và cùng dãy số ngẫu nhiên thì ra cùng nước và cùng số node.
//! Những chỗ cần giữ y hệt JS được ghi chú "như JS".
//!
//! Ô: 0 = a1 … 63 = h8. Quân: trắng dương, đen âm; 1 tốt … 6 vua. turn: 1 trắng, -1 đen.
//! Giấy phép MIT (xem LICENSE). Không dùng thư viện ngoài.

#![allow(clippy::too_many_arguments)]

const P: i8 = 1;
const N: i8 = 2;
const B: i8 = 3;
const R: i8 = 4;
const Q: i8 = 5;
const K: i8 = 6;
const VAL: [i32; 7] = [0, 100, 320, 330, 500, 900, 0];
const MATE: f64 = 100000.0;
const LETTER: &[u8; 7] = b" pnbrqk";

// ─── Bảng nhảy và tia ───────────────────────────────────────────────────────
/// Danh sách ô cỡ cố định (tối đa 8), để bảng nằm liền một khối, không trỏ lồng nhau.
#[derive(Clone, Copy, Default)]
pub struct Sqs {
    n: u8,
    s: [u8; 8],
}
impl Sqs {
    fn from(v: &[u8]) -> Sqs {
        let mut x = Sqs {
            n: v.len() as u8,
            s: [0; 8],
        };
        x.s[..v.len()].copy_from_slice(v);
        x
    }
    #[inline]
    fn get(&self) -> &[u8] {
        &self.s[..self.n as usize]
    }
}
pub struct Tables {
    knight: [Sqs; 64],
    king: [Sqs; 64],
    diag: [[Sqs; 4]; 64],
    orth: [[Sqs; 4]; 64],
    keep: [u8; 64],
    pst: [[i32; 64]; 8],
}

fn on_board(f: i32, r: i32) -> bool {
    (0..8).contains(&f) && (0..8).contains(&r)
}
fn jumps(list: &[(i32, i32)]) -> [Sqs; 64] {
    let mut out = [Sqs::default(); 64];
    for (s, o) in out.iter_mut().enumerate() {
        let (f, r) = ((s & 7) as i32, (s >> 3) as i32);
        let v: Vec<u8> = list
            .iter()
            .filter(|d| on_board(f + d.0, r + d.1))
            .map(|d| ((r + d.1) * 8 + f + d.0) as u8)
            .collect();
        *o = Sqs::from(&v);
    }
    out
}
fn rays(dirs: &[(i32, i32); 4]) -> [[Sqs; 4]; 64] {
    let mut out = [[Sqs::default(); 4]; 64];
    for (s, o) in out.iter_mut().enumerate() {
        let (f, r) = ((s & 7) as i32, (s >> 3) as i32);
        for (k, d) in dirs.iter().enumerate() {
            let (mut x, mut y, mut ray) = (f + d.0, r + d.1, Vec::new());
            while on_board(x, y) {
                ray.push((y * 8 + x) as u8);
                x += d.0;
                y += d.1;
            }
            o[k] = Sqs::from(&ray);
        }
    }
    out
}
/// Math.round của JS (làm tròn nửa lên phía +∞).
fn js_round(x: f64) -> i32 {
    (x + 0.5).floor() as i32
}
fn centre(sq: i32) -> f64 {
    let (f, r) = ((sq & 7) as f64, (sq >> 3) as f64);
    3.0 - (f - 3.5).abs().max((r - 3.5).abs()) + 0.5
}

impl Tables {
    pub fn new() -> Tables {
        let mut keep = [15u8; 64];
        keep[0] = 15 & !2;
        keep[7] = 15 & !1;
        keep[4] = 15 & !3;
        keep[56] = 15 & !8;
        keep[63] = 15 & !4;
        keep[60] = 15 & !12;
        let mut pst = [[0i32; 64]; 8];
        for sq in 0..64i32 {
            let (f, r, c) = (sq & 7, sq >> 3, centre(sq));
            let mid = f == 3 || f == 4;
            let s = sq as usize;
            pst[1][s] = if r == 0 || r == 7 {
                0
            } else {
                (r - 1) * 7
                    + if mid && r >= 3 { 12 } else { 0 }
                    + if mid && r == 1 { -10 } else { 0 }
            };
            pst[2][s] = js_round(c * 11.0 - 18.0);
            pst[3][s] = js_round(c * 5.0 - 6.0) + if r == 0 { -6 } else { 0 };
            pst[4][s] = (if r == 6 { 14 } else { 0 }) + if f == 3 || f == 4 { 4 } else { 0 };
            pst[5][s] = js_round(c * 3.0 - 4.0) + if r == 0 { -2 } else { 0 };
            pst[6][s] = if r == 0 {
                if f <= 2 || f >= 6 {
                    18
                } else {
                    -2
                }
            } else if r == 1 {
                -12
            } else {
                -30 - r * 4
            };
            pst[7][s] = js_round(c * 9.0 - 14.0);
        }
        Tables {
            knight: jumps(&[
                (1, 2),
                (2, 1),
                (2, -1),
                (1, -2),
                (-1, -2),
                (-2, -1),
                (-2, 1),
                (-1, 2),
            ]),
            king: jumps(&[
                (1, 0),
                (1, 1),
                (0, 1),
                (-1, 1),
                (-1, 0),
                (-1, -1),
                (0, -1),
                (1, -1),
            ]),
            diag: rays(&[(1, 1), (1, -1), (-1, 1), (-1, -1)]),
            orth: rays(&[(1, 0), (-1, 0), (0, 1), (0, -1)]),
            keep,
            pst,
        }
    }
}
impl Default for Tables {
    fn default() -> Self {
        Self::new()
    }
}

// ─── Thế cờ và nước đi ──────────────────────────────────────────────────────
#[derive(Clone, Copy, Default, PartialEq)]
pub struct Mv {
    pub from: u8,
    pub to: u8,
    pub p: i8,
    pub cap: i8,
    pub promo: i8,
    pub flag: u8,
    o: i32,
}
fn same(a: &Mv, b: &Mv) -> bool {
    a.from == b.from && a.to == b.to && a.promo == b.promo
}

#[derive(Clone)]
pub struct State {
    pub b: [i8; 64],
    pub k: [usize; 2],
    pub turn: i8,
    pub castle: u8,
    pub ep: i32,
    pub half: i32,
    pub full: i32,
    pub hist: Vec<String>,
}
struct Undo {
    castle: u8,
    ep: i32,
    half: i32,
}

fn square_of(name: &[u8]) -> i32 {
    (name[1] as i32 - 49) * 8 + name[0] as i32 - 97
}
fn push_name(out: &mut String, sq: i32) {
    out.push((97 + (sq & 7)) as u8 as char);
    out.push((49 + (sq >> 3)) as u8 as char);
}
fn letter_index(ch: u8) -> i8 {
    LETTER
        .iter()
        .position(|&c| c == ch)
        .map(|i| i as i8)
        .unwrap_or(-1)
}
fn parse_int(t: Option<&str>, default: i32) -> i32 {
    match t {
        Some(t) => t.parse::<i32>().unwrap_or(0),
        None => default,
    }
}

impl State {
    pub fn from_fen(fen: &str) -> State {
        let parts: Vec<&str> = fen.split_whitespace().collect();
        let mut b = [0i8; 64];
        let mut k = [0usize; 2];
        let rows: Vec<&str> = parts.first().copied().unwrap_or("").split('/').collect();
        for (r, row) in rows.iter().enumerate().take(8) {
            let mut f = 0usize;
            for &ch in row.as_bytes() {
                if ch.is_ascii_digit() {
                    f += (ch - b'0') as usize;
                    continue;
                }
                let t = letter_index(ch.to_ascii_lowercase());
                let sq = (7 - r) * 8 + f;
                if sq < 64 {
                    let white = ch.is_ascii_uppercase();
                    b[sq] = if white { t } else { -t };
                    if t == K {
                        k[if white { 0 } else { 1 }] = sq;
                    }
                }
                f += 1;
            }
        }
        let c = parts.get(2).copied().unwrap_or("-");
        let mut castle = 0u8;
        if c.contains('K') {
            castle |= 1;
        }
        if c.contains('Q') {
            castle |= 2;
        }
        if c.contains('k') {
            castle |= 4;
        }
        if c.contains('q') {
            castle |= 8;
        }
        let ep = match parts.get(3) {
            Some(&e) if e != "-" && e.len() >= 2 => square_of(e.as_bytes()),
            _ => -1,
        };
        let mut s = State {
            b,
            k,
            turn: if parts.get(1) == Some(&"b") { -1 } else { 1 },
            castle,
            ep,
            half: parse_int(parts.get(4).copied(), 0),
            full: parse_int(parts.get(5).copied(), 1),
            hist: Vec::new(),
        };
        let key = s.key();
        s.hist.push(key);
        s
    }
    pub fn start() -> State {
        State::from_fen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")
    }
    /// Phần FEN dùng để so thế lặp lại, như key() của JS.
    pub fn key(&self) -> String {
        let mut out = String::with_capacity(80);
        for r in (0..8).rev() {
            let mut gap = 0u8;
            for f in 0..8 {
                let v = self.b[r * 8 + f];
                if v == 0 {
                    gap += 1;
                    continue;
                }
                if gap > 0 {
                    out.push((b'0' + gap) as char);
                    gap = 0;
                }
                let ch = LETTER[v.unsigned_abs() as usize];
                out.push(if v > 0 { ch.to_ascii_uppercase() } else { ch } as char);
            }
            if gap > 0 {
                out.push((b'0' + gap) as char);
            }
            if r > 0 {
                out.push('/');
            }
        }
        out.push(' ');
        out.push(if self.turn == 1 { 'w' } else { 'b' });
        out.push(' ');
        if self.castle == 0 {
            out.push('-');
        } else {
            if self.castle & 1 != 0 {
                out.push('K');
            }
            if self.castle & 2 != 0 {
                out.push('Q');
            }
            if self.castle & 4 != 0 {
                out.push('k');
            }
            if self.castle & 8 != 0 {
                out.push('q');
            }
        }
        out.push(' ');
        let mut ep = false;
        if self.ep >= 0 {
            let from = if self.turn == 1 {
                [self.ep - 9, self.ep - 7]
            } else {
                [self.ep + 7, self.ep + 9]
            };
            for sq in from {
                if (0..64).contains(&sq)
                    && ((sq & 7) - (self.ep & 7)).abs() == 1
                    && self.b[sq as usize] == P * self.turn
                {
                    ep = true;
                }
            }
        }
        if ep {
            push_name(&mut out, self.ep);
        } else {
            out.push('-');
        }
        out
    }
}

// ─── Bị tấn công ────────────────────────────────────────────────────────────
fn slider(b: &[i8; 64], list: &[Sqs; 4], by: i8, a: i8, c: i8) -> bool {
    for ray in list {
        for &sq in ray.get() {
            let v = b[sq as usize];
            if v == 0 {
                continue;
            }
            if v == a * by || v == c * by {
                return true;
            }
            break;
        }
    }
    false
}
fn attacked(t: &Tables, b: &[i8; 64], sq: usize, by: i8) -> bool {
    let f = sq & 7;
    if by == 1 {
        if f > 0 && sq >= 9 && b[sq - 9] == P {
            return true;
        }
        if f < 7 && sq >= 7 && b[sq - 7] == P {
            return true;
        }
    } else {
        if f > 0 && sq + 7 < 64 && b[sq + 7] == -P {
            return true;
        }
        if f < 7 && sq + 9 < 64 && b[sq + 9] == -P {
            return true;
        }
    }
    for &x in t.knight[sq].get() {
        if b[x as usize] == N * by {
            return true;
        }
    }
    for &x in t.king[sq].get() {
        if b[x as usize] == K * by {
            return true;
        }
    }
    slider(b, &t.diag[sq], by, B, Q) || slider(b, &t.orth[sq], by, R, Q)
}
fn in_check(t: &Tables, s: &State) -> bool {
    attacked(t, &s.b, s.k[if s.turn == 1 { 0 } else { 1 }], -s.turn)
}
fn left_in_check(t: &Tables, s: &State) -> bool {
    let c = -s.turn;
    attacked(t, &s.b, s.k[if c == 1 { 0 } else { 1 }], s.turn)
}

// ─── Sinh nước ──────────────────────────────────────────────────────────────
#[inline]
fn add(list: &mut Vec<Mv>, from: usize, to: usize, p: i8, cap: i8, promo: i8, flag: u8) {
    list.push(Mv {
        from: from as u8,
        to: to as u8,
        p,
        cap,
        promo,
        flag,
        o: 0,
    });
}
fn pawn_to(
    list: &mut Vec<Mv>,
    from: usize,
    to: usize,
    p: i8,
    cap: i8,
    last: bool,
    only_loud: bool,
) {
    if last {
        add(list, from, to, p, cap, Q, 0);
        if !only_loud {
            add(list, from, to, p, cap, N, 0);
            add(list, from, to, p, cap, R, 0);
            add(list, from, to, p, cap, B, 0);
        }
    } else {
        add(list, from, to, p, cap, 0, 0);
    }
}
/// Nước giả hợp lệ, cùng thứ tự với pseudo() của JS (thứ tự này ảnh hưởng nước được chọn).
fn pseudo(t: &Tables, s: &State, only_loud: bool, list: &mut Vec<Mv>) {
    list.clear();
    let (b, c) = (&s.b, s.turn);
    for sq in 0..64usize {
        let v = b[sq];
        if v == 0 || (v > 0) != (c > 0) {
            continue;
        }
        let ty = v * c;
        if ty == P {
            let f = (sq & 7) as i32;
            let r = (sq >> 3) as i32;
            let one = (sq as i32 + 8 * c as i32) as usize;
            let last_rank = if c == 1 { 6 } else { 1 };
            let start_rank = if c == 1 { 1 } else { 6 };
            if b[one] == 0 {
                if !only_loud || r == last_rank {
                    pawn_to(list, sq, one, v, 0, r == last_rank, only_loud);
                }
                if !only_loud && r == start_rank {
                    let two = (one as i32 + 8 * c as i32) as usize;
                    if b[two] == 0 {
                        add(list, sq, two, v, 0, 0, 3);
                    }
                }
            }
            for j in [-1i32, 1] {
                if f + j < 0 || f + j > 7 {
                    continue;
                }
                let to = (one as i32 + j) as usize;
                let w = b[to];
                if w != 0 && (w > 0) != (c > 0) {
                    pawn_to(list, sq, to, v, w, r == last_rank, only_loud);
                } else if to as i32 == s.ep {
                    add(list, sq, to, v, -P * c, 0, 1);
                }
            }
        } else if ty == N || ty == K {
            let tbl = if ty == N { &t.knight[sq] } else { &t.king[sq] };
            for &to in tbl.get() {
                let to = to as usize;
                let w = b[to];
                if w == 0 {
                    if !only_loud {
                        add(list, sq, to, v, 0, 0, 0);
                    }
                } else if (w > 0) != (c > 0) {
                    add(list, sq, to, v, w, 0, 0);
                }
            }
        } else {
            let sets: [Option<&[Sqs; 4]>; 2] = if ty == B {
                [Some(&t.diag[sq]), None]
            } else if ty == R {
                [Some(&t.orth[sq]), None]
            } else {
                [Some(&t.diag[sq]), Some(&t.orth[sq])]
            };
            for all in sets.into_iter().flatten() {
                for ray in all {
                    for &to in ray.get() {
                        let to = to as usize;
                        let w = b[to];
                        if w == 0 {
                            if !only_loud {
                                add(list, sq, to, v, 0, 0, 0);
                            }
                            continue;
                        }
                        if (w > 0) != (c > 0) {
                            add(list, sq, to, v, w, 0, 0);
                        }
                        break;
                    }
                }
            }
        }
    }
    if !only_loud {
        castles(t, s, list);
    }
}
fn castles(t: &Tables, s: &State, list: &mut Vec<Mv>) {
    let b = &s.b;
    if s.turn == 1 && b[4] == K {
        if s.castle & 1 != 0
            && b[7] == R
            && b[5] == 0
            && b[6] == 0
            && !attacked(t, b, 4, -1)
            && !attacked(t, b, 5, -1)
            && !attacked(t, b, 6, -1)
        {
            add(list, 4, 6, K, 0, 0, 2);
        }
        if s.castle & 2 != 0
            && b[0] == R
            && b[1] == 0
            && b[2] == 0
            && b[3] == 0
            && !attacked(t, b, 4, -1)
            && !attacked(t, b, 3, -1)
            && !attacked(t, b, 2, -1)
        {
            add(list, 4, 2, K, 0, 0, 2);
        }
    } else if s.turn == -1 && b[60] == -K {
        if s.castle & 4 != 0
            && b[63] == -R
            && b[61] == 0
            && b[62] == 0
            && !attacked(t, b, 60, 1)
            && !attacked(t, b, 61, 1)
            && !attacked(t, b, 62, 1)
        {
            add(list, 60, 62, -K, 0, 0, 2);
        }
        if s.castle & 8 != 0
            && b[56] == -R
            && b[57] == 0
            && b[58] == 0
            && b[59] == 0
            && !attacked(t, b, 60, 1)
            && !attacked(t, b, 59, 1)
            && !attacked(t, b, 58, 1)
        {
            add(list, 60, 58, -K, 0, 0, 2);
        }
    }
}

// ─── Đi và hoàn nước ────────────────────────────────────────────────────────
fn make(t: &Tables, s: &mut State, m: &Mv) -> Undo {
    let c = s.turn;
    let u = Undo {
        castle: s.castle,
        ep: s.ep,
        half: s.half,
    };
    let (from, to) = (m.from as usize, m.to as usize);
    s.b[to] = if m.promo != 0 { m.promo * c } else { m.p };
    s.b[from] = 0;
    if m.flag == 1 {
        s.b[(to as i32 - 8 * c as i32) as usize] = 0;
    } else if m.flag == 2 {
        if to > from {
            s.b[from + 1] = s.b[from + 3];
            s.b[from + 3] = 0;
        } else {
            s.b[from - 1] = s.b[from - 4];
            s.b[from - 4] = 0;
        }
    }
    if m.p * c == K {
        s.k[if c == 1 { 0 } else { 1 }] = to;
    }
    s.ep = if m.flag == 3 {
        from as i32 + 8 * c as i32
    } else {
        -1
    };
    s.castle &= t.keep[from] & t.keep[to];
    s.half = if m.p * c == P || m.cap != 0 {
        0
    } else {
        s.half + 1
    };
    if c == -1 {
        s.full += 1;
    }
    s.turn = -c;
    u
}
fn unmake(s: &mut State, m: &Mv, u: &Undo) {
    s.turn = -s.turn;
    let c = s.turn;
    let (from, to) = (m.from as usize, m.to as usize);
    s.b[from] = m.p;
    if m.flag == 1 {
        s.b[to] = 0;
        s.b[(to as i32 - 8 * c as i32) as usize] = m.cap;
    } else {
        s.b[to] = m.cap;
    }
    if m.flag == 2 {
        if to > from {
            s.b[from + 3] = s.b[from + 1];
            s.b[from + 1] = 0;
        } else {
            s.b[from - 4] = s.b[from - 1];
            s.b[from - 1] = 0;
        }
    }
    if m.p * c == K {
        s.k[if c == 1 { 0 } else { 1 }] = from;
    }
    if c == -1 {
        s.full -= 1;
    }
    s.castle = u.castle;
    s.ep = u.ep;
    s.half = u.half;
}

pub fn legal_moves(t: &Tables, s: &mut State) -> Vec<Mv> {
    let mut list = Vec::with_capacity(64);
    pseudo(t, s, false, &mut list);
    let mut out = Vec::with_capacity(list.len());
    for m in &list {
        let u = make(t, s, m);
        if !left_in_check(t, s) {
            out.push(*m);
        }
        unmake(s, m, &u);
    }
    out
}

pub fn perft(t: &Tables, s: &mut State, depth: u32) -> u64 {
    if depth == 0 {
        return 1;
    }
    let mut list = Vec::with_capacity(64);
    pseudo(t, s, false, &mut list);
    let mut n = 0;
    for m in &list {
        let u = make(t, s, m);
        if !left_in_check(t, s) {
            n += perft(t, s, depth - 1);
        }
        unmake(s, m, &u);
    }
    n
}

pub fn uci(m: &Mv) -> String {
    let mut out = String::with_capacity(5);
    push_name(&mut out, m.from as i32);
    push_name(&mut out, m.to as i32);
    if m.promo != 0 {
        out.push(LETTER[m.promo as usize] as char);
    }
    out
}
fn from_uci(t: &Tables, s: &mut State, text: &str) -> Option<Mv> {
    legal_moves(t, s).into_iter().find(|m| uci(m) == text)
}

// ─── Đánh giá ───────────────────────────────────────────────────────────────
fn evaluate(t: &Tables, s: &State) -> i32 {
    let b = &s.b;
    let mut heavy = 0;
    for &v in b.iter() {
        let ty = v.unsigned_abs() as i8;
        if ty > P && ty < K {
            heavy += VAL[ty as usize];
        }
    }
    let endgame = heavy <= 1600;
    let mut score = 0;
    for (sq, &v) in b.iter().enumerate() {
        if v == 0 {
            continue;
        }
        let ty = v.unsigned_abs() as usize;
        let idx = if ty == K as usize && endgame { 7 } else { ty };
        if v > 0 {
            score += VAL[ty] + t.pst[idx][sq];
        } else {
            score -= VAL[ty] + t.pst[idx][sq ^ 56];
        }
    }
    score
}

/// Hệ số tính cách (style trong chess-ladder-opponents.js). 0 nghĩa là không có.
#[derive(Clone, Copy, Default)]
pub struct Style {
    pub attack: f64,
    pub shelter: f64,
    pub trade: f64,
    pub pawns: f64,
    pub queen: f64,
    pub develop: f64,
    pub grab: f64,
}
fn dist(a: usize, b: usize) -> i32 {
    let (a, b) = (a as i32, b as i32);
    ((a & 7) - (b & 7)).abs().max(((a >> 3) - (b >> 3)).abs())
}
/// Như styleScore() của JS; giữ đúng thứ tự cộng số thực để ra cùng kết quả.
fn style_score(s: &State, st: &Style, me: i8) -> f64 {
    let b = &s.b;
    let mut sc = 0.0f64;
    let mut heavy = 0i32;
    let my_k = s.k[if me == 1 { 0 } else { 1 }];
    let op_k = s.k[if me == 1 { 1 } else { 0 }];
    let home = if me == 1 { 0 } else { 7 };
    for sq in 0..64usize {
        let v = b[sq];
        if v == 0 {
            continue;
        }
        let ty = v.abs();
        if ty > P && ty < K {
            heavy += VAL[ty as usize];
        }
        let mine = (v > 0) == (me > 0);
        let r = (sq >> 3) as i32;
        if mine {
            if st.attack != 0.0 && ty > P && ty < K {
                sc += st.attack * (0.max(4 - dist(sq, op_k)) as f64);
            }
            if st.pawns != 0.0 && ty == P {
                sc += st.pawns * (if me == 1 { r - 1 } else { 6 - r }) as f64;
            }
            if st.queen != 0.0 && ty == Q && sq != if me == 1 { 3 } else { 59 } {
                sc += st.queen;
            }
            if st.develop != 0.0 && (ty == N || ty == B) && r != home {
                sc += st.develop;
            }
        } else if st.shelter != 0.0 && ty > P && ty < K && dist(sq, my_k) <= 2 {
            sc -= st.shelter;
        }
    }
    if st.trade != 0.0 {
        sc += st.trade * (6400 - heavy) as f64 / 100.0;
    }
    if st.shelter != 0.0 {
        let kf = (my_k & 7) as i32;
        let kr = (my_k >> 3) as i32;
        let ahead = kr + me as i32;
        if kr == home && (kf <= 2 || kf >= 6) {
            sc += st.shelter * 2.0;
        }
        if (0..8).contains(&ahead) {
            for df in -1..=1 {
                let f2 = kf + df;
                if !(0..8).contains(&f2) {
                    continue;
                }
                if b[(ahead * 8 + f2) as usize] == P * me {
                    sc += st.shelter;
                } else if (0..8).contains(&(ahead + me as i32))
                    && b[((ahead + me as i32) * 8 + f2) as usize] == P * me
                {
                    sc += st.shelter / 2.0;
                }
            }
        }
    }
    sc * me as f64
}

// ─── Máy ────────────────────────────────────────────────────────────────────
/// Hồ sơ máy (ai trong chess-ladder-opponents.js).
#[derive(Clone, Copy, Default)]
pub struct Profile {
    pub depth: i32,
    pub quiet: bool,
    pub noise: f64,
    pub ms: f64,
    pub wild: f64,
    pub killers: bool,
    pub style: Option<Style>,
    /// Ngân sách node (0: không giới hạn), như L.nodes của JS.
    pub nodes: f64,
}

/// Đồng hồ và số ngẫu nhiên lấy từ bên ngoài (JS), để cùng hạt giống thì cùng kết quả.
pub trait Host {
    fn now(&mut self) -> f64;
    fn random(&mut self) -> f64;
}

struct Ctx<'a, H: Host> {
    t: &'a Tables,
    host: &'a mut H,
    nodes: u64,
    max_nodes: u64,
    stop: bool,
    can_stop: bool,
    deadline: f64,
    quiet: bool,
    qmax: i32,
    style: Option<Style>,
    me: i8,
    killers: Option<Vec<[Option<Mv>; 2]>>,
    /// Danh sách nước dùng lại theo tầng, để khỏi cấp phát ở mỗi node.
    pool: Vec<Vec<Mv>>,
}

impl<H: Host> Ctx<'_, H> {
    #[inline]
    fn ev(&self, s: &State) -> f64 {
        let e = evaluate(self.t, s) as f64;
        match &self.style {
            Some(st) => e + style_score(s, st, self.me),
            None => e,
        }
    }
    #[inline]
    fn tick(&mut self) {
        self.nodes += 1;
        // Như JS: so ngân sách node trước, đồng hồ sau (chỉ gọi now() khi cần).
        if (self.nodes & 1023) == 0
            && (self.nodes >= self.max_nodes || self.host.now() > self.deadline)
            && self.can_stop
        {
            self.stop = true;
        }
    }
    fn take_list(&mut self, ply: usize) -> Vec<Mv> {
        while self.pool.len() <= ply {
            self.pool.push(Vec::with_capacity(64));
        }
        std::mem::take(&mut self.pool[ply])
    }
}

/// Sắp chèn ổn định, điểm cao trước: cùng kết quả với sort ổn định của V8 khi so bằng key(a) - key(b).
/// Danh sách nước ngắn (thường dưới 50), nên sắp chèn đủ nhanh và nhỏ hơn nhiều so với sort của std.
fn stable_sort_desc<T: Copy, K: PartialOrd>(list: &mut [T], key: impl Fn(&T) -> K) {
    for i in 1..list.len() {
        let x = list[i];
        let kx = key(&x);
        let mut j = i;
        while j > 0 && key(&list[j - 1]) < kx {
            list[j] = list[j - 1];
            j -= 1;
        }
        list[j] = x;
    }
}

/// Xếp nước như order() của JS: sort ổn định, điểm cao trước.
fn order(list: &mut [Mv], killers: Option<&[Option<Mv>; 2]>) {
    for m in list.iter_mut() {
        m.o = (if m.cap != 0 {
            10000 + 10 * VAL[m.cap.unsigned_abs() as usize] - VAL[m.p.unsigned_abs() as usize]
        } else {
            0
        }) + if m.promo != 0 {
            9000 + VAL[m.promo as usize]
        } else {
            0
        };
        if let Some(kl) = killers {
            if m.cap == 0 && m.promo == 0 {
                if kl[0].is_some_and(|k| same(&k, m)) {
                    m.o = 8000;
                } else if kl[1].is_some_and(|k| same(&k, m)) {
                    m.o = 7000;
                }
            }
        }
    }
    stable_sort_desc(list, |m| m.o);
}

fn quiesce<H: Host>(s: &mut State, mut alpha: f64, beta: f64, ply: i32, ctx: &mut Ctx<H>) -> f64 {
    ctx.tick();
    if ctx.stop {
        return 0.0;
    }
    let stand = ctx.ev(s) * s.turn as f64;
    if stand >= beta {
        return stand;
    }
    if stand > alpha {
        alpha = stand;
    }
    if ply > ctx.qmax {
        return alpha;
    }
    let mut list = ctx.take_list(ply as usize);
    pseudo(ctx.t, s, true, &mut list);
    order(&mut list, None);
    let mut result = alpha;
    for m in list.iter() {
        let u = make(ctx.t, s, m);
        if left_in_check(ctx.t, s) {
            unmake(s, m, &u);
            continue;
        }
        let v = -quiesce(s, -beta, -alpha, ply + 1, ctx);
        unmake(s, m, &u);
        if ctx.stop {
            result = 0.0;
            break;
        }
        if v >= beta {
            result = v;
            break;
        }
        if v > alpha {
            alpha = v;
        }
        result = alpha;
    }
    ctx.pool[ply as usize] = list;
    result
}

fn negamax<H: Host>(
    s: &mut State,
    mut depth: i32,
    mut alpha: f64,
    beta: f64,
    ply: i32,
    ctx: &mut Ctx<H>,
) -> f64 {
    ctx.tick();
    if ctx.stop {
        return 0.0;
    }
    let check = in_check(ctx.t, s);
    if check {
        depth += 1;
    }
    if depth <= 0 {
        return if ctx.quiet {
            quiesce(s, alpha, beta, ply, ctx)
        } else {
            ctx.ev(s) * s.turn as f64
        };
    }
    if ply != 0 && s.half >= 100 {
        return 0.0;
    }
    let pl = ply as usize;
    let mut kl: Option<[Option<Mv>; 2]> = None;
    if let Some(k) = ctx.killers.as_mut() {
        while k.len() <= pl {
            k.push([None, None]);
        }
        kl = Some(k[pl]);
    }
    let mut list = ctx.take_list(pl);
    pseudo(ctx.t, s, false, &mut list);
    order(&mut list, kl.as_ref());
    let mut legal = 0;
    let mut best = f64::NEG_INFINITY;
    let mut stopped = false;
    for m in list.iter() {
        let u = make(ctx.t, s, m);
        if left_in_check(ctx.t, s) {
            unmake(s, m, &u);
            continue;
        }
        legal += 1;
        let v = -negamax(s, depth - 1, -beta, -alpha, ply + 1, ctx);
        unmake(s, m, &u);
        if ctx.stop {
            stopped = true;
            break;
        }
        if v > best {
            best = v;
        }
        if v > alpha {
            alpha = v;
        }
        if alpha >= beta {
            // Như JS: killers đọc lại từ ctx vì tầng sâu hơn không đổi tầng này.
            if let Some(k) = ctx.killers.as_mut() {
                let slot = &mut k[pl];
                if m.cap == 0 && m.promo == 0 && !slot[0].is_some_and(|x| same(&x, m)) {
                    slot[1] = slot[0];
                    slot[0] = Some(*m);
                }
            }
            break;
        }
    }
    ctx.pool[pl] = list;
    if stopped {
        return 0.0;
    }
    if legal == 0 {
        return if check { -MATE + ply as f64 } else { 0.0 };
    }
    best
}

/// Kết quả một lượt nghĩ.
pub struct Outcome {
    pub mv: Option<Mv>,
    pub nodes: u64,
    /// Độ sâu đào sâu dần đã xong trọn (0 nếu đi theo sách, đi bừa hoặc chỉ có một nước).
    pub depth: i32,
    /// 0 tìm kiếm, 1 chỉ một nước, 2 sách, 3 đi bừa.
    pub source: i32,
}

/// Sách khai cuộc: thế cờ (key) → các nước sách, giữ thứ tự thêm như JS. Sách nhỏ (dưới 100 thế), tìm tuần tự là đủ.
#[derive(Default)]
pub struct Book(Vec<(String, Vec<String>)>);
impl Book {
    pub fn get(&self, key: &str) -> Option<&Vec<String>> {
        self.0.iter().find(|e| e.0 == key).map(|e| &e.1)
    }
    fn entry(&mut self, key: String) -> &mut Vec<String> {
        let i = match self.0.iter().position(|e| e.0 == key) {
            Some(i) => i,
            None => {
                self.0.push((key, Vec::new()));
                self.0.len() - 1
            }
        };
        &mut self.0[i].1
    }
}

pub fn build_book(t: &Tables, lines: &[&str]) -> Book {
    let mut book = Book::default();
    for line in lines {
        let mut s = State::start();
        for text in line.split_whitespace() {
            let m = match from_uci(t, &mut s, text) {
                Some(m) => m,
                None => break,
            };
            let list = book.entry(s.key());
            if !list.iter().any(|x| x == text) {
                list.push(text.to_string());
            }
            make(t, &mut s, &m);
        }
    }
    book
}

/// Như bestMove() của JS, cùng thứ tự gọi random().
pub fn best_move<H: Host>(
    t: &Tables,
    state: &State,
    l: &Profile,
    book: Option<&Book>,
    host: &mut H,
) -> Outcome {
    let mut s = state.clone();
    let mut moves = legal_moves(t, &mut s);
    let mut out = Outcome {
        mv: None,
        nodes: 0,
        depth: 0,
        source: 0,
    };
    if moves.is_empty() {
        return out;
    }
    if moves.len() == 1 {
        out.mv = Some(moves[0]);
        out.source = 1;
        return out;
    }
    let deadline = host.now() + l.ms;
    let me = s.turn;
    if let Some(book) = book {
        if let Some(list) = book.get(&s.key()) {
            if !list.is_empty() {
                let i = (host.random() * list.len() as f64).floor() as usize;
                if let Some(m) = from_uci(t, &mut s, &list[i.min(list.len() - 1)]) {
                    out.mv = Some(m);
                    out.source = 2;
                    return out;
                }
            }
        }
    }
    if l.wild != 0.0 && host.random() < l.wild {
        out.source = 3;
        for m in &moves {
            let u = make(t, &mut s, m);
            let mate = in_check(t, &s) && legal_moves(t, &mut s).is_empty();
            unmake(&mut s, m, &u);
            if mate {
                out.mv = Some(*m);
                return out;
            }
        }
        let i = (host.random() * moves.len() as f64).floor() as usize;
        out.mv = Some(moves[i.min(moves.len() - 1)]);
        return out;
    }
    let mut ctx = Ctx {
        t,
        host,
        nodes: 0,
        max_nodes: if l.nodes > 0.0 {
            l.nodes.ceil() as u64
        } else {
            u64::MAX
        },
        stop: false,
        can_stop: false,
        deadline,
        quiet: l.quiet,
        qmax: 10,
        style: l.style,
        me,
        killers: if l.killers { Some(Vec::new()) } else { None },
        pool: Vec::new(),
    };
    let grab = l.style.map(|x| x.grab).unwrap_or(0.0);
    let mut best = moves[0];
    let mut scored: Option<Vec<(Mv, f64)>> = None;
    order(&mut moves, None);
    let ahead = (evaluate(t, &s) * s.turn as i32) > 150;
    let mut reached = 0;
    for depth in 1..=l.depth {
        let mut alpha = f64::NEG_INFINITY;
        let mut results: Vec<(Mv, f64)> = Vec::with_capacity(moves.len());
        for m in &moves {
            let u = make(t, &mut s, m);
            let k = s.key();
            let repeats = s.hist.iter().filter(|h| **h == k).count() + 1;
            s.hist.push(k);
            let mut v = if ahead && repeats >= 2 {
                -50.0
            } else if l.noise != 0.0 {
                -negamax(
                    &mut s,
                    depth - 1,
                    f64::NEG_INFINITY,
                    f64::INFINITY,
                    1,
                    &mut ctx,
                )
            } else {
                -negamax(&mut s, depth - 1, f64::NEG_INFINITY, -alpha, 1, &mut ctx)
            };
            if grab != 0.0 && m.cap != 0 && v < MATE - 100.0 {
                v += grab * VAL[m.cap.unsigned_abs() as usize] as f64 / 100.0;
            }
            s.hist.pop();
            unmake(&mut s, m, &u);
            if ctx.stop {
                break;
            }
            results.push((*m, v));
            if v > alpha {
                alpha = v;
            }
        }
        if ctx.stop && results.len() < moves.len() {
            break;
        }
        stable_sort_desc(&mut results, |r| r.1);
        moves = results.iter().map(|r| r.0).collect();
        best = moves[0];
        ctx.can_stop = true;
        reached = depth;
        let top = results[0].1;
        scored = Some(results);
        if top > MATE - 100.0 {
            break;
        }
    }
    if l.noise != 0.0 {
        if let Some(scored) = &scored {
            let mut top = f64::NEG_INFINITY;
            let mut pick = None;
            for r in scored {
                let v = if r.1 > MATE - 100.0 {
                    r.1 + 1e6
                } else {
                    r.1 + (ctx.host.random() * 2.0 - 1.0) * l.noise
                };
                if v > top {
                    top = v;
                    pick = Some(r.0);
                }
            }
            if let Some(p) = pick {
                best = p;
            }
        }
    }
    out.mv = Some(best);
    out.nodes = ctx.nodes;
    out.depth = reached;
    out
}

// ─── Giao diện C cho WebAssembly ────────────────────────────────────────────
#[cfg(target_arch = "wasm32")]
mod ffi {
    use super::*;

    #[link(wasm_import_module = "env")]
    extern "C" {
        fn now() -> f64;
        fn random() -> f64;
    }
    struct JsHost;
    impl Host for JsHost {
        fn now(&mut self) -> f64 {
            unsafe { now() }
        }
        fn random(&mut self) -> f64 {
            unsafe { random() }
        }
    }

    const IO_SIZE: usize = 1 << 18;
    static mut IO: [u8; IO_SIZE] = [0; IO_SIZE];
    static mut TABLES: Option<Tables> = None;
    static mut BOOKS: Vec<Option<Book>> = Vec::new();
    static mut LAST_NODES: f64 = 0.0;
    static mut LAST_DEPTH: i32 = 0;
    static mut LAST_SOURCE: i32 = 0;

    #[allow(static_mut_refs)]
    fn tables() -> &'static Tables {
        unsafe { TABLES.get_or_insert_with(Tables::new) }
    }
    #[allow(static_mut_refs)]
    fn input(len: u32) -> &'static str {
        unsafe { std::str::from_utf8(&IO[..(len as usize).min(IO_SIZE)]).unwrap_or("") }
    }
    #[allow(static_mut_refs)]
    fn output(text: &str) -> u32 {
        let n = text.len().min(IO_SIZE);
        unsafe { IO[..n].copy_from_slice(&text.as_bytes()[..n]) };
        n as u32
    }

    /// Địa chỉ vùng nhớ trao đổi chữ (256 KB).
    #[no_mangle]
    #[allow(static_mut_refs)]
    pub extern "C" fn io() -> *mut u8 {
        unsafe { IO.as_mut_ptr() }
    }
    #[no_mangle]
    pub extern "C" fn io_size() -> u32 {
        IO_SIZE as u32
    }

    /// Lập sách khai cuộc vào ô slot từ các dòng nước (mỗi dòng một hàng) trong io.
    #[no_mangle]
    #[allow(static_mut_refs)]
    pub extern "C" fn load_book(slot: u32, len: u32) {
        let text = input(len);
        let lines: Vec<&str> = text.split('\n').filter(|l| !l.trim().is_empty()).collect();
        let book = build_book(tables(), &lines);
        unsafe {
            while BOOKS.len() <= slot as usize {
                BOOKS.push(None);
            }
            BOOKS[slot as usize] = Some(book);
        }
    }

    /// io: dòng đầu là FEN, các dòng sau là lịch sử thế (key) của ván. Trả độ dài nước UCI ghi lại vào io (0 khi hết nước).
    /// book_slot < 0: không dùng sách. has_style = 0: hồ sơ không có style. max_nodes = 0: không giới hạn node.
    #[no_mangle]
    #[allow(static_mut_refs)]
    pub extern "C" fn best(
        len: u32,
        book_slot: i32,
        depth: i32,
        quiet: i32,
        noise: f64,
        ms: f64,
        wild: f64,
        killers: i32,
        has_style: i32,
        attack: f64,
        shelter: f64,
        trade: f64,
        pawns: f64,
        queen: f64,
        develop: f64,
        grab: f64,
        max_nodes: f64,
    ) -> u32 {
        let text = input(len);
        let mut lines = text.split('\n');
        let mut s = State::from_fen(lines.next().unwrap_or(""));
        let hist: Vec<String> = lines
            .filter(|l| !l.is_empty())
            .map(|l| l.to_string())
            .collect();
        if !hist.is_empty() {
            s.hist = hist;
        }
        let style = if has_style != 0 {
            Some(Style {
                attack,
                shelter,
                trade,
                pawns,
                queen,
                develop,
                grab,
            })
        } else {
            None
        };
        let l = Profile {
            depth,
            quiet: quiet != 0,
            noise,
            ms,
            wild,
            killers: killers != 0,
            style,
            nodes: max_nodes,
        };
        let book = if book_slot >= 0 {
            unsafe { BOOKS.get(book_slot as usize).and_then(|b| b.as_ref()) }
        } else {
            None
        };
        let o = best_move(tables(), &s, &l, book, &mut JsHost);
        unsafe {
            LAST_NODES = o.nodes as f64;
            LAST_DEPTH = o.depth;
            LAST_SOURCE = o.source;
        }
        match o.mv {
            Some(m) => output(&uci(&m)),
            None => 0,
        }
    }
    #[no_mangle]
    pub extern "C" fn last_nodes() -> f64 {
        unsafe { LAST_NODES }
    }
    #[no_mangle]
    pub extern "C" fn last_depth() -> i32 {
        unsafe { LAST_DEPTH }
    }
    #[no_mangle]
    pub extern "C" fn last_source() -> i32 {
        unsafe { LAST_SOURCE }
    }

    /// Đếm số thế sau depth nước từ FEN trong io (kiểm luật sinh nước).
    #[no_mangle]
    pub extern "C" fn perft(len: u32, depth: u32) -> f64 {
        let mut s = State::from_fen(input(len));
        super::perft(tables(), &mut s, depth) as f64
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn perft_start() {
        let t = Tables::new();
        let mut s = State::start();
        assert_eq!(perft(&t, &mut s, 1), 20);
        assert_eq!(perft(&t, &mut s, 2), 400);
        assert_eq!(perft(&t, &mut s, 3), 8902);
        assert_eq!(perft(&t, &mut s, 4), 197281);
    }
    #[test]
    fn perft_kiwipete() {
        let t = Tables::new();
        let mut s =
            State::from_fen("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1");
        assert_eq!(perft(&t, &mut s, 3), 97862);
    }
    #[test]
    fn key_matches_fen() {
        let s = State::start();
        assert_eq!(
            s.key(),
            "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -"
        );
    }
}
