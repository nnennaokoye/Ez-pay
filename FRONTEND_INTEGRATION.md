# Ezpay Frontend Integration Guide

## Contract Details
- **Contract Address:** `0x25A4EA1BF539b42f4Af1AC7Af8d23B601573ef20`
- **Network:** Core2 Testnet
- **Chain ID:** `1114`
- **RPC URL:** `https://rpc.test2.btcs.network`
- **Explorer:** https://scan.test2.btcs.network/address/0x25A4EA1BF539b42f4Af1AC7Af8d23B601573ef20

## Key Features
- **Completely Flexible Bills:** No min/max constraints
- **Single QR Code:** One bill supports any payment amount
- **Native CORE Support:** Direct payments without tokens
- **ERC20 Token Support:** Supports any ERC20 token

## Contract ABI (Simplified)

```json
[
  {
    "type": "function",
    "name": "createBill",
    "inputs": [
      {"name": "billId", "type": "bytes32"},
      {"name": "token", "type": "address"}
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "payBillETH",
    "inputs": [
      {"name": "billId", "type": "bytes32"}
    ],
    "outputs": [],
    "stateMutability": "payable"
  },
  {
    "type": "function",
    "name": "payBill",
    "inputs": [
      {"name": "billId", "type": "bytes32"},
      {"name": "amount", "type": "uint256"}
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "getBill",
    "inputs": [
      {"name": "billId", "type": "bytes32"}
    ],
    "outputs": [
      {
        "type": "tuple",
        "components": [
          {"name": "receiver", "type": "address"},
          {"name": "token", "type": "address"},
          {"name": "amount", "type": "uint256"},
          {"name": "paid", "type": "bool"},
          {"name": "createdAt", "type": "uint256"},
          {"name": "paidAt", "type": "uint256"},
          {"name": "payer", "type": "address"}
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "event",
    "name": "BillCreated",
    "inputs": [
      {"name": "billId", "type": "bytes32", "indexed": true},
      {"name": "receiver", "type": "address", "indexed": true},
      {"name": "token", "type": "address", "indexed": true},
      {"name": "timestamp", "type": "uint256"}
    ]
  },
  {
    "type": "event",
    "name": "BillPaid",
    "inputs": [
      {"name": "billId", "type": "bytes32", "indexed": true},
      {"name": "payer", "type": "address", "indexed": true},
      {"name": "amount", "type": "uint256"},
      {"name": "timestamp", "type": "uint256"}
    ]
  }
]
```

## Usage Examples

### 1. Create a Flexible Bill (Merchant)
```javascript
// For CORE payments (native token)
const billId = ethers.keccak256(ethers.toUtf8Bytes("unique-bill-id"));
await contract.createBill(billId, ethers.ZeroAddress);

// For ERC20 token payments
await contract.createBill(billId, tokenAddress);
```

### 2. Pay a Bill (Customer)
```javascript
// Pay with CORE (any amount)
const paymentAmount = ethers.parseEther("0.05"); // 0.05 CORE
await contract.payBillETH(billId, { value: paymentAmount });

// Pay with ERC20 token (requires approval first)
await tokenContract.approve(contractAddress, amount);
await contract.payBill(billId, amount);
```

### 3. Check Bill Status
```javascript
const bill = await contract.getBill(billId);
console.log({
  receiver: bill.receiver,
  token: bill.token,
  amount: ethers.formatEther(bill.amount),
  paid: bill.paid,
  payer: bill.payer
});
```

### 4. Listen to Events
```javascript
// Listen for bill creation
contract.on("BillCreated", (billId, receiver, token, timestamp) => {
  console.log("New bill created:", { billId, receiver, token });
});

// Listen for payments
contract.on("BillPaid", (billId, payer, amount, timestamp) => {
  console.log("Bill paid:", { billId, payer, amount: ethers.formatEther(amount) });
});
```

## Web3 Setup

### MetaMask Configuration
```javascript
// Add Core2 Testnet to MetaMask
await window.ethereum.request({
  method: 'wallet_addEthereumChain',
  params: [{
    chainId: '0x45A', // 1114 in hex
    chainName: 'Core2 Testnet',
    nativeCurrency: {
      name: 'CORE',
      symbol: 'CORE',
      decimals: 18
    },
    rpcUrls: ['https://rpc.test2.btcs.network'],
    blockExplorerUrls: ['https://scan.test2.btcs.network']
  }]
});
```

### Contract Initialization
```javascript
import { ethers } from 'ethers';

const contractAddress = '0x25A4EA1BF539b42f4Af1AC7Af8d23B601573ef20';
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();
const contract = new ethers.Contract(contractAddress, ABI, signer);
```

## QR Code Integration

### Generate QR Code Data
```javascript
const qrData = {
  contractAddress: '0x25A4EA1BF539b42f4Af1AC7Af8d23B601573ef20',
  billId: billId,
  network: 'core2-testnet',
  chainId: 1114
};

// Convert to QR code string
const qrString = JSON.stringify(qrData);
```

### Customer Scans QR Code
```javascript
// Parse QR code data
const billData = JSON.parse(qrString);

// Customer can pay any amount they want
const userAmount = prompt("Enter amount to pay (CORE):");
const amount = ethers.parseEther(userAmount);

// Make payment
await contract.payBillETH(billData.billId, { value: amount });
```

## Testing

The contract has been successfully tested with:
- ✅ Flexible bill creation
- ✅ Variable amount payments (0.0001 to 0.1 CORE)
- ✅ Multiple customers per bill
- ✅ Event emission
- ✅ Bill status tracking

## Mainnet Deployment

For production, update the network configuration:
- **Chain ID:** `1116`
- **RPC URL:** `https://rpc.coredao.org/`
- **Explorer:** `https://scan.coredao.org/`

Deploy using:
```bash
npx hardhat run scripts/migrate-to-core2.js --network coreMainnet
```
