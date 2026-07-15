---
title: The Production Go-Live Checklist
subtitle: SSL, Backups, Disaster Recovery, and Rollback Plans
description: 'Launch with confidence. Walk through the complete pre-launch checklist: SSL certificates, automated daily backups, disaster recovery procedures, blue-green deployments, domain setup, and email configuration.'
estimatedTime: "1.5 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 20-24 completed
  - Application ready to deploy
learningObjectives:
  - Set up SSL/HTTPS with Let's Encrypt free certificates
  - Configure automated daily database backups with point-in-time recovery
  - Write a disaster recovery plan document
  - Implement blue-green or canary deployment strategies
  - Configure domain, DNS, and custom email
  - Test your rollback procedure before you need it
keyConcepts:
  - SSL/HTTPS (Let's Encrypt)
  - Automated Database Backups
  - Disaster Recovery Planning
  - Blue-Green Deployments
  - DNS & Domain Configuration
  - Rollback Strategies
---

# Chapter 25: The Production Go-Live Checklist

## 25.1 The Pre-Flight Check Analogy

Before a plane takes off, the pilot runs through a checklist. Every item is verified: flaps set, fuel quantity confirmed, altimeter calibrated. Skipping any step risks catastrophe.

Going live with a web application is the same. This chapter is your pre-flight checklist. **Don't skip items** — each one has prevented a real production incident somewhere.

## 25.2 SSL / HTTPS

Without HTTPS, all data between your users and your server is sent in plaintext. Anyone on the same Wi-Fi network can read it.

### 25.2.1 Let's Encrypt (Free, Automated)

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d myapp.com -d www.myapp.com

# Auto-renewal (certbot adds a systemd timer automatically)
sudo certbot renew --dry-run
```

### 25.2.2 Managed Providers

| Provider | HTTPS Setup |
|----------|-------------|
| **Vercel** | Automatic — every deployment gets HTTPS by default |
| **Railway** | Automatic with custom domain |
| **Cloudflare** | Free SSL, reverse proxy, DDoS protection |
| **AWS** | Request a certificate in ACM (free), attach to ALB |

### 25.2.3 Redirect HTTP to HTTPS

```javascript
// Express middleware
app.use((req, res, next) => {
  if (req.headers['x-forwarded-proto'] !== 'https' && process.env.NODE_ENV === 'production') {
    return res.redirect(`https://${req.headers.host}${req.url}`);
  }
  next();
});
```

### 25.2.4 HSTS

Tell browsers to always use HTTPS for your domain:

```javascript
const helmet = require('helmet');
app.use(helmet.hsts({
  maxAge: 31536000,  // 1 year
  includeSubDomains: true,
}));
```

## 25.3 Database Backups

**If you don't have backups, you don't have data.** A single `DROP TABLE` or ransomware attack and everything is gone.

### 25.3.1 PostgreSQL Backups

```bash
# Daily backup script
#!/bin/bash
BACKUP_DIR="/var/backups/postgres"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_NAME="myapp_production"

# Full backup
pg_dump -Fc $DB_NAME > "$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.dump"

# Delete backups older than 30 days
find $BACKUP_DIR -name "*.dump" -mtime +30 -delete
```

### 25.3.2 Automated Cron Job

```bash
# /etc/cron.d/db-backups
0 3 * * * root /usr/local/bin/backup-postgres.sh
```

### 25.3.3 Point-in-Time Recovery (PITR)

For true disaster recovery, enable WAL archiving:

```conf
# postgresql.conf
wal_level = replica
archive_mode = on
archive_command = 'cp %p /var/backups/postgres/wal/%f'
```

Recovery to any point in time:

```bash
# Restore from base backup
pg_restore -d myapp latest_backup.dump

# Then replay WAL files to the desired timestamp
# (configure recovery.conf with restore_command and recovery_target_time)
```

### 25.3.4 Managed Database Backups

| Provider | Backup Features |
|----------|-----------------|
| **AWS RDS** | Automated snapshots (retention: 1-35 days), PITR |
| **Railway** | Daily automatic backups, 7-day retention |
| **Render** | Daily backups, 7-day retention on paid plans |
| **DigitalOcean Managed DB** | Daily backups, PITR |

### 25.3.5 Test Your Backups

A backup you've never restored is a backup you don't have. **Quarterly, restore your backup to a staging environment and verify the data is coherent.**

## 25.4 Disaster Recovery Plan

A disaster recovery plan answers: **what do we do if everything breaks?**

### Template

```
# Disaster Recovery Plan — MyApp

## Contact Information
- On-call engineer: [Name, Phone]
- Secondary contact: [Name, Phone]
- Database admin: [Name, Phone]

## Critical Systems
1. PostgreSQL Database — AWS RDS, us-east-1
2. API Server — AWS EC2, us-east-1a
3. Frontend — Vercel (global CDN)

## Recovery Scenarios

### Scenario A: Database corruption
1. Stop the application server
2. Restore latest backup to a new RDS instance
3. Update DATABASE_URL environment variable
4. Start application server
5. Verify data integrity
6. Update DNS if using a new endpoint
RTO: 30 minutes | RPO: 24 hours

### Scenario B: Entire region goes down
1. Launch infrastructure in us-west-2 using CloudFormation template
2. Restore cross-region backup
3. Update DNS to point to new region
4. Verify all services operational
RTO: 2 hours | RPO: 1 hour

### Scenario C: Accidental data deletion
1. Identify the deleted rows and timestamp
2. Perform PITR to a timestamp just before deletion
3. Export the affected rows
4. Insert them back into the production database
RTO: 1 hour | RPO: 5 minutes (with PITR)

## Recovery Testing
- Next test date: [Quarterly date]
- Last test result: [PASS/FAIL]
```

**RTO** = Recovery Time Objective (how long to recover)
**RPO** = Recovery Point Objective (how much data you can lose)

## 25.5 Deployment Strategy

### 25.5.1 Blue-Green Deployment

Maintain two identical environments (blue = current, green = new):

```
Step 1: Deploy to green (new version)
Step 2: Run smoke tests against green
Step 3: Switch load balancer to green
Step 4: Keep blue running for rollback
Step 5: If issues → switch back to blue
```

```yaml
# Conceptual blue-green swap (AWS ALB)
# Switch 100% of traffic to the green target group
aws elbv2 modify-listener \
  --listener-arn arn:aws:elasticloadbalancing:... \
  --default-actions TargetGroupArn=arn:aws:...green
```

**Rollback:** Switch the load balancer back to blue. Instant and zero-downtime.

### 25.5.2 Canary Deployment

Gradually shift traffic to the new version:

```
1. Deploy new version to 5% of servers
2. Monitor error rate and latency for 10 minutes
3. If healthy → increase to 25%
4. If healthy → increase to 50%
5. If healthy → increase to 100%
6. If any alarm → roll back immediately
```

## 25.6 Domain & DNS Configuration

### 25.6.1 Setting Up a Domain

1. Purchase a domain from a registrar (Namecheap, Cloudflare, Google Domains)
2. Point nameservers to your DNS provider (Cloudflare recommended)
3. Add DNS records:

| Type | Name | Value |
|------|------|-------|
| A | @ | 123.123.123.123 (server IP) |
| CNAME | www | myapp.com |
| CNAME | api | myapp.com |
| MX | @ | mail.your-email-provider.com |

### 25.6.2 Cloudflare (Recommended)

Cloudflare sits in front of your server and provides:

- **Free SSL** — Automatic HTTPS everywhere
- **DDoS protection** — Absorbs attacks before they reach your server
- **Caching** — Static assets served from edge (faster, less load)
- **CDN** — Global network of 300+ data centers

```bash
# After adding your domain to Cloudflare:
# 1. Update nameservers at your registrar to Cloudflare's
# 2. Set proxy status (orange cloud) = proxied through Cloudflare
# 3. Configure SSL/TLS mode to "Full (strict)"
```

## 25.7 Email Configuration

### 25.7.1 Transactional Email

For password resets, welcome emails, notifications:

| Provider | Free Tier | Notes |
|----------|-----------|-------|
| **SendGrid** | 100 emails/day | Twilio, great deliverability |
| **Resend** | 3,000 emails/month | Modern, developer-friendly |
| **Amazon SES** | 62,000 emails/month | Cheap if you're on AWS |
| **Mailgun** | 5,000 emails/month | Good for developers |

```javascript
// Example: Send email with Resend
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: 'MyApp <noreply@myapp.com>',
  to: 'user@example.com',
  subject: 'Welcome to MyApp!',
  html: '<p>Thanks for signing up!</p>',
});
```

### 25.7.2 SPF, DKIM, DMARC

These DNS records tell email providers that your emails are legitimate:

```txt
# SPF — Who can send email for your domain
TXT  @  "v=spf1 include:spf.sendgrid.net ~all"

