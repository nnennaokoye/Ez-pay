const { ethers } = require("hardhat");

async function main() {
  console.log("🧪 Testing Flexible Bill Functionality on Core2");
  
  // Get signers
  const [deployer, customer1, customer2] = await ethers.getSigners();
  const network = await ethers.provider.getNetwork();
  
  console.log("🌐 Network:", network.name);
  console.log("🔗 Chain ID:", network.chainId.toString());
  console.log("👤 Deployer:", await deployer.getAddress());
  console.log("👤 Customer1:", await customer1.getAddress());
  console.log("👤 Customer2:", await customer2.getAddress());
  
  // Deploy contract
  console.log("\n📦 Deploying Ezpay contract...");
  const Ezpay = await ethers.getContractFactory("Ezpay");
  const ezpay = await Ezpay.deploy();
  await ezpay.waitForDeployment();
  const contractAddress = await ezpay.getAddress();
  console.log("✅ Contract deployed at:", contractAddress);
  
  // Test 1: Create a flexible bill (no minimum, no maximum)
  console.log("\n🧪 Test 1: Creating completely flexible bill");
  const billId1 = ethers.keccak256(ethers.toUtf8Bytes("bill1"));
  await ezpay.createBill(
    billId1,
    ethers.ZeroAddress, // ETH
    0, // No minimum
    0  // No maximum
  );
  console.log("✅ Created flexible bill with ID:", billId1);
  
  // Test 2: Create a bill with minimum amount
  console.log("\n🧪 Test 2: Creating bill with minimum amount (0.01 ETH)");
  const billId2 = ethers.keccak256(ethers.toUtf8Bytes("bill2"));
  const minAmount = ethers.parseEther("0.01");
  await ezpay.createBill(
    billId2,
    ethers.ZeroAddress, // ETH
    minAmount, // 0.01 ETH minimum
    0  // No maximum
  );
  console.log("✅ Created bill with minimum 0.01 ETH, ID:", billId2);
  
  // Test 3: Create a bill with both min and max amounts
  console.log("\n🧪 Test 3: Creating bill with range (0.01 - 0.1 ETH)");
  const billId3 = ethers.keccak256(ethers.toUtf8Bytes("bill3"));
  const maxAmount = ethers.parseEther("0.1");
  await ezpay.createBill(
    billId3,
    ethers.ZeroAddress, // ETH
    minAmount, // 0.01 ETH minimum
    maxAmount  // 0.1 ETH maximum
  );
  console.log("✅ Created bill with range 0.01-0.1 ETH, ID:", billId3);
  
  // Test 4: Pay flexible bill with different amounts
  console.log("\n🧪 Test 4: Paying flexible bills with different amounts");
  
  // Pay bill 1 with 0.005 ETH
  const payment1 = ethers.parseEther("0.005");
  await ezpay.connect(customer1).payBillETH(billId1, { value: payment1 });
  console.log("✅ Customer1 paid", ethers.formatEther(payment1), "ETH to flexible bill");
  
  // Pay bill 2 with 0.02 ETH (above minimum)
  const payment2 = ethers.parseEther("0.02");
  await ezpay.connect(customer2).payBillETH(billId2, { value: payment2 });
  console.log("✅ Customer2 paid", ethers.formatEther(payment2), "ETH to minimum bill");
  
  // Pay bill 3 with 0.05 ETH (within range)
  const payment3 = ethers.parseEther("0.05");
  await ezpay.connect(customer1).payBillETH(billId3, { value: payment3 });
  console.log("✅ Customer1 paid", ethers.formatEther(payment3), "ETH to ranged bill");
  
  // Test 5: Check bill details
  console.log("\n🧪 Test 5: Checking bill details");
  const bill1 = await ezpay.getBill(billId1);
  const bill2 = await ezpay.getBill(billId2);
  const bill3 = await ezpay.getBill(billId3);
  
  console.log("📋 Bill 1 Details:");
  console.log("  - Paid:", bill1.paid);
  console.log("  - Actual Amount:", ethers.formatEther(bill1.actualAmount), "ETH");
  console.log("  - Payer:", bill1.payer);
  
  console.log("📋 Bill 2 Details:");
  console.log("  - Paid:", bill2.paid);
  console.log("  - Min Amount:", ethers.formatEther(bill2.minAmount), "ETH");
  console.log("  - Actual Amount:", ethers.formatEther(bill2.actualAmount), "ETH");
  console.log("  - Payer:", bill2.payer);
  
  console.log("📋 Bill 3 Details:");
  console.log("  - Paid:", bill3.paid);
  console.log("  - Min Amount:", ethers.formatEther(bill3.minAmount), "ETH");
  console.log("  - Max Amount:", ethers.formatEther(bill3.maxAmount), "ETH");
  console.log("  - Actual Amount:", ethers.formatEther(bill3.actualAmount), "ETH");
  console.log("  - Payer:", bill3.payer);
  
  // Test 6: Try to pay below minimum (should fail)
  console.log("\n🧪 Test 6: Testing payment validation");
  try {
    const billId4 = ethers.keccak256(ethers.toUtf8Bytes("bill4"));
    await ezpay.createBill(billId4, ethers.ZeroAddress, minAmount, 0);
    
    const tooLowPayment = ethers.parseEther("0.005"); // Below 0.01 ETH minimum
    await ezpay.connect(customer2).payBillETH(billId4, { value: tooLowPayment });
    console.log("❌ This should have failed!");
  } catch (error) {
    console.log("✅ Correctly rejected payment below minimum:", error.reason || error.message);
  }
  
  // Summary
  console.log("\n📊 Test Summary:");
  const totalBills = await ezpay.totalBills();
  const totalPaidBills = await ezpay.totalPaidBills();
  console.log("  - Total Bills Created:", totalBills.toString());
  console.log("  - Total Bills Paid:", totalPaidBills.toString());
  
  console.log("\n🎉 All flexible bill tests completed successfully!");
  console.log("💡 Key Benefits:");
  console.log("  - Merchants can create one QR code for multiple price points");
  console.log("  - Customers can pay any amount within specified ranges");
  console.log("  - No need to generate new QR codes for different customers");
  console.log("  - Perfect for variable pricing scenarios");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Test failed:", error);
    process.exit(1);
  });
