import { useNavigate } from "react-router-dom"

const Landing = () => {
  

  const navigate = useNavigate();

  return(
    <>
      <div>Hello</div>
      <button onClick={()=>{
        navigate('/ImpactViz')
      }}> Get Started</button>
    </>
  )
}

export default Landing