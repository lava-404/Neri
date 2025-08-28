import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const ImpactViz = () => {
  const [tokens, setTokens] = useState([]);
  const [token1, setToken1] = useState("");
  const [token2, setToken2] = useState("");
  const [amount, setAmount] = useState("");
  const [bps, setBps] = useState("");
  const [quote, setQuote] = useState(null);

  // Chart Data States
  const [priceTrendData, setPriceTrendData] = useState([]);
  const [volumeData, setVolumeData] = useState([]);
  const [pieData, setPieData] = useState([]);

  const greenColors = ["#43AA87", "#A2E4CE", "#004D40"];

  // ===== QUOTE API =====
  const getQuote = async () => {
    if (!token1 || !token2 || !amount) {
      alert("Please select tokens and amount");
      return;
    }

    const token1Data = tokens.find((t) => t.id === token1);
    const token2Data = tokens.find((t) => t.id === token2);
    if (!token1Data || !token2Data) {
      alert("Token not found in token list");
      return;
    }

    const smallestUnitAmount = Math.floor(
      Number(amount) * Math.pow(10, token1Data.decimals)
    );
    const slippageBps = Math.floor(Number(bps) * 100);

    try {
      const response = await axios.get("https://quote-api.jup.ag/v6/quote", {
        params: {
          inputMint: token1,
          outputMint: token2,
          amount: smallestUnitAmount,
          slippageBps,
        },
      });

      const resposne2 = await axios.get("http://localhost:5667/charts-api", {
        params:
      })

      const data = response.data;
      const inAmountNormal = data.inAmount / Math.pow(10, token1Data.decimals);
      const outAmountNormal =
        data.outAmount / Math.pow(10, token2Data.decimals);

      setQuote({
        ...data,
        inAmountNormal,
        outAmountNormal,
      });

      // After swap is calculated, fetch chart data
      fetchMarketData(token1Data.symbol.toLowerCase());
    } catch (err) {
      console.error("Error fetching quote:", err);
    }
  };

  // ===== TOKENS API =====
  useEffect(() => {
    axios
      .get("https://lite-api.jup.ag/tokens/v2/tag?query=verified")
      .then((res) => setTokens(res.data))
      .catch((err) => console.error("Error fetching tokens:", err));
  }, []);

  // ===== MARKET DATA APIs =====
  const fetchMarketData = async (symbol) => {
    try {
      // 1. Price Trend (last 7 days from CoinGecko)
      const priceRes = await axios.get(
        `https://api.coingecko.com/api/v3/coins/${symbol}/market_chart`,
        { params: { vs_currency: "usd", days: 1, interval: "hourly" } }
      );
      const prices = priceRes.data.prices.map(([time, price]) => ({
        time: new Date(time).toLocaleTimeString([], { hour: "2-digit" }),
        price,
      }));
      setPriceTrendData(prices);

      // 2. Trading Volume
      const volumes = priceRes.data.total_volumes.map(([time, volume]) => ({
        name: new Date(time).toLocaleTimeString([], { hour: "2-digit" }),
        volume,
      }));
      setVolumeData(volumes.slice(-5)); // last 5 points

      // 3. Liquidity (DEX Screener - using SOL/USDC as example)
      const dexRes = await axios.get(
        "https://api.dexscreener.com/latest/dex/tokens/So11111111111111111111111111111111111111112"
      );
      const pool = dexRes.data.pairs[0];
      setPieData([
        { name: "Liquidity USD", value: pool.liquidity.usd },
        { name: "FDV", value: pool.fdv },
      ]);
    } catch (err) {
      console.error("Error fetching market data:", err);
    }
  };

  return (
    <div className="p-6 bg-[#0d1b16] min-h-screen text-white">
      <h1 className="text-3xl font-bold mb-4">Price Impact Visualizer</h1>

      {/* Token Select */}
      <div className="space-x-4 mb-4">
        <select
          className="p-2 rounded-md bg-[#1b2f29] border border-[#43AA87]"
          onChange={(e) => setToken1(e.target.value)}
          value={token1}
        >
          <option value="">Select Token 1</option>
          {tokens.map((token) => (
            <option key={token.id} value={token.id}>
              {token.symbol} – {token.name}
            </option>
          ))}
        </select>

        <select
          className="p-2 rounded-md bg-[#1b2f29] border border-[#43AA87]"
          onChange={(e) => setToken2(e.target.value)}
          value={token2}
        >
          <option value="">Select Token 2</option>
          {tokens.map((token) => (
            <option key={token.id} value={token.id}>
              {token.symbol} – {token.name}
            </option>
          ))}
        </select>
      </div>

      {/* Inputs */}
      <input
        type="number"
        className="p-2 mr-2 rounded-md bg-[#1b2f29] border border-[#43AA87]"
        placeholder="Slippage Bps"
        value={bps}
        onChange={(e) => setBps(e.target.value)}
      />
      <input
        type="number"
        className="p-2 mr-2 rounded-md bg-[#1b2f29] border border-[#43AA87]"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <button
        onClick={getQuote}
        className="bg-[#43AA87] text-black px-4 py-2 rounded-md"
      >
        Calculate
      </button>

      {quote && (
        <div className="mt-6 space-y-6">
          {/* Swap Result */}
          <div className="bg-[#1b2f29] p-4 rounded-lg">
            <p>
              Input: {quote.inAmountNormal}{" "}
              {tokens.find((t) => t.id === token1)?.symbol}
            </p>
            <p>
              Output: {quote.outAmountNormal}{" "}
              {tokens.find((t) => t.id === token2)?.symbol}
            </p>
          </div>

          {/* Line Chart */}
          <div className="bg-[#1b2f29] p-4 rounded-lg">
            <h2 className="text-xl mb-2">Price Trend</h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={priceTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2f4f4f" />
                <XAxis dataKey="time" stroke="#A2E4CE" />
                <YAxis stroke="#A2E4CE" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#43AA87"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div className="bg-[#1b2f29] p-4 rounded-lg">
            <h2 className="text-xl mb-2">Trading Volume</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={volumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2f4f4f" />
                <XAxis dataKey="name" stroke="#A2E4CE" />
                <YAxis stroke="#A2E4CE" />
                <Tooltip />
                <Bar dataKey="volume" fill="#43AA87" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="bg-[#1b2f29] p-4 rounded-lg">
            <h2 className="text-xl mb-2">Liquidity Distribution</h2>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#43AA87"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={greenColors[index % greenColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImpactViz;
