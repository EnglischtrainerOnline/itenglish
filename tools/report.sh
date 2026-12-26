#!/usr/bin/env bash
# Ein offenes GitHub-Issue pro Prüfung: anlegen, aktualisieren oder schließen.   report.sh "<Titel>" <Ergebnis 0/1> <Bericht.md>
set -euo pipefail
title="$1"; code="$2"; body="$3"
run="${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}"
{ head -c 60000 "$body"; printf '\n\nDate: %s. [Full log](%s). This report updates itself and closes when everything is fine again.\n' "$(date -u +%F)" "$run"; } > /tmp/issue.md
nr=$(gh issue list --state open --limit 100 --json number,title | jq -r --arg t "$title" '[.[]|select(.title==$t)][0].number // empty')
if [ "$code" != 0 ]; then
  if [ -n "$nr" ]; then gh issue edit "$nr" --body-file /tmp/issue.md; else gh issue create --title "$title" --body-file /tmp/issue.md; fi
elif [ -n "$nr" ]; then gh issue close "$nr" --comment "Fixed: the latest check found no problems."; fi
