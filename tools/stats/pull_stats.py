#!/usr/bin/env python3
"""Daily stats robot for lisahaven.co.

Runs on GitHub's servers every morning (see .github/workflows/daily-stats.yml).
Signs in to Google with no stored key (Workload Identity Federation) as
stats-robot@lisahaven-stats.iam.gserviceaccount.com, which has view-only access.

Writes stats/latest.json and stats/history/YYYY-MM-DD.json.
"""
import datetime as dt
import json
import os
import sys

import google.auth
from google.auth.transport.requests import AuthorizedSession

SITE = "sc-domain:lisahaven.co"
GA4_PROPERTY = "541643850"
OUT = sys.argv[1] if len(sys.argv) > 1 else "stats"

creds, _ = google.auth.default(scopes=[
    "https://www.googleapis.com/auth/webmasters.readonly",
    "https://www.googleapis.com/auth/analytics.readonly",
])
http = AuthorizedSession(creds)

today = dt.date.today()
end = today - dt.timedelta(days=1)
start = end - dt.timedelta(days=27)
pend = start - dt.timedelta(days=1)
pstart = pend - dt.timedelta(days=27)
errors = []


def gsc(body, s=start, e=end):
    body = dict(body, startDate=s.isoformat(), endDate=e.isoformat(), dataState="all")
    url = "https://searchconsole.googleapis.com/webmasters/v3/sites/" + \
        SITE.replace(":", "%3A") + "/searchAnalytics/query"
    r = http.post(url, json=body, timeout=60)
    r.raise_for_status()
    return r.json().get("rows", [])


def tot(rows):
    if not rows:
        return {"clicks": 0, "impressions": 0, "ctr": 0, "position": 0}
    r = rows[0]
    return {"clicks": r["clicks"], "impressions": r["impressions"],
            "ctr": round(r["ctr"] * 100, 2), "position": round(r["position"], 1)}


def row(r, keys):
    d = {k: r["keys"][i] for i, k in enumerate(keys)}
    d.update(clicks=r["clicks"], impressions=r["impressions"],
             ctr=round(r["ctr"] * 100, 2), position=round(r["position"], 1))
    return d


out = {"generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
       "range": {"start": start.isoformat(), "end": end.isoformat()},
       "previousRange": {"start": pstart.isoformat(), "end": pend.isoformat()}}

try:
    out["search"] = {
        "totals": tot(gsc({})),
        "previous": tot(gsc({}, pstart, pend)),
        "days": [row(r, ["date"]) for r in gsc({"dimensions": ["date"]})],
        "pages": [row(r, ["page"]) for r in gsc({"dimensions": ["page"], "rowLimit": 50})],
        "queries": [row(r, ["query"]) for r in gsc({"dimensions": ["query"], "rowLimit": 100})],
    }
    pq = [row(r, ["page", "query"]) for r in gsc({"dimensions": ["page", "query"], "rowLimit": 1000})]
    out["search"]["nearWins"] = sorted(
        [x for x in pq if 5 <= x["position"] <= 20 and x["impressions"] >= 5],
        key=lambda x: -x["impressions"])[:40]
except Exception as e:  # keep going so GA4 still saves
    errors.append("search: " + str(e)[:300])


def ga(body):
    url = f"https://analyticsdata.googleapis.com/v1beta/properties/{GA4_PROPERTY}:runReport"
    r = http.post(url, json=body, timeout=60)
    r.raise_for_status()
    return r.json()


try:
    rng = [{"startDate": start.isoformat(), "endDate": end.isoformat(), "name": "now"},
           {"startDate": pstart.isoformat(), "endDate": pend.isoformat(), "name": "before"}]
    t = ga({"dateRanges": rng, "metrics": [{"name": "activeUsers"}, {"name": "screenPageViews"},
                                           {"name": "sessions"}]})
    vals = {}
    for r in t.get("rows", []):
        name = r["dimensionValues"][0]["value"] if r.get("dimensionValues") else "now"
        vals[name] = [float(m["value"]) for m in r["metricValues"]]
    p = ga({"dateRanges": rng[:1], "dimensions": [{"name": "pagePath"}],
            "metrics": [{"name": "screenPageViews"}, {"name": "activeUsers"}],
            "orderBys": [{"metric": {"metricName": "screenPageViews"}, "desc": True}], "limit": 25})
    d56 = (end - dt.timedelta(days=55)).isoformat()
    dd = ga({"dateRanges": [{"startDate": d56, "endDate": end.isoformat()}],
             "dimensions": [{"name": "date"}],
             "metrics": [{"name": "activeUsers"}, {"name": "screenPageViews"}],
             "orderBys": [{"dimension": {"dimensionName": "date"}}], "limit": 100})
    days = []
    for r in dd.get("rows", []):
        ds = r["dimensionValues"][0]["value"]
        days.append({"date": f"{ds[:4]}-{ds[4:6]}-{ds[6:]}",
                     "users": float(r["metricValues"][0]["value"]),
                     "views": float(r["metricValues"][1]["value"])})
    out["analytics"] = {
        "days": days,
        "now": dict(zip(["activeUsers", "views", "sessions"], vals.get("now", [0, 0, 0]))),
        "before": dict(zip(["activeUsers", "views", "sessions"], vals.get("before", [0, 0, 0]))),
        "pages": [{"path": r["dimensionValues"][0]["value"],
                   "views": float(r["metricValues"][0]["value"]),
                   "users": float(r["metricValues"][1]["value"])} for r in p.get("rows", [])],
    }
except Exception as e:
    errors.append("analytics: " + str(e)[:300])

out["errors"] = errors
os.makedirs(os.path.join(OUT, "history"), exist_ok=True)
for path in (os.path.join(OUT, "latest.json"),
             os.path.join(OUT, "history", today.isoformat() + ".json")):
    with open(path, "w") as f:
        json.dump(out, f, indent=1)
print(json.dumps({k: out.get(k) for k in ("range", "errors")}))
if "search" in out:
    print("search totals", out["search"]["totals"])
if "analytics" in out:
    print("analytics", out["analytics"]["now"])
sys.exit(1 if len(errors) == 2 else 0)
