# Trang công ty mẹ 9kholdings.com: nginx phục vụ file tĩnh ở cổng 8080.
# Dựng được với gốc là repo (docker build -f sites/9kholdings/Dockerfile .)
# lẫn với gốc là thư mục này (docker build sites/9kholdings).
FROM alpine:3 AS site
COPY . /ctx
RUN set -e; \
    dir=/ctx; [ -d /ctx/sites/9kholdings ] && dir=/ctx/sites/9kholdings; \
    if grep -rq "chủ dự án điền" "$dir/public"; then \
        echo "LỖI: trang còn ô [chủ dự án điền]. Sửa EMAIL trong sites/9kholdings/build.mjs rồi chạy: node sites/9kholdings/build.mjs"; exit 1; \
    fi; \
    mkdir /out; cp -r "$dir/public" /out/html; cp "$dir/nginx.conf" /out/default.conf

FROM nginx:alpine
COPY --from=site /out/default.conf /etc/nginx/conf.d/default.conf
COPY --from=site /out/html /usr/share/nginx/html
EXPOSE 8080
