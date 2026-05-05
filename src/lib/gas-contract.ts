export const GAS_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000" // Placeholder

export const GAS_CONTRACT_ABI = [
  "function buyGas() payable",
  "function getGasBalance(address user) view returns (uint256)",
  "function claimGas()",
  "event GasPurchased(address indexed user, uint256 amount)",
  "event GasClaimed(address indexed user, uint256 amount)"
]
