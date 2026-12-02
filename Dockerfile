# Build the static site once, then serve it with nginx as a non-root user. The public settings
# are not known when the image is built: the build leaves a placeholder for each, and
# public-env.sh writes the container's own values in when it starts.
ARG APP_NAME=bluearchive-torment-front
# Declared once here and re-declared without a default in the stage that uses it, so the port
# the site listens on is written down in exactly one place.
ARG API_PORT=8080

FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ENV NEXT_PUBLIC_API_URL=__NEXT_PUBLIC_API_URL__ \
    NEXT_PUBLIC_LLM_BASE_URL=__NEXT_PUBLIC_LLM_BASE_URL__ \
    NEXT_PUBLIC_CDN_URL=__NEXT_PUBLIC_CDN_URL__ \
    NEXT_PUBLIC_GA_ID=__NEXT_PUBLIC_GA_ID__ \
    NEXT_PUBLIC_SERVICE_TOKEN=__NEXT_PUBLIC_SERVICE_TOKEN__
RUN pnpm build

FROM nginxinc/nginx-unprivileged:1.28-alpine
ARG APP_NAME
ARG API_PORT
# The site lives in a folder the nginx user owns, since public-env.sh rewrites files in it.
ENV APP_NAME=${APP_NAME} API_PORT=${API_PORT} SITE_ROOT=/srv/site
# The image's entrypoint fills the template's variables and runs the scripts in
# docker-entrypoint.d.
COPY --chmod=755 public-env.sh /docker-entrypoint.d/40-public-env.sh
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build --chown=nginx:nginx /app/out ${SITE_ROOT}
EXPOSE ${API_PORT}
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:${API_PORT}/healthz || exit 1
