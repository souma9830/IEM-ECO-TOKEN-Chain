# 🌿 GreenCoin — Smart Waste Management System

> A full-stack, blockchain-integrated smart waste management platform for college campuses. Students earn real crypto tokens (**GreenCoin**) for depositing waste — verified by AI and recorded permanently on the blockchain.

---

## 🌟 What Is This Project?

GreenCoin gamifies waste management. Instead of students ignoring dustbins, they are **rewarded** for using them properly. Here's the big picture:

1. A student **taps their RFID card** at a smart dustbin
2. They **drop their waste** — the sensor weighs it automatically
3. They **take a photo** of the waste item on the app
4. **Google's Gemini AI** verifies the item and checks for cheating
5. The student earns **GreenCoin (GC)** tokens minted on the Polygon blockchain
6. They can **spend GC tokens** at the campus marketplace

---

## 🗺️ System Architecture

```mermaid
graph TB
    subgraph IoT ["🤖 IoT Layer (Arduino)"]
        RFID[RFID Reader]
        SCALE[Load Cell Scale]
        ARD[Arduino Uno]
        RFID --> ARD
        SCALE --> ARD
    end

    subgraph BRIDGE ["🔌 Serial Bridge (serial.js)"]
        SER[Node.js Serial Listener]
    end

    subgraph BACKEND ["⚙️ Backend (Node.js + Express)"]
        API[REST API Server]
        GEMINI[Gemini AI Service]
        BLOCKCHAIN_UTIL[Blockchain Utils - ethers.js]
        DB[(MongoDB Database)]
        API --> GEMINI
        API --> BLOCKCHAIN_UTIL
        API --> DB
    end

    subgraph BLOCKCHAIN ["⛓️ Blockchain (Polygon Amoy)"]
        SC[GreenCoin Smart Contract]
    end

    subgraph FRONTEND ["💻 Frontend (React + Vite)"]
        STUDENT[Student Dashboard]
        ADMIN[Admin Dashboard]
        METAMASK[MetaMask Wallet]
    end

    ARD -->|USB Serial| SER
    SER -->|HTTP POST| API
    STUDENT -->|HTTP| API
    ADMIN -->|HTTP| API
    BLOCKCHAIN_UTIL -->|mint / transfer| SC
    STUDENT --- METAMASK
```

---

## 📦 Components

| Folder | Tech | Description |
|--------|------|-------------|
| [`green-coin-backend/`](./green-coin-backend/README.md) | Node.js, Express, MongoDB | REST API, AI verification, blockchain rewards |
| [`green-coin-frontend/`](./green-coin-frontend/README.md) | React 19, Vite, TanStack Query | Web dashboard for students and admins |
| [`blockchain/`](./blockchain/README.md) | Solidity, Hardhat, OpenZeppelin | ERC20 smart contract, deployment scripts |
| [`iot/`](./iot/README.md) | Arduino C++, MFRC522, HX711 | Physical sensor: RFID + weight measurement |

---

## 🔄 Complete User Journey

