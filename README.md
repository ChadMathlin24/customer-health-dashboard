# Customer Health Dashboard

A frontend web application that simulates a Customer Success Manager's account health monitoring tool. Built to demonstrate CS domain knowledge combined with frontend development skills.

## Overview

Customer Success teams need a fast, visual way to monitor account health across their book of business. This dashboard surfaces the metrics that matter most — usage trends, open tickets, NPS scores, and renewal timelines — in a way that makes it easy to spot risk and prioritize outreach.

## Features

- Account health cards with color-coded status indicators (Healthy, Neutral, At-Risk, Churning)
- Key metrics per account: usage score, last login, open tickets, NPS, ARR, and renewal date
- Renewal urgency highlighting — accounts renewing within 45 days are flagged automatically
- Search accounts by name or plan type
- Filter by health status
- Sort by usage score, open tickets, or renewal date
- Click any account to open a detailed side panel with contacts and CSM notes
- Animated card entrance and panel transitions

## Tech Stack

- HTML, CSS, JavaScript (vanilla, no frameworks)
- ES Modules for clean file separation
- Google Fonts (Syne + DM Mono)
- No build tools, no dependencies, no backend

## Running Locally

```bash
npx serve .
```

Then open [http://localhost:3000](http://localhost:3000).

> Note: Because this project uses ES Modules, you need to serve it over HTTP rather than opening the HTML file directly.

## Project Structure
