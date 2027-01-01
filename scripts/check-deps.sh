#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

fail=0

pkg_name() { awk '/^Package \{/{f=1} f && /name:/{gsub(/.*"/,""); gsub(/".*/,""); print; exit}' "$1"; }

app_names=""
for f in apps/*/package.blood; do [ -f "$f" ] || continue; app_names="$app_names $(pkg_name "$f")"; done

module_names=""
for f in modules/*/package.blood; do [ -f "$f" ] || continue; module_names="$module_names $(pkg_name "$f")"; done

deps_of() {
  # print dep names from a package.blood
  grep -oE 'Dep \{[^}]*\}' "$1" | grep -oE 'name: *"[^"]+"' | sed -E 's/.*"([^"]+)".*/\1/'
}

# Rule: pkg/* may not depend on apps or modules.
for f in pkg/*/package.blood; do
  [ -f "$f" ] || continue
  for d in $(deps_of "$f"); do
    if echo "$app_names" | grep -qw "$d"; then echo "forbidden dependency: $f depends on app package '$d'"; fail=1; fi
    if echo "$module_names" | grep -qw "$d"; then echo "forbidden dependency: $f depends on module package '$d'"; fail=1; fi
  done
done

# Rule: modules/* may not depend on each other or apps.
for f in modules/*/package.blood; do
  [ -f "$f" ] || continue
  self=$(pkg_name "$f")
  for d in $(deps_of "$f"); do
    if echo "$app_names" | grep -qw "$d"; then echo "forbidden dependency: $f depends on app package '$d'"; fail=1; fi
    if echo "$module_names" | grep -qw "$d" && [ "$d" != "$self" ]; then echo "forbidden dependency: $f depends on module package '$d'"; fail=1; fi
  done
done

# Rule: protocol depends only on std and core.
if [ -f pkg/protocol/package.blood ]; then
  for d in $(deps_of pkg/protocol/package.blood); do
    case "$d" in core) ;; *) echo "forbidden dependency: protocol depends on '$d'"; fail=1 ;; esac
  done
fi

if [ "$fail" -ne 0 ]; then echo "dependency check failed"; exit 1; fi
echo "dependency check ok"
