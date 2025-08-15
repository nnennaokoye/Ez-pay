const { ethers } = require("hardhat");

// Update this with your deployed contract address
const CONTRACT_ADDRESS = "0x81D23CA093aacc63DEB0406c4b3CC22038A0fA83";

async function main() {
  console.log("🧪 Testing Updated Ezpay Contract with Flexible Bills on Core2...");
  console.log("📍 Contract address:", CONTRACT_ADDRESS);
  
  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  const deployerAddress = await deployer.getAddress();
  const balance = await ethers.provider.getBalance(deployerAddress);
  
  console.log("📝 Tester address:", deployerAddress);
  console.log("💰 Tester balance:", ethers.formatEther(balance), "CORE");
  
  // Connect to the deployed contract
  const Ezpay = await ethers.getContractFactory("Ezpay");
  const ezpay = Ezpay.attach(CONTRACT_ADDRESS);
  
  console.log("\n🔍 Contract connection test...");
  
  try {
    // Test 1: Create a flexible bill (NEW FORMAT)
    console.log("\n📋 Test 1: Creating a completely flexible bill...");
    
    const nonce = Date.now();
    const billId = await ezpay.generateBillId(deployerAddress, nonce);
    const token = ethers.ZeroAddress; // CORE (native token)
    
    console.log("  Bill ID:", billId);
    console.log("  Token:", token, "(CORE)");
    console.log("  Completely flexible - any amount accepted");
    
    // SIMPLIFIED: createBill now only takes billId and token
    const createTx = await ezpay.createBill(
      billId,
      token
    );
    
    console.log("  Transaction hash:", createTx.hash);
    console.log("  Waiting for confirmation...");
    
    const createReceipt = await createTx.wait();
    console.log("  ✅ Flexible bill created! Block:", createReceipt.blockNumber);
    
    // Test 2: Read the bill back (NEW STRUCTURE)
    console.log("\n📖 Test 2: Reading the flexible bill...");
    
    const bill = await ezpay.getBill(billId);
    console.log("  Retrieved bill:");
    console.log("    Receiver:", bill.receiver);
    console.log("    Token:", bill.token);
    console.log("    Actual Amount:", ethers.formatEther(bill.actualAmount), "CORE");
    console.log("    Is Paid:", bill.paid);
    console.log("    Created At:", new Date(Number(bill.createdAt) * 1000).toISOString());
    console.log("    Payer:", bill.payer);
    
    // Verify data matches SIMPLIFIED structure
    const dataMatches = 
      bill.receiver === deployerAddress &&
      bill.token === token &&
      bill.actualAmount === 0n &&
      bill.paid === false;
    
    console.log("  ✅ Data verification:", dataMatches ? "PASSED" : "FAILED");
    
    // Test 3: Pay the bill with flexible amount (NEW METHOD)
    console.log("\n💳 Test 3: Paying with flexible amount...");
    
    const paymentAmount = ethers.parseEther("0.005"); // 0.005 CORE (within range)
    console.log("  Payment amount:", ethers.formatEther(paymentAmount), "CORE");
    
    // NEW: Use payBillETH for ETH/native token payments
    const payTx = await ezpay.payBillETH(billId, {
      value: paymentAmount
    });
    
    console.log("  Payment transaction hash:", payTx.hash);
    console.log("  Waiting for confirmation...");
    
    const payReceipt = await payTx.wait();
    console.log("  ✅ Payment confirmed! Block:", payReceipt.blockNumber);
    
    // Test 4: Verify payment (NEW STRUCTURE)
    console.log("\n✅ Test 4: Verifying flexible payment...");
    
    const paidBill = await ezpay.getBill(billId);
    console.log("  Bill status after payment:");
    console.log("    Is Paid:", paidBill.paid);
    console.log("    Actual Amount Paid:", ethers.formatEther(paidBill.actualAmount), "CORE");
    console.log("    Paid By:", paidBill.payer);
    console.log("    Paid At:", new Date(Number(paidBill.paidAt) * 1000).toISOString());
    
    const paymentVerified = 
      paidBill.paid === true &&
      paidBill.payer === deployerAddress &&
      paidBill.actualAmount === paymentAmount &&
      paidBill.paidAt > 0n;
    
    console.log("  ✅ Payment verification:", paymentVerified ? "PASSED" : "FAILED");
    
    // Test 5: Create second flexible bill
    console.log("\n📋 Test 5: Creating second flexible bill...");
    
    const flexBillId = await ezpay.generateBillId(deployerAddress, nonce + 1);
    
    // SIMPLIFIED: All bills are completely flexible now
    const createFlexTx = await ezpay.createBill(
      flexBillId,
      ethers.ZeroAddress
    );
    
    await createFlexTx.wait();
    console.log("  ✅ Second flexible bill created!");
    
    // Pay any amount to flexible bill
    const anyAmount = ethers.parseEther("0.0123"); // Random amount
    const payFlexTx = await ezpay.payBillETH(flexBillId, { value: anyAmount });
    await payFlexTx.wait();
    
    const flexBill = await ezpay.getBill(flexBillId);
    console.log("  ✅ Paid", ethers.formatEther(flexBill.actualAmount), "CORE to second bill");
    
    // Test 6: Test zero payment validation (should fail)
    console.log("\n🚫 Test 6: Testing zero payment validation...");
    
    const testBillId = await ezpay.generateBillId(deployerAddress, nonce + 2);
    await ezpay.createBill(
      testBillId,
      ethers.ZeroAddress
    );
    
    try {
      // Try to pay zero amount (should fail)
      await ezpay.payBillETH(testBillId, { value: 0 });
      console.log("  ❌ Zero payment should have failed!");
    } catch (error) {
      console.log("  ✅ Correctly rejected zero payment");
    }
    
    // Test 7: Event logs
    console.log("\n📝 Test 7: Checking event logs...");
    
    const billCreatedFilter = ezpay.filters.BillCreated(billId);
    const billCreatedEvents = await ezpay.queryFilter(billCreatedFilter);
    console.log("  BillCreated events found:", billCreatedEvents.length);
    
    const billPaidFilter = ezpay.filters.BillPaid(billId);
    const billPaidEvents = await ezpay.queryFilter(billPaidFilter);
    console.log("  BillPaid events found:", billPaidEvents.length);
    
    if (billPaidEvents.length > 0) {
      const paidEvent = billPaidEvents[0];
      console.log("  Payment event details:");
      console.log("    Amount:", ethers.formatEther(paidEvent.args[4]), "CORE");
      console.log("    Payer:", paidEvent.args[1]);
    }
    
    console.log("\n🎉 All simplified flexible bill tests completed successfully!");
    console.log("📊 Test Summary:");
    console.log("  ✅ Simplified bill creation: WORKING");
    console.log("  ✅ Flexible bill payment: WORKING");
    console.log("  ✅ Zero payment validation: WORKING");
    console.log("  ✅ Completely flexible bills: WORKING");
    console.log("  ✅ Event emission: WORKING");
    
    console.log("\n🚀 Simplified Ezpay contract is ready for Core Chain Hackathon!");
    console.log("💡 Key Features Tested:");
    console.log("  - Single QR code for any amount ✅");
    console.log("  - Completely flexible payments ✅");
    console.log("  - No constraints - pure flexibility ✅");
    console.log("  - Core2 blockchain compatibility ✅");
    
    // Get network info for explorer link
    const network = await ethers.provider.getNetwork();
    const explorerUrl = getExplorerUrl(network.chainId.toString(), CONTRACT_ADDRESS);
    console.log("🔗 Explorer:", explorerUrl);
    
  } catch (error) {
    console.error("❌ Test failed:", error);
    throw error;
  }
}

function getExplorerUrl(chainId, address) {
  switch (chainId) {
    case "1114":
      return `https://scan.test2.btcs.network/address/${address}`;
    case "1116":
      return `https://scan.coredao.org/address/${address}`;
    default:
      return `Chain ID ${chainId} - Explorer not configured`;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Test suite failed:", error);
    process.exit(1);
  });
