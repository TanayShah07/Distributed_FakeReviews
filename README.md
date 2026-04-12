# Distributed Fake Review Detection System

## Overview
This project implements a distributed system for detecting fake reviews using multiple regional servers and a central aggregation server.

Each regional server processes reviews independently using a probability-based approach. The central server collects and aggregates all flagged (fake) reviews.

---

## Architecture

Client → Regional Servers → Central Server → Client

### Servers
- Central Server (Port 5000)
- Asia Server (Port 5001)
- Europe Server (Port 5002)
- America Server (Port 5003)

---

## Working

1. User enters reviews and selects a region.
2. Reviews are sent to the corresponding regional server.
3. Each regional server:
   - Classifies reviews as GOOD or BAD.
   - Calculates:
     - P(good) = number of good reviews / total reviews
     - P(bad) = number of bad reviews / total reviews
   - Applies decision logic:
     - Majority class = REAL
     - Minority class = FAKE (flagged)
4. Flagged reviews are sent to the central server.
5. The central server aggregates all flagged reviews along with their regions.
6. Final results are displayed to the user.

---

## Decision Logic

- If P(bad) > P(good):
  - Bad reviews are treated as REAL
  - Good reviews are flagged as FAKE

- If P(good) ≥ P(bad):
  - Good reviews are treated as REAL
  - Bad reviews are flagged as FAKE

---

## Features

- Distributed system simulation
- Region-wise independent processing
- Probability-based classification
- Central aggregation of results
- Region-tagged fake reviews
- Fault-tolerant server communication

---

## Tech Stack

- Frontend: React.js  
- Backend: Node.js, Express.js  
- Communication: REST APIs  

---

## Project Structure
```
root/
│
├── server/
│ ├── centralServer.js
│ ├── asiaServer.js
│ ├── europeServer.js
│ ├── americaServer.js
│
├── client/
│ ├── src/
│ ├── App.js
│
├── README.md
├── .gitignore
```

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/TanayShah07/Distributed_FakeReviews.git
cd Distributed_FakeReviews

### 2. Install dependencies
cd server
npm install

cd ../client
npm install

```

### 2. Running the Project
```

### Step 1: Start all servers (in separate terminals)
node centralServer.js
node asiaServer.js
node europeServer.js
node americaServer.js

### Step 2: Start frontend
cd client
npm start

```

### 3. Future Enhancements
    - Replace rule-based classification with machine learning (Naive Bayes)
    - Use WebSockets for real-time communication
    - Add data visualization dashboard
    - Deploy using cloud-based microservices

### Authors
    Tanay Shah
        https://github.com/TanayShah07
    Neerav Reddy
        https://github.com/neeravreddy100
    Sukhada Gulhane
        https://github.com/sukhada35
    Sonia Mascarenhas
        https://github.com/soniamascarenhas200-boop

### License
This project is for academic and educational purposes only.
