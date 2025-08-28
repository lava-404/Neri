import React, { useEffect, useState } from 'react';
import axios from 'axios';

const ImpactViz = () => {
  const [tokens, setTokens] = useState([]);
  const [token1, setToken1] = useState('');
  const [token2, setToken2] = useState('');
  const [amount, setAmount] = useState();
  const[bps, setBps] = useState();
  const [quote, setQuote] = useState(null); // store quote result

  const getQuote = async () => {
    if (!token1 || !token2 || !amount) {
      alert("Please select tokens and amount");
      return;
    }
  
    const token1Data = tokens.find(t => t.id === token1);
    const token2Data = tokens.find(t => t.id === token2);
    if (!token1Data || !token2Data) {
      alert("Token not found in token list");
      return;
    }
  
    const smallestUnitAmount = Math.floor(Number(amount) * Math.pow(10, token1Data.decimals));
    const slippageBps = Math.floor(Number(bps) * 100);
  
    try {
      const response = await axios.get('https://quote-api.jup.ag/v6/quote', {
        params: {
          inputMint: token1,
          outputMint: token2,
          amount: smallestUnitAmount,
          slippageBps
        }
      });
  
      const data = response.data;
  
      // ✅ Convert smallest units → normal units
      const inAmountNormal = data.inAmount / Math.pow(10, token1Data.decimals);
      const outAmountNormal = data.outAmount / Math.pow(10, token2Data.decimals);
  
      setQuote({
        ...data,
        inAmountNormal,
        outAmountNormal
      });
  
      console.log("Readable Quote:", inAmountNormal, outAmountNormal);
  
    } catch (err) {
      console.error("Error fetching quote:", err);
    }
  };
  

  const handleClick = () => {
    console.log(token1, token2, amount, bps);
    getQuote();
  }
  useEffect(() => {
    // Fetch tokens by tag (e.g., 'verified')
    axios.get('https://lite-api.jup.ag/tokens/v2/tag?query=verified')
      .then((res) => setTokens(res.data))
      .catch((err) => console.error('Error fetching tokens:', err));
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">Price Impact Visualizer</h1>
      <div style={{ fontFamily: "sans-serif", background: "#f9fafb", padding: "2rem" }}>
        <div className="space-x-4">
          <select className="p-2 border rounded-md bg-white shadow-sm focus-ring" onChange={(e)=>setToken1(e.target.value)} value={token1}>
            <option value="">Select Token 1</option>
            {tokens.map((token) => (
              <option key={token.id} value={token.id}>
                {token.symbol} – {token.name}
              </option>
            ))}
          </select>
          
          <select className="p-2 border rounded-md bg-white shadow-sm focus-ring" onChange={(e)=>setToken2(e.target.value)} value={token2}>
            <option value="">Select Token 2</option>
            {tokens.map((token) => (
              <option key={token.id} value={token.id}>
                {token.symbol} – {token.name}
              </option>
            ))}
          </select>
        </div>
        <input type="number" className="p-2 border rounded-md bg-white shadow-sm focus-ring" placeholder='Input your SlippageBps' value={bps} onChange={(e)=>setBps(e.target.value)}>
            
        </input>

        <input type="number" className="p-2 border rounded-md bg-white shadow-sm focus-ring" placeholder='Enter amount' value={amount} onChange={(e)=>setAmount(e.target.value)}></input>
        <button onClick={handleClick}>Calculate</button>

      </div>
      {quote && (
        <div>
          <p>Input: {quote.inAmountNormal} {tokens.find(t => t.id === token1)?.symbol}</p>
          <p>Output: {quote.outAmountNormal} {tokens.find(t => t.id === token2)?.symbol}</p>
        </div>
      )}
    </div>
  );
};

export default ImpactViz;