# DKIM — Cryptographic signature
TXT  s1._domainkey  "k=rsa; p=MIGfMA0GCSqGSIb3..."

# DMARC — What to do with fake emails
TXT  _dmarc  "v=DMARC1; p=quarantine; rua=mailto:dmarc@myapp.com"
```

## 25.8 Pre-Launch Checklist

Run through this before going live:

### Security
- [ ] HTTPS enabled (Let's Encrypt or managed)
- [ ] All HTTP traffic redirects to HTTPS
- [ ] HSTS header set
- [ ] CORS configured (only allow your frontend origin)
- [ ] Rate limiting enabled on API routes
- [ ] No secrets in source code (use env vars)
- [ ] Dependency audit: `npm audit`

### Database
- [ ] Automated daily backups configured
- [ ] Backup restoration tested
- [ ] Connection pooling configured (pgBouncer or similar)
- [ ] Read replicas for analytics queries (if needed)
- [ ] Query performance checked (no sequential scans on large tables)

### Infrastructure
- [ ] Health check endpoint responds correctly
- [ ] Auto-scaling configured (if applicable)
- [ ] Graceful shutdown on SIGTERM
- [ ] Logging centralized (Loki or ELK)
- [ ] Error tracking with Sentry integrated

### Monitoring
- [ ] Grafana dashboard created with key metrics
- [ ] Alerts configured (error rate, latency, disk space)
- [ ] On-call rotation established
- [ ] Runbook written for common incidents

### Domain & Email
- [ ] Custom domain configured
- [ ] SSL certificate valid
- [ ] Transactional email provider set up
- [ ] SPF/DKIM/DMARC configured
- [ ] Email deliverability tested (send to multiple providers)

### Legal & Compliance
- [ ] Privacy policy published
- [ ] Terms of service published
- [ ] Cookie consent implemented (GDPR)
- [ ] Data retention policy documented

## 25.9 Rollback Procedure

Before you go live, **test your rollback**. It should be a single command:

```bash
# Option 1: Revert the merge commit (Git-based rollback)
git revert HEAD --no-edit
git push origin main

