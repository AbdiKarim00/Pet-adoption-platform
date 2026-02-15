# SSL/TLS Certificate Setup

This document explains how to set up SSL/TLS certificates for the PawsConnect Kenya backend API.

## Development Environment

For local development, you can use self-signed certificates:

### Generate Self-Signed Certificates

```bash
# Create ssl directory
mkdir -p ssl

# Generate private key
openssl genrsa -out ssl/key.pem 2048

# Generate certificate signing request
openssl req -new -key ssl/key.pem -out ssl/csr.pem

# Generate self-signed certificate (valid for 365 days)
openssl x509 -req -days 365 -in ssl/csr.pem -signkey ssl/key.pem -out ssl/cert.pem
```

### Configure Environment

Update your `.env` file:

```
SSL_ENABLED=true
SSL_KEY_PATH=./ssl/key.pem
SSL_CERT_PATH=./ssl/cert.pem
```

**Note:** Self-signed certificates will trigger browser warnings. This is normal for development.

## Production Environment

For production, use certificates from a trusted Certificate Authority (CA).

### Option 1: Let's Encrypt (Free)

Let's Encrypt provides free SSL certificates. Use Certbot to obtain and manage certificates:

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot

# Obtain certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com
```

Certificates will be stored in `/etc/letsencrypt/live/yourdomain.com/`

Update your `.env` file:

```
SSL_ENABLED=true
SSL_KEY_PATH=/etc/letsencrypt/live/yourdomain.com/privkey.pem
SSL_CERT_PATH=/etc/letsencrypt/live/yourdomain.com/fullchain.pem
```

### Option 2: Commercial CA

Purchase an SSL certificate from a commercial CA (e.g., DigiCert, Comodo, GlobalSign).

Follow the CA's instructions to:
1. Generate a Certificate Signing Request (CSR)
2. Submit the CSR to the CA
3. Receive and install the certificate

Update your `.env` file with the paths to your certificate files.

## Reverse Proxy Configuration

In production, it's recommended to use a reverse proxy (e.g., Nginx, Apache) to handle SSL termination:

### Nginx Example

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

When using a reverse proxy, set `SSL_ENABLED=false` in your `.env` file, as the proxy handles SSL termination.

## Security Best Practices

1. **Use Strong Protocols**: Only enable TLS 1.2 and TLS 1.3
2. **Strong Ciphers**: Use modern, secure cipher suites
3. **HSTS**: The application automatically sets Strict-Transport-Security headers in production
4. **Certificate Renewal**: Automate certificate renewal (Let's Encrypt certificates expire every 90 days)
5. **Private Key Security**: Protect private keys with appropriate file permissions (chmod 600)

## Verification

Test your SSL configuration:

```bash
# Test SSL connection
openssl s_client -connect yourdomain.com:443

# Check certificate details
openssl x509 -in ssl/cert.pem -text -noout
```

Online tools:
- [SSL Labs Server Test](https://www.ssllabs.com/ssltest/)
- [Security Headers](https://securityheaders.com/)

## Troubleshooting

### Certificate Not Found

Ensure the paths in `.env` are correct and the application has read permissions.

### Browser Warnings

Self-signed certificates will trigger warnings. In production, use certificates from a trusted CA.

### Mixed Content Warnings

Ensure all resources (images, scripts, stylesheets) are loaded over HTTPS.

### HSTS Issues

If you need to disable HSTS during development, set `NODE_ENV=development` in your `.env` file.
