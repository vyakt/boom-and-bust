# "What It Cost" — Human-Cost Sections Design

**Date:** 2026-08-31
**Status:** Approved in conversation; implementation plan not yet written
**Applies to:** all 22 pages (11 `/crashes/` flagships, 11 `/episodes/`)

## The problem

The site captures the crashes but not their human cost. Every page tells the
story from capital's point of view — index levels, credit loops, drawdowns —
and where people appear at all, they appear as aggregates: "8.7M jobs lost",
"9,000 banks failed", "Indonesia's GDP shrank by an eighth". Nobody is in it.
The Poyais settlers who sailed to an empty coast and died there get one
clause. The Icelandic savers, the Irish emigrants, the Japanese whose careers
spanned 34 years of flat prices are absent.

A second omission compounds it: crashes have political consequences, and the
site stops short of them. The German page ends at Britain leaving the gold
standard, as though that were the end of the story.

The analytical tone was inherited from the book, but on a public site the
omission reads as a value judgment — that a crash is an interesting mechanism
rather than a catastrophe that happened to people.

## The design

A **"What it cost"** section on all 22 pages, placed after the mechanism has
been explained: on flagship pages after "The Reckoning", on episode pages
after the prose. It carries three strands.

### 1. Human-toll figures

Two or three per page, each with a named source: unemployment, foreclosures,
emigration, poverty rates, deaths where documented.

### 2. One documented vignette

A short passage drawn strictly from the historical record — never invented.
Candidates already identified: the Poyais survivors (1825), Lincoln Savings'
elderly bondholders sold worthless notes (S&L), Japan's suicide spike after
1998.

### 3. Political aftermath, where it exists

Governments fallen, regimes ended. Documented cases include Argentina's
president resigning in 1890, Suharto's 32-year regime falling with the rupiah
in 1998, Iceland's Pots and Pans Revolution, and Ireland's 2011 election
wipeout.

For 1931 this includes the road to war. The Nazi vote went from 2.6% in 1928
to 37% in July 1932. The election results are facts; the causal claim gets
stated the way historians state it — the slump as a necessary condition for
what followed — never as a slogan.

## Two disciplines

1. **Where a crash cost people little, say so plainly.** 1987 and largely the
   dot-com bust belong in this category. The contrast is the book's own
   argument: equity bubbles burn investors, credit bubbles burn everyone.
   Forcing a toll onto those pages would be dishonest and would blunt the
   point.
2. **No figure ships without a source**, the same rule the charts already
   follow (see `2026-08-30-crash-website-design.md` §6). Vignettes come from
   the documented record only.

## Implementation shape

A new frontmatter block on both content collections plus one shared
component, then the content written in batches. This is 22 pages of
researched material, so it needs a written implementation plan and the usual
subagent-driven execution with per-task and whole-branch reviews — not
freehand writing.
