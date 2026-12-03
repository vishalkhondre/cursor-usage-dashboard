import { createRoot } from 'react-dom/client'
import { App } from './App'
import sample from './data/sample-usage.json'
import './styles.css'

createRoot(document.getElementById('root')!).render(<App dataset={sample} />)