```mermaid
sequenceDiagram
    actor Student
    participant Arduino as 🤖 Arduino Sensor
    participant Serial as 🔌 serial.js
    participant Backend as ⚙️ Backend
    participant Gemini as 🧠 Gemini AI
    participant DB as 🗄️ MongoDB
    participant Chain as ⛓️ Blockchain
    participant App as 💻 Student App

    Student->>Arduino: 1. Tap RFID card
    Arduino->>Arduino: 2. Wait 10 sec for waste drop
    Student->>Arduino: 3. Drop waste in bin
    Arduino->>Arduino: 4. Weigh waste (load cell)
    Arduino->>Serial: 5. Send "UID,Weight" via USB
    Serial->>Backend: 6. POST /api/iot/deposit
    Backend->>DB: 7. Save pending deposit session (120s TTL)
    Backend-->>Student: 8. "Take a photo within 2 minutes"

    Student->>App: 9. Open app, take photo of waste
    App->>Backend: 10. POST /api/iot/complete (UID + image)
    Backend->>Gemini: 11. "What is this? How heavy should it be?"
    Gemini-->>Backend: 12. { object: "bottle", min: 20g, max: 80g, type: "dry" }
    Backend->>Backend: 13. Cheat check: measured vs AI estimate
    Backend->>Backend: 14. Wrong bin check: wet vs dry
    Backend->>DB: 15. Save waste log + reward record
    Backend->>Chain: 16. Mint GreenCoin tokens to student wallet
    Chain-->>Backend: 17. Transaction confirmed ✅
    Backend-->>App: 18. "Rewarded! 40 GC earned"
    App-->>Student: 19. See updated points + GC in MetaMask
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB Atlas account
- Google Gemini API key
- Alchemy account (for Polygon RPC)
- MetaMask browser extension
- Arduino IDE (for IoT)
- Arduino Uno + MFRC522 + HX711 hardware

### 1. Clone and Set Up Blockchain

```bash
cd blockchain
npm install
# Configure .env with RPC_URL and PRIVATE_KEY
npx hardhat compile
npx hardhat run scripts/deploy.js --network amoy
# → Copy the printed contract address!
```

### 2. Set Up Backend

```bash
cd green-coin-backend
npm install
# Configure .env (see backend README for all variables)
# Add CONTRACT_ADDRESS from step 1
npm run dev          # Start API server on :3000
npm run iot          # In a separate terminal: start IoT bridge
```

### 3. Set Up Frontend

```bash
cd green-coin-frontend
npm install
npm run dev          # Start on http://localhost:5173
```

### 4. Flash the Arduino

1. Open `iot/waste_deposit_sensor.ino` in Arduino IDE
2. Install libraries: MFRC522, HX711
3. Wire components (see IoT README)
4. Upload and test with Serial Monitor

---

## 🧠 Key Technologies Explained

### Why Blockchain?
Traditional reward points can be changed or deleted by the company at any time. GreenCoin tokens on the blockchain **cannot be altered by anyone** — not even us. Students truly own their rewards.

### Why Gemini AI?
Without AI verification, students could cheat by putting rocks or water inside a plastic bottle to make it heavier. Gemini looks at the waste photo and estimates how heavy the item _should_ be — if the measured weight is too high, the deposit is rejected.

### Why RFID?
RFID cards are fast (tap and go), cheap, and already used in college ID systems. Each card has a unique ID that maps to a student's account in our database.

### Why Polygon?
- **Cheap transactions** — Gas fees are fractions of a cent (vs. $5–50 on Ethereum mainnet)
- **Fast confirmation** — 2–5 seconds per transaction
- **EVM compatible** — Same Solidity code works on Ethereum if needed

---

## 👥 User Roles

| Role | How to Get It | What They Can Do |
|------|--------------|-----------------|
| **Student (User)** | Register on the app under a Panchayat | Deposit waste, earn GC, spend at marketplace |
| **Panchayat Admin** | Registers Panchayat, approved by Central | Manage local users, dustbins, products, view Panchayat analytics |
| **Central Admin** | Top-level authority (e.g. Government) | Oversee all Panchayats, approve/reject Panchayat registrations, view global stats |

---

## 📊 Reward System

| Waste Deposited | Points Earned | GreenCoin Minted |
|----------------|:---:|:---:|
| 1g – 9g | 2 pts | 2 GC |
| 10g – 19g | 10 pts | 10 GC |
| 20g – 49g | 20 pts | 20 GC |
| 50g – 99g | 40 pts | 40 GC |
| 100g – 199g | 80 pts | 80 GC |
| 200g – 300g | 120 pts | 120 GC |

**Daily limit:** 200 points per student  
**Wrong bin penalty:** Half points (wet waste in dry bin, or vice versa)  
**Cheat attempt:** 0 points + security notification to admin

---

## 📁 Repository Structure

```
ERC20/
├── green-coin-backend/      ← Node.js REST API
│   ├── README.md            ← Backend documentation
│   ├── server.js
│   ├── serial.js            ← IoT serial bridge
│   └── src/
│       ├── controller/
│       ├── models/
│       ├── routes/
│       ├── services/        ← Gemini AI
│       └── utils/           ← Blockchain, rewards
│
├── green-coin-frontend/     ← React web app
│   ├── README.md            ← Frontend documentation
│   └── src/
│       └── features/
│           ├── Admin/
│           ├── Auth/
│           └── User/
│
├── blockchain/              ← Solidity smart contract
│   ├── README.md            ← Blockchain documentation
│   ├── contracts/
│   │   └── GreenCoin.sol
│   └── scripts/
│       └── deploy.js
│
└── iot/                     ← Arduino sensor code
    ├── README.md            ← IoT documentation
    └── waste_deposit_sensor.ino
```

---

## 📄 Component READMEs

Each component has its own detailed README:

- 📖 [Backend README](./green-coin-backend/README.md) — API endpoints, database models, reward logic, environment setup
- 📖 [Frontend README](./green-coin-frontend/README.md) — Pages, routing, data fetching, how to run
- 📖 [Blockchain README](./blockchain/README.md) — Smart contract explanation, deployment guide, Polygon setup
- 📖 [IoT README](./iot/README.md) — Hardware wiring, Arduino states, calibration, serial protocol
