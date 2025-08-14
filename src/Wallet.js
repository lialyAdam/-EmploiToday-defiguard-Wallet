
import React, { useState, useEffect } from "react";
import Web3 from "web3";
import { FaWallet, FaPaperPlane, FaDownload, FaCopy } from "react-icons/fa";

export default function Wallet() {
  const [web3, setWeb3] = useState(null);
  const [walletAddress, setWalletAddress] = useState("");
  const [balance, setBalance] = useState("0");
  const [networkName, setNetworkName] = useState("ETH");
  const [receiver, setReceiver] = useState("");
  const [amount, setAmount] = useState("");

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      input::placeholder {
        color: rgba(255, 255, 255, 0.85);
        opacity: 1;
        font-weight: bold;
      }
    `;
    document.head.appendChild(style);
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask!");
      return;
    }
    try {
      await window.ethereum.request({ method: "eth_requestAccounts" });
      const web3Instance = new Web3(window.ethereum);

      let chainId = await web3Instance.eth.getChainId();
      if (chainId !== 11155111) {
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0xaa36a7" }],
          });
          chainId = 11155111;
        } catch (switchError) {
          alert("Please switch to Sepolia network in MetaMask.");
        }
      }

      setNetworkName(chainId === 11155111 ? "SepoliaETH" : `Chain ${chainId}`);

      const accounts = await web3Instance.eth.getAccounts();
      const bal = await web3Instance.eth.getBalance(accounts[0]);

      setWeb3(web3Instance);
      setWalletAddress(accounts[0]);
      setBalance(web3Instance.utils.fromWei(bal, "ether"));
    } catch (err) {
      console.error(err);
      alert("Failed to connect wallet!");
    }
  };

  const sendETH = async () => {
    if (!web3) return alert("Connect your wallet first!");
    if (!receiver || !amount) return alert("Enter receiver and amount");

    try {
      await web3.eth.sendTransaction({
        from: walletAddress,
        to: receiver,
        value: web3.utils.toWei(amount, "ether"),
      });
      alert("Transaction Successful!");
      const bal = await web3.eth.getBalance(walletAddress);
      setBalance(web3.utils.fromWei(bal, "ether"));
      setReceiver("");
      setAmount("");
    } catch (err) {
      console.error(err);
      alert("Transaction Failed!");
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(walletAddress);
    alert("Address copied!");
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h2 style={styles.title}>
          <FaWallet /> Simple Wallet
        </h2>

        {/* Connect Wallet */}
        <div style={styles.card}>
          {!walletAddress ? (
            <button style={{ ...styles.button, ...styles.connectBtn }} onClick={connectWallet}>
              Connect Wallet
            </button>
          ) : (
            <>
              <div style={styles.walletInfo}>
                <span style={styles.label}>Address:</span>
                <span style={styles.address}>{walletAddress}</span>
                <button style={styles.iconBtn} onClick={copyAddress}>
                  <FaCopy />
                </button>
              </div>
              <div style={styles.balance}>
                Balance: <span>{balance}</span> {networkName}
              </div>
            </>
          )}
        </div>

        {/* Send ETH */}
        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>
            <FaPaperPlane /> Send {networkName}
          </h3>
          <input
            style={styles.input}
            type="text"
            placeholder="Receiver address"
            value={receiver}
            onChange={(e) => setReceiver(e.target.value)}
          />
          <input
            style={styles.input}
            type="number"
            placeholder={`Amount in ${networkName}`}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button style={{ ...styles.button, ...styles.sendBtn }} onClick={sendETH}>
            Send
          </button>
        </div>

        {/* Receive ETH */}
        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>
            <FaDownload /> Receive {networkName}
          </h3>
          <p style={styles.text}>Share this address to receive {networkName}:</p>
          <div style={styles.receiveBox}>
            {walletAddress || "Connect Wallet to see address"}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    backgroundColor: "#0d0d0d",
    minHeight: "100vh",
    padding: "20px",
    color: "#fff",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  container: {
    maxWidth: "500px",
    margin: "0 auto",
  },
  title: {
    textAlign: "center",
    marginBottom: "25px",
    color: "#00ff99",
    fontSize: "30px",
    fontWeight: "bold",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "8px",
    textShadow: "0 0 15px #00ff99",
  },
  sectionTitle: {
    color: "#00ffcc",
    fontSize: "20px",
    fontWeight: "bold",
    marginBottom: "12px",
    textShadow: "0 0 8px rgba(0,255,200,0.6)",
  },
  card: {
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(0, 255, 153, 0.5)",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "20px",
    boxShadow: "0 0 20px rgba(0, 255, 153, 0.2)",
    color: "#fff",
  },
  walletInfo: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#fff",
  },
  label: {
    fontWeight: "bold",
    color: "#fff",
  },
  address: {
    fontFamily: "monospace",
    fontSize: "14px",
    overflowWrap: "break-word",
    color: "#f5f5f5",
  },
  balance: {
    marginTop: "10px",
    fontWeight: "bold",
    color: "#00ff99",
    textShadow: "0 0 6px #00ff99",
  },
  button: {
    width: "100%",
    padding: "14px",
    borderRadius: "8px",
    fontWeight: "bold",
    cursor: "pointer",
    border: "none",
    transition: "all 0.3s ease",
    fontSize: "16px",
    boxShadow: "0 0 10px rgba(0,0,0,0.5)",
  },
  connectBtn: {
    backgroundColor: "#00ff99",
    color: "#000",
    boxShadow: "0 0 15px #00ff99",
  },
  sendBtn: {
    backgroundColor: "#4cafef",
    color: "#fff",
    boxShadow: "0 0 15px #4cafef",
  },
  input: {
    width: "100%",
    padding: "14px",
    marginBottom: "12px",
    borderRadius: "8px",
    border: "1px solid rgba(0, 255, 153, 0.6)",
    outline: "none",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    color: "#fff",
    fontSize: "15px",
    fontWeight: "bold",
    boxShadow: "inset 0 0 8px rgba(0,0,0,0.5)",
  },
  iconBtn: {
    background: "none",
    border: "none",
    color: "#00ff99",
    cursor: "pointer",
    fontSize: "16px",
  },
  receiveBox: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    padding: "12px",
    borderRadius: "8px",
    fontFamily: "monospace",
    wordBreak: "break-all",
    color: "#fff",
    fontSize: "14px",
    fontWeight: "bold",
    boxShadow: "inset 0 0 6px rgba(0,0,0,0.5)",
  },
  text: {
    color: "rgba(255,255,255,0.85)",
    fontSize: "14px",
    marginBottom: "8px",
  },
};

