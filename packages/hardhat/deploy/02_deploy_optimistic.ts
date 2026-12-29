import { artifacts, deployScript } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;

    const optimisticOracle = await env.deploy("OptimisticOracle", {
      account: deployer,
      artifact: artifacts.OptimisticOracle,
      args: [deployer],
    });

    // Deploy the Decider contract
    const decider = await env.deploy("Decider", {
      account: deployer,
      artifact: artifacts.Decider,
      args: [optimisticOracle.address],
    });

    const currentDecider = await env.read(optimisticOracle, { functionName: "decider", args: [] });
    if (currentDecider.toLowerCase() !== decider.address.toLowerCase()) {
      await env.execute(optimisticOracle, {
        account: deployer,
        functionName: "setDecider",
        args: [decider.address],
      });
    }

    console.log("OptimisticOracle deployed to:", optimisticOracle.address);
    console.log("Decider deployed to:", decider.address);
  },
  { tags: ["OptimisticOracle"] },
);
