# The site, as it runs on the server: Next's standalone output on Node 22, the
# same major CI builds and tests with.

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci


FROM node:22-alpine AS builder
WORKDIR /app
# Where the chat is served from and where its backend is. Both are inlined into
# the browser bundle by `next build`, so changing either is a rebuild, not a
# restart. The API is chat.mringdal.com's own /api: the element runs in this
# page, so a relative default would point at mringdal.com/api, which is not
# there.
ARG NEXT_PUBLIC_CHAT_ORIGIN=https://chat.mringdal.com
ARG NEXT_PUBLIC_API_URL=https://chat.mringdal.com/api
ENV NEXT_PUBLIC_CHAT_ORIGIN=${NEXT_PUBLIC_CHAT_ORIGIN}
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# next/font/google fetches the faces here, at build time, and serves them from
# this site afterwards: the build needs the network, the running site does not.
RUN npm run build


FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
