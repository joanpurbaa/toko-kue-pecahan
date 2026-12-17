#!/usr/bin/env python3
"""Generator aset pixel art Toko Kue Pecahan.

Menghasilkan strip sprite PNG (ukuran asli, tanpa penghalusan) dan gambar pratinjau.
Jalankan: python3 gen_sprites.py   (butuh Pillow)
Semua sprite memakai palet tetap; 1 piksel gambar = 1 satuan desain (--u).
"""
from PIL import Image, ImageDraw
import os

OUT = os.path.dirname(os.path.abspath(__file__))

PAL = {
    '.': None,
    'K': '#2A1B3D',  # tinta
    'W': '#FFFFFF',
    'G': '#DCD3EE',  # abu lilac muda
    'g': '#BDB2D3',  # abu lilac
    'O': '#FF9A3C',  # jeruk
    'D': '#E0701F',  # jeruk tua
    'L': '#FFD9A8',  # krem moncong
    'P': '#FF7EB6',  # permen
    'p': '#D9508C',  # permen tua
    'Y': '#FFD23F',  # mentega
    'y': '#E8A800',  # mentega tua
    'B': '#4EA8DE',  # langit
    'b': '#2F78AE',  # langit tua
    'T': '#FF5D3A',  # tomat
    't': '#C93A1C',  # tomat tua
    'N': '#3FBF6B',  # pandan
    'n': '#2A8F4C',  # pandan tua
    'C': '#8A5A32',  # cokelat
    'c': '#4B2E1E',  # cokelat tua
    'A': '#D9904A',  # karamel
    'M': '#2EC4B6',  # mint
    'm': '#1C8F85',  # mint tua
    'V': '#8B5CF6',  # anggur
    'v': '#5B34B8',  # anggur tua
    'S': '#F2C9A0',  # kulit 1
    's': '#D9A06F',  # kulit 2
    'u': '#B97B4C',  # kulit 3
    'R': '#FFF3D9',  # krem
    'r': '#F4DFB4',  # krem gelap
    'E': '#C9C9D6',  # perak
    'F': '#8F8AA3',  # perak tua
    'Z': '#3B2F57',  # peci
}


