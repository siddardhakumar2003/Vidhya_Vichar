import { useState } from 'react'
import './App.css'
import Board from './Board/Board.jsx';
import Header from './Header/Header.jsx';

function App() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <Header/>
     <Board/>
    </div>
  )
}

export default App
