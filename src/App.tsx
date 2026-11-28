import { PingForm } from './components/PingForm'

export default function App() {
  return (
    <main className="app">
      <h1>Device ping</h1>
      <p className="intro">Send the current battery level of a device to the API.</p>
      <PingForm />
    </main>
  )
}
