
import './App.css'
import {createBrowserRouter, RouterProvider } from 'react-router-dom'
import Landing from '../pages/Landing'
import ImpactViz from '../pages/ImpactViz'

function App() {

  const router = createBrowserRouter([{
    path: '/',
    element: <Landing />
  },
{
  path: '/ImpactViz',
  element: <ImpactViz />
}])

  return (
    <RouterProvider router={router}>
    </RouterProvider>
  )
}

export default App
