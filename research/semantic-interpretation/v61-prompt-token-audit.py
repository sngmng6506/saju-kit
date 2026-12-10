"""Research-only token audit for serialized synthetic service prompt replay."""
import argparse
import json
from collections import defaultdict
import tiktoken

parser = argparse.ArgumentParser()
parser.add_argument("input")
args = parser.parse_args()
encodings = {name: tiktoken.get_encoding(name) for name in ("cl100k_base", "o200k_base")}
results = {}
for name, enc in encodings.items():
    stats = defaultdict(lambda: {"cases": 0, "originalTokens": 0, "promptTokens": 0, "maxOriginal": 0, "maxPrompt": 0, "reduced": 0, "increased": 0})
    with open(args.input, encoding="utf-8") as f:
        for line in f:
            row = json.loads(line)
            old = len(enc.encode_ordinary(row["original"]))
            new = len(enc.encode_ordinary(row["prompt"]))
            for key in ("all", str(row["cap"])):
                s = stats[key]
                s["cases"] += 1
                s["originalTokens"] += old
                s["promptTokens"] += new
                s["maxOriginal"] = max(s["maxOriginal"], old)
                s["maxPrompt"] = max(s["maxPrompt"], new)
                s["reduced"] += int(new < old)
                s["increased"] += int(new > old)
    for s in stats.values():
        s["reductionPercent"] = 100 * (1 - s["promptTokens"] / s["originalTokens"]) if s["originalTokens"] else None
    results[name] = dict(stats)
assert results and all(r["all"]["cases"] > 0 for r in results.values())
print("V61_PROMPT_TOKEN_AUDIT " + json.dumps(results, ensure_ascii=False))
