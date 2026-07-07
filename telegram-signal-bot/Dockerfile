FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Tüm ayarlar ortam değişkeni (env) olarak verilir; .env dosyası imaja konmaz.
CMD ["python", "main.py"]
