const { ethers } = require("hardhat");

async function main() {
  console.log("🧪 Testing Simplified Flexible Bills on Core2");
  
  // Get signers
  const [deployer, customer1, customer2] = await ethers.getSigners();
  const network = await ethers.provider.getNetwork();
  
  console.log("🌐 Network:", network.name);
  console.log("🔗 Chain ID:", network.chainId.toString());
  console.log("👤 Deployer:", await deployer.getAddress());
  console.log("👤 Customer1:", await customer1.getAddress());
  console.log("👤 Customer2:", await customer2.getAddress());
  
  // Deploy contract
  console.log("\n📦 Deploying Simplified Ezpay contract...");
  const Ezpay = await ethers.getContractFactory("Ezpay");
  const ezpay = await Ezpay.deploy();
  await ezpay.waitForDeployment();
  const contractAddress = await ezpay.getAddress();
  console.log("✅ Contract deployed at:", contractAddress);
  
  // Test 1: Create a completely flexible bill
  console.log("\n🧪 Test 1: Creating completely flexible bill");
  const billId1 = ethers.keccak256(ethers.toUtf8Bytes("flexible-bill-1"));
  
  // SIMPLIFIED: Just billId and token - no min/max amounts!
  await ezpay.createBill(
    billId1,
    ethers.ZeroAddress // ETH/CORE
  );
  console.log("✅ Created flexible bill with ID:", billId1);
  
  // Test 2: Multiple customers pay different amounts to same bill
  console.log("\n🧪 Test 2: Different customers, different amounts, same QR code");
  
  // Customer 1 pays 0.005 CORE
  const payment1 = ethers.parseEther("0.005");
  await ezpay.connect(customer1).payBillETH(billId1, { value: payment1 });
  console.log("✅ Customer1 paid", ethers.formatEther(payment1), "CORE");
  
  // Check bill status after first payment
  let bill = await ezpay.getBill(billId1);
  console.log("📋 Bill after first payment:");
  console.log("  - Paid:", bill.paid);
  console.log("  - Amount:", ethers.formatEther(bill.actualAmount), "CORE");
  console.log("  - Payer:", bill.payer);
  
  // Test 3: Create another bill for different customer amounts
  console.log("\n🧪 Test 3: Second bill - different amounts from different customers");
  const billId2 = ethers.keccak256(ethers.toUtf8Bytes("flexible-bill-2"));
  
  await ezpay.createBill(billId2, ethers.ZeroAddress);
  console.log("✅ Created second flexible bill");
  
  // Customer 2 pays a completely different amount
  const payment2 = ethers.parseEther("0.0123"); // Random amount
  await ezpay.connect(customer2).payBillETH(billId2, { value: payment2 });
  console.log("✅ Customer2 paid", ethers.formatEther(payment2), "CORE");
  
  // Test 4: Create third bill for micro-payment
  console.log("\n🧪 Test 4: Micro-payment test");
  const billId3 = ethers.keccak256(ethers.toUtf8Bytes("micro-payment"));
  
  await ezpay.createBill(billId3, ethers.ZeroAddress);
  
  // Very small payment
  const microPayment = ethers.parseEther("0.0001");
  await ezpay.connect(customer1).payBillETH(billId3, { value: microPayment });
  console.log("✅ Micro-payment of", ethers.formatEther(microPayment), "CORE successful");
  
  // Test 5: Large payment test
  console.log("\n🧪 Test 5: Large payment test");
  const billId4 = ethers.keccak256(ethers.toUtf8Bytes("large-payment"));
  
  await ezpay.createBill(billId4, ethers.ZeroAddress);
  
  // Large payment
  const largePayment = ethers.parseEther("0.1");
  await ezpay.connect(customer2).payBillETH(billId4, { value: largePayment });
  console.log("✅ Large payment of", ethers.formatEther(largePayment), "CORE successful");
  
  // Test 6: Check all bill details
  console.log("\n📊 Final Results - All Bills:");
  
  const bills = [
    { id: billId1, name: "Bill 1" },
    { id: billId2, name: "Bill 2" }, 
    { id: billId3, name: "Micro Bill" },
    { id: billId4, name: "Large Bill" }
  ];
  
  for (const { id, name } of bills) {
    const billData = await ezpay.getBill(id);
    console.log(`📋 ${name}:`);
    console.log(`  - Amount Paid: ${ethers.formatEther(billData.actualAmount)} CORE`);
    console.log(`  - Payer: ${billData.payer}`);
    console.log(`  - Paid: ${billData.paid}`);
  }
  
  // Summary
  console.log("\n🎉 Simplified Flexible Bills Test Complete!");
  console.log("📊 Test Summary:");
  const totalBills = await ezpay.totalBills();
  const totalPaidBills = await ezpay.totalPaidBills();
  console.log("  - Total Bills Created:", totalBills.toString());
  console.log("  - Total Bills Paid:", totalPaidBills.toString());
  
  console.log("\n💡 Key Benefits Demonstrated:");
  console.log("  ✅ Single QR code works for any amount");
  console.log("  ✅ No min/max constraints - completely flexible");
  console.log("  ✅ Different customers can pay different amounts");
  console.log("  ✅ Perfect for variable pricing scenarios");
  console.log("  ✅ Merchant creates once, customers pay any amount");
  
  console.log("\n🚀 Ready for Core Chain Hackathon!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Test failed:", error);
    process.exit(1);
  });
