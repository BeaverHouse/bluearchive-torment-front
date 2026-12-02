#!/bin/sh
# The build left __NEXT_PUBLIC_NAME__ wherever a public setting goes. Write this container's
# value of each NEXT_PUBLIC_NAME there. A setting the container lacks keeps its placeholder,
# so a missing one shows in the page's requests instead of passing as an empty value.
set -eu

env | grep '^NEXT_PUBLIC_' | while IFS='=' read -r name value; do
  # sed reads &, | and \ in a replacement as its own.
  escaped=$(printf '%s' "$value" | sed 's/[&|\\]/\\&/g')
  find "$SITE_ROOT" -type f \( -name '*.js' -o -name '*.html' -o -name '*.txt' \) \
    -exec sed -i "s|__${name}__|${escaped}|g" {} +
done
