FROM postgres:15-alpine

ENV POSTGRES_USER=todouser
ENV POSTGRES_PASSWORD=todopass
ENV POSTGRES_DB=tododb

# Copy initialization script
COPY init.sql /docker-entrypoint-initdb.d/

EXPOSE 5432
