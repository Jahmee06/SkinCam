# Stage 1: turn the React code into plain files
FROM node:22-slim AS frontend
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: the image that actually runs. Node is left behind.
FROM python:3.13-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 FRONTEND_DIST=/app/frontend PORT=8000
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/skincam ./skincam
COPY backend/wsgi.py ./
COPY --from=frontend /frontend/dist ./frontend
RUN useradd --create-home skincam
USER skincam
# Threads let other visitors load pages while one scan waits on Claude.
CMD ["sh", "-c", "exec gunicorn wsgi:app --bind 0.0.0.0:$PORT --workers 1 --threads 8 --timeout 150"]
