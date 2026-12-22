"""Compare local series with published tables. Run from the project root with a cache directory argument."""

import sys, json, re, math, datetime
from urllib.request import urlopen
from pathlib import Path
import csv, concurrent.futures, zipfile, io

cache = Path(sys.argv[1])
cache.mkdir(parents=True, exist_ok=True)


def fetch(file, url):
    if not file.exists():
        with urlopen(url, timeout=35) as r:
            file.write_bytes(r.read())
    return file


failed = []


mapping = dict(
    zip(
        ["1907", "1929", "asia", "japan", "mexico", "nordics", "gfc", "dot-com"],
        "M1109AUSM293NNBR M1109BUSM293NNBR DEXTHUS NIKKEI225 DEXMXUS SPASTT01SEM661N CSUSHPINSA NASDAQCOM".split(),
    )
)
for f in sorted(Path("src/data").glob("*/series.json")):
    k = f.parent.name
    data = json.loads(f.read_text())
    dates = [x["date"] for x in data]
    assert dates == sorted(set(dates))
    assert all(math.isfinite(x["value"]) and x["value"] > 0 for x in data)
    for d in dates:
        datetime.date.fromisoformat(d)
    print(k, len(data), dates[0], dates[-1], end=" ")
    hi = max(data, key=lambda x: x["value"])
    lo = min(data[data.index(hi) :], key=lambda x: x["value"])
    print("peak to later low", hi, lo, round(100 * (1 - lo["value"] / hi["value"]), 2))
    if k not in mapping:
        continue
    txt = fetch(
        cache / mapping[k], "https://fred.stlouisfed.org/data/" + mapping[k]
    ).read_text()
    pairs = re.findall(r"#(\d{4}-\d\d-\d\d)\|\s*([\d.]+)", txt) + re.findall(
        r'<th scope="row"[^>]*>([\d-]+)</th>\s*<td[^>]*>\s*([\d.]+)</td>', txt
    )
    ref = dict(sorted((d, float(v)) for d, v in pairs if v != "."))
    ends = {d[:7]: d for d in ref}
    missing = [d for d in dates if d not in ref]
    diffs = [
        (d, point["value"], ref[d])
        for point, d in zip(data, dates)
        if d in ref and abs(point["value"] - ref[d]) > 1e-6
    ]
    print(
        "    ",
        len(ref),
        "missing",
        len(missing),
        missing[:1],
        "diff",
        len(diffs),
        diffs[:2],
        "dates off",
        sum(ends.get(d[:7]) != d for d in dates),
    )

    deviation = max([abs(a - b) for _, a, b in diffs] or [0])
    print("maximum difference", deviation)
    if (
        missing
        or any(ends.get(d[:7]) != d for d in dates)
        or deviation > (0.002001 if k == "gfc" else 1e-6)
    ):
        failed.append(k)
s = json.loads(Path("src/data/crypto/series.json").read_text())
sundays = {
    (
        datetime.date.fromisoformat(v["date"]) + datetime.timedelta(days=6)
    ).isoformat(): v["value"]
    for v in s
}


def month(key):
    f = Path(cache, key + ".zip")
    fetch(
        f,
        "https://data.binance.vision/data/spot/monthly/klines/BTCUSDT/1d/BTCUSDT-1d-"
        + key
        + ".zip",
    )
    z = zipfile.ZipFile(f)
    return {
        datetime.datetime.fromtimestamp(int(row[0]) / 1000, datetime.timezone.utc)
        .date()
        .isoformat(): float(row[4])
        for row in csv.reader(io.StringIO(z.read(z.namelist()[0]).decode()))
    }


with concurrent.futures.ThreadPoolExecutor(4) as p:
    days = {
        k: v
        for d in p.map(month, sorted({s[:7] for s in sundays}))
        for k, v in d.items()
    }
print(
    "verified",
    sum(days.get(k) == v for k, v in sundays.items()),
    "missing",
    len(set(sundays) - set(days)),
    "diffs",
    [(k, v, days[k]) for k, v in sundays.items() if k in days and v != days[k]][:5],
)

if any(days.get(k) != v for k, v in sundays.items()):
    failed.append("crypto")
if failed:
    sys.exit("Review data for " + ", ".join(failed))
