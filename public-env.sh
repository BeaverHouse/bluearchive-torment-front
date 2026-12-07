#!/bin/sh
# The build left __NEXT_PUBLIC_NAME__ wherever a public setting goes. Write this container's
# value of each NEXT_PUBLIC_NAME there. A setting the container lacks keeps its placeholder,
# so a missing one shows in the page's requests instead of passing as an empty value.
set -eu

site_files() {
  find "$SITE_ROOT" -type f \( -name '*.js' -o -name '*.html' -o -name '*.txt' \) "$@"
}

env | grep '^NEXT_PUBLIC_' | while IFS='=' read -r name value; do
  # sed reads &, | and \ in a replacement as its own.
  escaped=$(printf '%s' "$value" | sed 's/[&|\\]/\\&/g')
  site_files -exec sed -i "s|__${name}__|${escaped}|g" {} +
done

# nginx tells a browser whether its copy of a file still holds by the file's time and size.
# Give the files a time made from the build and the settings: the same in every container of
# one build with the same settings, and another one as soon as either changes. Next.js names
# a folder under _next/static after the build. A file's time holds 31 bits, so the sum is cut
# to them: past that every build would get the one last time and pass for the build before.
content_sum=$({ ls "$SITE_ROOT/_next/static"; env | grep '^NEXT_PUBLIC_' | sort; } | cksum | cut -d' ' -f1)
content_time=$((content_sum % 2147483647))
site_files -exec touch -d "@${content_time}" {} +
