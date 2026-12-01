# Stylish Case BD — Production Uptime Monitoring Guide

## UptimeRobot Setup Instructions

1. Create a free account on [UptimeRobot.com](https://uptimerobot.com)
2. Add a new monitor:
   - **Monitor Type**: HTTP(s)
   - **Friendly Name**: Stylish Case BD Production Health
   - **URL / IP**: `https://your-domain.com/api/v1/health`
   - **Monitoring Interval**: Every 5 minutes
3. Alert Contacts: Add Email / SMS / Webhook notification.

## Health Check Endpoint Specification

- **URL**: `/api/v1/health`
- **Method**: GET
- **Expected Success Status**: 200 OK
- **Response Format**:
  ```json
  {
    "database": "ok",
    "cache": "ok",
    "storage": "ok",
    "timestamp": "2026-08-27T15:55:00.000Z",
    "environment": "production"
  }
  ```
- **Error Behavior**: If database connection or storage fails, the endpoint returns **503 Service Unavailable**, triggering immediate UptimeRobot alerts.