# Option 2: Switch Docker image tag
docker compose -f docker-compose.prod.yml up -d api:v1.2.3

# Option 3: Blue-green switch back
# Switch ALB target group back to blue
```

Time your rollback. If it takes more than 5 minutes, simplify it.

---

## Key Takeaways

- HTTPS is non-negotiable — use Let's Encrypt for free automated certificates.
- Test your backups quarterly — an untested restore is not a backup.
- Write a disaster recovery plan with concrete RTO and RPO targets.
- Blue-green deployments enable instant, zero-downtime rollbacks.
- Set up SPF, DKIM, and DMARC so your transactional emails don't land in spam.
- Before launch, run through the full checklist — don't skip anything.
- Test your rollback procedure before you need it, and time it.

## Common Pitfalls

- ❌ Going live without HTTPS — browsers will mark your site as "Not Secure."
- ❌ Never testing backups — they probably don't work.
- ❌ No rollback plan — a bad deploy means hours of downtime.
- ❌ Forgetting to set up monitoring — you won't know users are getting errors.
- ❌ Not configuring SPF/DKIM — your welcome emails go to spam folders.
- ❌ Skipping DNS propagation time — DNS changes can take 24-48 hours to propagate.
- ❌ No rate limiting — one user can DoS your API by accident or on purpose.
