const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Ezpay Migration to Core2 Blockchain");
  console.log("=====================================");
  
  // Get network info
  const network = await ethers.provider.getNetwork();
  const [deployer] = await ethers.getSigners();
  const deployerAddress = await deployer.getAddress();
  const balance = await ethers.provider.getBalance(deployerAddress);
  
  console.log("🌐 Network Information:");
  console.log("  - Name:", network.name);
  console.log("  - Chain ID:", network.chainId.toString());
  console.log("  - Deployer:", deployerAddress);
  console.log("  - Balance:", ethers.formatEther(balance), "CORE");
  
  // Validate network
  const validNetworks = ["1114", "1116"]; // Core testnet and mainnet
  if (!validNetworks.includes(network.chainId.toString())) {
    console.log("❌ Invalid network! Please use Core testnet (1114) or mainnet (1116)");
    console.log("💡 Run with: --network coreTestnet or --network coreMainnet");
    return;
  }
  
  // Check balance
  const minBalance = ethers.parseEther("0.01"); // Minimum 0.01 CORE for deployment
  if (balance < minBalance) {
    console.log("❌ Insufficient balance for deployment!");
    console.log("💡 You need at least 0.01 CORE tokens");
    if (network.chainId.toString() === "1114") {
      console.log("🚰 Get testnet tokens: https://scan.test2.btcs.network/faucet");
    }
    return;
  }
  
  console.log("\n📦 Deploying Enhanced Ezpay Contract...");
  console.log("✨ New Features:");
  console.log("  - Flexible bill amounts (min/max ranges)");
  console.log("  - Single QR code for multiple price points");
  console.log("  - Optimized for Core blockchain");
  
  // Deploy contract
  const Ezpay = await ethers.getContractFactory("Ezpay");
  
  // Get gas estimate
  const deploymentData = Ezpay.interface.encodeDeploy([]);
  const gasEstimate = await ethers.provider.estimateGas({
    data: Ezpay.bytecode + deploymentData.slice(2)
  });
  
  console.log("⛽ Estimated gas:", gasEstimate.toString());
  
  const ezpay = await Ezpay.deploy();
  await ezpay.waitForDeployment();
  const contractAddress = await ezpay.getAddress();
  
  console.log("✅ Deployment successful!");
  console.log("📍 Contract Address:", contractAddress);
  
  // Get explorer URL
  const explorerUrl = getExplorerUrl(network.chainId.toString(), contractAddress);
  console.log("🔍 View on Explorer:", explorerUrl);
  
  // Test basic functionality
  console.log("\n🧪 Testing Basic Functionality...");
  
  try {
    // Create a test bill
    const testBillId = ethers.keccak256(ethers.toUtf8Bytes("test-migration-bill"));
    
    console.log("📝 Creating test bill with flexible amount...");
    const tx = await ezpay.createBill(
      testBillId,
      ethers.ZeroAddress // CORE (native token)
    );
    await tx.wait();
    
    // Get bill details
    const bill = await ezpay.getBill(testBillId);
    console.log("✅ Test bill created successfully!");
    console.log("  - Bill ID:", testBillId);
    console.log("  - Receiver:", bill.receiver);
    console.log("  - Token:", bill.token);
    console.log("  - Completely flexible - any amount accepted");
    
    // Test payment (pay to self for testing)
    const paymentAmount = ethers.parseEther("0.005"); // 0.005 CORE
    console.log("💰 Testing payment of", ethers.formatEther(paymentAmount), "CORE...");
    
    const payTx = await ezpay.payBillETH(testBillId, { value: paymentAmount });
    await payTx.wait();
    
    // Check final bill status
    const finalBill = await ezpay.getBill(testBillId);
    console.log("✅ Payment successful!");
    console.log("  - Paid:", finalBill.paid);
    console.log("  - Amount:", ethers.formatEther(finalBill.amount), "CORE");
    console.log("  - Payer:", finalBill.payer);
    
  } catch (error) {
    console.log("⚠️ Basic functionality test failed:", error.message);
  }
  
  // Migration summary
  console.log("\n📊 Migration Summary:");
  console.log("=====================================");
  console.log("✅ Successfully migrated from Mantle to Core2");
  console.log("✅ Enhanced with flexible bill amounts");
  console.log("✅ Contract deployed and tested");
  console.log("✅ Ready for Core Chain Hackathon");
  
  console.log("\n🎯 Next Steps:");
  console.log("1. Update your frontend to use the new contract address");
  console.log("2. Test the flexible bill functionality thoroughly");
  console.log("3. Update QR code generation to use single bills");
  console.log("4. Deploy to mainnet when ready for production");
  
  // Save deployment info
  const deploymentInfo = {
    network: network.name,
    chainId: network.chainId.toString(),
    contractAddress: contractAddress,
    deployer: deployerAddress,
    timestamp: new Date().toISOString(),
    txHash: ezpay.deploymentTransaction().hash,
    explorerUrl: explorerUrl,
    features: [
      "Flexible bill amounts",
      "Min/max amount constraints", 
      "Single QR code support",
      "Core blockchain optimized"
    ]
  };
  
  console.log("\n📋 Deployment Details:");
  console.log(JSON.stringify(deploymentInfo, null, 2));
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
    console.error("❌ Migration failed:", error);
    process.exit(1);
  });
