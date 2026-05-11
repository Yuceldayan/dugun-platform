# Dockerfile
#
# Multi-stage build: Maven build + minimal runtime image.
# Upload dizini container içinde /var/data/uploads olarak beklenir;
# docker-compose.yml'deki named volume buraya mount edilir.

# ---- Build Stage ----
FROM maven:3.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app

# Bağımlılıkları önce kopyala (layer cache için)
COPY pom.xml .
RUN mvn dependency:go-offline -q

# Kaynak kodu kopyala ve derle
COPY src ./src
RUN mvn package -DskipTests -q

# ---- Runtime Stage ----
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Uygulama jar'ı
COPY --from=builder /app/target/*.jar app.jar

# Upload dizinini oluştur (volume mount edilene kadar boş durur)
# Production'da docker-compose named volume burayı override eder.
RUN mkdir -p /var/data/uploads

# Non-root kullanıcı (güvenlik)
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
RUN chown -R appuser:appgroup /var/data/uploads
USER appuser

EXPOSE 8080

ENTRYPOINT ["java", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-jar", "app.jar"]