def rgba(ch):
    h = PAL[ch]
    if h is None:
        return (0, 0, 0, 0)
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = [['.'] * w for _ in range(h)]

    def set(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[y][x] = c

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.px[y][x]
        return '.'

    def rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.set(x, y, c)

    def pts(self, pts, c):
        for x, y in pts:
            self.set(x, y, c)

    def outline(self, c='K'):
        add = []
        for y in range(self.h):
            for x in range(self.w):
                if self.px[y][x] == '.':
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        if self.get(x + dx, y + dy) not in ('.',):
                            add.append((x, y))
                            break
        for x, y in add:
            self.px[y][x] = c

    def copy(self):
        n = Canvas(self.w, self.h)
        n.px = [row[:] for row in self.px]
        return n

    def image(self):
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        for y in range(self.h):
            for x in range(self.w):
                im.putpixel((x, y), rgba(self.px[y][x]))
        return im


def from_ascii(rows, mapping=None, size=None, outline=True):
    """Bangun canvas dari gambar ASCII, dipusatkan di kanvas size x size."""
    h = len(rows)
    w = max(len(r) for r in rows)
    size = size or max(w, h)
    cv = Canvas(size, size)
    ox = (size - w) // 2
    oy = (size - h) // 2
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.':
                cv.set(ox + x, oy + y, (mapping or {}).get(ch, ch))
    if outline:
        cv.outline()
    return cv


# ---------------------------------------------------------------- KUKI (24x24)
def kuki_base():
    c = Canvas(24, 24)
    # topi koki: gumpalan dan pita
    c.rect(8, 1, 15, 2, 'W')
    c.rect(6, 3, 17, 5, 'W')
    c.rect(7, 6, 16, 7, 'W')
    c.rect(15, 3, 17, 5, 'G')
    c.rect(15, 6, 16, 7, 'G')
    c.pts([(6, 3), (17, 3)], '.')
    # telinga
    for dx in (0, 1):
        def X(x):
            return x if dx == 0 else 23 - x
        c.pts([(X(3), 5), (X(3), 6), (X(4), 6), (X(2), 7), (X(3), 7), (X(4), 7),
               (X(2), 8), (X(3), 8), (X(4), 8), (X(5), 8)], 'O')
        c.pts([(X(3), 7), (X(3), 8)], 'P')
    # kepala
    c.rect(2, 9, 21, 18, 'O')
    c.pts([(2, 9), (21, 9), (2, 18), (21, 18)], '.')
    # corak belang di dahi
    c.pts([(10, 9), (10, 10), (13, 9), (13, 10), (7, 9), (16, 9)], 'D')
    # moncong
    c.rect(8, 14, 15, 17, 'L')
    c.pts([(8, 14), (15, 14), (8, 17), (15, 17)], 'O')
    # badan: celemek biru, lengan jeruk
    c.rect(7, 19, 16, 22, 'B')
    c.rect(4, 19, 6, 22, 'O')
    c.rect(17, 19, 19, 22, 'O')
    c.rect(15, 19, 16, 22, 'b')
    c.pts([(11, 20), (12, 20)], 'Y')
    c.outline()
    # garis tinta bawah topi
    c.rect(7, 8, 16, 8, 'K')
    # hidung
    c.pts([(11, 14), (12, 14)], 'P')
    return c


def kuki_frame(kind):
    c = kuki_base()
    K, W, P, Y = 'K', 'W', 'P', 'Y'
    right = lambda x: 23 - x
    if kind in ('netral', 'berpikir', 'semangat'):
        c.rect(7, 12, 8, 14, K)
        c.set(7, 12, W)
        if kind != 'semangat':
            c.rect(15, 12, 16, 14, K)
            c.set(15, 12, W)
    if kind == 'netral':
        c.pts([(11, 15), (12, 15), (10, 16), (13, 16)], K)
    if kind == 'kedip':
        c.pts([(7, 13), (8, 13), (15, 13), (16, 13)], K)
        c.pts([(11, 15), (12, 15), (10, 16), (13, 16)], K)
    if kind == 'senang':
        c.pts([(6, 13), (7, 12), (8, 12), (9, 13)], K)
        c.pts([(14, 13), (15, 12), (16, 12), (17, 13)], K)
        c.rect(10, 15, 13, 15, K)
        c.pts([(10, 16), (13, 16)], K)
        c.pts([(11, 16), (12, 16)], P)
        c.rect(11, 17, 12, 17, K)
        c.pts([(4, 15), (5, 15), (18, 15), (19, 15)], P)
    if kind == 'berpikir':
        c.pts([(6, 10), (7, 10), (8, 9)], K)
        c.pts([(15, 10), (16, 10), (17, 10)], K)
        c.pts([(10, 16), (11, 16), (12, 16), (13, 16)], K)
    if kind == 'semangat':
        c.pts([(15, 13), (16, 13), (17, 13)], K)
        c.pts([(10, 15), (13, 15), (11, 16), (12, 16)], K)
        c.pts([(4, 15), (5, 15), (18, 15), (19, 15)], P)
    if kind == 'bintang':
        eye = [(8, 11), (7, 12), (8, 12), (9, 12), (8, 13)]
        for cx in (8, 15):
            dx = cx - 8
            f = Canvas(24, 24)
            for x, y in eye:
                f.set(x + dx, y + 1, Y)
            # tinta di sekitar mata bintang
            for y in range(24):
                for x in range(24):
                    if f.get(x, y) == '.':
                        for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                            if f.get(x + ddx, y + ddy) == Y:
                                c.set(x, y, K)
                                break
            for x, y in eye:
                c.set(x + dx, y + 1, Y)
            c.set(cx, 13, W)
        c.rect(10, 15, 13, 15, K)
        c.pts([(10, 16), (13, 16)], K)
        c.pts([(11, 16), (12, 16)], P)
        c.rect(11, 17, 12, 17, K)
        c.pts([(4, 15), (5, 15), (18, 15), (19, 15)], P)
    return c


KUKI_FRAMES = ['netral', 'kedip', 'senang', 'berpikir', 'semangat', 'bintang']


# ----------------------------------------------------------- PELANGGAN (24x24)
def customer(base, skin, hair, shirt, accent=None):
    c = Canvas(24, 24)
    # baju
    c.rect(4, 18, 19, 22, shirt)
    c.pts([(4, 18), (19, 18)], '.')
    if base == 'hijab':
        c.rect(5, 5, 18, 19, hair)
        c.pts([(5, 5), (18, 5), (5, 19), (18, 19)], '.')
        c.rect(4, 19, 19, 22, hair)
        c.rect(8, 9, 15, 16, skin)
        c.pts([(8, 9), (15, 9)], hair)
    else:
        c.rect(7, 8, 16, 17, skin)
        c.pts([(7, 17), (16, 17)], '.')
        if base == 'pendek':
            c.rect(6, 6, 17, 9, hair)
            c.pts([(6, 6), (17, 6)], '.')
            c.rect(6, 9, 7, 11, hair)
            c.rect(16, 9, 17, 11, hair)
        elif base == 'panjang':
            c.rect(6, 6, 17, 9, hair)
            c.pts([(6, 6), (17, 6)], '.')
            c.rect(5, 9, 7, 19, hair)
            c.rect(16, 9, 18, 19, hair)
            c.rect(10, 3, 13, 5, hair)
            c.pts([(10, 3), (13, 3)], '.')
            if accent:
                c.pts([(11, 6), (12, 6)], accent)
        elif base == 'peci':
            c.rect(6, 8, 17, 9, 'c')
            c.rect(6, 9, 7, 10, 'c')
            c.rect(16, 9, 17, 10, 'c')
            c.rect(7, 4, 16, 8, 'Z')
            c.pts([(7, 4), (16, 4)], '.')
            c.rect(7, 8, 16, 8, 'Z')
    c.outline()
    # wajah
    ey = 12
    c.rect(9, ey, 9, ey + 1, 'K')
    c.rect(14, ey, 14, ey + 1, 'K')
    c.pts([(8, 14), (15, 14)], 'P')
    c.pts([(10, 15), (13, 15), (11, 16), (12, 16)], 'K')
    return c


CUSTOMERS = [
    # nama, bentuk, kulit, rambut/kerudung, baju, aksen
    ('Bu Sari', 'hijab', 'S', 'P', 'T', None),
    ('Pak Budi', 'peci', 's', 'c', 'B', None),
    ('Kak Rani', 'hijab', 'u', 'M', 'Y', None),
    ('Dedi', 'pendek', 'S', 'c', 'N', None),
    ('Nina', 'panjang', 's', 'K', 'V', 'P'),
    ('Joko', 'pendek', 'u', 'K', 'O', None),
    ('Bu Ani', 'hijab', 's', 'V', 'M', None),
    ('Pak Rahmat', 'peci', 'u', 'c', 'T', None),
    ('Tika', 'panjang', 'S', 'C', 'P', 'Y'),
    ('Fajar', 'pendek', 's', 'C', 'B', None),
]

# ------------------------------------------------------------------- IKON 16x16
ICONS = {}

ICONS['bintang_penuh'] = (["...Y...",
                           "...Y...",
                           "..YYY..",
                           "YYYYYYY",
                           ".YYYYY.",
                           "..YYY..",
                           ".YY.YY.",
                           ".Y...Y."], {})
# bintang lebih besar dan simetris
ICONS['bintang_penuh'] = ([
    ".....Y.....",
    ".....Y.....",
    "....YYY....",
    "YYYYYYYYYYY",
    ".YYYYYYYYY.",
    "..YYYYYYY..",
    "..YYYYYYY..",
    ".YYYYYYYYY.",
    ".YYYY.YYYY.",
    "YYY.....YYY",
], {})
ICONS['bintang_kosong'] = ([
    ".....G.....",
    ".....G.....",
    "....GGG....",
    "GGGGGGGGGGG",
    ".GGGGGGGGG.",
    "..GGGGGGG..",
    "..GGGGGGG..",
    ".GGGGGGGGG.",
    ".GGGG.GGGG.",
    "GGG.....GGG",
], {})
ICONS['centang'] = ([
    "..........NN",
    ".........NNN",
    "........NNN.",
    "NN.....NNN..",
    "NNN...NNN...",
    ".NNN.NNN....",
    "..NNNNN.....",
    "...NNN......",
    "....N.......",
], {})
ICONS['silang'] = ([
    "TT......TT",
    "TTT....TTT",
    ".TTT..TTT.",
    "..TTTTTT..",
    "...TTTT...",
    "..TTTTTT..",
    ".TTT..TTT.",
    "TTT....TTT",
    "TT......TT",
], {})
ICONS['suara_on'] = ([
    ".....W......",
    "....WW...W..",
    "WWWWWW....W.",
    "WWWWWW.W..W.",
    "WWWWWW.W..W.",
    "WWWWWW.W..W.",
    "WWWWWW....W.",
    "....WW...W..",
    ".....W......",
], {})
ICONS['suara_off'] = ([
    ".....W......",
    "....WW......",
    "WWWWWW.T..T.",
    "WWWWWW..TT..",
    "WWWWWW..TT..",
    "WWWWWW.T..T.",
    "WWWWWW......",
    "....WW......",
    ".....W......",
], {})
ICONS['lampu'] = ([
    "..YYYYYY..",
    ".YYYYYYYY.",
    "YYWYYYYYYY",
    "YWYYYYYYYY",
    "YYYYYYYYYY",
    ".YYYYYYYY.",
    "..YYYYYY..",
    "...gggg...",
    "...gggg...",
    "....gg....",
], {})
ICONS['pisau'] = ([
    "........EE",
    ".......EWE",
    "......EWE.",
    ".....EWE..",
    "....EWE...",
    "...EWE....",
    "..CCE.....",
    ".CCC......",
    "CCC.......",
], {})
ICONS['rumah'] = ([
    ".....TT.....",
    "....TTTT....",
    "...TTTTTT...",
    "..TTTTTTTT..",
    ".TTTTTTTTTT.",
    "..RRRRRRRR..",
    "..RRRCCRRR..",
    "..RRRCCRRR..",
    "..RRRCCRRR..",
], {})
ICONS['kunci'] = ([
    "...gggg...",
    "..g....g..",
    "..g....g..",
    ".YYYYYYYY.",
    ".YYYYYYYY.",
    ".YYYKKYYY.",
    ".YYYKKYYY.",
    ".YYYYYYYY.",
    ".YYYYYYYY.",
], {})
ICONS['panah_kanan'] = ([
    ".......W...",
    ".......WW..",
    "WWWWWWWWWW.",
    "WWWWWWWWWWW",
    "WWWWWWWWWW.",
    ".......WW..",
    ".......W...",
], {})
ICONS['ulang'] = ([
    "....WWWW....",
    "..WWW..WWW..",
    ".WW......WW.",
    ".WW....WWWWW",
    "WW......WWW.",
    "WW.......W..",
    ".WW.........",
    ".WW......WW.",
    "..WWW..WWW..",
    "....WWWW....",
], {})
ICONS['jeda'] = ([
    "WWW..WWW",
    "WWW..WWW",
    "WWW..WWW",
    "WWW..WWW",
    "WWW..WWW",
    "WWW..WWW",
    "WWW..WWW",
], {})
ICONS['guru'] = ([
    "....gggg....",
    "..RRgKKgRR..",
    "..RRRRRRRR..",
    "..RCCCCCCR..",
    "..RRRRRRRR..",
    "..RCCCCCCR..",
    "..RRRRRRRR..",
    "..RCCCCRRR..",
    "..RRRRRRRR..",
], {})


def rosette(main, dark):
    rows = [
        "...MMMMMM...",
        "..MMMMMMMM..",
        ".MMMMMYMMMM.",
        ".MMMMYYYMMM.",
        ".MMYYYYYYYM.",
        ".MMMYYYYYMM.",
        ".MMMMYYMYMM.",
        "..MMMMMMMM..",
        "...MMMMMM...",
        "..dd....dd..",
        "..dd....dd..",
    ]
    return rows


def badge(main, dark, star):
    rows = rosette(main, dark)
    mp = {'M': main, 'Y': star, 'd': dark}
    return rows, mp


ICONS['lencana_emas'] = badge('Y', 'T', 'W')
ICONS['lencana_perak'] = badge('E', 'B', 'W')
ICONS['lencana_perunggu'] = badge('A', 'C', 'Y')

ICON_ORDER = ['bintang_penuh', 'bintang_kosong', 'centang', 'silang', 'suara_on',
              'suara_off', 'lampu', 'pisau', 'rumah', 'kunci', 'panah_kanan',
              'ulang', 'jeda', 'guru', 'lencana_emas', 'lencana_perak',
              'lencana_perunggu']


def icon_ulang():
    import math
    c = Canvas(16, 16)
    cx = cy = 7.5
    for y in range(16):
        for x in range(16):
            r = math.hypot(x - cx, y - cy)
            ang = math.degrees(math.atan2(y - cy, x - cx))
            if 3.9 <= r <= 6.2 and not (-100 <= ang <= -20):
                c.set(x, y, 'W')
    # kepala panah di puncak, menunjuk ke kanan
    for xx, y0, y1 in ((7, 0, 6), (8, 1, 5), (9, 2, 4), (10, 3, 3)):
        for y in range(y0, y1 + 1):
            c.set(xx, y, 'W')
    c.outline()
    return c


def make_icon(name):
    if name == 'ulang':
        return icon_ulang()
    rows, mp = ICONS[name]
    return from_ascii(rows, mp, size=16, outline=True)


# ----------------------------------------------------------------- TEKSTUR 16x16
def tex_martabak():
    c = Canvas(16, 16)
    c.rect(0, 0, 15, 15, 'A')
    for x, y in [(2, 1), (9, 2), (13, 5), (5, 6), (1, 9), (10, 10), (6, 13), (14, 14), (3, 4)]:
        c.set(x, y, 'C')
    for x, y in [(6, 2), (12, 8), (4, 10), (9, 6), (0, 13), (15, 1)]:
        c.set(x, y, 'Y')
    for x, y in [(7, 9), (3, 14), (13, 12), (1, 6)]:
        c.set(x, y, 'c')
    return c


def tex_lapis():
    c = Canvas(16, 16)
    for y in range(16):
        col = 'P' if (y // 2) % 2 == 0 else 'R'
        for x in range(16):
            c.set(x, y, col)
    for y in (0, 4, 8, 12):
        for x in range(16):
            c.set(x, y, 'p')
    return c


def tex_bolu():
    c = Canvas(16, 16)
    c.rect(0, 0, 15, 15, 'Y')
    for x, y in [(2, 2), (9, 1), (13, 6), (5, 9), (11, 12), (1, 13), (7, 5)]:
        c.set(x, y, 'W')
        c.set(x + 1, y, 'W')
    for x, y in [(4, 4), (12, 3), (8, 8), (2, 10), (14, 10), (6, 14), (10, 15)]:
        c.set(x, y, 'y')
    return c


def tex_kosong():
    c = Canvas(16, 16)
    c.rect(0, 0, 15, 15, 'R')
    for y in range(16):
        for x in range(16):
            if (x + y) % 4 == 0 and (x // 2 + y // 2) % 2 == 0:
                c.set(x, y, 'r')
    return c


def tex_ubin():
    c = Canvas(16, 16)
    for y in range(16):
        for x in range(16):
            c.set(x, y, 'R' if ((x // 8) + (y // 8)) % 2 == 0 else 'r')
    return c


TEXTURES = [('martabak', tex_martabak), ('lapis', tex_lapis), ('bolu', tex_bolu),
            ('kosong', tex_kosong), ('ubin', tex_ubin)]


def strip(images, w, h, gap=0):
    im = Image.new('RGBA', (len(images) * (w + gap) - gap, h), (0, 0, 0, 0))
    for i, f in enumerate(images):
        im.paste(f, (i * (w + gap), 0))
    return im


def up(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def main():
    # kuki
    kuki = [kuki_frame(k).image() for k in KUKI_FRAMES]
    strip(kuki, 24, 24).save(os.path.join(OUT, 'kuki.png'))
    # pelanggan
    cust = [customer(b, sk, h, sh, ac).image() for (_, b, sk, h, sh, ac) in CUSTOMERS]
    strip(cust, 24, 24).save(os.path.join(OUT, 'pelanggan.png'))
    # ikon
    icons = [make_icon(n).image() for n in ICON_ORDER]
    strip(icons, 16, 16).save(os.path.join(OUT, 'ikon.png'))
    # tekstur
    texs = [f().image() for _, f in TEXTURES]
    strip(texs, 16, 16).save(os.path.join(OUT, 'tekstur.png'))

    # pratinjau
    bg = (255, 243, 217, 255)
    W = 1000
    H = 760
    prev = Image.new('RGBA', (W, H), bg)
    d = ImageDraw.Draw(prev)
    d.text((16, 10), 'Kuki (6 frame): ' + ', '.join(KUKI_FRAMES), fill=(42, 27, 61, 255))
    prev.alpha_composite(up(strip(kuki, 24, 24, 2), 5), (16, 26))
    y = 26 + 24 * 5 + 16
    d.text((16, y), 'Pelanggan (10): ' + ', '.join(n for n, *_ in CUSTOMERS), fill=(42, 27, 61, 255))
    prev.alpha_composite(up(strip(cust, 24, 24, 2), 3), (16, y + 16))
    y += 16 + 24 * 3 + 14
    d.text((16, y), 'Ikon (17): ' + ', '.join(ICON_ORDER), fill=(42, 27, 61, 255))
    prev.alpha_composite(up(strip(icons, 16, 16, 2), 3), (16, y + 16))
    y += 16 + 16 * 3 + 14
    d.text((16, y), 'Tekstur: ' + ', '.join(n for n, _ in TEXTURES), fill=(42, 27, 61, 255))
    prev.alpha_composite(up(strip(texs, 16, 16, 2), 4), (16, y + 16))
    y += 16 + 16 * 4 + 14
    # contoh kue lingkaran dibagi 6 bergaya piksel (pratinjau tekstur)
    d.text((16, y), 'Pratinjau kue (tekstur dalam bentuk): lingkaran, persegi panjang, batang', fill=(42, 27, 61, 255))
    y += 18
    import math
    tx = texs[0]
    S = 96
    circ = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    for yy in range(S):
        for xx in range(S):
            r = math.hypot(xx - S / 2 + 0.5, yy - S / 2 + 0.5)
            if r <= S / 2 - 2:
                ang = (math.degrees(math.atan2(yy - S / 2 + 0.5, xx - S / 2 + 0.5)) + 90) % 360
                part = int(ang // 60)
                t = texs[0] if part < 2 else texs[3]
                circ.putpixel((xx, yy), t.getpixel((xx % 16, yy % 16)))
            elif r <= S / 2:
                circ.putpixel((xx, yy), (42, 27, 61, 255))
    prev.alpha_composite(up(circ, 2), (16, y))
    rect = Image.new('RGBA', (120, 60), (0, 0, 0, 0))
    for yy in range(60):
        for xx in range(120):
            edge = xx in (0, 119) or yy in (0, 59)
            if edge:
                rect.putpixel((xx, yy), (42, 27, 61, 255))
            else:
                part = xx * 4 // 120
                t = texs[1] if part < 3 else texs[3]
                rect.putpixel((xx, yy), t.getpixel((xx % 16, yy % 16)))
    prev.alpha_composite(up(rect, 2), (240, y))
    bar = Image.new('RGBA', (120, 28), (0, 0, 0, 0))
    for yy in range(28):
        for xx in range(120):
            edge = xx in (0, 119) or yy in (0, 27)
            if edge:
                bar.putpixel((xx, yy), (42, 27, 61, 255))
            else:
                part = xx * 5 // 120
                t = texs[2] if part < 2 else texs[3]
                bar.putpixel((xx, yy), t.getpixel((xx % 16, yy % 16)))
    prev.alpha_composite(up(bar, 2), (500, y + 20))
    prev.save(os.path.join(OUT, 'pratinjau.png'))

    # palet
    keys = [k for k in PAL if PAL[k]]
    sw = Image.new('RGBA', (len(keys) * 40, 56), (255, 255, 255, 255))
    dd = ImageDraw.Draw(sw)
    for i, k in enumerate(keys):
        dd.rectangle([i * 40, 0, i * 40 + 39, 39], fill=PAL[k])
        dd.text((i * 40 + 4, 42), k, fill=(0, 0, 0, 255))
    sw.save(os.path.join(OUT, 'palet-sprite.png'))
    print('selesai')


if __name__ == '__main__':
    main()
