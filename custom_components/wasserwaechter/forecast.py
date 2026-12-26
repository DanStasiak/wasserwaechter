"""When will the soil be dry? Learned from how it dried before.

Soil dries fast after watering and slowly later. So the forecast does not draw a
straight line: it remembers how long the soil took for each single percent.
"""

from __future__ import annotations

from collections.abc import Iterable
from statistics import median

HOUR = 3600.0
# A rise of this many percent is a watering, less is noise.
RISE = 3.0
# Without this many percent of drying there is nothing to learn from.
MIN_DROP = 4
MAX_HOURS = 14 * 24
# A longer hole in the readings ends a run.
MAX_GAP = 6 * HOUR

Point = tuple[float, float]


def hourly(points: Iterable[Point]) -> list[Point]:
    """One median per hour: probes flicker."""
    hours: dict[int, list[float]] = {}
    for at, value in points:
        hours.setdefault(int(at // HOUR), []).append(value)
    return [((hour + 0.5) * HOUR, median(hours[hour])) for hour in sorted(hours)]


def fill(points: Iterable[Point], until: float) -> list[Point]:
    """A probe that does not change sends nothing: repeat its value every hour."""
    rows = sorted(points)
    out: list[Point] = []
    for index, (at, value) in enumerate(rows):
        end = rows[index + 1][0] if index + 1 < len(rows) else until
        out.append((at, value))
        step = at + HOUR
        while step < end:
            out.append((step, value))
            step += HOUR
    return out


def runs(points: list[Point]) -> list[list[Point]]:
    """The times in which the soil only got drier."""
    out: list[list[Point]] = []
    run: list[Point] = []
    for at, value in points:
        if run and (value >= run[-1][1] + RISE or at - run[-1][0] > MAX_GAP):
            out.append(run)
            run = []
        # Never let the curve climb by noise
        run.append((at, min(value, run[-1][1]) if run else value))
    return [*out, run] if run else out


def pace(points: list[Point]) -> dict[int, list[float]]:
    """Hours the soil took from `level + 1` down to `level`, once per run."""
    found: dict[int, list[float]] = {}
    for run in runs(points):
        crossed: dict[int, float] = {}
        for (at, high), (then, low) in zip(run, run[1:], strict=False):
            for level in range(int(low), int(high) + 1):
                if low <= level < high:
                    share = (high - level) / (high - low)
                    crossed[level] = at + share * (then - at)
        for level, at in crossed.items():
            if level + 1 in crossed:
                found.setdefault(level, []).append((at - crossed[level + 1]) / HOUR)
    return found


def hours_until(points: list[Point], value: float, limit: float) -> float | None:
    """Hours until `limit` at the usual pace. None when that is not known."""
    if value <= limit:
        return 0.0
    known = {level: median(times) for level, times in pace(points).items()}
    if len(known) < MIN_DROP:
        return None
    total, at = 0.0, value
    while at > limit:
        level = int(at) if at > int(at) else int(at) - 1
        low = max(float(level), limit)
        # Drier soil dries more slowly, so look below first.
        nearest = min(known, key=lambda k: (abs(k - level), k))
        if abs(nearest - level) > 10:
            return None
        total += known[nearest] * (at - low)
        at = low
        if total > MAX_HOURS:
            return None
    return total
